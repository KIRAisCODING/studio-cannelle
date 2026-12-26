/**
 * Moves the horse through the opening red section. Every value is a continuous
 * function of the (already smoothed) timeline time, so scrolling back retraces
 * the same path. Only the motion trail also depends on scroll speed.
 */

/** Timeline time at which the page starts turning white. */
const END = 55;

// Geometry printed by scripts/extract-horse.py.
const ASPECT = 2.0833; // width / height of the layers
const CENTRE_X = 0.5553; // horse centre, as a fraction of layer width
const GROUND_Y = 0.9627; // ground line, as a fraction of layer height
const FRAME_SHARE = 0.6149; // layer width / width of the reference frame

const STRIDES = 9;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (from: number, to: number, v: number) => {
  const x = clamp((v - from) / (to - from));
  return x * x * (3 - 2 * x);
};

export function createHorseSequence() {
  const find = <T extends HTMLElement>(s: string): T => {
    const el = document.querySelector<T>(s);
    if (!el) throw new Error(`Horse sequence: missing element "${s}"`);
    return el;
  };
  const root = find('#horse');
  const sky = find('#horse .hr-sky');
  const body = find('#horse .hr-body');
  const shadow = find('#horse .hr-shadow');
  const trail = find('#horse .hr-trail');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let vw = 0;
  let vh = 0;
  let width = 0;
  let portrait = false;
  let lastP: number | null = null;
  let blur = 0;
  let dirty = true;

  function resize() {
    vw = root.clientWidth;
    vh = root.clientHeight;
    portrait = vw < vh;
    // Landscape follows the reference frame, but on wide, short screens shrinks to
    // fit under the title (which scales with width). Portrait is enlarged.
    const underTitle = (0.775 * vh - (0.08 * vh + 0.14 * vw)) / 0.47;
    width = portrait ? vw * 1.1 : Math.max(vw * 0.4, Math.min(vw * FRAME_SHARE, underTitle));
    for (const el of [body, shadow]) {
      el.style.width = `${width}px`;
      el.style.height = `${width / ASPECT}px`;
      el.style.transformOrigin = `${CENTRE_X * 100}% ${GROUND_Y * 100}%`;
    }
    dirty = true;
  }

  /** Puts the layer's ground point at (x, y) on screen. */
  const place = (x: number, y: number) =>
    `translate3d(${x - CENTRE_X * width}px, ${y - (GROUND_Y * width) / ASPECT}px, 0)`;

  function draw(p: number) {
    const still = reduced.matches;
    // A still horse rests where the second reference has it.
    const at = still ? 0.5 : p;
    const rise = ramp(0, 0.5, at);
    const exit = still ? 0 : clamp((p - 0.8) / 0.2) ** 3;

    const startY = portrait ? 0.9 : 0.978;
    const heroY = portrait ? 0.8 : 0.749;
    // Ease a little lower as the title arrives, so the mane clears the clock under it.
    const clear = portrait ? 0 : 0.035 * ramp(0.52, 0.7, at);
    const ground = vh * (startY + (heroY - startY) * rise - 0.012 * at + clear);

    const scale = 1 + (portrait ? 0.4 : 1) * (0.03 * rise + 0.03 * at) + 0.08 * exit;
    const forward = 0.494 + (portrait ? 0.008 : 0.009) * rise + (portrait ? 0.012 : 0.025) * at;
    // Far enough right that the whole layer has left the screen.
    const gone = 1 + (CENTRE_X * width * scale) / vw + 0.02;
    const x = vw * (forward + (gone - forward) * exit);

    // Stride rhythm follows distance scrolled, so it rests when scrolling rests.
    const envelope = still ? 0 : ramp(0, 0.08, p) * (1 - exit);
    const phase = p * STRIDES * Math.PI * 2;
    const lift = Math.sin(phase) * envelope;
    const height = width / ASPECT;

    body.style.transform = `${place(x, ground - lift * height * 0.02)} rotate(${-Math.cos(phase) * envelope * 0.35}deg) scale(${scale})`;
    shadow.style.transform = `${place(x, ground)} scale(${scale * (1 - 0.025 * lift)}, ${scale})`;
    sky.style.opacity = String(1 - ramp(0, 0.5, p));
    root.style.visibility = p >= 1 && !still ? 'hidden' : 'visible';
    // Without motion there is no run-off, so the horse fades with the header.
    const fade = still ? 1 - ramp(0.82, 0.98, p) : 1;
    body.style.opacity = String(fade);
    shadow.style.opacity = String(fade * (0.92 - 0.08 * lift));
  }

  /** @param time timeline time; @param dt seconds since the previous frame */
  function update(time: number, dt: number) {
    const p = clamp(time / END);
    const speed = lastP === null || dt <= 0 ? 0 : Math.abs(p - lastP) / dt;
    const target = reduced.matches ? 0 : clamp((speed - 0.015) / 0.35);
    let next = blur + (target - blur) * (1 - Math.exp(-dt * 9));
    if (next < 0.004) next = 0;

    if (next !== blur) {
      blur = next;
      trail.style.opacity = String(blur * 0.7);
      trail.style.transform = `translate3d(${-blur * 2.5}%, 0, 0)`;
    }
    if (dirty || p !== lastP) {
      draw(p);
      dirty = false;
    }
    lastP = p;
  }

  const onPreference = () => {
    dirty = true;
  };

  resize();
  update(0, 0);
  root.classList.add('ready');
  window.addEventListener('resize', resize);
  reduced.addEventListener('change', onPreference);

  return {
    update,
    destroy() {
      window.removeEventListener('resize', resize);
      reduced.removeEventListener('change', onPreference);
      root.classList.remove('ready');
    },
  };
}
