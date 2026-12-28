import type { MetadataRoute } from 'next';
import { SITE } from '../config/site';

export default function robots(): MetadataRoute.Robots {
  return {
    /* Only the form's endpoint is closed. Thank-you stays crawlable so its noindex can be read. */
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    ...(SITE.url ? { sitemap: `${SITE.url}/sitemap.xml` } : {}),
  };
}
