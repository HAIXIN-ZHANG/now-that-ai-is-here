import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { hasEdition } from '../config/books.ts';
import type { ReaderScope } from '../config/reader-scope.ts';
import { volumeTwoProofLabel } from './downloads.ts';
import { previewRoot } from './preview-books.ts';
import { updateDays, type EditionUpdate } from './edition-updates.ts';

// Only the reviewed public projection is admitted. A release checkout can be shallow.
const digest = (input: string) => createHash('sha256').update(input).digest('hex');
const json = readFileSync('site/content/published-updates.json', 'utf8');
if (digest(json) !== 'e1f2ac453af3ca851c488838a15fcf495c0340a27e64db908d9025ad72a532b6') {
  throw new Error('Unexpected edition log. Review the public projection before updating the digest.');
}
const chapters: EditionUpdate[] = JSON.parse(json);

// Book-level releases share the dated log but never trigger a chapter visit notice.
type ReleaseNote = Omit<EditionUpdate, 'chapterId' | 'number'> & { chapterId?: never; number: null };
const booksRelease = '2026-12-20T17:53:36Z';
const releases: readonly ReleaseNote[] = [
  { eventId: 'volume-two-zh-proof', bookId: 'life', locale: 'zh', number: null, changedAt: booksRelease, href: '/zh/books/everyday-life/about/',
    title: '第二册中文 PDF 校样', sentence: `“关于这一版”新增了“${volumeTwoProofLabel('zh')}”链接。` },
  { eventId: 'volume-two-en-proof', bookId: 'life', locale: 'en', number: null, changedAt: booksRelease, href: '/books/everyday-life/about/',
    title: 'Volume II in English · PDF proof', sentence: `Added “${volumeTwoProofLabel('en')}” to “About this edition”.` },
  { eventId: 'guide-final-three-drafts', bookId: 'guide', locale: 'zh', number: null, changedAt: booksRelease, href: '/zh/books/production-guide/read/incident/',
    title: '第 18、19 章和尾声开放试读', sentence: '这三篇都是初稿，作者正在修订。' },
  { eventId: 'guide-en-beta', bookId: 'guide', locale: 'en', number: null, changedAt: '2026-12-31T08:00:00Z', href: '/books/production-guide/read/',
    title: 'The guide is now in English', sentence: 'It has a preface, 19 chapters and an afterword. The last two chapters and the afterword are drafts, and the author is still revising them.' },
];
const updates = [...chapters, ...releases];

const ids = new Set<string>();
for (const { eventId, chapterId, bookId, locale } of updates) {
  if (!hasEdition(bookId, locale)) throw new Error(`An update names an edition that is not registered: ${bookId}/${locale}`);
  const pattern = chapterId ? /^[0-9a-f]{64}$/ : /^[a-z0-9-]+$/;
  if (!eventId || !pattern.test(eventId) || ids.has(eventId)) throw new Error('Invalid or duplicate update ID');
  ids.add(eventId);
}

export function seriesUpdates(locale: ReaderScope['locale']) {
  return updates.filter(row => row.locale === locale)
    .sort((a, b) => Date.parse(b.changedAt) - Date.parse(a.changedAt));
}

export function publishedLog({ bookId, locale }: ReaderScope) {
  const days = updateDays(updates, bookId, locale);
  const route = previewRoot(bookId, locale) + 'updates/';
  const title = locale === 'zh' ? '这一版改了什么' : 'What changed in this edition';
  return { days, route, title, sha256: digest(JSON.stringify(days)) };
}
