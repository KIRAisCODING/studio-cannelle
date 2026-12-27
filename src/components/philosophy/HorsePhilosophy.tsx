'use client';

import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { PHILOSOPHY_PROGRESS, PHILOSOPHY_SEEK } from './events';
import { HorseSequence, type HorseRenderer } from './HorseSequence';
import { OrbitRing, type OrbitHandle } from './OrbitRing';
import { horseOffset, PHILOSOPHY_STOPS, STACKED } from './stops';
import styles from './HorsePhilosophy.module.css';

const LAST = PHILOSOPHY_STOPS.length - 1;
const clamp = (v: number) => Math.max(0, Math.min(LAST, v));
const pad = (i: number) => String(i + 1).padStart(2, '0');
const smooth = (v: number, a: number, b: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Four philosophy stops around one horse. Scroll, drag, the numbers and the arrow keys all move
 * the same position, and horse, orbit and statements turn with it as one.
 */
export function HorsePhilosophy() {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null);
  const horse = useRef<HorseRenderer>(null);
  const orbit = useRef<OrbitHandle>(null);
  const copies = useRef<(HTMLElement | null)[]>([]);
  /** Position on screen, which eases toward the stop asked for. */
  const view = useRef({ at: 0 });
  const target = useRef(0);
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  /** Idle life: the orbit keeps drifting and the camera leans after the pointer. */
  const idle = useRef({ time: 0, lean: 0, pointer: 0 });

  const render = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const at = view.current.at;
    const W = el.clientWidth;
    const H = el.clientHeight;
    const stacked = window.matchMedia(STACKED).matches;
    const still = reducedMotion();
    const { time, lean } = idle.current;
    const offset = stacked ? 0 : horseOffset(at) * W;
    horse.current?.setProgress(at, {
      offset: offset - (still ? 0 : lean * 18),
      light: horseOffset(at) > 0 ? Math.min(1, horseOffset(at) * 12) : Math.max(-1, horseOffset(at) * 12),
    });

    /* The text keeps outside the horse's frame: its column is only as wide as the room left. */
    let clear: DOMRect | null = null;
    const horseHeight = H - el.querySelector<HTMLElement>(`.${styles.horse}`)!.offsetTop;
    PHILOSOPHY_STOPS.forEach((stop, i) => {
      const copy = copies.current[i];
      if (!copy) return;
      const d = at - i;
      const opacity = 1 - smooth(Math.abs(d), 0.12, 0.55);
      copy.style.opacity = String(opacity);
      copy.style.visibility = opacity ? 'visible' : 'hidden';
      copy.style.transform = still ? '' : `translate3d(0, ${(-d * 34).toFixed(1)}px, 0)`;
      if (stacked) {
        copy.style.width = '';
        copy.style.left = copy.style.right = '';
        copy.style.removeProperty('--headline');
      } else {
        const half = (horseHeight * stop.image.width) / stop.image.height / 2;
        const middle = W / 2 + horseOffset(i) * W;
        const room = (stop.side === 'left' ? middle - half : W - middle - half) - W * 0.045 - 28;
        const width = Math.max(200, Math.min(440, room));
        copy.style.width = `${width}px`;
        /* On wide screens the text comes in toward the horse rather than hugging the edge. */
        const inset = `${Math.round(W * 0.045 + Math.max(0, room - width) * 0.6)}px`;
        copy.style.left = stop.side === 'left' ? inset : 'auto';
        copy.style.right = stop.side === 'right' ? inset : 'auto';
        copy.style.setProperty('--headline', `${Math.min(W * 0.03, H * 0.054, width / 7.4)}px`);
      }
      /* Stacked, the orbit has its own band above the text. */
      if (!stacked && Math.abs(d) < 0.5) {
        clear = new DOMRect(copy.offsetLeft, copy.offsetTop, copy.offsetWidth, copy.offsetHeight);
      }
    });
    orbit.current?.draw(at, still ? 0 : Math.sin(time * 0.35) * 0.09 + lean * 0.14, still ? 0 : lean, clear);
    setActive(Math.round(clamp(at)));
  }, []);

  const turnTo = useCallback(
    (stop: number) => {
      target.current = stop;
      if (reducedMotion()) {
        view.current.at = stop;
        render();
        return;
      }
      gsap.to(view.current, {
        at: stop,
        duration: stop === LAST ? 1.8 : 1.35,
        ease: 'power3.inOut',
        overwrite: true,
        onUpdate: render,
      });
    },
    [render]
  );

  /** A choice made here: turn now, and move the page to match. */
  const choose = useCallback(
    (stop: number) => {
      const next = clamp(stop);
      turnTo(next);
      window.dispatchEvent(new CustomEvent(PHILOSOPHY_SEEK, { detail: next }));
    },
    [turnTo]
  );

  useEffect(() => {
    /* The scroll timeline shows and hides the section by its inline visibility. */
    const showing = () => root.current?.style.visibility === 'visible';
    const onProgress = (e: Event) => {
      if (drag.current) return;
      const stop = Math.round(clamp((e as CustomEvent<number>).detail));
      if (stop !== target.current) turnTo(stop);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!showing() || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest?.('input,textarea')) return;
      e.preventDefault();
      choose(target.current + (e.key === 'ArrowRight' ? 1 : -1));
    };
    const tick = (_: number, delta: number) => {
      if (!showing() || reducedMotion()) return;
      const state = idle.current;
      state.time += delta / 1000;
      state.lean += (state.pointer - state.lean) * 0.04;
      render();
    };
    window.addEventListener(PHILOSOPHY_PROGRESS, onProgress);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', render);
    gsap.ticker.add(tick);
    render();
    document.fonts.ready.then(render);
    const position = view.current;
    return () => {
      window.removeEventListener(PHILOSOPHY_PROGRESS, onProgress);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', render);
      gsap.ticker.remove(tick);
      gsap.killTweensOf(position);
    };
  }, [choose, render, turnTo]);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as Element).closest('button')) return;
    gsap.killTweensOf(view.current);
    drag.current = { x: e.clientX, from: view.current.at, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse') idle.current.pointer = e.clientX / e.currentTarget.clientWidth - 0.5;
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6) d.moved = true;
    if (!d.moved) return;
    /* A third of the width turns one stop; pulling left moves forward. */
    view.current.at = clamp(d.from - dx / (e.currentTarget.clientWidth * 0.34));
    render();
  };

  const onPointerEnd = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const travelled = view.current.at - d.from;
    /* A short pull is enough to move on one stop. */
    const step = Math.abs(travelled) > 0.18 ? Math.sign(travelled) * Math.max(1, Math.round(Math.abs(travelled))) : 0;
    if (d.moved) choose(Math.round(d.from) + step);
    else turnTo(target.current);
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
      <OrbitRing ref={orbit} />
      <HorseSequence ref={horse} />

      {PHILOSOPHY_STOPS.map((stop, i) => (
        <article
          key={stop.name}
          ref={(node) => {
            copies.current[i] = node;
          }}
          className={`${styles.copy} ${stop.side === 'right' ? styles.right : ''}`}
          aria-hidden={i !== active}
        >
          <h2 className={styles.headline}>{stop.headline}</h2>
          <p className={styles.description}>{stop.description}</p>
        </article>
      ))}

      <div className={styles.stops} role="group" aria-label="Philosophy stops">
        {PHILOSOPHY_STOPS.map((stop, i) => (
          <button
            key={stop.name}
            type="button"
            data-c=""
            className={i === active ? styles.current : undefined}
            aria-current={i === active ? 'step' : undefined}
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
