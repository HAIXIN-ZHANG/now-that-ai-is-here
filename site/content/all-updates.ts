import { bookRoot, bookShortName } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { shelfName } from '../config/shelf-section.ts';
import { sectionName, type SectionId } from '../config/site-sections.ts';
import { updateDay, type EditionUpdate } from './edition-updates.ts';
import { inHeadingFont } from './heading-font.ts';
import { readPracticeLog } from './practice-log.ts';
import { listPath, practiceLists, practiceProject, type PracticeList } from './practice.ts';
import { seriesUpdates } from './published-log.ts';
import { shelfList, siteShelf } from './shelf-books.ts';
import { rowEdition } from './shelf-list.ts';

// Everything new or changed on the site, one row for each chapter, checklist or shelf book and day.
export type UpdateRow = {
  section: SectionId;
  /** A calendar day such as 2026-12-28. */
  date: string; href: string; name: string;
  /** Where it is, after the name of its section. */
  place: string[];
  /** A few words on what happened, and the words that show it. A hand-written sentence has no kind. */
  kind: string | null; detail: string | null;
  /** `added` counts new topics and needs no detail on a phone. `changed` shows its kind as a mark. */
  mark?: 'added' | 'changed';
};

/** Lines written by hand, such as the opening of a section, once the author has read the words. */
const handWritten: Record<Locale, readonly UpdateRow[]> = {
  zh: [{ section: 'books', date: '2026-12-30', href: '/zh/books/everyday-life/read/', name: '省下来的时间，去哪儿了？', place: [], kind: null,
    detail: '第二册添了两篇，《一共一道菜》和《烤箱怎么慢了？》。一个网站只有一道菜，一台烤箱快了七分钟。' }, {
    section: 'practice', date: '2026-12-30', href: '/zh/practice/course-signup/', name: '课程报名系统', place: [], kind: null,
    detail: '25 个主题都加了讲解，先读几分钟，再动手。' }, {
    section: 'practice', date: '2026-12-31', href: '/zh/practice/', name: '全部主题', place: [], kind: null,
    detail: '492 个主题都写完了，每个先讲几分钟，再动手。' }],
  en: [{ section: 'books', date: '2026-12-31', href: '/books/everyday-life/read/', name: 'Where Does the Saved Time Go?', place: [], kind: null,
    detail: 'Two more essays in Volume II, “One Dish, All Told” and “Why’s the Oven Running Slow?”. A website with one dish on it, and an oven that was seven minutes fast.' }, {
    section: 'practice', date: '2026-12-30', href: '/practice/course-signup/', name: 'An enrolment site', place: ['Practice'], kind: null,
    detail: 'Practice is now in English. Start with 25 small jobs, each with a short read first.' }],
};

/** The days that have something, in the order the rows are in. */
export function byDay<T extends { date: string }>(rows: readonly T[]) {
  const days = new Map<string, T[]>();
  for (const row of rows) days.set(row.date, [...days.get(row.date) ?? [], row]);
  return [...days].map(([date, entries]) => ({ date, rows: entries }));
}

const added = { zh: '”中新增的内容包括“', en: '”, a new sentence reads “' } as const;
const revised = { zh: '”中有一句改为“', en: '”, one sentence now reads “' } as const;

/** The book's log writes one sentence in full, with a heading before it. The table keeps the sentence and says what happened to it. */
function quoted(sentence: string, locale: Locale) {
  for (const [kind, words] of [['added', added[locale]], ['revised', revised[locale]]] as const) {
    const start = sentence.indexOf(words);
    if (start > 0 && sentence.endsWith('”')) return { kind, text: sentence.slice(start + words.length, -1) };
  }
  return null;
}

function bookChange(entries: readonly Pick<EditionUpdate, 'sentence'>[], locale: Locale): Pick<UpdateRow, 'kind' | 'detail'> {
  const zh = locale === 'zh', [{ sentence }] = entries, quote = quoted(sentence, locale);
  if (entries.length === 1) return !quote ? { kind: null, detail: sentence }
    : { kind: quote.kind === 'added' ? zh ? '新增一句' : 'New sentence' : zh ? '改了一句' : 'Sentence changed', detail: quote.text };
  const detail = !quote ? sentence : quote.kind === 'added' ? zh ? '新增一句：' + quote.text : `New sentence: “${quote.text}”`
    : zh ? '其中一句：' + quote.text : `One sentence now reads “${quote.text}”`;
  return { kind: zh ? `改了 ${entries.length} 处` : `${entries.length} changes`, detail };
}

function bookRows(locale: Locale): UpdateRow[] {
  const zh = locale === 'zh', groups = new Map<string, ReturnType<typeof seriesUpdates>>();
  for (const entry of seriesUpdates(locale)) {
    const key = [updateDay(entry), entry.bookId, entry.chapterId ?? entry.eventId].join(' ');
    groups.set(key, [...groups.get(key) ?? [], entry]);
  }
  return [...groups.values()].map(entries => {
    const [first] = entries, { bookId, number } = first, essay = bookId === 'life';
    const chapter = !number ? [] : [zh ? `第 ${number} ${essay ? '篇' : '章'}` : `${essay ? 'Essay' : 'Chapter'} ${number}`];
    return { section: 'books', date: updateDay(first), href: first.href, name: first.title, place: [bookShortName(bookId, locale), ...chapter],
      ...bookChange(entries, locale) };
  });
}

const checklists = [...practiceLists, practiceProject];
const topicLists = new Map(checklists.flatMap(list => list.topics.map(({ id, title }) => [id, { list, title }] as const)).reverse());

// The row shows one line of names on a computer. More would only add weight, so the rest stays on the checklist.
const nameRoom = 40;
function topicNames(titles: readonly string[]) {
  const shown: string[] = [];
  let room = nameRoom;
  for (const title of titles) {
    if (room <= 0) return shown.join('；') + '…';
    shown.push(title);
    room -= [...title].reduce((sum, letter) => sum + (letter > '⺀' ? 1 : .55), 1);
  }
  return shown.join('；');
}

function practiceRows(): UpdateRow[] {
  return readPracticeLog().releases.flatMap(({ date, new: fresh, changed }) => {
    const lists = new Map<PracticeList, { fresh: string[]; changed: string[] }>();
    for (const [kind, ids] of [['fresh', fresh], ['changed', changed]] as const) {
      for (const id of ids) {
        // The log keeps every topic. One that is hidden in the backend has no row.
        const found = topicLists.get(id);
        if (!found) continue;
        const { list, title } = found;
        if (!lists.has(list)) lists.set(list, { fresh: [], changed: [] });
        lists.get(list)![kind].push(title);
      }
    }
    return [...lists].map(([list, titles]): UpdateRow => ({
      section: 'practice', date, href: listPath(list.slug), name: list.name, place: list.field ? [list.field] : [],
      kind: !titles.fresh.length ? '改过' : `新增 ${titles.fresh.length} 个主题` + (titles.changed.length ? `，改过 ${titles.changed.length} 个` : ''),
      detail: topicNames([...titles.changed, ...titles.fresh]),
      mark: !titles.fresh.length ? 'changed' : titles.changed.length ? undefined : 'added',
    }));
  });
}

/** The latest chapter of each shelf book. A private book, which only a preview has, counts as new today. */
function shelfRows(locale: Locale): UpdateRow[] {
  // Read once: a preview reads the folders again at each call.
  const zh = locale === 'zh', shelf = siteShelf(), editions = new Map(shelf.books.map(book => [book.id, book.editions]));
  return shelfList(locale, shelf).books.flatMap((row): UpdateRow[] => {
    const { language, title, latestChapter, finished } = rowEdition(row, locale);
    // The English list has only what can be read in English.
    if (!zh && language !== 'en') return [];
    const last = editions.get(row.id)![language]!.entries.at(-1)!;
    return [{ section: 'shelf', date: latestChapter ?? new Date().toISOString().slice(0, 10), href: `${bookRoot(row.id, language)}read/${last.slug}/`,
      name: last.title, place: last.title === title ? [] : [title], kind: null,
      detail: finished ? zh ? '已完结。' : 'Finished.' : !last.number ? null : zh ? `写到第 ${last.number} 章。` : `Up to chapter ${last.number}.` }];
  });
}

/** Every row, the latest day first. */
export function allUpdates(locale: Locale): UpdateRow[] {
  return [...handWritten[locale], ...shelfRows(locale), ...locale === 'zh' ? practiceRows() : [], ...bookRows(locale)]
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** The sections that have rows, in the site's order, and the first day on record. The shelf keeps only the latest chapter of a book, so it has no such day. */
export function updateSections(rows: readonly UpdateRow[], locale: Locale) {
  return (['books', 'practice', 'shelf'] as const).filter(id => rows.some(({ section }) => section === id))
    .map(id => ({ id, name: id === 'shelf' ? shelfName[locale] : sectionName(id, locale), since: id === 'shelf' ? null : rows.findLast(({ section }) => section === id)!.date }));
}

/** The newest rows, with every section among them: the newest row of a missing one takes the last place. */
export function newestUpdates(rows: readonly UpdateRow[], count = 5) {
  const newest = rows.slice(0, count);
  const missing = [...new Map(rows.map(row => [row.section, row] as const).toReversed()).values()].filter(({ section }) => !newest.some(row => row.section === section));
  for (const row of missing) {
    // Never the only row of its section, which would only move the gap.
    const spare = newest.findLastIndex(({ section }) => newest.filter(other => other.section === section).length > 1);
    newest.splice(spare, 1);
    newest.push(row);
  }
  return newest.sort((a, b) => b.date.localeCompare(a.date));
}

/** What the home page shows, each name with whether the heading font lacks it. */
export const homeUpdates = (locale: Locale) =>
  newestUpdates(allUpdates(locale)).map(row => ({ ...row, readingFont: !inHeadingFont(row.name) || undefined }));

/** The newest rows of the practice section, for its own first page. */
export const practiceUpdates = () => practiceRows().slice(0, 3);

export type TopicMark = { kind: '新增' | '改过'; date: string };
/** What the log says about one checklist: its last change, and a mark for each topic that joined or changed after the list began. */
export function checklistChanges(list: PracticeList) {
  const { releases } = readPracticeLog(), own = new Set(list.topics.map(({ id }) => id));
  const days = releases.filter(release => [...release.new, ...release.changed].some(id => own.has(id)));
  const began = days.at(-1)?.date, marks = new Map<string, TopicMark>();
  for (const { date, new: fresh, changed } of days.toReversed()) {
    for (const id of fresh) if (own.has(id) && date !== began) marks.set(id, { kind: '新增', date });
    for (const id of changed) if (own.has(id)) marks.set(id, { kind: '改过', date });
  }
  return { last: days[0]?.date, marks };
}
