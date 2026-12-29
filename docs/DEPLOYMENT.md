# Deployment and rollback (for Phase 03)

## Why the live site returns 404 on inner pages

The live build matches commit `880d81a` (or its parent `340ba62`), judged from the served HTML and
which files exist: every element and asset it references is there, and files added later are missing.
That commit has one page, `/`. `/work`, `/services`, `/studio`, `/contact`, the sitemap and the enquiry API were added
later and never deployed. It is not a routing or rewrite fault, and needs no catch-all.

Verified locally on the current build: every public route answers 200 on direct load and refresh,
unknown addresses answer 404, `/work/` redirects to `/work`, and a clean `npm ci && npm run build`
succeeds.

Not known: the hosting platform and how it is deployed. The repository has no hosting configuration,
and GitHub shows no deployments or workflows. Response headers show a running Next.js server behind
Cloudflare. **Confirm the platform before Phase 03.**

## Requirements

- Node.js 24 (tested with 24.20). A static export will not work.
- Build: `npm ci && npm run build`. Run: `npm run start` (port 3000 unless `-p` is given).
- The proxy must pass the `Host` header through.
- Environment variables from `.env.example`. `NEXT_PUBLIC_*` values are fixed at build time. Leave
  `NEXT_PUBLIC_SITE_URL` unset or `https://studiocannelle.xyz`. Never set `SITE_NOINDEX` in production.

## Before deploying

1. Commit, review and merge the Phase 02 changes into `main`.
2. `npm ci && npm run typecheck && npm test && npm run build && npm run test:seo`.
3. Email delivery test passed (`seo/OWNER_ACTIONS.md`, step 1).
4. Record what is live now (commit, environment variables) and **keep that build or its image**.

## Deploy

1. Build the new release beside the running one, not over it.
2. Start it on a spare port and run the checks below against it.
3. Switch traffic, then purge the Cloudflare cache.
4. Run the checks against the live site.
5. Apply the Cloudflare redirects, if approved.

## Checks

```bash
B=https://studiocannelle.xyz   # or http://localhost:PORT
for p in / /work /services /studio /contact /privacy /terms /sitemap.xml /robots.txt /og.png; do
  echo "$p $(curl -s -o /dev/null -w '%{http_code}' $B$p)"; done     # all 200
curl -s -o /dev/null -w '%{http_code}\n' $B/no-such-page             # 404
curl -s $B/contact | grep -c 'mailto:contact@studiocannelle.xyz'     # 1 or more
curl -sI $B/ | grep -i x-robots-tag                                  # prints nothing
```

Then send one real enquiry and confirm it arrives.

## Roll back

Roll back if a route fails its check, the home page breaks, the site carries `noindex`, or enquiries
fail.

1. Point traffic back to the kept release (or redeploy its image or commit with its variables).
2. Purge the Cloudflare cache.
3. Re-run the checks.

For this first deployment the kept release is the old one-page site: after rolling back, inner pages
return 404 again, so remove the sitemap from Search Console if it was submitted. Cloudflare redirect
rules are independent; disable them only if they are the fault.
