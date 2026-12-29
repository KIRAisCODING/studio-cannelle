/*
 * Everything that changes between development and production lives here, read from environment
 * variables (see .env.example). Nothing is invented: a value that has not been supplied stays
 * empty, and whatever depends on it is left out or clearly marked.
 *
 * NEXT_PUBLIC_ values are written into the build, so rebuild after changing one.
 */

const clean = (v: string | undefined) => (v ?? '').trim();

export const SITE = {
  name: 'StudioCannelle',
  tagline: 'We add spice to your brand.',
  /** Production origin, e.g. https://example.com. Empty until there is a real domain. */
  url: clean(process.env.NEXT_PUBLIC_SITE_URL).replace(/\/+$/, ''),
  /** Shown publicly, and used for the send-by-email fallback. */
  email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL) || 'studio@cannelle.xyz',
  /** Shown in the footers only. */
  footerEmail: 'contact@studiocannelle.xyz',
  /** The city the header already shows. It is not a postal address. */
  city: 'Mumbai, India',
  /** A real or approved postal address. Empty: none is shown. */
  address: clean(process.env.NEXT_PUBLIC_STUDIO_ADDRESS),
};

export const ANALYTICS = {
  /** 'ga4', 'plausible', 'debug' (records events in the page, sends nothing) or empty. */
  provider: clean(process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER),
  /** GA4 measurement ID, or the Plausible site domain. */
  id: clean(process.env.NEXT_PUBLIC_ANALYTICS_ID),
  /** Turn on only if marketing or advertising tags are ever added. */
  marketing: false,
};

const todo = (v: string | undefined, label: string) => clean(v) || `[TO BE CONFIRMED: ${label}]`;

/** Used by the Privacy Policy and Terms drafts. Read on the server only. */
export const LEGAL = {
  /** Set to "true" only after a lawyer has approved both documents. */
  reviewed: clean(process.env.NEXT_PUBLIC_LEGAL_REVIEWED) === 'true',
  entity: todo(process.env.LEGAL_ENTITY_NAME, 'legal business name and type'),
  address: todo(process.env.NEXT_PUBLIC_STUDIO_ADDRESS, 'registered or correspondence address'),
  jurisdiction: todo(process.env.LEGAL_JURISDICTION, 'governing law and courts'),
  retention: todo(process.env.LEGAL_RETENTION, 'how long enquiries are kept'),
  hosting: todo(process.env.LEGAL_HOSTING_PROVIDER, 'hosting provider and server location'),
  mailProvider: todo(process.env.LEGAL_FORM_PROVIDER, 'service that delivers the enquiry form'),
  effective: todo(process.env.LEGAL_EFFECTIVE_DATE, 'effective date'),
};
