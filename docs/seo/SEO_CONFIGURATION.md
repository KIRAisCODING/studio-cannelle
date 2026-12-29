# SEO configuration

## Canonical URL strategy

`SITE.url` in `src/config/site.ts` is `https://studiocannelle.xyz`, overridden by `NEXT_PUBLIC_SITE_URL`.
**The apex (no `www`) host is the approved canonical (P02-D02).** Canonicals are absolute, per page,
with no query string or trailing slash, so tracking parameters collapse onto one address.
Next.js redirects `/path/` to `/path` with a 308. Leave `NEXT_PUBLIC_SITE_URL` unset on previews.

## Metadata

`src/lib/metadata.ts` (`pageMetadata`) builds title, description, canonical, Open Graph, X card and robots
for every page. It is all in the served HTML. The 404 page sets its own title; Next.js marks it `noindex`.

| Page | Indexed |
| --- | --- |
| `/`, `/work`, `/services`, `/studio`, `/contact` | Yes |
| `/privacy`, `/terms` | Only when `NEXT_PUBLIC_LEGAL_REVIEWED=true` |
| `/thank-you`, 404 | No |

## Sitemap and robots

- `src/app/sitemap.ts`: the indexable pages. Add new public routes to `PAGES`. No `lastmod`, as there is
  no reliable modification date.
- `src/app/robots.ts`: allow all, disallow `/api/`, name the sitemap. This is not access control.

## Preview and staging protection

`next.config.ts` sends `X-Robots-Tag: noindex, nofollow` to common platform preview hosts and to
`staging.`, `preview.` and `dev.` hosts. For a staging server on any other address, build it with
`SITE_NOINDEX=true`. Never set that on production.

## Structured data

`src/lib/structuredData.ts`, printed by `components/site/JsonLd.tsx` on the five indexable pages:
`Organization`, `WebSite`, `WebPage` (or `AboutPage`, `ContactPage`, `CollectionPage`), `BreadcrumbList`
on inner pages, and `Service` entries on `/services`. There is no `LocalBusiness` (no street address),
and no ratings, prices or FAQ, because the site has none.

## Social sharing

`public/og.png` (1200×630) with alt text, site name, locale `en_IN`, `summary_large_image`.
Platforms cache previews, so refresh them after deploying.

## Contact address

`SITE.email` is `contact@studiocannelle.xyz`, overridden by `NEXT_PUBLIC_CONTACT_EMAIL`. It feeds the
pages, footers, legal drafts, mail links and structured data.

## Analytics

Off unless `NEXT_PUBLIC_ANALYTICS_PROVIDER` and `NEXT_PUBLIC_ANALYTICS_ID` are set, and then only after
the visitor accepts. GA4 and Plausible run only on the production hostname (or `www.`). Ad consent stays
denied (`ad_storage`, `ad_user_data`, `ad_personalization`), because visitors are only asked about analytics.

| Event | When | Parameters |
| --- | --- | --- |
| `page_view` | Each page | Address (only `utm_` campaign tags kept from the query), title |
| `cta_click` | A call-to-action button | Button name, page |
| `phone_click`, `email_click` | A `tel:` or `mailto:` link | Page |
| `whatsapp_click`, `instagram_click` | Such a link. **The site has none yet** | Page |
| `portfolio_view` | A project on `/work` is mostly on screen for a second, once per load | Project name |
| `generate_lead` | Once after the server accepts an enquiry; not on reload or direct visit | None |

The code never sends a link's address, a name, an email or a message. GA4's own Enhanced measurement
can collect `mailto:` and form details, so it must be switched off as described in `OWNER_ACTIONS.md`.

## Image loading

`src/lib/whenSettled.ts` holds back the home page's gallop frames and service images until 2.5 s after
load, or the first scroll, touch, key or click. The star is painted and faded by CSS until the scroll
timeline takes it over (`#star:not([data-on])` in `globals.css`).

## Environment behaviour

| Setting | Effect |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Changes the canonical origin |
| `SITE_NOINDEX=true` | Blocks indexing of that build |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | Adds verification meta tags (only if DNS is not used) |

All are read at build time: rebuild after changing one.

## Tests

`npm test` (form validation, link events). `npm run build && npm run test:seo` (what a crawler receives).
