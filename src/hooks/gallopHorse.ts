/**
 * The galloping horse: the source clip's frames with the black background cut away
 * (near-black on transparency), drawn to one canvas. Scroll position alone picks the frame.
 */

import { whenSettled } from '../lib/whenSettled';

export const FRAME_WIDTH = 624;
export const FRAME_HEIGHT = 420;

const FRAME_COUNT = 125;
/** Full strides played across the horse's stretch of the scroll. */
const CYCLES = 2;
/** Timeline times between which the horse is on screen. */
const FROM = 3;
const TO = 54;
/** A full-stretch pose, shown to visitors who prefer reduced motion. */
const STILL = 55;

export const frameUrl = (i: number) => `/assets/horse-gallop/${String(i).padStart(3, '0')}.webp`;

export function createGallopHorse() {
  const ctx = document.querySelector<HTMLCanvasElement>('#hc')?.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Phones get every other frame: half the download and decoded memory. */
  const step = window.matchMedia('(max-width: 760px)').matches ? 2 : 1;

  const frames: HTMLImageElement[] = [];
  let wanted = reduce ? STILL : 0;
  let drawn = -1;

  /* The wanted frame, or the closest one that has arrived. */
  const paint = () => {
    for (let d = 0; d < FRAME_COUNT; d++) {
      for (const i of [wanted - d, wanted + d]) {
        const img = frames[i];
        if (!img?.complete || !img.naturalWidth) continue;
        if (i !== drawn && ctx) {
          ctx.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
          ctx.drawImage(img, 0, 0);
          drawn = i;
        }
        return;
      }
    }
  };

  const load = (i: number) => {
    const img = new Image();
    img.onload = () => {
      /* Decode ahead of time so fast scrolling never waits on it. */
      img.decode().catch(() => {}).then(paint);
    };
    img.src = frameUrl(i);
    frames[i] = img;
  };

  /* The horse is off screen until the first scroll, so its frames wait for the first screen. */
  const cancel = whenSettled(() => {
    if (reduce) load(STILL);
    else for (let i = 0; i < FRAME_COUNT; i += step) load(i);
  });

  return {
    destroy: cancel,
    /** Call with the timeline's time; scrolling back runs the same frames in reverse. */
    update(time: number) {
      const progress = Math.max(0, Math.min(1, (time - FROM) / (TO - FROM)));
      const i = Math.round(progress * CYCLES * FRAME_COUNT) % FRAME_COUNT;
      wanted = i - (i % step);
      paint();
    },
  };
}
