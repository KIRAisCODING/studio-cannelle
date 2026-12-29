/* The only query parameters Analytics is given: Google's standard campaign tags. */
const CAMPAIGN_PARAMS = [
  'utm_id',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_source_platform',
  'utm_creative_format',
  'utm_marketing_tactic',
];

/** The page address with its campaign tags, and nothing else from the query string or hash. */
export function campaignUrl(origin: string, pathname: string, search: string): string {
  const given = new URLSearchParams(search);
  const kept = new URLSearchParams();
  for (const name of CAMPAIGN_PARAMS) {
    const value = given.get(name);
    if (value) kept.set(name, value);
  }
  const query = kept.toString();
  return origin + pathname + (query ? `?${query}` : '');
}
