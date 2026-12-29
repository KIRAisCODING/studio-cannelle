# Launch checklist

Settings are environment variables, listed in [.env.example](../.env.example). `NEXT_PUBLIC_*`
values are written into the build, so rebuild and redeploy after changing one.

## Information needed

| Item | Where it goes | Until then |
| --- | --- | --- |
| Apex or `www` as the canonical host | `NEXT_PUBLIC_SITE_URL` | `https://studiocannelle.xyz` is used |
| Confirmation that mail to `contact@studiocannelle.xyz` is delivered | Cloudflare Email Routing | The address is shown, delivery is untested |
| Studio address, or approval to show only "Mumbai, India" | `NEXT_PUBLIC_STUDIO_ADDRESS` | "Mumbai, India" is shown |
| Social profile links | `SOCIAL_LINKS` in `src/data/content.ts` | Names show in the home footer without links |
| Legal business name and type | `LEGAL_ENTITY_NAME` | Placeholder in the drafts |
| Governing law and courts | `LEGAL_JURISDICTION` | Placeholder |
| How long enquiries are kept | `LEGAL_RETENTION` | Placeholder |
| Hosting provider and form delivery provider | `LEGAL_HOSTING_PROVIDER`, `LEGAL_FORM_PROVIDER` | Placeholder |
| Effective date | `LEGAL_EFFECTIVE_DATE` | Placeholder |
| Terms: payment period, deposit, refunds, late fees, revision rate, proposal validity, notice period, support period, liability cap, IP assignment or licence | `src/app/terms/page.tsx` | Marked `[TO BE CONFIRMED]` |
| Privacy: legal basis, other recipients and transfers, security measures, analytics provider | `src/app/privacy/page.tsx` | Marked `[TO BE CONFIRMED]` |

## External actions

1. **Form delivery (needed before launch).** Without it the form says it was not sent and offers
   email instead. Either set `ENQUIRY_WEBHOOK_URL`, or create a Resend account, verify the sending
   domain (DNS records) and set `RESEND_API_KEY`, `ENQUIRY_TO`, `ENQUIRY_FROM`. Then send a real
   enquiry and confirm it arrives.
2. **Hosting.** The site needs a Node.js server or a platform that runs Next.js (the form and
   thank-you page are server rendered; a static export will not work). Add the host's rate
   limiting on `/api/enquiry`: the built-in limit is per server instance.
3. **Domain and DNS.** Point the domain at the host, with HTTPS.
4. **Analytics.** Create a GA4 property or Plausible site, set the two analytics variables, accept
   cookies on the live site and confirm events arrive. For GA4, turn off the Enhanced measurement
   option "Page changes based on browser history events". For Plausible, compare the script in
   `src/lib/analytics.ts` with the snippet your account shows. Events sent: `page_view`,
   `cta_click`, `phone_click`, `email_click`, `whatsapp_click`, `instagram_click`, `portfolio_view`,
   `generate_lead`.
5. **Legal review.** Have a lawyer review `/privacy` and `/terms`, fill the placeholders, then set
   `NEXT_PUBLIC_LEGAL_REVIEWED=true`. That removes the draft notice, allows indexing and adds both
   pages to the sitemap.
6. **After deploying.** Check the sharing image with the LinkedIn Post Inspector and in WhatsApp,
   and submit the sitemap in Google Search Console.

## Not yet tested

Real iPhone and Android devices, Safari and Firefox, a screen reader, the reduced-motion setting,
and Lighthouse performance on the deployed site.
