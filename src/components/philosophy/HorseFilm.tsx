'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { FRAME_COUNT, FRAME_HEIGHT, FRAME_WIDTH, frameAt, frameUrl, tiersFor } from './film';
import { PHILOSOPHY_STOPS, STACKED } from './stops';
import styles from './HorsePhilosophy.module.css';

export interface FilmHandle {
  show(frame: number): void;
  canvas: HTMLCanvasElement | null;
}

/* Screens beyond 2× gain nothing visible and cost a great deal. */
const density = () => Math.min(window.devicePixelRatio || 1, 2);
/** How long the frame has to stay put before the sharper copy is fetched. */
const REST_MS = 160;

/** The horse: one canvas showing whichever frame of the clip it is asked for. Never plays itself. */
export const HorseFilm = forwardRef<FilmHandle>(function HorseFilm(_, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<HTMLImageElement[]>([]);
  const sharp = useRef(new Map<number, HTMLImageElement>());
  const tiers = useRef<ReturnType<typeof tiersFor>>({ moving: 1280, resting: null });
  const wanted = useRef(0);
  const drawn = useRef('');
  const rest = useRef(0);

  const ready = (img?: HTMLImageElement) => !!img?.complete && !!img.naturalWidth;

  /* Draw at the screen's own pixels, so the picture is resampled once and well. */
  const draw = (img: HTMLImageElement, key: string) => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const width = Math.min(FRAME_WIDTH, Math.round((parseFloat(el.style.width) || el.clientWidth) * density()));
    const height = Math.round((width * FRAME_HEIGHT) / FRAME_WIDTH);
    if (el.width !== width || el.height !== height) {
      el.width = width;
      el.height = height;
    } else if (key === drawn.current) return;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    drawn.current = key;
  };

  /* The sharp copy if we have it, else the wanted frame, else the closest one that has arrived. */
  const paint = () => {
    const want = wanted.current;
    const best = sharp.current.get(want);
    if (best && ready(best)) return draw(best, `sharp${want}`);
    for (let d = 0; d < FRAME_COUNT; d++) {
      for (const i of [want - d, want + d]) {
        const img = frames.current[i];
        if (ready(img)) return draw(img, `${i}`);
      }
    }
  };

  const sharpen = () => {
    const i = wanted.current;
    const tier = tiers.current.resting;
    if (!tier || sharp.current.has(i)) return;
    const img = new Image();
    img.src = frameUrl(i, tier);
    sharp.current.set(i, img);
    /* Only a few are kept: they are large once decoded. */
    if (sharp.current.size > 8) sharp.current.delete(sharp.current.keys().next().value!);
    img.decode().then(paint, () => sharp.current.delete(i));
  };

  useImperativeHandle(ref, () => ({
    show(frame) {
      if (frame !== wanted.current) {
        wanted.current = frame;
        clearTimeout(rest.current);
        rest.current = window.setTimeout(sharpen, REST_MS);
        /* Have the neighbours decoded before the scroll reaches them. */
        for (const d of [1, 2, 3, -1, -2]) {
          const next = frames.current[frame + d * (window.matchMedia(STACKED).matches ? 2 : 1)];
          if (ready(next)) next.decode().catch(() => {});
        }
      }
      paint();
    },
    get canvas() {
      return canvas.current;
    },
  }));

  useEffect(() => {
    let stopped = false;
    const stacked = window.matchMedia(STACKED).matches;
    /* The same sizing the section uses for the frame, in device pixels. */
    const cssWidth = stacked
      ? (Math.min(window.innerHeight * 0.45, window.innerWidth * 0.76) * 16) / 9
      : (window.innerHeight * 0.88 * 16) / 9;
    tiers.current = tiersFor(cssWidth * density());

    const load = (i: number) =>
      new Promise<void>((done) => {
        if (frames.current[i]) return done();
        const img = new Image();
        img.onload = () => {
          paint();
          done();
        };
        img.onerror = () => done();
        img.src = frameUrl(i, tiers.current.moving);
        frames.current[i] = img;
      });

    /* Coarse first, so the whole clip can be scrubbed early, then the gaps. Phones take every
       other frame; reduced motion only the four stills. */
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = stacked ? 2 : 1;
    const coarse: number[] = still ? PHILOSOPHY_STOPS.map((s) => frameAt(s.at)) : [];
    const fine: number[] = [];
    if (!still) {
      const seen = new Set<number>();
      for (const stride of [16, 8, 4, 2, 1]) {
        if (stride < step) break;
        for (let i = 0; i < FRAME_COUNT; i += stride) {
          if (seen.has(i)) continue;
          seen.add(i);
          (stride >= 8 ? coarse : fine).push(i);
        }
      }
    }
    const run = (queue: number[], lanes: number) => {
      const next = async () => {
        while (!stopped && queue.length) await load(queue.shift()!);
      };
      for (let lane = 0; lane < lanes; lane++) next();
    };

    /* The first frame now (it is the poster) and the coarse set shortly after. The bulk waits
       until the visitor is on the way here, or the page has been quiet for a while. */
    load(still ? coarse[0] : 0);
    const early = window.setTimeout(() => run(coarse, 4), 900);
    let started = false;
    const bulk = () => {
      if (started) return;
      started = true;
      window.removeEventListener('scroll', onScroll);
      run(fine, 6);
    };
    const onScroll = () => {
      if (window.scrollY > (document.documentElement.scrollHeight - window.innerHeight) * 0.15) bulk();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const late = window.setTimeout(bulk, 8000);
    return () => {
      stopped = true;
      clearTimeout(early);
      clearTimeout(late);
      clearTimeout(rest.current);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      className={styles.film}
      width={1280}
      height={720}
      role="img"
      aria-label="A black horse turning, then rearing"
    />
  );
});
