import { safeJson } from '../content/structured-data.ts';

/** Facts about a page for search engines. Keep it outside the manuscript article. */
export function StructuredData({ data }: { data: readonly object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson({ '@context': 'https://schema.org', '@graph': data }) }} />;
}
