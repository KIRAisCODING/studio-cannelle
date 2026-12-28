'use client';

import { NAV_ITEMS } from '../data/content';

export function Navigation() {
  return (
    <nav>
      {NAV_ITEMS.map((item) => (
        <a key={item}>{item}</a>
      ))}
    </nav>
  );
}
