import { getRevisedBook, getReaderEnglishBook, type ReadingBook } from '../../../content/book.ts';
import { buildSearchIndex } from '../../../content/build-search-index.ts';
import { buildExplanationIndex, buildSiteIndex } from '../../../content/build-site-index.ts';
import { explanationIndexFilename, indexFilename, siteIndexFilename } from '../../../components/search/search-source.ts';
import type { ReaderScope } from '../../../config/reader-scope.ts';
import { editionChapters, readerEditions } from '../../../content/shelf-books.ts';

export const dynamic = 'force-static';
export const dynamicParams = false;

// The shelf also contains introductions. Only add a loader once its text has
// been admitted for this book and language, never by scanning all manuscripts.
const editions = (): (ReaderScope & { load: () => Promise<ReadingBook> })[] => [
  { bookId: 'work', locale: 'en', load: getReaderEnglishBook },
  { bookId: 'work', locale: 'zh', load: getRevisedBook },
  ...readerEditions().map(edition => ({ bookId: edition.bookId, locale: edition.locale, load: async () => editionChapters(edition) })),
];

const locales = ['en', 'zh'] as const;

export function generateStaticParams() {
  return [...locales.map(siteIndexFilename), ...locales.map(explanationIndexFilename), ...editions().map(({ bookId, locale }) => indexFilename(bookId, locale))].map(locale => ({ locale }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const filename = (await params).locale;
  const site = locales.find(locale => siteIndexFilename(locale) === filename);
  if (site) return Response.json(buildSiteIndex(site));
  const explained = locales.find(locale => explanationIndexFilename(locale) === filename);
  if (explained) return Response.json(buildExplanationIndex(explained));
  const edition = editions().find(({ bookId, locale }) => indexFilename(bookId, locale) === filename);
  if (!edition) return new Response(null, { status: 404 });
  return Response.json(buildSearchIndex(await edition.load(), edition.locale, edition.bookId));
}
