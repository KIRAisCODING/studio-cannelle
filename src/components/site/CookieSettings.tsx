'use client';

import { CONSENT_OPEN } from '../../lib/consent';

/** Lets a visitor change or withdraw their choice at any time. */
export function CookieSettings() {
  return (
    <button type="button" className="linklike" data-c="" onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN))}>
      Cookie preferences
    </button>
  );
}
