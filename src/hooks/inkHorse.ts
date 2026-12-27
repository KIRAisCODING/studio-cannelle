/** The ink-brush horse: frames are drawn to two canvases (the second trails behind). */

export const FRAME_WIDTH = 900;
export const FRAME_HEIGHT = 746;

/** Where each cropped frame sits inside the 900×746 canvas. */
const OFFSETS: [number, number][] = [
  [142,28],[143,30],[166,42],[108,50],[150,53],[108,54],[125,54],[128,50],[125,39],[134,25],[130,16],[161,15],
  [161,13],[146,16],[141,25],[99,32],[136,36],[82,42],[154,39],[122,32],[109,22],[104,10],[108,0],[102,0],
  [106,2],[105,6],[124,10],[48,16],[39,23],[35,30],[53,34],[57,29],[49,19],[46,10],[47,0],[39,0],
  [43,5],[56,14],[99,23],[8,37],[0,39],[0,46],[42,61],[38,64],[26,62],[25,53],[15,46],[17,47],
  [18,49],[13,59],[21,69],[7,82],[2,90],[0,99],[0,107],[0,108],[16,101],[21,93],[0,86],[15,82],
  [0,84],[5,85],[0,95],[0,102],[0,110],[0,108],[0,112],[0,127],[0,124],[0,123],[0,115],[0,106],
  [0,113],[0,113],[0,121],[27,130],[23,138],[0,139],[4,150],[21,166],[22,167],[17,166],[8,156],[1,149],
  [11,148],[16,149],[18,151],[5,160],[16,166],[0,178],[28,191],[0,202],[0,205],[30,205],[31,199],[24,191],
  [0,179],[0,175],[29,174],[0,177],[0,184],[106,189],[0,194],[66,194],[0,198],[89,204],[87,196],[104,190],
  [104,175],[0,166],[0,162],
];

const LAST = OFFSETS.length - 1;
/** The frames from here to the end make up the running loop. */
const LOOP_START = Math.round(0.45 * OFFSETS.length);

export const frameUrl = (i: number) => `/assets/ink-horse/${String(i).padStart(2, '0')}.webp`;

export function createInkHorse() {
  const main = document.querySelector<HTMLCanvasElement>('#hc')?.getContext('2d');
  const trail = document.querySelector<HTMLCanvasElement>('#ht')?.getContext('2d');
  const noise = document.querySelector('#tb');
  const frames = OFFSETS.map((_, i) => {
    const img = new Image();
    img.src = frameUrl(i);
    return img;
  });

  let phase = 1;
  let seed = 1;
  let seededAt = 0;

  const paint = (ctx: CanvasRenderingContext2D | null | undefined, i: number) => {
    const img = frames[i];
    if (!ctx || !img.complete || !img.naturalWidth) return;
    ctx.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
    ctx.drawImage(img, ...OFFSETS[i]);
  };

  const draw = (i: number) => {
    const k = Math.max(0, Math.min(LAST, i));
    paint(main, k);
    paint(trail, Math.max(0, k - 3));
  };

  return {
    /** `entry` (0–0.8) scrubs the run-up by scroll; after that the loop runs on its own. */
    update(time: number, entry: number, delta: number) {
      if (time <= 1 || time >= 57) return;
      if (time < 24) {
        phase = 1;
        draw(Math.round((entry / 0.8) * LAST));
      } else {
        phase += (delta * 30) / (LAST - LOOP_START);
        const bounce = 1 - Math.abs((phase % 2) - 1);
        draw(Math.round(LOOP_START + (LAST - LOOP_START) * bounce));
      }
      const now = performance.now();
      if (noise && now - seededAt > 85) {
        seededAt = now;
        seed = (seed % 30) + 1;
        noise.setAttribute('seed', String(seed));
      }
    },
    /** A single standing frame, for reduced motion. */
    still() {
      const img = frames[LAST];
      const show = () => draw(LAST);
      if (img.complete) show();
      else img.addEventListener('load', show, { once: true });
    },
  };
}
