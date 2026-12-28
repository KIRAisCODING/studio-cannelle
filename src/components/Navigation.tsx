'use client';

import { NAV_ITEMS, navHref } from '../data/content';

export function Navigation() {
  return (
    <nav aria-label="Main">
      {NAV_ITEMS.map((item) => (
        <a key={item} href={navHref(item)} data-c="">
          {item}
        </a>
      ))}
    </nav>
  );
}
