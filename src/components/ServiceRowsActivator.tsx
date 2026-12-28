'use client';

import { useEffect } from 'react';

/** How far down the screen a row's top must rise to take over. */
const LINE = 0.6;

/**
 * Gives each row on /services its hover treatment as the page is scrolled to it, one at a time,
 * and hands it back going up. A mouse over a row takes precedence, so the two never compete.
 */
export function ServiceRowsActivator() {
  useEffect(() => {
    const rows = Array.from(document.querySelectorAll<HTMLElement>('.svcp li'));
    let hovered: HTMLElement | null = null;
    let frame = 0;

    const apply = () => {
      frame = 0;
      const height = window.innerHeight;
      const left = document.documentElement.scrollHeight - height - window.scrollY;
      /* Near the end the line slides down, or the last rows could never reach it. */
      const line = height * LINE + Math.max(0, height * (1 - LINE) - left);
      let current: HTMLElement | null = null;
      if (window.scrollY > 10) {
        for (const row of rows) {
          const box = row.getBoundingClientRect();
          if (box.top < line && box.bottom > 0) current = row;
        }
      }
      const on = hovered ?? current;
      rows.forEach((row) => row.classList.toggle('on', row === on));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const enter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      hovered = e.currentTarget as HTMLElement;
      apply();
    };
    const leave = () => {
      hovered = null;
      apply();
    };
    rows.forEach((row) => {
      row.addEventListener('pointerenter', enter);
      row.addEventListener('pointerleave', leave);
    });
    /* A wheel scroll under a resting mouse hands control back to the scroll position. */
    window.addEventListener('wheel', leave, { passive: true });
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    apply();
    return () => {
      cancelAnimationFrame(frame);
      rows.forEach((row) => {
        row.removeEventListener('pointerenter', enter);
        row.removeEventListener('pointerleave', leave);
      });
      window.removeEventListener('wheel', leave);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  return null;
}
