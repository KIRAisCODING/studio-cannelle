'use client';

import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { PHILOSOPHY_PROGRESS, PHILOSOPHY_SEEK } from './events';
import { frameAt, stopAt } from './film';
import { HorseFilm, type FilmHandle } from './HorseFilm';
import { OrbitRing, type OrbitHandle } from './OrbitRing';
import { PHILOSOPHY_STOPS, STACKED } from './stops';
import styles from './HorsePhilosophy.module.css';

const LAST = PHILOSOPHY_STOPS.length - 1;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pad = (i: number) => String(i + 1).padStart(2, '0');
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * One horse, four statements. The page's scroll position drives the clip; dragging and the
 * numbers move that same position, so nothing can fall out of step.
 */
export function HorsePhilosophy() {
  const [view, setView] = useState({ stop: 0, shown: true });
  const root = useRef<HTMLElement>(null);
  const film = useRef<FilmHandle>(null);
  const orbit = useRef<OrbitHandle>(null);
  const copies = useRef<(HTMLElement | null)[]>([]);
  /** `target` follows the scroll exactly; `at` eases after it so frames never jump. */
  const progress = useRef({ target: 0, at: 0 });
  const travel = useRef<gsap.core.Tween | null>(null);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const idle = useRef({ time: 0, lean: 0, pointer: 0 });

  const render = useCallback(() => {
    const el = root.current;
    const canvas = film.current?.canvas;
    if (!el || !canvas) return;
    const p = progress.current.at;
    const still = reducedMotion();
    const at = stopAt(p);
    const stop = Math.round(at);
    const W = el.clientWidth;
    const H = el.clientHeight;
    const stacked = window.matchMedia(STACKED).matches;
    const { time, lean } = idle.current;

    /* Frame the clip so the horse stays clear of the text: a slow pan as it turns. */
    const header = parseFloat(document.documentElement.style.getPropertyValue('--hdr')) || H * 0.15;
    const height = stacked ? Math.min(H * 0.45, W * 0.76) : H - header * 0.8;
    const width = (height * 16) / 9;
    const margin = W * 0.045;
    const column = clamp(W * 0.26, 240, 420);
    const placeFor = (i: number) => {
      const s = PHILOSOPHY_STOPS[i];
      const [from, to] = s.horse;
      let left: number;
      if (stacked) left = clamp(W / 2 - ((from + to) / 2) * width, W - width, 0);
      else if (s.side === 'right') left = Math.min(0, W - margin - column - 32 - to * width);
      else left = Math.max((W - width) / 2, margin + column + 32 - from * width);
      return { left, centre: left + ((from + to) / 2) * width - W / 2 };
    };
    const lower = Math.floor(clamp(at, 0, LAST - 1));
    const t = clamp(at - lower);
    const a = placeFor(lower);
    const b = placeFor(lower + 1);
    /* Whole device pixels only: a half-pixel offset softens the entire picture. */
    const snap = (v: number) => Math.round(v * window.devicePixelRatio) / window.devicePixelRatio;
    canvas.style.width = `${snap(width)}px`;
    canvas.style.height = `${snap(height)}px`;
    canvas.style.top = `${snap(stacked ? header + H * 0.45 - height : H - height)}px`;
    canvas.style.transform = `translate(${snap(a.left + (b.left - a.left) * t)}px, 0)`;
    film.current!.show(still ? frameAt(PHILOSOPHY_STOPS[stop].at) : frameAt(p));

    const [from, to] = PHILOSOPHY_STOPS[stop].shown;
    const shown = p >= from && p <= to;
    const copy = copies.current[stop];
    const clear =
      !stacked && shown && copy ? new DOMRect(copy.offsetLeft, copy.offsetTop, copy.offsetWidth, copy.offsetHeight) : null;
    orbit.current?.draw(
      at,
      still ? 0 : Math.sin(time * 0.35) * 0.09 + lean * 0.14,
      a.centre + (b.centre - a.centre) * t + (still ? 0 : lean * 30),
      clear
    );
    setView((v) => (v.stop === stop && v.shown === shown ? v : { stop, shown }));
  }, []);

  const seek = useCallback((p: number) => {
    window.dispatchEvent(new CustomEvent(PHILOSOPHY_SEEK, { detail: clamp(p) }));
  }, []);

  /** A number or arrow key: travel through the clip to that stop. */
  const choose = useCallback(
    (stop: number) => {
      const to = PHILOSOPHY_STOPS[clamp(stop, 0, LAST)].at;
      travel.current?.kill();
      if (reducedMotion()) return seek(to);
      const move = { p: progress.current.target };
      travel.current = gsap.to(move, { p: to, duration: 1.4, ease: 'power2.inOut', onUpdate: () => seek(move.p) });
    },
    [seek]
  );

  useEffect(() => {
    /* The scroll timeline shows and hides the section by its inline visibility. */
    const showing = () => root.current?.style.visibility === 'visible';
    const onProgress = (e: Event) => {
      progress.current.target = (e as CustomEvent<number>).detail;
      /* Arriving from outside, start on the right frame rather than winding to it. */
      if (!showing()) progress.current.at = progress.current.target;
    };
    const onKey = (e: KeyboardEvent) => {
      if (!showing() || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest?.('input,textarea')) return;
      e.preventDefault();
      choose(Math.round(stopAt(progress.current.target)) + (e.key === 'ArrowRight' ? 1 : -1));
    };
    /* The visitor's own scrolling always wins over a journey started by a number. */
    const interrupt = () => travel.current?.kill();
    const tick = (_: number, delta: number) => {
      const state = progress.current;
      if (!showing()) {
        state.at = state.target;
        return;
      }
      const gap = state.target - state.at;
      state.at = Math.abs(gap) < 0.0005 ? state.target : state.at + gap * Math.min(1, delta / 90);
      const life = idle.current;
      life.time += delta / 1000;
      life.lean += (life.pointer - life.lean) * 0.04;
      render();
    };
    window.addEventListener(PHILOSOPHY_PROGRESS, onProgress);
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchstart', interrupt, { passive: true });
    window.addEventListener('resize', render);
    gsap.ticker.add(tick);
    render();
    return () => {
      window.removeEventListener(PHILOSOPHY_PROGRESS, onProgress);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchstart', interrupt);
      window.removeEventListener('resize', render);
      gsap.ticker.remove(tick);
      travel.current?.kill();
    };
  }, [choose, render]);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as Element).closest('button')) return;
    travel.current?.kill();
    drag.current = { x: e.clientX, from: progress.current.target };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse') idle.current.pointer = e.clientX / e.currentTarget.clientWidth - 0.5;
    const d = drag.current;
    if (!d || Math.abs(e.clientX - d.x) < 4) return;
    /* Pulling left turns forward; a width and a quarter covers the whole clip. */
    seek(d.from - (e.clientX - d.x) / (e.currentTarget.clientWidth * 1.25));
  };

  /* Letting go simply leaves the clip where it is. */
  const onPointerEnd = () => {
    drag.current = null;
  };

  return (
    <section
      ref={root}
      className={`sec ${styles.root}`}
      id="phil"
      data-c="DRAG"
      aria-label="StudioCannelle philosophy"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      {/* The same label treatment as Process. */}
      <div className="h2">PHILOSOPHY</div>
      <OrbitRing ref={orbit} />
      <HorseFilm ref={film} />

      {PHILOSOPHY_STOPS.map((stop, i) => {
        const on = view.stop === i && view.shown;
        return (
          <article
            key={stop.name}
            ref={(node) => {
              copies.current[i] = node;
            }}
            className={`${styles.copy} ${stop.side === 'right' ? styles.right : ''} ${on ? styles.on : ''}`}
            aria-hidden={!on}
          >
            <h2 className={styles.headline}>{stop.headline}</h2>
            <p className={styles.description}>{stop.description}</p>
          </article>
        );
      })}

      <div className={styles.stops} role="group" aria-label="Philosophy stops">
        {PHILOSOPHY_STOPS.map((stop, i) => (
          <button
            key={stop.name}
            type="button"
            data-c=""
            className={i === view.stop ? styles.current : undefined}
            aria-current={i === view.stop ? 'step' : undefined}
            aria-label={`${pad(i)} ${stop.name}`}
            onClick={() => choose(i)}
          >
            {pad(i)}
          </button>
        ))}
      </div>
    </section>
  );
}
