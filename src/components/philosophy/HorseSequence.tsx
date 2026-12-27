'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { PHILOSOPHY_STOPS } from './stops';
import styles from './HorsePhilosophy.module.css';

/** Where the camera has the horse: pixels off centre, and how far the light falls sideways (-1 to 1). */
export interface HorseView {
  offset: number;
  light: number;
}

/** What the section needs from a horse. A 3D model can replace the photographs by providing it. */
export interface HorseRenderer {
  /** 0 to 3: whole numbers are the four poses, fractions are the turn between two. */
  setProgress(progress: number, view: HorseView): void;
}

const smooth = (v: number, a: number, b: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const HorseSequence = forwardRef<HorseRenderer>(function HorseSequence(_, ref) {
  const poses = useRef<(HTMLImageElement | null)[]>([]);

  useImperativeHandle(ref, () => ({
    setProgress(progress, { offset, light }) {
      poses.current.forEach((pose, i) => {
        if (!pose) return;
        /* How far this pose is from facing us: negative = still to come. */
        const d = progress - i;
        const far = Math.min(1, Math.abs(d));
        const opacity = 1 - smooth(far, 0.2, 0.75);
        /* The last pose rises into frame instead of sliding round. */
        const rising = i === PHILOSOPHY_STOPS.length - 1 && d < 0;
        const x = rising ? 0 : -d * 24;
        const y = rising ? far * 16 : 0;
        const scale = rising ? 1 + far * 0.08 : 1 - far * 0.06;
        pose.style.opacity = String(opacity);
        pose.style.visibility = opacity ? 'visible' : 'hidden';
        /* A few degrees only, and none at rest, so the photograph is never distorted. */
        const turn = Math.max(-1, Math.min(1, d)) * -9;
        pose.style.transform = `translate3d(calc(${x - 50}% + ${offset.toFixed(1)}px), ${y}%, 0) perspective(1800px) rotateY(${turn.toFixed(2)}deg) scale(${scale})`;
        /* A soft shadow thrown onto the red lifts the horse off the backdrop. */
        const shadow = `drop-shadow(${Math.round(light * 34)}px 22px 34px rgba(0,0,0,.34))`;
        pose.style.filter = far > 0.01 && opacity ? `${shadow} blur(${(far * 9).toFixed(1)}px)` : shadow;
      });
    },
  }));

  return (
    <div className={styles.horse}>
      {PHILOSOPHY_STOPS.map((stop, i) => (
        <img
          key={stop.name}
          ref={(el) => {
            poses.current[i] = el;
          }}
          src={stop.image.src}
          width={stop.image.width}
          height={stop.image.height}
          alt={stop.image.alt}
          draggable={false}
          decoding="async"
          style={{ opacity: i ? 0 : 1 }}
        />
      ))}
    </div>
  );
});
