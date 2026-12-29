import type { ReactNode } from 'react';
import { SITE } from '../../config/site';
import { NAV_ITEMS, navHref } from '../../data/content';
import { LegalLinks } from './LegalLinks';
import { SiteCursor } from './SiteCursor';
import { StickyCta } from './StickyCta';
import { Wordmark } from './Wordmark';

/** The frame around every page other than the home story. Plain links: each is a full load. */
export function PageShell({ children, current, sticky = true }: { children: ReactNode; current?: string; sticky?: boolean }) {
  return (
    <div className={`page${sticky ? ' hasSticky' : ''}`}>
      <a className="skip" href="#content">Skip to content</a>
      <Wordmark />
      <nav className="pageNav" aria-label="Main">
        {NAV_ITEMS.map((item) => (
          <a key={item} href={navHref(item)} aria-current={current === item ? 'page' : undefined}>
            {item}
          </a>
        ))}
      </nav>
      <main id="content">{children}</main>
      <footer className="pageFoot">
        <p>
          <a href={`mailto:${SITE.footerEmail}`}>{SITE.footerEmail}</a> · {SITE.address || SITE.city}
        </p>
        <LegalLinks />
      </footer>
      {sticky && <StickyCta />}
      <SiteCursor />
    </div>
  );
}
