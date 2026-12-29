import type { Metadata } from 'next';
import { Navigation } from '../components/Navigation';
import { BackButton } from '../components/site/BackButton';
import { SiteCursor } from '../components/site/SiteCursor';
import { Wordmark } from '../components/site/Wordmark';

export const metadata: Metadata = {
  title: '404 — Page Not Found | StudioCannelle',
  description: 'This page could not be found. Head back, or return to the StudioCannelle homepage.',
};

export default function NotFound() {
  return (
    <div className="nf">
      {/* The number as scenery: oversized, cropped, the outer digits further back. */}
      <div className="nfBack" aria-hidden="true">
        <span className="side">4</span>
        <span>0</span>
        <span className="side">4</span>
      </div>
      <Wordmark />
      <p className="nfLabel">404 / Error page</p>
      <main className="nfMain">
        <h1>Lost your way?</h1>
        <p>Sorry, we couldn’t find this page. Looks like it took a different turn.</p>
        <BackButton />
        <a className="cta" href="/">Return home</a>
      </main>
      <p className="nfFoot">
        The page you are looking for doesn’t exist, or another error occurred.
      </p>
      <Navigation className="siteNav" />
      <SiteCursor />
    </div>
  );
}
