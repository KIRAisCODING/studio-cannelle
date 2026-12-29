# SEO audit, Phase 02 (updated 29 December 2026 after remediation)

"Local" means a production build on the development machine. "Live" means studiocannelle.xyz,
checked with read-only requests. Nothing from Phase 02 is live yet.

## Repository

Next.js 16 App Router, React 19, TypeScript, npm. One API route (`/api/enquiry`). All pages are
prerendered except `/thank-you`. No hosting configuration is in the repository.

## Findings

| Severity | Finding | Local | Live |
| --- | --- | --- | --- |
| Critical | Live site is an old build: it matches commit `880d81a` (27 December), which has only the home page. `main` is 33 commits ahead | n/a | Open: deploy |
| Critical | Public email was on a domain that cannot receive mail | Fixed: `contact@studiocannelle.xyz` everywhere | Open: deploy, and test delivery |
| High | No canonicals, empty sitemap, `localhost` sharing images when the site URL was unset | Fixed | Open: deploy |
| High | Apex, `www` and `http://` all answer 200 | Canonicals use the apex | Open: Cloudflare |
| Medium | Preview copies could be indexed; no structured data | Fixed | Open: deploy |
| Medium | Intro text doubled for crawlers and screen readers; footer links with no address | Fixed | Open: deploy |
| Medium | Home: star appeared only after the script loaded; off-screen frames competed with it | Fixed | Open: deploy |
| Low | Heading levels, `href="#"` referral link, large star image, no cache lifetime | Fixed | Open: deploy |
| Low | "Explore our work" contrast 4.32:1 | Fixed: white text (approved) | Open: deploy |

## Performance (Lighthouse)

First column: single run before any Phase 02 work. Others: median of three runs.

| Page, mobile | Performance | LCP |
| --- | --- | --- |
| Home | 75 → 88 → **96** | 5.2 s → 3.89 s → **2.82 s** |
| Contact | 89 → 95 → **95** | 3.8 s → 3.00 s → **2.93 s** |

The three figures are: before Phase 02, at the first closure report, now.

**Star on a throttled phone** (Puppeteer, slow 4G and 4× CPU, two runs): visible at about 1.3 s with
the change against 3.6 s without it; script takeover moved from about 5.1 s to 3.3 s after deferring
off-screen images.

### What was tried

| Change | Result | Decision |
| --- | --- | --- |
| Paint the star from the served HTML, same fade | Much earlier on screen; simulated LCP unchanged | Kept |
| Load gallop frames and service images after the first screen (or first interaction) | Home 88 → 96, LCP 3.88 → 2.82 s | Kept |
| Also defer the philosophy film | No measurable gain | Discarded |
| Inline the CSS | No gain | Discarded |
| `font-display: optional` | No gain (contact 2.93 s) | Discarded |
| Do not preload Poppins and DM Mono | Contact 3.01 → 2.78 s, home 3.88 → 3.81 s, visible font swap | Discarded |
| Remove the star's fade (design change) | Home 2.82 → 2.79 s | Not worth it |
| Drop the unused Poppins 300 weight | One less font file | Kept |

Chrome does not count an image for LCP if it first paints fully transparent, so on some loads the
reported LCP is the moment the script repaints the star, later than when a visitor sees it.

Not tried, a possible next step for home: load `three.js` (the carousel) after the first screen.

## Open issues

- **LCP above 2.5 s** on mobile: home 2.82 s, contact 2.93 s, services 2.56 s. No tested change that
  preserves the design brought them under. Services CLS is 0.094 (limit 0.1).
- **Contrast in the home story** (brand colours, not changed): the menu on red is 4.32:1 (cream) or
  4.02:1 (black); the small motto on red is 4.02:1. 4.5:1 is wanted. The clock also reads low while
  it is fading.
- **Minor:** on the 404 page's label and the phone "Start a project" bar, axe notes content outside
  a landmark. The contact "Services" menu button shows focus by its underline colour, not an outline.
- Hidden system cursor; looping videos without a pause control; home `h1` comes late in the source.
- Home carousel "Visit project" is not a link (no project addresses exist).
- Unused files in `public/assets/`: `gallop/`, `horse/`, `horse-run/`.
- No social profile addresses; legal pages are drafts (`noindex`).

## Test coverage

| Test | Chromium | WebKit | Firefox |
| --- | --- | --- | --- |
| All routes, load and refresh, desktop, phone layout, reduced motion | Pass | Pass | Not run |
| axe (WCAG 2 A/AA) | Findings above | Same findings | Not run |
| Keyboard walk and focus visibility | Pass | Pass (Option-Tab) | Not run |
| Contact form, both pages: empty, bad email, failure, success | Pass | Pass | Not run |
| Cookie dialog by keyboard | Pass | Pass | Not run |

**Firefox:** would not start on this Mac ("Could not find profile folder"), in two tool versions and
directly. **WebKit is not Safari.**

**Needs a person or a device:** Firefox, Safari itself, a real iPhone and Android phone, VoiceOver
and TalkBack (only automated accessibility rules were run), and real-user Core Web Vitals.
