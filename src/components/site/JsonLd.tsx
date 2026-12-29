import { pageSchema } from '../../lib/structuredData';

/** A page's structured data, in the served HTML. `<` is escaped so no text can close the tag. */
export function JsonLd(page: Parameters<typeof pageSchema>[0]) {
  const json = JSON.stringify(pageSchema(page)).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
