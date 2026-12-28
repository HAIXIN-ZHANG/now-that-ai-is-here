import { bookRoot, booksIn, bookShortName, type CatalogueId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { sectionName } from '../config/sections.ts';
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

/** The first topic, in the order of the catalogue, among those checked on the latest day. */
function latestTopic(): Update {
  const topics = practiceLists.flatMap(list => list.topics.flatMap(({ id }) => {
    const topic = practiceTopic(id);
    return topic ? [{ list, topic }] : [];
  }));
  const { list, topic } = topics.reduce((latest, item) => item.topic.checked > latest.topic.checked ? item : latest);
  return { date: topic.checked, href: canonicalTopicPath(list, topic.id), title: topic.name, note: topic.line, picture: { model: listPicture(list.slug) },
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
    place: sectionName('shelf', 'zh') + (last.title === title ? '' : ' · ' + title) }];
}

/** What is new, the latest first: one row for each section in Chinese, and one for the English books. */
export function homeUpdates(locale: Locale) {
  const rows = locale === 'zh' ? [...latestOnShelf(), latestTopic(), latestInBooks('zh')] : [latestInBooks('en')];
  return rows.sort((a, b) => b.date.localeCompare(a.date)).map(row => ({ ...row, readingFont: !inHeadingFont(row.title) || undefined }));
}
