'use client';

import type { MouseEvent } from 'react';
import { NAV_ITEMS, openMailto } from '../data/content';

export function Navigation() {
  const handleCta = (e: MouseEvent) => {
    e.preventDefault();
    openMailto('Start a collaboration');
  };

  return (
    <>
      <a id="cta" href="#" data-c="" onClick={handleCta}>
        <span>START COLLABORATION</span>
        <span>CONTACT</span>
      </a>
      <nav>
        {NAV_ITEMS.map((item) => (
          <a key={item}>{item}</a>
        ))}
      </nav>
    </>
  );
}
