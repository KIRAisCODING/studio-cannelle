/*
 * Analytics, off until two things are true: a provider and ID are configured, and the visitor has
 * said yes. Nothing is requested from the provider before then, and no personal details are sent.
 */
import { ANALYTICS } from '../config/site';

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

/** One view per page address, however often it is asked. The query string is left off. */
export function trackPage() {
  const path = window.location.pathname;
  if (!on || path === lastPage) return;
  lastPage = path;
  const location = window.location.origin + path;
  if (ANALYTICS.provider === 'plausible') (window as unknown as Win).plausible?.('pageview');
  else track('page_view', { page_location: location, page_title: document.title });
}

export function setAnalytics(allowed: boolean) {
  if (!analyticsConfigured()) return;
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
