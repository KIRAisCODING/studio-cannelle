import type { NextConfig } from 'next';

/*
 * Hosts that are never the live site: platform preview addresses and staging subdomains. They are
 * told not to index. Matching these, rather than "anything but the live domain", means a proxy that
 * rewrites the Host header can never hide production from search engines.
 */
const PREVIEW_HOSTS =
  '(?:.+\\.(?:vercel\\.app|netlify\\.app|pages\\.dev|workers\\.dev|onrender\\.com|up\\.railway\\.app|fly\\.dev|trycloudflare\\.com|ngrok-free\\.app)|(?:staging|preview|dev)\\..+)';

const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];
/* File names carry no hash, so a day in the cache, then refreshed in the background. */
const cached = [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }];

const nextConfig: NextConfig = {
  // Stops `next dev` from writing an AGENTS.md file into the repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', has: [{ type: 'host', value: PREVIEW_HOSTS }], headers: noindex },
      /* For a staging server on any other address: set SITE_NOINDEX=true when building it. */
      ...(process.env.SITE_NOINDEX === 'true' ? [{ source: '/:path*', headers: noindex }] : []),
      { source: '/assets/:path*', headers: cached },
      { source: '/icons/:path*', headers: cached },
      { source: '/og.png', headers: cached },
    ];
  },
};

export default nextConfig;
