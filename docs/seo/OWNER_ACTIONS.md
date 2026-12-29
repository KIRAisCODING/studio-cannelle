# Owner actions

Nothing here has been done for you. Deployment itself is in [DEPLOYMENT.md](../DEPLOYMENT.md).

## 1. Email Routing and delivery test (before deploying)

DNS shows Cloudflare's MX, SPF and DKIM records. DNS cannot show whether `contact@` is routed, so the
address is **not yet operational**.

1. Cloudflare → studiocannelle.xyz → Email → Email Routing: status **Enabled**.
2. Routing rules: custom address `contact@studiocannelle.xyz` → **Send to an email** → a destination
   address marked **Verified**.
3. From a mailbox that is not the destination, send a message to `contact@studiocannelle.xyz`.
4. Confirm it arrives (check spam) and that Email Routing's activity log shows **Forwarded**.
5. Tell me the result.

Routing only receives. Replying *as* `contact@` needs a separate sending service.

## 2. Form delivery

Set `ENQUIRY_WEBHOOK_URL`, or `RESEND_API_KEY`, `ENQUIRY_TO` and `ENQUIRY_FROM` (see
`.env.example`). If you use Resend, add the records it shows and do not create a second SPF record on
the root name. Then send a real enquiry from the live site and confirm it arrives.

## 3. Cloudflare redirects (needs your approval; do after deploying)

1. **SSL/TLS → Overview:** mode **Full (strict)**. Never "Flexible": it causes redirect loops. Check
   that your server has a valid certificate first.
2. **SSL/TLS → Edge Certificates:** turn on **Always Use HTTPS** (`http` → `https`, path and query kept).
3. **Rules → Redirect Rules → Create rule** (`www` → apex):
   - Custom filter expression: `(http.host eq "www.studiocannelle.xyz")`
   - Type: **Dynamic**. Expression: `concat("https://studiocannelle.xyz", http.request.uri.path)`
   - Status: **301**. **Preserve query string: on.**
4. The `www` DNS record must stay **Proxied** (orange cloud).

No loop: the rule matches only `www` and always sends to the apex. Do not add a redirect on the server
as well. `http://www` may take one or two hops. Check:

```bash
curl -sI "http://studiocannelle.xyz/work?a=1"      # 301 to https://studiocannelle.xyz/work?a=1
curl -sI "https://www.studiocannelle.xyz/work?a=1" # 301 to https://studiocannelle.xyz/work?a=1
curl -sIL "http://www.studiocannelle.xyz/work?a=1" # ends 200 on the apex, same path and query
curl -sI "https://studiocannelle.xyz/work"         # 200, no redirect
```

Then open `/robots.txt`: Cloudflare currently adds its own text. Confirm `Allow`, `Disallow: /api/`
and `Sitemap:` are present.

## 4. Google Search Console

DNS is on Cloudflare (`athena` and `ray.ns.cloudflare.com`).

1. search.google.com/search-console → Add property → **Domain** → `studiocannelle.xyz`.
2. Copy the `google-site-verification=…` value.
3. Cloudflare → DNS → Add record: `TXT`, name `@`, that value. Keep the existing SPF record.
4. Press Verify, and leave the record in place.
5. After deploying: Sitemaps → submit `https://studiocannelle.xyz/sitemap.xml` (5 URLs). URL inspection
   → test and request indexing for `/`, `/work`, `/services`, `/studio`, `/contact`.
6. Run `/` through the Rich Results Test and validator.schema.org; check sharing previews with
   LinkedIn Post Inspector, Facebook Sharing Debugger and WhatsApp.

HTML-tag fallback only if DNS is impossible: `GOOGLE_SITE_VERIFICATION`.

## 5. Google Analytics 4 (waiting for your Measurement ID and approval)

1. Create a property and web data stream; send me the `G-…` ID.
2. In the stream's **Enhanced measurement**, turn off **Outbound clicks**, **Form interactions** and
   **Page changes based on browser history events**. The first two can record email addresses or form
   details.
3. Set `NEXT_PUBLIC_ANALYTICS_PROVIDER=ga4` and `NEXT_PUBLIC_ANALYTICS_ID=G-…`, rebuild, deploy.
4. Accept cookies on the live site, check Realtime, and mark `generate_lead` as a key event.
5. Name Google Analytics in the privacy policy and have the consent wording reviewed.

## 6. Bing Webmaster Tools

Deferred until after deployment (P02-D06). Then: Import from Google Search Console.

## 7. Manual checks after deploying

Firefox, Safari, a real iPhone and Android phone, VoiceOver or TalkBack, PageSpeed Insights.

## Still needed from you

| Item | For |
| --- | --- |
| Email delivery test result | Marking the address operational |
| Hosting platform and how it deploys | Phase 03 |
| Form delivery credentials | Enquiry form |
| Approval for the Cloudflare changes | Redirects |
| GA4 Measurement ID and approval | Analytics |
| Google TXT value | Search Console |
| Social profile addresses, legal details | Footer and legal pages |
