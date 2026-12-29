import type { MetadataRoute } from 'next';
import { LEGAL, SITE } from '../config/site';

/** Public, indexable pages. Add new routes here. The legal drafts join once reviewed. */
const PAGES = ['', '/work', '/services', '/studio', '/contact'];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = LEGAL.reviewed ? [...PAGES, '/privacy', '/terms'] : PAGES;
  return pages.map((path) => ({ url: `${SITE.url}${path || '/'}` }));
}
