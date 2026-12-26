/**
 * The horse in the opening red section, as two systems fed by the same scroll
 * progress: `gait` picks the video frame and `travel` places the horse on screen.
 * Both are pure functions of the (already smoothed) timeline time, so scrolling
 * back retraces the same path and stopping settles on one frame.
 */
import { FIRST_FRAME, FRAME_COUNT, FRAME_HEIGHT, FRAME_WIDTH, loadFrames } from './horseFrames';

/** Timeline time at which the page starts turning white. */
const END = 55;

// Where the horse sits inside a frame, as fractions of the frame.
const CENTRE_X = 0.571; // middle of the horse, nose to tail
const GROUND_Y = 0.91; // the hooves' ground line
const LENGTH = 0.745; // nose to tail / frame width
const HEIGHT = 0.61; // mane above ground / nose to tail

/** Gallop cycles over the section, and the extra ones as it breaks away. */
const STRIDES = 8;
const BREAKAWAY = 1.5;
/** Frame (within the cycle) at which the hind legs drive hardest. */
const DRIVE_FRAME = 5;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (from: number, to: number, v: number) => {
  const x = clamp((v - from) / (to - from));
  return x * x * (3 - 2 * x);
};
const exitAt = (p: number) => clamp((p - 0.8) / 0.2) ** 2;

/** Gallop cycles completed at progress p. */
const gait = (p: number) => p * STRIDES + exitAt(p) * BREAKAWAY;

interface Viewport {
  vw: number;
  vh: number;
  /** Width of the frame on screen at scale 1. */
  width: number;
  /** Ground line once the title has arrived, as a fraction of the height. */
  ground: number;
}

/** Screen position of the horse's ground point, and its perspective scale. */
function travel(p: number, cycles: number, still: boolean, { vw, vh, width, ground }: Viewport) {
  const portrait = vw < vh;
  // A still horse rests mid-screen.
  const at = still ? 0.6 : p;
  const rise = ramp(0, 0.55, at);
  const exit = still ? 0 : exitAt(p);

  const scale = 0.9 + 0.1 * rise + 0.1 * exit;
  const from = portrait ? 0.9 : 0.93;
  const y = vh * (from + (ground - from) * rise);

  const [start, cruise] = portrait ? [0.42, 0.18] : [0.31, 0.29];
  const steady = vw * (start + cruise * at);
  // Far enough right that the whole frame has left the screen.
  const gone = vw + CENTRE_X * width * scale + 4;
  // It gains ground while the hind legs push and eases off in between.
  const push = still
    ? 0
    : Math.sin((cycles + (FIRST_FRAME - DRIVE_FRAME) / FRAME_COUNT) * Math.PI * 2) * vw * 0.004;

  return { x: steady + (gone - steady) * exit + push * (1 - exit), y, scale };
}

export function createHorseSequence() {
  const root = document.querySelector<HTMLElement>('#horse');
  const canvas = root?.querySelector('canvas');
  const context = canvas?.getContext('2d');
  if (!root || !canvas || !context) throw new Error('Horse sequence: missing "#horse canvas"');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const view: Viewport = { vw: 0, vh: 0, width: 0, ground: 0 };
  let progress = 0;
  let drawn = -1;

  function resize() {
    view.vw = root!.clientWidth;
    view.vh = root!.clientHeight;
    const { vw, vh } = view;
    const portrait = vw < vh;
    // Landscape: as long as fits under the title, which scales with the width. On
    // wide, short screens it stops shrinking and stands lower instead.
    const title = 0.08 * vh + 0.14 * vw;
    const underTitle = (0.8 * vh - title) / HEIGHT;
    const length = portrait ? vw * 0.86 : Math.max(vw * 0.34, Math.min(vw * 0.47, underTitle));
    view.ground = portrait ? 0.81 : Math.min(0.9, Math.max(0.8, (title + length * HEIGHT) / vh));
    view.width = length / LENGTH;
    canvas!.style.width = `${view.width}px`;
    canvas!.style.height = `${(view.width * FRAME_HEIGHT) / FRAME_WIDTH}px`;
    canvas!.style.transformOrigin = `${CENTRE_X * 100}% ${GROUND_Y * 100}%`;
  }

  function render() {
    const p = progress;
    const still = reduced.matches;
    const cycles = still ? 0 : gait(p);

    const wanted = (FIRST_FRAME + Math.round(cycles * FRAME_COUNT)) % FRAME_COUNT;
    const frame = frames.nearest(wanted);
    if (frame && frame.index !== drawn) {
      context!.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
      context!.drawImage(frame.bitmap!, 0, 0);
      drawn = frame.index;
      canvas!.dataset.frame = String(drawn);
      root!.classList.add('ready');
    }

    const { x, y, scale } = travel(p, cycles, still, view);
    const height = (view.width * FRAME_HEIGHT) / FRAME_WIDTH;
    canvas!.style.transform = `translate3d(${x - CENTRE_X * view.width}px, ${
      y - GROUND_Y * height
    }px, 0) scale(${scale})`;

    root!.style.visibility = p >= 1 && !still ? 'hidden' : 'visible';
    // Without motion there is no run-off, so the horse fades with the header.
    canvas!.style.opacity = String(still ? 1 - ramp(0.82, 0.98, p) : 1);
  }

  /** @param time timeline time */
  function update(time: number) {
    const p = clamp(time / END);
    if (p === progress) return;
    progress = p;
    render();
  }

  const onChange = () => {
    resize();
    render();
  };

  resize();
  const frames = loadFrames(() => render());
  render();
  window.addEventListener('resize', onChange);
  reduced.addEventListener('change', onChange);

  return {
    update,
    destroy() {
      window.removeEventListener('resize', onChange);
      reduced.removeEventListener('change', onChange);
      frames.dispose();
      root.classList.remove('ready');
    },
  };
}
