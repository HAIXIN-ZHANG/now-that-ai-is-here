import { bookCatalog, readingRoot } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { volumePartPath, volumeParts } from '../config/volume-map-paths.ts';
import { getReaderEnglishBook, getRevisedBook } from '../content/book.ts';
import { previewChapters, previewEditions, previewRoot } from '../content/preview-books.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { readingPartTitle } from '../content/reading-parts.ts';
import type { ShelfItem } from './reading/shelf-cards.tsx';

// Only the current language and verified destinations cross into a shelf card.
// Titles and numbers come from the selected edition, never the mock reader.
export async function shelfItems(locale: Locale): Promise<ShelfItem[]> {
  const work = await (locale === 'zh' ? getRevisedBook() : getReaderEnglishBook());
  const cards: ShelfItem[] = [{ id: 'work', home: bookCatalog.work.editions[locale].home, chapters: work.map(readingLocator),
    outline: volumeParts.map(part => ({
      label: String(part).padStart(2, '0'), title: readingPartTitle(part, locale).split(' · ')[1], href: volumePartPath(part, locale),
    })) }];
  for (const { id, section } of Object.values(bookCatalog)) {
    if (id === 'work' || section !== 'books') continue;
    const book = previewEditions().find(edition => edition.locale === locale && edition.bookId === id);
    cards.push({ id, home: book ? previewRoot(id, locale) : null, chapters: book ? previewChapters(book).map(readingLocator) : [],
      outline: !book ? [] : book.entries.flatMap((entry, index) => {
        if (!entry.source || (id === 'life' && (!entry.partTitle || entry.part === book.entries[index - 1]?.part))) return [];
        return [{ label: id === 'life' ? String(entry.part).padStart(2, '0')
          : entry.number === null ? entry.label : String(entry.number).padStart(2, '0'),
          draft: entry.draft, title: id === 'life' ? entry.partTitle!.split(' · ')[1] : entry.title, href: readingRoot(id, locale) + entry.slug + '/' }];
      }) });
  }
  return cards;
}
