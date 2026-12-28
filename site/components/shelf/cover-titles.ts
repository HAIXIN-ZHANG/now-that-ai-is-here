import { coverTitle } from '../../content/cover-title.ts';
import type { ShelfRow } from '../../content/shelf-list.ts';
import type { CoverTitles } from './shelf-book.tsx';

/** Splitting a title into words needs the server's dictionary and the font file, so a page gets the finished lines. */
export function coverTitles(books: readonly ShelfRow[]): CoverTitles {
  return Object.fromEntries(books.map(({ id, editions }) => [id,
    Object.fromEntries(Object.values(editions).map(({ language, title }) => [language, coverTitle(id, title)]))]));
}
