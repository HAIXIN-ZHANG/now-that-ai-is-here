import { getRevisedBook, getReaderEnglishBook, type ReadingBook } from '../../../content/book.ts';
import { buildPaletteIndex, buildSearchIndex } from '../../../content/build-search-index.ts';
import { buildSearchSuggestions } from '../../../content/search-suggestions.ts';
import { indexFilename, suggestionsFilename } from '../../../components/search/search-source.ts';
import type { ReaderScope } from '../../../config/reader-scope.ts';
import { inCatalogue } from '../../../config/books.ts';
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
  return [...locales.map(locale => ({ locale: suggestionsFilename(locale) })), ...editions().flatMap(({ bookId, locale }) => {
    const filename = indexFilename(bookId, locale);
    // The quick search across books covers the three books only. A shelf book is searched from its own pages.
    return [{ locale: filename }, ...(inCatalogue(bookId) ? [{ locale: 'palette-' + filename }] : [])];
  })];
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const filename = (await params).locale;
  const suggested = locales.find(locale => suggestionsFilename(locale) === filename);
  if (suggested) return Response.json(await buildSearchSuggestions(suggested));
  const palette = filename.startsWith('palette-');
  const edition = editions().find(({ bookId, locale }) =>
    (palette ? 'palette-' : '') + indexFilename(bookId, locale) === filename);
  if (!edition) return new Response(null, { status: 404 });
  const build = palette ? buildPaletteIndex : buildSearchIndex;
  return Response.json(build(await edition.load(), edition.locale, edition.bookId));
}
