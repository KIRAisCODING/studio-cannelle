'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';

/** The home page's round cursor, for the other pages. Mouse screens only. */
export function SiteCursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dot.current;
    if (!el || !window.matchMedia('(pointer:fine)').matches) return;
    const quick = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.25;
    const x = gsap.quickTo(el, 'x', { duration: quick, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: quick, ease: 'power3' });
    const move = (e: MouseEvent) => {
      el.style.opacity = '1';
      x(e.clientX);
      y(e.clientY);
      /* Over the menu it stays as it is, as on the home page. */
      const at = e.target as Element;
      el.classList.toggle('over', !at.closest?.('nav') && !!at.closest?.('a,button,input,textarea,label'));
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  return <div ref={dot} className="siteCursor" aria-hidden="true" />;
}
