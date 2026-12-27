'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { FRAME_COUNT, FRAME_HEIGHT, FRAME_WIDTH, frameAt, frameUrl } from './film';
import { PHILOSOPHY_STOPS, STACKED } from './stops';
import styles from './HorsePhilosophy.module.css';

export interface FilmHandle {
  show(frame: number): void;
  canvas: HTMLCanvasElement | null;
}

/** The horse: one canvas showing whichever frame of the clip it is asked for. Never plays itself. */
export const HorseFilm = forwardRef<FilmHandle>(function HorseFilm(_, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<HTMLImageElement[]>([]);
  const wanted = useRef(0);
  const drawn = useRef(-1);

  /* The wanted frame, or the closest one that has arrived. */
  const paint = () => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    for (let d = 0; d < FRAME_COUNT; d++) {
      for (const i of [wanted.current - d, wanted.current + d]) {
        const img = frames.current[i];
        if (!img?.complete || !img.naturalWidth) continue;
        if (i !== drawn.current) {
          ctx.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
          ctx.drawImage(img, 0, 0);
          drawn.current = i;
        }
        return;
      }
    }
  };

  useImperativeHandle(ref, () => ({
    show(frame) {
      wanted.current = frame;
      paint();
    },
    get canvas() {
      return canvas.current;
    },
  }));

  useEffect(() => {
    let stopped = false;
    const load = (i: number) =>
      new Promise<void>((done) => {
        if (frames.current[i]) return done();
        const img = new Image();
        img.onload = () => {
          paint();
          done();
        };
        img.onerror = () => done();
        img.src = frameUrl(i);
        frames.current[i] = img;
      });

    /* Coarse first, so the whole clip can be scrubbed early, then the gaps. Phones take every
       other frame; reduced motion only the four stills. */
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = window.matchMedia(STACKED).matches ? 2 : 1;
    const order: number[] = still ? PHILOSOPHY_STOPS.map((s) => frameAt(s.at)) : [0];
    if (!still) {
      for (const stride of [16, 8, 4, 2, 1]) {
        if (stride < step) break;
        for (let i = 0; i < FRAME_COUNT; i += stride) if (!order.includes(i)) order.push(i);
      }
    }
    const next = async () => {
      while (!stopped && order.length) await load(order.shift()!);
    };
    /* The first frame now (it is the poster); the rest once the page has had its own turn. */
    load(order.shift()!);
    const begin = window.setTimeout(() => {
      for (let lane = 0; lane < 6; lane++) next();
    }, 900);
    return () => {
      stopped = true;
      clearTimeout(begin);
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      className={styles.film}
      width={FRAME_WIDTH}
      height={FRAME_HEIGHT}
      role="img"
      aria-label="A black horse turning, then rearing"
    />
  );
});
