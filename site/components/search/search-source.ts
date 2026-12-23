import type { ShelfBookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';

export function indexFilename(bookId: ShelfBookId, locale: Locale) {
  return bookId === 'work' ? locale + '.json' : bookId + '-' + locale + '.json';
}

export function suggestionsFilename(locale: Locale) {
  return 'suggestions-' + locale + '.json';
}

export function searchSource(locale: Locale, bookId: ShelfBookId = 'work'): { path: string; trial: boolean } {
  return { path: '/search-index/' + indexFilename(bookId, locale), trial: false };
}
