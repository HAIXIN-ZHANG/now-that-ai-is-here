import type { FormerChapters, ReadingLocator } from '../reading-progress/model.ts';
import { coverTitle } from './cover-title.ts';
import { readingLocator } from './reading-locator.ts';
import type { CoverTitle } from './shelf-cover.ts';
import { editionChapters, type ShelfEdition } from './shelf-books.ts';

/** What the home page needs to lead back into one shelf book. */
export type ShelfPlace = {
  title: string; author: string; cover: string | null; coverTitle: CoverTitle | null; chapters: ReadingLocator[]; former: FormerChapters;
};

/** The shelf can hold hundreds of books, so each has a file of its own and a browser asks only for the one it needs. */
export const shelfPlaceFile = ({ bookId, locale }: Pick<ShelfEdition, 'bookId' | 'locale'>) => `place-${bookId}-${locale}.json`;

export function shelfPlace(edition: ShelfEdition): ShelfPlace {
  const { bookId, title, former, shelf } = edition;
  return { title, author: shelf.author, cover: shelf.cover, coverTitle: coverTitle(bookId, title), chapters: editionChapters(edition).map(readingLocator), former };
}
