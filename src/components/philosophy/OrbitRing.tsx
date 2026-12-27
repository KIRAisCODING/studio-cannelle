'use client';

import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { PHILOSOPHY_STOPS } from './stops';
import styles from './HorsePhilosophy.module.css';

export interface OrbitHandle {
  /** `at`: position through the stops. `spin`: extra idle turn, radians. */
  draw(at: number, spin: number): void;
}

const QUARTER = Math.PI / 2;
/** Distance from the eye to the middle of the ring, in ring radii. */
const LENS = 4.5;

/**
 * The four names on a cylinder round the horse, letter by letter, so each word curves. The one
 * facing us is large and passes in front; the rest turn small and mirrored behind.
 */
export const OrbitRing = forwardRef<OrbitHandle>(function OrbitRing(_, ref) {
  const root = useRef<HTMLDivElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[][]>(PHILOSOPHY_STOPS.map(() => []));
  /** Each letter's distance from the middle of its word, in pixels. */
  const offsets = useRef<number[][]>([]);
  const last = useRef<[number, number]>([0, 0]);

  const draw = (at: number, spin: number) => {
    const el = root.current;
    if (!el || !offsets.current.length) return;
    last.current = [at, spin];
    const W = el.clientWidth;
    const H = el.clientHeight;
    const narrow = W <= 760;
    const radius = W * (narrow ? 0.5 : 0.34);
    const depthY = H * (narrow ? 0.07 : 0.15);
    const lower = Math.floor(Math.max(0, Math.min(PHILOSOPHY_STOPS.length - 2, at)));
    const t = at - lower;
    const roll =
      ((PHILOSOPHY_STOPS[lower].roll * (1 - t) + PHILOSOPHY_STOPS[lower + 1].roll * t) * Math.PI) / 180;
    const cos = Math.cos(roll);
    const sin = Math.sin(roll);

    letters.current.forEach((word, i) => {
      word.forEach((letter, j) => {
        if (!letter) return;
        const angle = (i - at) * QUARTER + offsets.current[i][j] / radius + spin;
        const facing = Math.cos(angle);
        const scale = (LENS - 1) / (LENS - facing);
        const x = Math.sin(angle) * radius * scale * 1.25;
        const y = facing * depthY;
        /* Narrowing toward the sides and flipping behind is what makes the word curve. */
        const squeeze = Math.sign(facing || 1) * Math.max(0.12, Math.abs(facing));
        letter.style.transform = `translate(-50%, -50%) translate(${x * cos - y * sin}px, ${x * sin + y * cos}px) rotate(${roll}rad) scale(${scale * squeeze}, ${scale})`;
        letter.style.zIndex = facing > 0.25 ? '3' : '1';
        /* Edge-on letters would read as stray marks, so they fade out at the sides. */
        /* Phones have no room for the side and back words. */
        letter.style.opacity = String(
          narrow && facing < 0.6 ? 0 : Math.max(0, Math.min(1, (Math.abs(facing) - 0.4) * 4)) * (facing > 0 ? 1 : 0.6)
        );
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
      {PHILOSOPHY_STOPS.map((stop, i) =>
        [...stop.name.toUpperCase()].map((char, j) => (
          <span
            key={`${stop.name}-${j}`}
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
