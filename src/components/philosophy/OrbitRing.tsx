'use client';

import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { PHILOSOPHY_STOPS, STACKED } from './stops';
import styles from './HorsePhilosophy.module.css';

export interface OrbitHandle {
  /** `at`: position through the stops. `spin`: extra idle turn, radians. */
  /** `clear` is the text's box, in the ring's own pixels, which no title may enter. */
  draw(at: number, spin: number, centre: number, clear: DOMRect | null): void;
}

const QUARTER = Math.PI / 2;
/** Distance from the eye to the middle of the ring, in ring radii. */
const LENS = 2.8;
const TITLES = PHILOSOPHY_STOPS.map((stop, i) => [`0${i + 1}`, ...stop.name.toUpperCase()]);

/**
 * The four numbered titles on a ring round the horse. The one facing us is largest and passes
 * in front; the others turn smaller and softer at the sides and behind.
 */
export const OrbitRing = forwardRef<OrbitHandle>(function OrbitRing(_, ref) {
  const root = useRef<HTMLDivElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[][]>(PHILOSOPHY_STOPS.map(() => []));
  /** Each letter's distance from the middle of its word, in pixels. */
  const offsets = useRef<number[][]>([]);
  const last = useRef<Parameters<OrbitHandle['draw']>>([0, 0, 0, null]);

  const draw: OrbitHandle['draw'] = (at, spin, centre, clear) => {
    const el = root.current;
    if (!el || !offsets.current.length) return;
    last.current = [at, spin, centre, clear];
    const W = el.clientWidth;
    const H = el.clientHeight;
    const narrow = window.matchMedia(STACKED).matches;
    const radius = W * (narrow ? 0.34 : 0.24);
    const depthY = H * (narrow ? 0.04 : 0.11);
    const lower = Math.floor(Math.max(0, Math.min(PHILOSOPHY_STOPS.length - 2, at)));
    const t = at - lower;
    const roll =
      ((PHILOSOPHY_STOPS[lower].roll * (1 - t) + PHILOSOPHY_STOPS[lower + 1].roll * t) * Math.PI) / 180;
    const cos = Math.cos(roll);
    const sin = Math.sin(roll);

    letters.current.forEach((word, i) => {
      /* Each title travels the ring as one label, so it stays readable at the sides. */
      const angle = (i - at) * QUARTER + spin;
      const facing = Math.cos(angle);
      const scale = (LENS - 1) / (LENS - facing);
      /* Decided per title, so a word is never left half showing beside the text. */
      const half = (word.reduce((sum, l) => sum + (l?.offsetWidth ?? 0), 0) / 2) * scale;
      const midX = W / 2 + Math.sin(angle) * radius * scale * cos - facing * depthY * sin + centre;
      const midY = (word[0]?.offsetTop ?? 0) + Math.sin(angle) * radius * scale * sin + facing * depthY * cos;
      const onText =
        !!clear && midX + half > clear.left - 24 && midX - half < clear.right + 24 && midY > clear.top - 40 && midY < clear.bottom + 40;
      word.forEach((letter, j) => {
        if (!letter) return;
        const offset = offsets.current[i][j];
        /* The letters follow the ring's curve, turning away toward the ends of the word. */
        const turn = Math.max(0.72, Math.cos(offset / radius));
        const x = Math.sin(angle) * radius * scale + offset * scale;
        const y = facing * depthY + (facing * offset * offset) / (-6 * radius);
        const px = x * cos - y * sin + centre;
        const py = x * sin + y * cos;
        letter.style.transform = `translate(-50%, -50%) translate(${px}px, ${py}px) rotate(${roll}rad) scale(${scale * turn}, ${scale})`;
        /* Near titles pass in front of the horse, far ones behind it. */
        letter.style.zIndex = facing > 0.25 ? '3' : '1';

        /* Phones have room for the near title only. */
        letter.style.opacity = String(onText || (narrow && facing < 0.6) ? 0 : 0.75 + 0.25 * Math.max(0, facing));
        /* Depth of field: what is farther from the camera is softer. */
        letter.style.filter = facing < 0.5 ? `blur(${((0.5 - facing) * 0.8).toFixed(1)}px)` : 'none';
      });
    });
  };

  useImperativeHandle(ref, () => ({ draw }));

  useLayoutEffect(() => {
    const measure = () => {
      offsets.current = letters.current.map((word) => {
        const widths = word.map((l) => l?.offsetWidth ?? 0);
        const total = widths.reduce((a, b) => a + b, 0);
        let run = -total / 2;
        return widths.map((w) => (run += w) - w / 2);
      });
      draw(...last.current);
    };
    measure();
    document.fonts.ready.then(measure);
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <div ref={root} className={styles.ring} aria-hidden="true">
      {TITLES.map((title, i) =>
        title.map((char, j) => (
          <span
            key={`${i}-${j}`}
            className={j === 0 ? styles.index : undefined}
            ref={(node) => {
              letters.current[i][j] = node;
            }}
          >
            {char}
          </span>
        ))
      )}
    </div>
  );
});
