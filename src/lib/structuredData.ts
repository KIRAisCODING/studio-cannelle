/*
 * Schema.org data, built only from what the site itself says. No ratings, prices, opening hours or
 * street address: none have been supplied. LocalBusiness is left out for the same reason.
 */
import { SITE } from '../config/site';
import { SERVICES } from '../data/content';

const abs = (path: string) => `${SITE.url}${path}`;
const ORG_ID = abs('/#organization');
const SITE_ID = abs('/#website');

interface Page {
  path: string;
  name: string;
  description: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  /** Short name in the breadcrumb trail. Left out on the home page. */
  crumb?: string;
}

export function pageSchema({ path, name, description, type = 'WebPage', crumb }: Page) {
  const url = abs(path);
  const graph: object[] = [
    {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: SITE.name,
      alternateName: 'Studio Cannelle',
      url: abs('/'),
      logo: abs('/icons/icon-512.png'),
      email: SITE.email,
      slogan: SITE.tagline,
      address: { '@type': 'PostalAddress', addressLocality: 'Mumbai', addressCountry: 'IN' },
    },
    { '@type': 'WebSite', '@id': SITE_ID, name: SITE.name, url: abs('/'), inLanguage: 'en', publisher: { '@id': ORG_ID } },
    {
      '@type': type,
      '@id': `${url}#webpage`,
      url,
      name,
      description,
      inLanguage: 'en',
      isPartOf: { '@id': SITE_ID },
      about: { '@id': ORG_ID },
      ...(crumb ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    },
  ];
  if (crumb)
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
        { '@type': 'ListItem', position: 2, name: crumb, item: url },
      ],
    });
  if (path === '/services')
    graph.push(
      ...SERVICES.map((service) => ({
        '@type': 'Service',
        name: service.title,
        description: service.blurb,
        provider: { '@id': ORG_ID },
      }))
    );
  return { '@context': 'https://schema.org', '@graph': graph };
}
