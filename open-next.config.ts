import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

/* Every page is built ahead of time and never revalidated, so the built copies are served as they
   are: no database or storage bucket to set up. */
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache });
