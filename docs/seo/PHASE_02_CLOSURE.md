# Phase 02 closure report, revision 2 (29 December 2026)

**Status: remediation done and verified locally; not ready to close.** Owner actions are outstanding,
mobile LCP is still slightly above 2.5 s on three pages, and Firefox is untested. Nothing was
deployed, committed or pushed, and no Cloudflare or account setting was changed.

## Approved decisions

| Decision | Local | Live |
| --- | --- | --- |
| D01 Public email | Done everywhere | **Not operational**: routing and delivery untested |
| D02 Apex canonical | Done | Deploy, then redirects (needs approval) |
| D03 White "Explore our work" text | Done | Deploy |
| D04 Preserve design and animation | Screenshots match; intro fade kept | Deploy |
| D05 GA4 preparation | Done, not activated | Waiting for ID and approval |
| D06 Bing deferred | Noted | After deployment |

## Acceptance

| Requirement | Local implementation | Live production |
| --- | --- | --- |
| P02-01 Metadata | PASS | DEFERRED — POST-DEPLOYMENT |
| P02-02 URLs | PASS | BLOCKED — OWNER ACTION REQUIRED (deploy, redirects) |
| P02-03 Sitemap | PASS | DEFERRED — POST-DEPLOYMENT (404 today) |
| P02-04 Robots.txt | PASS | DEFERRED — POST-DEPLOYMENT |
| P02-05 Canonicals | PASS | DEFERRED — POST-DEPLOYMENT |
| P02-06 Social sharing | PASS | DEFERRED — POST-DEPLOYMENT |
| P02-07 Structured data | PASS | DEFERRED — POST-DEPLOYMENT |
| P02-08 Media and accessibility | PASS (audit done; open items listed) | Manual checks outstanding |
| P02-09 Search Console | PASS (prepared) | BLOCKED — OWNER ACTION REQUIRED |
| P02-10 Bing | PASS (documented) | DEFERRED — POST-DEPLOYMENT |
| P02-11 GA4 | PASS (prepared) | BLOCKED — OWNER ACTION REQUIRED |
| Performance target (LCP ≤ 2.5 s) | FAIL: home 2.82, contact 2.93, services 2.56 | Not measurable yet |
| Cross-browser | Chromium and WebKit PASS; Firefox not run | Safari and devices: manual |
| Build | PASS, including a clean `npm ci` copy | — |
| Tests | PASS: 6 unit, 11 SEO, typecheck | — |
| Linting | NOT APPLICABLE (no linter) | — |
| Documentation | PASS | — |

## Remediation evidence

1. **Email:** one setting now feeds every use. A repository search finds no other address on the wrong
   domains; a test fails if a page shows any other address. MX, SPF and DKIM exist for the domain.
2. **Canonical:** canonicals, sitemap, Open Graph and structured data tested against the apex.
   Cloudflare steps are in `OWNER_ACTIONS.md`.
3. **Performance:** `SEO_AUDIT.md` lists every change tried. Home mobile went from 88 to 96.
4. **Browsers and accessibility:** results in `SEO_AUDIT.md`.
5. **Analytics (debug provider and a made-up GA4 ID, Google requests blocked):** nothing before
   consent or after rejecting; GA4 loads only on the production hostname; `generate_lead` once per
   accepted enquiry, never on reload or direct visit, with no parameters. WhatsApp and Instagram events
   were tested with injected links, as the site has none.
6. **Live 404s:** the live build matches commit `880d81a`, which only had the home page. See
   `../DEPLOYMENT.md` for the deployment and rollback procedure.

## Files

- `.env.example` (modified)
- `docs/LAUNCH-CHECKLIST.md` (modified)
- `next.config.ts` (modified)
- `package.json` (modified)
- `src/app/contact/page.tsx` (modified)
- `src/app/globals.css` (modified)
- `src/app/layout.tsx` (modified)
- `src/app/page.tsx` (modified)
- `src/app/robots.ts` (modified)
- `src/app/services/page.tsx` (modified)
- `src/app/site.css` (modified)
- `src/app/sitemap.ts` (modified)
- `src/app/studio/page.tsx` (modified)
- `src/app/work/page.tsx` (modified)
- `src/components/EnquiryForm.tsx` (modified)
- `src/components/FooterSection.tsx` (modified)
- `src/components/IntroSection.tsx` (modified)
- `src/components/ProcessSection.tsx` (modified)
- `src/components/ReferralSection.tsx` (modified)
- `src/components/ServicesSection.tsx` (modified)
- `src/components/Stage.tsx` (modified)
- `src/components/site/CookieConsent.tsx` (modified)
- `src/components/site/PageShell.tsx` (modified)
- `src/components/site/ProjectClip.tsx` (modified)
- `src/components/site/ThankYou.tsx` (modified)
- `src/config/site.ts` (modified)
- `src/data/content.ts` (modified)
- `src/hooks/gallopHorse.ts` (modified)
- `src/hooks/useStudioExperience.ts` (modified)
- `src/lib/analytics.ts` (modified)
- `src/lib/metadata.ts` (modified)
- `docs/DEPLOYMENT.md` (new)
- `docs/seo/OWNER_ACTIONS.md` (new)
- `docs/seo/PHASE_02_CLOSURE.md` (new)
- `docs/seo/SEO_AUDIT.md` (new)
- `docs/seo/SEO_CONFIGURATION.md` (new)
- `public/assets/images/star.webp` (new)
- `src/components/site/JsonLd.tsx` (new)
- `src/lib/linkEvents.ts` (new)
- `src/lib/structuredData.ts` (new)
- `src/lib/whenSettled.ts` (new)
- `tests/analytics.test.mjs` (new)
- `tests/seo.test.mjs` (new)

## Lighthouse, final (local, median of three runs, lab figures only)

| Page | Device | Perf | A11y | Best pr. | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| contact | desktop | 100 | 100 | 100 | 100 | 0.20 s | 0 ms | 0.000 |
| contact | mobile | 95 | 100 | 100 | 100 | 2.93 s | 0 ms | 0.000 |
| home | desktop | 100 | 100 | 100 | 100 | 0.57 s | 0 ms | 0.020 |
| home | mobile | 96 | 100 | 100 | 100 | 2.82 s | 12 ms | 0.012 |
| privacy | desktop | 100 | 100 | 100 | 69 | 0.20 s | 0 ms | 0.000 |
| privacy | mobile | 100 | 100 | 100 | 69 | 0.75 s | 0 ms | 0.000 |
| services | desktop | 100 | 100 | 100 | 100 | 0.20 s | 0 ms | 0.000 |
| services | mobile | 95 | 100 | 100 | 100 | 2.56 s | 0 ms | 0.094 |
| studio | desktop | 100 | 100 | 100 | 100 | 0.38 s | 0 ms | 0.000 |
| studio | mobile | 100 | 100 | 100 | 100 | 1.73 s | 0 ms | 0.000 |
| terms | desktop | 100 | 100 | 100 | 69 | 0.20 s | 0 ms | 0.000 |
| terms | mobile | 100 | 100 | 100 | 69 | 0.75 s | 0 ms | 0.000 |
| work | desktop | 100 | 100 | 100 | 100 | 0.20 s | 0 ms | 0.000 |
| work | mobile | 100 | 100 | 100 | 100 | 1.13 s | 0 ms | 0.000 |

`privacy` and `terms` score 69 for SEO because they are `noindex` until legal review. The 404 page is
not scored; its status and `noindex` are tested. No Core Web Vitals compliance is claimed.

## Outstanding risks

- Mail to the public address may not arrive until routing is confirmed.
- Search engines and visitors see the old one-page site until Phase 03.
- Enquiry delivery on a live server is unverified.
- The hosting platform is unknown, so the deployment steps are generic.
- This first deployment can only be rolled back to the one-page site.
- Home images below the first screen now load slightly later; a fast scroll on a slow connection can
  briefly show an earlier horse frame or an empty service visual.

## Approval needed

Accept the remaining LCP gap, or ask for further work (next candidate: loading `three.js` later).
