'use client';

import { NAV_ITEMS, navHref } from '../data/content';

/**
 * The one menu, as on the home page. There the scroll timeline shows, moves and colours it.
 * Other pages pin it in the same place (site.css, .siteNav) and mark the page they are.
 */
export function Navigation({ current, className }: { current?: string; className?: string }) {
  return (
    <nav aria-label="Main" className={className}>
      {NAV_ITEMS.map((item) => (
        <a key={item} href={navHref(item)} data-c="" aria-current={current === item ? 'page' : undefined}>
          {item}
        </a>
      ))}
    </nav>
  );
}
