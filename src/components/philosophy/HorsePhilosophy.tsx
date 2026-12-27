'use client';

import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { PHILOSOPHY_PROGRESS, PHILOSOPHY_SEEK } from './events';
import { HorseSequence, type HorseRenderer } from './HorseSequence';
import { PHILOSOPHY_STOPS } from './stops';
import styles from './HorsePhilosophy.module.css';

const LAST = PHILOSOPHY_STOPS.length - 1;
const STACKED = '(max-width: 760px), (max-width: 1100px) and (orientation: portrait)';
const clamp = (v: number) => Math.max(0, Math.min(LAST, v));
const pad = (i: number) => String(i + 1).padStart(2, '0');

/**
 * Four philosophy stops around one horse. Scroll, drag, the numbers and the arrow keys all
 * move the same position; the words orbiting the horse turn with it.
 */
export function HorsePhilosophy() {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null);
  const horse = useRef<HorseRenderer>(null);
  const backgrounds = useRef<(HTMLDivElement | null)[]>([]);
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  /** Position on screen, which eases toward the stop asked for. */
  const view = useRef({ at: 0 });
  const target = useRef(0);
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);

  const render = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const at = view.current.at;
    horse.current?.setProgress(at);
    backgrounds.current.forEach((bg, i) => {
      if (bg) bg.style.opacity = String(Math.max(0, Math.min(1, at - i + 1)));
    });

    /* The words ride a tilted ring: nearest in front of the horse, the rest behind it. */
    const narrow = window.matchMedia(STACKED).matches;
    const rx = el.clientWidth * (narrow ? 0.44 : 0.36);
    const ry = el.clientHeight * (narrow ? 0.09 : 0.13);
    words.current.forEach((word, i) => {
      if (!word) return;
      const angle = ((i - at) * Math.PI) / 2;
      const depth = Math.cos(angle);
      const x = Math.sin(angle) * rx;
      const y = depth * ry - x * 0.1;
      const near = (depth + 1) / 2;
      word.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${0.45 + 0.55 * near})`;
      /* Keep the faint words off whichever side the text is on. */
      const behindCopy = x < 0 === (PHILOSOPHY_STOPS[Math.round(at)].side === 'left');
      word.style.opacity = String(depth > 0.35 ? 1 : narrow || (behindCopy && depth > -0.5) ? 0 : 0.07 + 0.14 * near);
      word.style.zIndex = depth > 0.35 ? '3' : '1';
    });

    setActive(Math.round(clamp(at)));
  }, []);

  const turnTo = useCallback(
    (stop: number) => {
      target.current = stop;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        view.current.at = stop;
        render();
        return;
      }
      gsap.to(view.current, {
        at: stop,
        duration: stop === LAST ? 1.7 : 1.15,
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
    const onProgress = (e: Event) => {
      if (drag.current) return;
      const stop = Math.round(clamp((e as CustomEvent<number>).detail));
      if (stop !== target.current) turnTo(stop);
    };
    const onKey = (e: KeyboardEvent) => {
      const el = root.current;
      if (!el || getComputedStyle(el).visibility !== 'visible') return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest?.('input,textarea')) return;
      e.preventDefault();
      choose(target.current + (e.key === 'ArrowRight' ? 1 : -1));
    };
    window.addEventListener(PHILOSOPHY_PROGRESS, onProgress);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', render);
    render();
    const position = view.current;
    return () => {
      window.removeEventListener(PHILOSOPHY_PROGRESS, onProgress);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', render);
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
      aria-label="StudioCannelle philosophy: built on instinct, made to move"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      {PHILOSOPHY_STOPS.map((stop, i) => (
        <div
          key={stop.name}
          ref={(el) => {
            backgrounds.current[i] = el;
          }}
          className={styles.background}
          style={{ background: stop.background, opacity: i ? 0 : 1 }}
        />
      ))}

      <div className={styles.ring} aria-hidden="true">
        {PHILOSOPHY_STOPS.map((stop, i) => (
          <span
            key={stop.name}
            ref={(el) => {
              words.current[i] = el;
            }}
          >
            {stop.name}
          </span>
        ))}
      </div>

      <HorseSequence ref={horse} />

      <div aria-live="polite">
        {PHILOSOPHY_STOPS.map((stop, i) => (
          <article
            key={stop.name}
            className={`${styles.copy} ${stop.side === 'right' ? styles.right : ''} ${i === active ? styles.on : ''}`}
            aria-hidden={i !== active}
          >
            <p className={styles.label}>
              StudioCannelle / Philosophy / {pad(i)} — {stop.name}
            </p>
            <h2 className={styles.headline}>
              {stop.headline.split(' ').map((word, w) => (
                <span key={w} className={styles.clip}>
                  <span style={{ transitionDelay: i === active ? `${0.25 + w * 0.06}s` : '0s' }}>{word}</span>
                </span>
              ))}
            </h2>
            <p className={styles.description}>{stop.description}</p>
            <p className={styles.phrase}>{stop.phrase}</p>
          </article>
        ))}
      </div>

      <p className={styles.motto}>Built on instinct. Made to move.</p>
      <p className={styles.hint} aria-hidden="true">
        ← Drag to rotate →
      </p>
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
