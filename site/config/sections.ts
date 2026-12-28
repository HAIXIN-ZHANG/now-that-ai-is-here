import { localePath, type Locale } from './i18n.ts';
import { published } from './published.ts';
import { shelfIsOpen } from './shelf-open.ts';
import { shelfName, shelfPath } from './shelf-section.ts';

export type SectionId = 'books' | 'practice' | 'shelf';

/** The books' panel on either home page. */
export const booksPanel = (locale: Locale) => localePath(locale) + '#read';

const names: Record<SectionId, Record<Locale, string>> = {
  books: { zh: '慢慢读', en: published.sections.books.name.en },
  practice: published.sections.practice.name,
  shelf: shelfName,
};
export const sectionName = (id: SectionId, locale: Locale) => names[id][locale];

/** The sections a reader can open, in the order every page uses. The shelf is left out until it has a book. */
export function sectionsIn(locale: Locale): { id: SectionId; name: string; href: string }[] {
  // English readers find practice and the shelf on their own home page, which says what is in Chinese.
  const homes: Record<SectionId, string> = locale === 'zh'
    ? { books: booksPanel('zh'), practice: published.sections.practice.home.zh, shelf: shelfPath }
    : { books: booksPanel('en'), practice: '/#practice', shelf: '/#shelf' };
  const ids: SectionId[] = shelfIsOpen ? ['books', 'practice', 'shelf'] : ['books', 'practice'];
  return ids.map(id => ({ id, name: names[id][locale], href: homes[id] }));
}
