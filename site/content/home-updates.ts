import { bookRoot, booksIn, bookShortName, type CatalogueId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { shelfName } from '../config/shelf-section.ts';
import { sectionName } from '../config/site-sections.ts';
import { inHeadingFont } from './heading-font.ts';
import { listPicture } from './practice-directions.ts';
import { canonicalTopicPath, practiceLists, practiceTopic } from './practice.ts';
import { publishedLog } from './published-log.ts';
import { shelfEdition, shelfList } from './shelf-books.ts';
import { rowEdition, sortShelf, type ShelfRow } from './shelf-list.ts';

type Update = {
  /** A calendar day such as 2026-12-28. */
  date: string; href: string; place: string; title: string; note: string | null;
  picture: { book: CatalogueId } | { model: string } | { shelf: ShelfRow };
};

/** One topic of the last practice release and the day it went live. A date in a topic's file says when it was checked, which is no news. */
const practiceRelease = { id: 'design-systems-what-a-design-system-is-beyond-a-component-library', date: '2026-12-26' };

/** Each book's own log. No page joins them. */
export function bookLogs(locale: Locale) {
  return booksIn(locale).flatMap(({ id }) => {
    const { route, days } = publishedLog({ bookId: id, locale });
    return days.length ? [{ id, route, name: bookShortName(id, locale), date: days[0].date, update: days[0].updates[0] }] : [];
  });
}

function latestInBooks(locale: Locale): Update {
  const zh = locale === 'zh';
  const { id, name, date, update } = bookLogs(locale).sort((a, b) => Date.parse(b.update.changedAt) - Date.parse(a.update.changedAt))[0];
  const chapter = !update.number ? null
    : zh ? `第 ${update.number} ${id === 'life' ? '篇' : '章'}` : `${id === 'life' ? 'Essay' : 'Chapter'} ${update.number}`;
  return { date, href: update.href, title: update.title, note: zh ? update.sentence : null, picture: { book: id },
    place: [zh ? sectionName('books', 'zh') : null, name, chapter].filter(Boolean).join(' · ') };
}

function latestTopic(): Update {
  const { id, date } = practiceRelease;
  const list = practiceLists.find(({ topics }) => topics.some(topic => topic.id === id)), topic = practiceTopic(id);
  if (!list || !topic) throw new Error('The home page names an unknown practice topic: ' + id);
  return { date, href: canonicalTopicPath(list, id), title: topic.name, note: topic.line, picture: { model: listPicture(list.slug) },
    place: sectionName('practice', 'zh') + ' · ' + list.name };
}

/** The last chapter of the shelf book with the latest new one. A private book, which only a preview has, counts as new today. */
function latestOnShelf(): Update[] {
  const [row] = sortShelf(shelfList('zh').books, 'zh');
  if (!row) return [];
  const { language, title, latestChapter: day, finished } = rowEdition(row, 'zh');
  const last = shelfEdition(row.id, language)!.entries.at(-1)!;
  return [{ date: day ?? new Date().toISOString().slice(0, 10), href: `${bookRoot(row.id, language)}read/${last.slug}/`, title: last.title, picture: { shelf: row },
    note: finished ? '已完结。' : last.number ? `写到第 ${last.number} 章。` : null,
    place: shelfName.zh + (last.title === title ? '' : ' · ' + title) }];
}

/** What is new, the latest first: one row for each section in Chinese, and one for the English books. */
export function homeUpdates(locale: Locale) {
  const rows = locale === 'zh' ? [...latestOnShelf(), latestTopic(), latestInBooks('zh')] : [latestInBooks('en')];
  return rows.sort((a, b) => b.date.localeCompare(a.date)).map(row => ({ ...row, readingFont: !inHeadingFont(row.title) || undefined }));
}
