/*
 * The site's section transition: a soft mass of the incoming page's colour that rises from the
 * bottom of the outgoing one, its middle leading and the top corners filling last.
 *
 * The shape depends only on the scroll progress r (0 → 1), so scrolling back undoes it exactly.
 * It is painted small and stretched by CSS: there is no detail finer than the soft edge.
 */

const W = 128;
const H = 160;

const smooth = (from: number, to: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const bump = (x: number, centre: number, width: number) =>
  Math.exp(-(((x - centre) / width) ** 2));

export function createGradientReveal(
  canvas: HTMLCanvasElement | null,
  [red, green, blue]: [number, number, number]
) {
  const ctx = canvas?.getContext('2d') ?? null;
  if (canvas) {
    canvas.width = W;
    canvas.height = H;
  }
  const image = ctx?.createImageData(W, H) ?? null;
  let drawn = -1;

  return {
    draw(r: number) {
      if (!ctx || !image || r === drawn) return;
      drawn = r;

      /* The irregular shapes swell in the middle of the travel and settle flat at both ends. */
      const swell = Math.sin(Math.PI * r);
      const base = -0.5 + 2 * r;
      const data = image.data;

      for (let j = 0; j < H; j++) {
        /* Height above the bottom of the screen, 0 → 1. */
        const y = 1 - (j + 0.5) / H;
        for (let i = 0; i < W; i++) {
          const x = (i + 0.5) / W;
          /* Bend the columns as they climb, so the edge curls like a liquid. */
          const u = x + swell * 0.07 * Math.sin(y * 5.2 + r * 5 + x * 2.1);

          /* The body: a wide dome with two smaller swells that drift as it rises. */
          const body =
            base +
            swell *
              (0.36 * bump(u, 0.52 - 0.08 * r, 0.24) +
                0.17 * bump(u, 0.12 + 0.2 * r, 0.14) +
                0.13 * bump(u, 0.94 - 0.14 * r, 0.12) +
                0.035 * Math.sin(u * 11 + r * 7));
          /* A paler wash running just ahead of it, shaped differently, for depth. */
          const wash =
            base +
            swell *
              (0.3 * bump(u, 0.3 + 0.25 * r, 0.2) +
                0.34 * bump(u, 0.78 - 0.18 * r, 0.17) +
                0.05 * Math.sin(u * 7 - r * 6 + y * 3));

          const a = 1 - smooth(body - 0.2, body + 0.24, y);
          const b = 0.42 * (1 - smooth(wash - 0.22, wash + 0.3, y));
          const alpha = 1 - (1 - a) * (1 - b);

          const at = (j * W + i) * 4;
          data[at] = red;
          data[at + 1] = green;
          data[at + 2] = blue;
          /* A touch of dither keeps the long soft edge from showing bands. */
          const dither = alpha > 0 && alpha < 1 ? ((i * 7 + j * 13) % 8) / 8 - 0.5 : 0;
          data[at + 3] = Math.round(alpha * 255 + dither);
        }
      }
      ctx.putImageData(image, 0, 0);
    },
  };
}
