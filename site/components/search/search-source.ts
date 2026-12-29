import type { BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';

export function indexFilename(bookId: BookId, locale: Locale) {
  return bookId === 'work' ? locale + '.json' : bookId + '-' + locale + '.json';
}

/** Practice and the shelf, in one small file for each language. */
export const siteIndexFilename = (locale: Locale) => 'site-' + locale + '.json';

/** The text of the practice topics. */
export const explanationIndexFilename = (locale: Locale) => 'explanations-' + locale + '.json';
