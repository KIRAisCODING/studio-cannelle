#!/usr/bin/env python3
"""Turns one gallop cycle of the source video into transparent WebP frames.

    python3 scripts/extract-gallop.py path/to/source.mp4

The camera is locked and the horse runs in place, so one fixed crop keeps its
position and scale while leaving the natural body movement alone. The red
background drifts from frame to frame, so it is re-estimated for every frame.
Audio is never read and the source file is left untouched.
Needs ffmpeg, Pillow and NumPy.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public/assets/gallop"

# The cycle: frames 114-131 (4.75 s to 5.50 s at 24 fps). Frame 132 repeats 114,
# so the step from 131 back to 114 is as large as any other step.
FIRST, COUNT = 114, 18

# Fixed crop in source pixels. It excludes the metallic symbol (bottom right).
LEFT, TOP, RIGHT, BOTTOM = 70, 140, 1010, 640

# Red level at and below which a pixel is solid horse; keeps the coat highlights opaque.
SOLID_RED = 55.0


def decode(source, folder):
    pick = f"select=between(n\\,{FIRST}\\,{FIRST + COUNT - 1})"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-i", source, "-an", "-vf", pick,
         "-fps_mode", "passthrough", f"{folder}/%02d.png"],
        check=True,
    )
    return sorted(Path(folder).glob("*.png"))


def background(rgb):
    """Fits a smooth surface to the red around the horse, per channel."""
    h, w, _ = rgb.shape
    dark = Image.fromarray(((rgb[..., 0] < 190) * 255).astype(np.uint8))
    keep = np.asarray(dark.filter(ImageFilter.MaxFilter(15))) == 0
    y, x = np.mgrid[0:h, 0:w]
    u, v = x / w * 2 - 1, y / h * 2 - 1
    basis = np.stack([u**i * v**j for i in range(5) for j in range(5 - i)], axis=-1)
    sample = np.zeros_like(keep)
    sample[::4, ::4] = True
    out = np.empty_like(rgb)
    for c in range(3):
        use = keep & sample
        for _ in range(3):
            coef = np.linalg.lstsq(basis[use], rgb[..., c][use], rcond=None)[0]
            out[..., c] = basis @ coef
            use = keep & sample & (np.abs(rgb[..., c] - out[..., c]) < 6)
    return out


def matte(rgb):
    bg = background(rgb)
    alpha = np.clip((bg[..., 0] - rgb[..., 0]) / (bg[..., 0] - SOLID_RED), 0, 1)

    # Real content (horse, dust, shadow) is denser than the background blotches.
    soft = Image.fromarray(np.round(alpha * 255).astype(np.uint8))
    seed = soft.filter(ImageFilter.GaussianBlur(3)).point(lambda a: 255 if a > 30 else 0)
    near = seed.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(6))
    near = np.asarray(near, dtype=np.float32) / 255

    floor = 0.035
    alpha = np.clip((alpha - floor) / (1 - floor), 0, 1) * near

    # Remove the red that was mixed into partly transparent pixels.
    a = alpha[..., None]
    colour = np.clip((rgb - (1 - a) * bg) / np.maximum(a, 1e-3), 0, 255)
    colour[alpha == 0] = 0
    return colour, alpha


def main(source):
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    with tempfile.TemporaryDirectory() as folder:
        frames = decode(source, folder)
        if len(frames) != COUNT:
            sys.exit(f"expected {COUNT} frames, decoded {len(frames)}")
        for n, path in enumerate(frames):
            rgb = np.asarray(Image.open(path).convert("RGB"), dtype=np.float64)
            colour, alpha = matte(rgb[TOP:BOTTOM, LEFT:RIGHT])
            rgba = np.dstack([colour, alpha * 255])
            image = Image.fromarray(np.round(rgba).astype(np.uint8), "RGBA")
            target = OUT / f"{n:02d}.webp"
            image.save(target, quality=88, alpha_quality=92, method=6)
            total += target.stat().st_size
            ys, xs = np.where(alpha > 0.02)
            solid = np.where(alpha > 0.9)
            print(f"{n:02d} content x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}"
                  f" | solid x {solid[1].min()}-{solid[1].max()} y {solid[0].min()}-{solid[0].max()}")
    print(f"size {RIGHT - LEFT}x{BOTTOM - TOP}, {COUNT} frames, {total / 1024:.0f} KB")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
