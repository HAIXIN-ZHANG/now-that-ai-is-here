import { booksIn, inCatalogue, type BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { readSearchIndex } from '../../content/search.ts';
import { readSiteIndex } from '../../content/site-index.ts';
import { indexFilename, siteIndexFilename } from './search-source.ts';
import { siteSearch, type SiteSearch } from './site-search.ts';

/** The books a page searches, its own first. The text of a shelf book is searched from its own pages only. */
export function searchedBooks(bookId: BookId, locale: Locale): BookId[] {
  const books: BookId[] = booksIn(locale).map(({ id }) => id);
  return books.includes(bookId) || !inCatalogue(bookId) ? [bookId, ...books.filter(id => id !== bookId)] : books;
}

/** Fetches everything a page's search needs. One missing file fails it all, so that no result is lost in silence. */
export async function loadSearch(bookId: BookId, locale: Locale): Promise<SiteSearch> {
  async function read(filename: string): Promise<unknown> {
    const response = await fetch(withBasePath('/search-index/' + filename, process.env.NEXT_PUBLIC_BASE_PATH));
    if (!response.ok) throw new Error('Missing search index: ' + filename);
    return response.json();
  }
  const [site, books] = await Promise.all([
    read(siteIndexFilename(locale)).then(value => readSiteIndex(value, locale)),
    Promise.all(searchedBooks(bookId, locale).map(async id => readSearchIndex(await read(indexFilename(id, locale)), locale, id))),
  ]);
  return siteSearch(locale, site, books);
}
