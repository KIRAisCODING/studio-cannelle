'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ANALYTICS } from '../../config/site';
import { analyticsConfigured, setAnalytics, track, trackPage } from '../../lib/analytics';
import { linkEvent } from '../../lib/linkEvents';
import { CONSENT_OPEN, readConsent, saveConsent, type Consent } from '../../lib/consent';

const NONE: Consent = { analytics: false, marketing: false };

/** The cookie banner and preferences panel, and the one place analytics is switched on or off. */
export function CookieConsent() {
  const [view, setView] = useState<'closed' | 'banner' | 'panel'>('closed');
  /* What is ticked in the panel. Optional categories start unticked. */
  const [draft, setDraft] = useState<Consent>(NONE);
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();

  useEffect(() => {
    const saved = readConsent();
    if (saved) setAnalytics(saved.analytics);
    else setView('banner');

    const open = () => {
      setDraft(readConsent() ?? NONE);
      setView('panel');
    };
    /* Calls to action are counted by their data-cta name, contact links by their kind. */
    const click = (e: MouseEvent) => {
      const target = e.target as Element;
      const page = window.location.pathname;
      const cta = target.closest?.<HTMLElement>('[data-cta]');
      if (cta) track('cta_click', { cta: cta.dataset.cta!, page });
      const event = linkEvent(target.closest?.('a')?.getAttribute('href') ?? '');
      if (event) track(event, { page });
    };
    window.addEventListener(CONSENT_OPEN, open);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener(CONSENT_OPEN, open);
      document.removeEventListener('click', click, true);
    };
  }, []);

  useEffect(() => trackPage(), [path]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (view === 'panel' && !el.open) el.showModal();
    if (view !== 'panel' && el.open) el.close();
  }, [view]);

  const choose = (consent: Consent) => {
    saveConsent(consent);
    setAnalytics(consent.analytics);
    setView('closed');
  };
  const all = { analytics: true, marketing: ANALYTICS.marketing };

  return (
    <>
      {view === 'banner' && (
        <section className="cookie" aria-label="Cookie consent">
          <p>
            <strong>A pinch of cookies?</strong> Necessary ones keep the site working. Analytics only
            runs if you say yes. <a href="/privacy">Privacy Policy</a>
          </p>
          <div className="choices">
            <button type="button" onClick={() => choose(all)}>Accept all</button>
            <button type="button" onClick={() => choose(NONE)}>Reject non-essential</button>
          </div>
          <button type="button" className="manage" onClick={() => { setDraft(NONE); setView('panel'); }}>
            Manage preferences
          </button>
        </section>
      )}
      <dialog
        ref={dialog}
        className="cookiePanel"
        aria-labelledby="cookie-title"
        onClose={() => setView((v) => (v === 'panel' ? (readConsent() ? 'closed' : 'banner') : v))}
      >
        <h2 id="cookie-title">Cookie preferences</h2>
        <label>
          <input type="checkbox" checked disabled />
          <span>
            <strong>Strictly necessary</strong> (always on) Remembers this choice, and shows your
            thank-you page after an enquiry.
          </span>
        </label>
        <label>
          <input type="checkbox" checked={draft.analytics} onChange={(e) => setDraft({ ...draft, analytics: e.target.checked })} />
          <span>
            <strong>Analytics</strong> Which pages are visited and which buttons are used, without your
            name or enquiry.{analyticsConfigured() ? '' : ' No analytics tool is connected yet.'}
          </span>
        </label>
        {ANALYTICS.marketing && (
          <label>
            <input type="checkbox" checked={draft.marketing} onChange={(e) => setDraft({ ...draft, marketing: e.target.checked })} />
            <span>
              <strong>Marketing</strong> Measures our advertising.
            </span>
          </label>
        )}
        <div className="choices">
          <button type="button" onClick={() => choose(draft)}>Save choices</button>
          <button type="button" onClick={() => choose(all)}>Accept all</button>
          <button type="button" onClick={() => choose(NONE)}>Reject non-essential</button>
        </div>
        <p className="more">
          <a href="/privacy">Privacy Policy</a>
          <button type="button" className="manage" onClick={() => dialog.current?.close()}>Close</button>
        </p>
      </dialog>
    </>
  );
}
