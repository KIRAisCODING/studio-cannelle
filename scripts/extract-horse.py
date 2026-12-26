#!/usr/bin/env python3
"""Cuts the running horse out of the reference art (3.png) into transparent WebP layers.

    python3 scripts/extract-horse.py path/to/3.png

The reference has a flat background and a near-black horse, so opacity can be
solved directly from the red channel. Painting one dark colour through that
opacity cannot leave a red fringe. The metallic symbol is outside the crop.
Needs Pillow and NumPy. The source image is only read.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
OUT = Path(__file__).resolve().parent.parent / "public/assets/horse-run"

# Crop box in source pixels. The left margin leaves room for the motion trail.
LEFT, TOP, RIGHT, BOTTOM = 1200, 1380, 5450, 3420
# The ground shadow starts here; the two rows bound a soft hand-over.
SPLIT = (3165, 3235)
INK = (4, 1, 1)


def layer(alpha, width):
    img = Image.new("RGBA", (alpha.shape[1], alpha.shape[0]), INK + (0,))
    img.putalpha(Image.fromarray(np.round(alpha * 255).astype(np.uint8)))
    height = round(width * alpha.shape[0] / alpha.shape[1])
    # Premultiplied resize keeps the dark ink from mixing with empty pixels.
    return img.convert("RGBa").resize((width, height), Image.LANCZOS).convert("RGBA")


def trail(alpha, length):
    """One-sided smear: each pixel is dragged to the left, fading with distance."""
    acc = np.zeros_like(alpha)
    total = 0.0
    for shift in range(0, length, 6):
        weight = 1 - shift / length
        acc[:, : alpha.shape[1] - shift] += alpha[:, shift:] * weight
        total += weight
    return acc / total


def main(source):
    rgb = np.asarray(Image.open(source).convert("RGB"), dtype=np.float32)
    background = float(np.median(rgb[:, :1000, 0]))
    red = rgb[TOP:BOTTOM, LEFT:RIGHT, 0]
    alpha = np.clip((background - red) / (background - INK[0]), 0, 1)
    alpha = np.clip((alpha - 0.012) / 0.976, 0, 1)

    y = np.arange(TOP, BOTTOM, dtype=np.float32)[:, None]
    t = np.clip((y - SPLIT[0]) / (SPLIT[1] - SPLIT[0]), 0, 1)
    shadow = alpha * (t * t * (3 - 2 * t))
    # Split so that the two layers, stacked in place, rebuild the original exactly.
    horse = np.clip((alpha - shadow) / np.maximum(1 - shadow, 1e-5), 0, 1)

    OUT.mkdir(parents=True, exist_ok=True)
    for width in (2000, 1000):
        layer(horse, width).save(OUT / f"horse-{width}.webp", quality=90, method=6, alpha_quality=95)
    layer(shadow, 1000).save(OUT / "shadow.webp", quality=90, method=6, alpha_quality=95)
    layer(trail(horse, 420), 800).save(OUT / "trail.webp", quality=80, method=6)

    ys, xs = np.where(alpha > 0.2)
    print(f"aspect {(RIGHT - LEFT) / (BOTTOM - TOP):.4f}")
    print(f"subject centre x {(xs.min() + xs.max()) / 2 / (RIGHT - LEFT):.4f}")
    print(f"ground y {ys.max() / (BOTTOM - TOP):.4f}")
    print(f"subject width in source frame {(xs.max() - xs.min()) / rgb.shape[1]:.4f}")
    print(f"subject centre x in source frame {(LEFT + (xs.min() + xs.max()) / 2) / rgb.shape[1]:.4f}")
    print(f"ground y in source frame {(TOP + ys.max()) / rgb.shape[0]:.4f}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "3.png")
