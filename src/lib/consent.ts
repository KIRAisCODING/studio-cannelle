/* The visitor's cookie choice, kept in their own browser. */

export interface Consent {
  analytics: boolean;
  marketing: boolean;
}

const KEY = 'sc-consent';
/** Raise when the categories change, so everyone is asked again. */
const VERSION = 1;
/** A choice is asked for again after six months. */
const LASTS_MS = 182 * 24 * 60 * 60 * 1000;

export const CONSENT_CHANGED = 'studio:consent';
export const CONSENT_OPEN = 'studio:consent-open';

export function readConsent(): Consent | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!saved || saved.v !== VERSION || Date.now() - saved.at > LASTS_MS) return null;
    return { analytics: saved.analytics === true, marketing: saved.marketing === true };
  } catch {
    return null;
  }
}

export function saveConsent(consent: Consent) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, at: Date.now(), ...consent }));
  } catch {
    /* Storage blocked: the choice holds for this page only. */
  }
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_CHANGED, { detail: consent }));
}
