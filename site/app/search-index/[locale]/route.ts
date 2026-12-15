import { getRevisedBook, getReaderEnglishBook, type ReadingBook } from '../../../content/book.ts';
import { buildSearchIndex } from '../../../content/build-search-index.ts';
import { indexFilename } from '../../../components/search/search-source.ts';
import type { ReaderScope } from '../../../config/reader-scope.ts';

import { previewChapters, previewEditions } from '../../../content/preview-books.ts';

export const dynamic = 'force-static';
export const dynamicParams = false;

// The shelf also contains introductions. Only add a loader once its text has
// been admitted for this book and language, never by scanning all manuscripts.
const editions: (ReaderScope & { load: () => Promise<ReadingBook> })[] = [
  { bookId: 'work', locale: 'en', load: getReaderEnglishBook },
  { bookId: 'work', locale: 'zh', load: getRevisedBook },
  ...previewEditions().map(edition => ({ bookId: edition.bookId, locale: edition.locale, load: async () => previewChapters(edition) })),
];

export function generateStaticParams() {
  return editions.map(({ bookId, locale }) => ({ locale: indexFilename(bookId, locale) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const filename = (await params).locale;
  const edition = editions.find(({ bookId, locale }) => indexFilename(bookId, locale) === filename);
  if (!edition) return new Response(null, { status: 404 });
  return Response.json(buildSearchIndex(await edition.load(), edition.locale, edition.bookId));
}
