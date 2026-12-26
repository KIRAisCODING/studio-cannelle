/** The gallop cycle written by scripts/extract-gallop.py, and how to load it. */
export const FRAME_COUNT = 18;
export const FRAME_WIDTH = 940;
export const FRAME_HEIGHT = 500;
/** The extended stride: shown on arrival and as the still pose. */
export const FIRST_FRAME = 9;

export const frameUrl = (i: number) => `/assets/gallop/${String(i).padStart(2, '0')}.webp`;

/**
 * Loads the first frame, then every third one so the whole stride is roughly
 * covered early, then the rest.
 */
export function loadFrames(onFrame: () => void) {
  const frames: (ImageBitmap | undefined)[] = new Array(FRAME_COUNT);
  let disposed = false;

  async function load(i: number) {
    const img = new Image();
    img.src = frameUrl(i);
    try {
      await img.decode();
      const bitmap = await createImageBitmap(img);
      if (disposed) return bitmap.close();
      frames[i] = bitmap;
      onFrame();
    } catch {
      // A missing frame is covered by its nearest neighbour.
      if (!disposed) console.warn(`Horse sequence: could not load ${img.src}`);
    }
  }

  const all = Array.from({ length: FRAME_COUNT }, (_, i) => (FIRST_FRAME + i) % FRAME_COUNT);
  const keys = all.filter((_, n) => n % 3 === 0 && n > 0);
  const rest = all.filter((_, n) => n % 3 !== 0);

  load(FIRST_FRAME)
    .then(() => Promise.all(keys.map(load)))
    .then(() => Promise.all(rest.map(load)));

  return {
    /** The requested frame, or the closest one around the loop that has arrived. */
    nearest(i: number) {
      for (let d = 0; d <= FRAME_COUNT / 2; d++) {
        const index = (i + d) % FRAME_COUNT;
        const before = (i - d + FRAME_COUNT) % FRAME_COUNT;
        if (frames[index]) return { index, bitmap: frames[index] };
        if (frames[before]) return { index: before, bitmap: frames[before] };
      }
      return null;
    },
    dispose() {
      disposed = true;
      frames.forEach((bitmap) => bitmap?.close());
      frames.fill(undefined);
    },
  };
}
