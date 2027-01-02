import { bookCatalog, bookRoot, booksIn, inCatalogue, openEdition, type BookId } from '../config/books.ts';
import { penName } from '../config/rights.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { publicUrl, searchLanguage } from '../config/page-metadata.ts';
import { shelfName, shelfPath } from '../config/shelf-section.ts';
import { site } from '../config/site.ts';
import { updatesName, updatesPath } from '../config/updates-address.ts';
import type { LoadedChapter } from './load-book.ts';
import { chapterNumber } from './manifest.ts';
import { shelfEdition } from './shelf-books.ts';
import { practiceWords } from '../config/practice-words.ts';
import { practiceEditions, type PracticeList, type PracticePath, type PracticeTopic } from './practice.ts';

// Facts for search engines, in schema.org terms. Each one is also visible on its page.
// Leave out anything the site does not say: ratings, dates, prices, ISBNs and real names.
type Node = Record<string, unknown> & { '@type': string };
type Step = { name: string; route: string };
type Chapter = Pick<LoadedChapter, 'entry' | 'title'>;

const reference = (route: string, name: string) => publicUrl(route) + '#' + name;

/** The pen name is one person in both languages. Someone else is named without that identity. */
function author(locale: Locale, name: string = penName[locale]): Node {
  return { '@type': 'Person', ...(name === penName[locale] ? { '@id': reference('/', 'author') } : {}), name };
}

/** What a page may state about its book, whether the catalogue or the shelf holds it. */
function facts(bookId: BookId, locale: Locale) {
  if (inCatalogue(bookId)) {
    const { rights: { author, licence }, editions } = bookCatalog[bookId];
    return { title: editions[locale].title, home: openEdition(bookId, locale).home, cover: editions[locale].readerCover, author: author[locale], licence };
  }
  const edition = shelfEdition(bookId, locale);
  if (!edition) throw new Error(`No ${locale} edition of ${bookId}`);
  return { ...edition.shelf, home: bookRoot(bookId, locale) };
}

/** A work states its own author and licence. One that keeps all rights has no licence address to give. */
function rights(bookId: BookId, locale: Locale) {
  const { author: name, licence } = facts(bookId, locale);
  return { author: author(locale, name), inLanguage: searchLanguage[locale], ...(licence.url ? { license: licence.url } : {}) };
}

/** The same project in both languages, so both home pages describe one site. */
function website(): Node {
  return {
    '@type': 'WebSite', '@id': reference('/', 'website'), url: publicUrl('/'),
    name: site.name.en, alternateName: site.name.zh, inLanguage: [searchLanguage.en, searchLanguage.zh],
  };
}

const bookHome = (bookId: BookId, locale: Locale) => facts(bookId, locale).home;

const bookReference = (bookId: BookId, locale: Locale): Node => ({
  '@type': 'Book', '@id': reference(bookHome(bookId, locale), 'book'),
  name: facts(bookId, locale).title, url: publicUrl(bookHome(bookId, locale)),
});

/** A book as its own page or a shelf shows it. `status` is the trial label beside it, when there is one. */
const book = (bookId: BookId, locale: Locale, status?: string, { cover } = facts(bookId, locale)): Node => ({
  ...bookReference(bookId, locale), ...rights(bookId, locale),
  ...(cover ? { image: publicUrl(cover) } : {}),
  ...(status ? { creativeWorkStatus: status } : {}),
});

function breadcrumbs(locale: Locale, steps: readonly Step[]): Node {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: getMessages(locale).home, route: localePath(locale) }, ...steps].map(({ name, route }, index) => ({
      '@type': 'ListItem', position: index + 1, name, item: publicUrl(route),
    })),
  };
}

const bookStep = (bookId: BookId, locale: Locale): Step => ({ name: facts(bookId, locale).title, route: bookHome(bookId, locale) });

/** The home page gives a book's line and nothing else about it, so it claims a trial label only when that line has it. */
export const homeData = (locale: Locale): Node[] => [website(), ...booksIn(locale).map(({ id }) => {
  const edition = openEdition(id, locale), stage = 'stage' in edition ? edition.stage : undefined;
  return book(id, locale, stage && edition.scope.includes(stage) ? stage : undefined);
})];

export function bookData(bookId: BookId, locale: Locale): Node[] {
  const edition = inCatalogue(bookId) ? openEdition(bookId, locale) : null;
  return [book(bookId, locale, edition && 'stage' in edition ? edition.stage : undefined), breadcrumbs(locale, [bookStep(bookId, locale)])];
}

export const pageData = (bookId: BookId, locale: Locale, page: Step): Node[] =>
  [breadcrumbs(locale, [bookStep(bookId, locale), page])];

const chapterReference = ({ entry, title }: Chapter, route: string): Node => {
  const position = chapterNumber(entry);
  return { '@type': 'Chapter', '@id': reference(route, 'chapter'), name: title, url: publicUrl(route), ...(position === undefined ? {} : { position }) };
};

/** A book's contents page: the book and every piece the page lists. */
export const contentsData = (bookId: BookId, locale: Locale, page: Step, chapters: readonly (Chapter & { route: string })[]): Node[] => [
  { ...bookReference(bookId, locale), ...rights(bookId, locale), hasPart: chapters.map(chapter => chapterReference(chapter, chapter.route)) },
  ...pageData(bookId, locale, page),
];

export function chapterData(chapter: Chapter, route: string, locale: Locale, draft = false): Node[] {
  const { bookId } = chapter.entry;
  return [{
    ...chapterReference(chapter, route), isPartOf: bookReference(bookId, locale), ...rights(bookId, locale),
    ...(draft ? { creativeWorkStatus: getMessages(locale).draftNotice } : {}),
  }, ...pageData(bookId, locale, { name: chapter.title, route })];
}

const practiceStep = (locale: Locale): Step => ({ name: practiceWords[locale].section, route: practiceEditions[locale].root });
const collection = (name: string, route: string, locale: Locale = 'zh'): Node =>
  ({ '@type': 'CollectionPage', '@id': publicUrl(route), name, url: publicUrl(route), inLanguage: searchLanguage[locale] });

export const updatesData = (locale: Locale): Node[] =>
  [collection(updatesName[locale], updatesPath(locale), locale), breadcrumbs(locale, [{ name: updatesName[locale], route: updatesPath(locale) }])];

/** The shelf states only itself. Every book's own page has the facts about that book. */
export const shelfData = (): Node[] =>
  [{ ...collection(shelfName.zh, shelfPath), author: author('zh') }, breadcrumbs('zh', [{ name: shelfName.zh, route: shelfPath }])];

export function practiceIndexData(locale: Locale = 'zh'): Node[] {
  const step = practiceStep(locale);
  return [{ ...collection(step.name, step.route, locale), author: author(locale) }, breadcrumbs(locale, [step])];
}

export const practicePageData = (page: Step, locale: Locale = 'zh'): Node[] => [breadcrumbs(locale, [practiceStep(locale), page])];

/** A checklist, a direction or the project, with the pages it lists and can open today. */
export function practiceListData(item: PracticeList | PracticePath, lists: readonly PracticeList[] = [], locale: Locale = 'zh'): Node[] {
  const { listPath, places: listPlaces, canonicalTopicPath } = practiceEditions[locale];
  const route = listPath(item.slug);
  const parts = 'topics' in item
    ? listPlaces(item).filter(place => item.topics.some(topic => topic.id === place.topic)).map(place => ({ '@type': 'LearningResource', name: place.title, url: publicUrl(canonicalTopicPath(item, place.topic)) }))
    : lists.map(list => collection(list.name, listPath(list.slug), locale));
  return [{ ...collection(item.name, route, locale), author: author(locale), ...(parts.length ? { hasPart: parts } : {}) },
    ...practicePageData({ name: item.name, route }, locale)];
}

/** One exercise. It is a prompt a reader follows with their own AI, not a course anyone teaches. */
export function practiceTopicData(from: PracticeList, topic: PracticeTopic, locale: Locale = 'zh'): Node[] {
  const { home, canonicalTopicPath, listPath } = practiceEditions[locale];
  const list = home(from, topic.id);
  const route = canonicalTopicPath(from, topic.id);
  // Ranges and "download not included" are not one duration, so they stay in the text alone.
  const minutes = (locale === 'zh' ? /^约 (\d+) 分钟$/ : /^(\d+) min$/).exec(topic.time)?.[1];
  const plain = (text: string) => text.replaceAll('`', '');
  return [{
    '@type': 'LearningResource', '@id': reference(route, 'topic'), name: topic.name, url: publicUrl(route), description: plain(topic.line),
    inLanguage: searchLanguage[locale], author: author(locale), teaches: topic.goals.map(goal => plain(goal.text)),
    ...(minutes ? { timeRequired: `PT${minutes}M` } : {}),
    // The topic at the door belongs to the section: its page does not name its list.
    isPartOf: list.leadsTo ? collection(practiceWords[locale].section, practiceEditions[locale].root, locale) : collection(list.name, listPath(list.slug), locale),
  }, breadcrumbs(locale, [practiceStep(locale), ...list.leadsTo ? [] : [{ name: list.name, route: listPath(list.slug) }], { name: topic.name, route }])];
}

/** JSON that cannot close its script element or start another one. */
export function safeJson(value: unknown): string {
  return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, mark => '\\u' + mark.charCodeAt(0).toString(16).padStart(4, '0'));
}
