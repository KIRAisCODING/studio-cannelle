'use client';

import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { PHILOSOPHY_PROGRESS, PHILOSOPHY_SEEK } from './events';
import { HorseSequence, type HorseRenderer } from './HorseSequence';
import { OrbitRing, type OrbitHandle } from './OrbitRing';
import { PHILOSOPHY_STOPS } from './stops';
import styles from './HorsePhilosophy.module.css';

const LAST = PHILOSOPHY_STOPS.length - 1;
/** Phones and upright tablets get a stable stack. Keep in step with the stylesheet. */
const STACKED = '(max-width: 760px), (max-width: 1100px) and (orientation: portrait)';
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
  const lines = useRef<(HTMLSpanElement | null)[][]>(PHILOSOPHY_STOPS.map(() => []));
  const notes = useRef<(HTMLDivElement | null)[]>([]);
  /** Position on screen, which eases toward the stop asked for. */
  const view = useRef({ at: 0 });
  const target = useRef(0);
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  /** Idle life: the orbit keeps drifting and the type leans after the pointer. */
  const idle = useRef({ time: 0, lean: 0, pointer: 0 });

  /* Each line travels its own arc round the horse as the position leaves its stop. */
  const renderType = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const at = view.current.at;
    const W = el.clientWidth;
    const H = el.clientHeight;
    const stacked = window.matchMedia(STACKED).matches;
    const still = reducedMotion();
    const { time, lean } = idle.current;

    PHILOSOPHY_STOPS.forEach((stop, i) => {
      const d = at - i;
      const opacity = 1 - smooth(Math.abs(d), 0.12, 0.6);
      lines.current[i].forEach((line, j) => {
        if (!line) return;
        line.style.opacity = String(opacity);
        line.style.visibility = opacity ? 'visible' : 'hidden';
        const spec = stop.lines[j];
        if (stacked) {
          line.style.transform = still ? '' : `translateX(${-d * (30 + j * 22)}%)`;
          line.style.fontSize = '';
          return;
        }
        /* Vertical room limits the size on wide, short screens. */
        const size = Math.min(spec.size * W, spec.size * H * 1.7);
        line.style.fontSize = `${size}px`;
        const width = line.offsetWidth;
        const home = spec.x * W - (spec.anchor === 'left' ? 0 : spec.anchor === 'right' ? width : width / 2);
        const angle = still ? 0 : -d * (1.5 + j * 0.28);
        const radius = W * (spec.front ? 0.62 : 0.4);
        const x = home + Math.sin(angle) * radius + (still ? 0 : lean * (spec.front ? 16 : -10));
        const y = spec.y * H - size / 2 + (still ? 0 : Math.sin(time * 0.7 + i * 2 + j) * 3);
        const depth = (Math.cos(angle) - 1) * radius;
        const turn = still ? 0 : angle * 57.3 * 0.8 + (spec.anchor === 'left' ? 7 : spec.anchor === 'right' ? -7 : 0);
        line.style.transform = `translate3d(${x}px, ${y}px, 0) perspective(${W}px) translateZ(${depth}px) rotateY(${turn}deg)`;
      });
      const note = notes.current[i];
      if (note) {
        note.style.opacity = String(opacity);
        note.style.visibility = opacity ? 'visible' : 'hidden';
      }
    });
    orbit.current?.draw(at, still ? 0 : Math.sin(time * 0.35) * 0.09 + lean * 0.12);
  }, []);

  const render = useCallback(() => {
    const at = view.current.at;
    horse.current?.setProgress(at);
    renderType();
    setActive(Math.round(clamp(at)));
  }, [renderType]);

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
      renderType();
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
  }, [choose, render, renderType, turnTo]);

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
        <article key={stop.name} className={styles.stop} aria-hidden={i !== active}>
          <h2 className={styles.statement}>
            {stop.lines.map((line, j) => (
              <span
                key={line.text}
                ref={(node) => {
                  lines.current[i][j] = node;
                }}
                className={`${styles.line} ${line.front ? styles.front : ''} ${line.ink === 'black' ? styles.black : ''}`}
              >
                {line.text}{' '}
              </span>
            ))}
          </h2>
          <div
            ref={(node) => {
              notes.current[i] = node;
            }}
            className={styles.note}
            style={{ '--x': `${stop.note.x * 100}%`, '--y': `${stop.note.y * 100}%` } as CSSProperties}
          >
            <p className={styles.number}>
              {pad(i)} — {stop.name}
            </p>
            <p className={styles.description}>{stop.description}</p>
          </div>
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
