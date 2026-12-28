import { CookieSettings } from './CookieSettings';

export function LegalLinks() {
  return (
    <p className="legalLinks">
      <a href="/privacy" data-c="">Privacy</a>
      <a href="/terms" data-c="">Terms</a>
      <CookieSettings />
    </p>
  );
}
