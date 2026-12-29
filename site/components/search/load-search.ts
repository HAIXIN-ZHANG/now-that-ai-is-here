import { bookShortName, booksIn, inCatalogue, type BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { siteSections } from '../../config/site-sections.ts';
import { readSearchIndex, type SearchIndex } from '../../content/search.ts';
import { readExplanationIndex, readSiteIndex, type ExplanationIndex, type SiteIndex } from '../../content/site-index.ts';
import { explanationIndexFilename, indexFilename, siteIndexFilename } from './search-source.ts';

/** Each part is one file: the text of a book, everything outside the books, or the text of the practice topics. */
export type SearchPart = 'site' | 'explanations' | BookId;
export type LoadedPart = SearchIndex | SiteIndex | ExplanationIndex;

/** The books a page searches, its own first. The text of a shelf book is searched from its own pages only. */
export function searchedBooks(bookId: BookId, locale: Locale): BookId[] {
  const books: BookId[] = booksIn(locale).map(({ id }) => id);
  return books.includes(bookId) || !inCatalogue(bookId) ? [bookId, ...books.filter(id => id !== bookId)] : books;
}

/** The sections that the site index holds. Only include a practice edition in the selected language. */
const siteParts = (locale: Locale) => siteSections(locale).filter(({ id, chinese }) => id === 'shelf' || id === 'practice' && !chinese);

/** What a page searches, its own scope first: the book it belongs to, or else everything outside the books. */
export function searchParts(locale: Locale, book?: BookId): SearchPart[] {
  const books = searchedBooks(book ?? 'work', locale), sections = siteParts(locale);
  const site: SearchPart[] = [...sections.length ? ['site' as const] : [], ...sections.some(({ id }) => id === 'practice') ? ['explanations' as const] : []];
  return book && books[0] === book ? [book, ...site, ...books.slice(1)] : [...site, ...books];
}

/** The parts by the names a reader knows. */
export function partNames(parts: readonly SearchPart[], locale: Locale) {
  // Without the site index the whole section is missing, and its explanations need no name of their own.
  const named = parts.filter(part => part !== 'explanations' || !parts.includes('site'));
  return new Intl.ListFormat(locale).format(named.flatMap(part => part === 'site' ? siteParts(locale).map(({ name }) => name)
    : part === 'explanations' ? locale === 'zh' ? '动手做的讲解' : 'Practice explanations'
    : inCatalogue(part) ? bookShortName(part, locale) : locale === 'zh' ? '这本书' : 'This book'));
}

// What is loaded serves every search until the document goes. A failure is not kept.
const loaded = new Map<string, LoadedPart>();
async function readPart(part: SearchPart, locale: Locale): Promise<LoadedPart> {
  const filename = part === 'site' ? siteIndexFilename(locale) : part === 'explanations' ? explanationIndexFilename(locale) : indexFilename(part, locale);
  const known = loaded.get(filename);
  if (known) return known;
  const response = await fetch(withBasePath('/search-index/' + filename, process.env.NEXT_PUBLIC_BASE_PATH));
  if (!response.ok) throw new Error('Missing search index: ' + filename);
  const value: unknown = await response.json(), index = part === 'site' ? readSiteIndex(value, locale)
    : part === 'explanations' ? readExplanationIndex(value, locale) : readSearchIndex(value, locale, part);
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
