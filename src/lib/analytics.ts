/*
 * Analytics, off until two things are true: a provider and ID are configured, and the visitor has
 * said yes. Nothing is requested from the provider before then, and no personal details are sent.
 */
import { ANALYTICS, SITE } from '../config/site';
import { campaignUrl } from './campaignUrl';

type Props = Record<string, string>;
type Win = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  plausible?: ((event: string, options?: { props?: Props }) => void) & { q?: unknown[] };
  __scEvents?: { name: string; props: Props }[];
  [key: `ga-disable-${string}`]: boolean;
};

export const analyticsConfigured = () =>
  ANALYTICS.provider === 'debug' || (['ga4', 'plausible'].includes(ANALYTICS.provider) && !!ANALYTICS.id);

/** Set in the visitor's tab by a successful enquiry, spent by the thank-you page. */
export const LEAD_MARK = 'sc-lead';

let on = false;
let loaded = false;
let lastPage = '';

const addScript = (src: string, attrs: Record<string, string> = {}) => {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  Object.entries(attrs).forEach(([k, v]) => script.setAttribute(k, v));
  document.head.appendChild(script);
};

export function track(name: string, props: Props = {}) {
  if (!on) return;
  const w = window as unknown as Win;
  if (ANALYTICS.provider === 'ga4') w.gtag?.('event', name, props);
  else if (ANALYTICS.provider === 'plausible') w.plausible?.(name, { props });
  else (w.__scEvents ??= []).push({ name, props });
}

const address = () => campaignUrl(window.location.origin, window.location.pathname, window.location.search);

/** One view per page path, however often it is asked. Only campaign tags are kept from the query. */
export function trackPage() {
  const path = window.location.pathname;
  if (!on || path === lastPage) return;
  lastPage = path;
  const location = address();
  if (ANALYTICS.provider === 'plausible') (window as unknown as Win).plausible?.('pageview');
  else if (ANALYTICS.provider === 'ga4') (window as unknown as Win).gtag?.('set', { page_location: location });
  if (ANALYTICS.provider !== 'plausible') track('page_view', { page_location: location, page_title: document.title });
}

/** Visits to localhost, staging and previews are never sent to a real analytics account. */
const onLiveSite = () => {
  const bare = (host: string) => host.replace(/^www\./, '');
  return ANALYTICS.provider === 'debug' || bare(window.location.hostname) === bare(new URL(SITE.url).hostname);
};

export function setAnalytics(allowed: boolean) {
  if (!analyticsConfigured() || !onLiveSite()) return;
  const w = window as unknown as Win;
  on = allowed;
  if (ANALYTICS.provider === 'ga4') w[`ga-disable-${ANALYTICS.id}`] = !allowed;
  if (!allowed) {
    lastPage = '';
    /* Withdrawing consent also removes the cookies Google Analytics had set. */
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (!name.startsWith('_ga')) continue;
      const host = window.location.hostname.split('.');
      for (let i = 0; i < host.length; i++)
        document.cookie = `${name}=; Max-Age=0; path=/; domain=.${host.slice(i).join('.')}`;
      document.cookie = `${name}=; Max-Age=0; path=/`;
    }
    return;
  }
  if (!loaded) {
    loaded = true;
    if (ANALYTICS.provider === 'ga4') {
      w.dataLayer = w.dataLayer ?? [];
      w.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer!.push(arguments);
      };
      /*
       * These must come before 'js'. The Google tag can send a page view of its own as soon as it
       * reads 'js', before 'config' is seen. Addresses keep their campaign tags and nothing else
       * from the query string.
       */
      const page_referrer = document.referrer.split(/[?#]/)[0];
      /* Analytics only: the visitor was not asked about advertising, so it stays denied. */
      w.gtag('consent', 'default', {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
      w.gtag('set', {
        send_page_view: false,
        page_location: address(),
        ...(page_referrer && { page_referrer }),
      });
      w.gtag('js', new Date());
      w.gtag('config', ANALYTICS.id, { send_page_view: false });
      addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ANALYTICS.id)}`);
    } else if (ANALYTICS.provider === 'plausible') {
      const queue = (...args: unknown[]) => void (queue.q ??= [] as unknown[]).push(args);
      queue.q = [] as unknown[];
      w.plausible = w.plausible ?? queue;
      addScript('https://plausible.io/js/script.manual.js', { 'data-domain': ANALYTICS.id });
    }
  }
  trackPage();
}
