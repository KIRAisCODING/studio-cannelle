import type { ReactNode } from 'react';
import { SITE } from '../../config/site';
import { Navigation } from '../Navigation';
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
      <Navigation current={current} className="siteNav" />
      <main id="content">{children}</main>
      <footer className="pageFoot">
        <p>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a> · {SITE.address || SITE.city}
        </p>
        <LegalLinks />
      </footer>
      {sticky && <StickyCta />}
      <SiteCursor />
    </div>
  );
}
