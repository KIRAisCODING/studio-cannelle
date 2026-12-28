'use client';

import type { MouseEvent } from 'react';

/** Goes back where there is somewhere to go back to; otherwise, and without scripts, home. */
export function BackButton() {
  const back = (e: MouseEvent) => {
    if (window.history.length <= 1) return;
    e.preventDefault();
    window.history.back();
  };
  return (
    <a className="scrawl" href="/" onClick={back}>
      Go back <span aria-hidden="true">↗</span>
      <svg viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true">
        <path d="M3 17C48 9 118 5 217 7M22 21C80 14 142 12 196 14" />
      </svg>
    </a>
  );
}
