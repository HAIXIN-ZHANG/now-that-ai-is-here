import { bookShortName, booksIn, inCatalogue, type BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { siteSections } from '../../config/site-sections.ts';
import { readSearchIndex, type SearchIndex } from '../../content/search.ts';
import { readSiteIndex, type SiteIndex } from '../../content/site-index.ts';
import { indexFilename, siteIndexFilename } from './search-source.ts';

/** Each part is one file: the text of a book, or everything outside the books. */
export type SearchPart = 'site' | BookId;
export type LoadedPart = SearchIndex | SiteIndex;

/** The books a page searches, its own first. The text of a shelf book is searched from its own pages only. */
export function searchedBooks(bookId: BookId, locale: Locale): BookId[] {
  const books: BookId[] = booksIn(locale).map(({ id }) => id);
  return books.includes(bookId) || !inCatalogue(bookId) ? [bookId, ...books.filter(id => id !== bookId)] : books;
}

/** The sections that the site index holds. Only include a practice edition in the selected language. */
const siteParts = (locale: Locale) => siteSections(locale).filter(({ id, chinese }) => id === 'shelf' || id === 'practice' && !chinese);

/** What a page searches, its own scope first: the book it belongs to, or else everything outside the books. */
export function searchParts(locale: Locale, book?: BookId): SearchPart[] {
  const books = searchedBooks(book ?? 'work', locale), site: SearchPart[] = siteParts(locale).length ? ['site'] : [];
  return book && books[0] === book ? [book, ...site, ...books.slice(1)] : [...site, ...books];
}

/** The parts by the names a reader knows. */
export function partNames(parts: readonly SearchPart[], locale: Locale) {
  return new Intl.ListFormat(locale).format(parts.flatMap(part => part === 'site' ? siteParts(locale).map(({ name }) => name)
    : inCatalogue(part) ? bookShortName(part, locale) : locale === 'zh' ? '这本书' : 'This book'));
}

// What is loaded serves every search until the document goes. A failure is not kept.
const loaded = new Map<string, LoadedPart>();
async function readPart(part: SearchPart, locale: Locale): Promise<LoadedPart> {
  const filename = part === 'site' ? siteIndexFilename(locale) : indexFilename(part, locale);
  const known = loaded.get(filename);
  if (known) return known;
  const response = await fetch(withBasePath('/search-index/' + filename, process.env.NEXT_PUBLIC_BASE_PATH));
  if (!response.ok) throw new Error('Missing search index: ' + filename);
  const value: unknown = await response.json(), index = part === 'site' ? readSiteIndex(value, locale) : readSearchIndex(value, locale, part);
  loaded.set(filename, index);
  return index;
}

/** Loads the first part, then the others side by side, and reports each as it arrives, or without an index when it fails. */
export async function loadParts([first, ...rest]: readonly SearchPart[], locale: Locale, report: (part: SearchPart, index?: LoadedPart) => void) {
  const load = (part: SearchPart) => readPart(part, locale).then(index => { report(part, index); }, () => { report(part); });
  // A first request that hangs does not hold the others back for long.
  let late: ReturnType<typeof setTimeout> | undefined;
  const own = load(first);
  await Promise.race([own, new Promise(resolve => { late = setTimeout(resolve, 2000); })]);
  clearTimeout(late);
  await Promise.all([own, ...rest.map(load)]);
}
