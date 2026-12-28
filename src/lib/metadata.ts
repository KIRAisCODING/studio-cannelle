import type { Metadata } from 'next';
import { SITE } from '../config/site';

export const OG_IMAGE = {
  url: '/og.png',
  width: 1200,
  height: 630,
  alt: 'StudioCannelle wordmark with its chrome star on red, above the line “We add spice to your brand”',
};

interface PageMeta {
  title: string;
  description: string;
  path: string;
  /** A page's own sharing picture, where it has one. */
  image?: typeof OG_IMAGE;
  noindex?: boolean;
}

/** One place for titles, descriptions, canonical and social tags, so no page can half-do them. */
export function pageMetadata({ title, description, path, image = OG_IMAGE, noindex }: PageMeta): Metadata {
  return {
    title,
    description,
    /* A canonical address only once there is a real domain to build it from. */
    ...(SITE.url ? { alternates: { canonical: path } } : {}),
    openGraph: {
      type: 'website',
      siteName: SITE.name,
      locale: 'en_IN',
      title,
      description,
      ...(SITE.url ? { url: path } : {}),
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
