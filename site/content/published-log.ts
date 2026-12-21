import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { ReaderScope } from '../config/reader-scope.ts';
import { volumeTwoProofLabel } from './downloads.ts';
import { previewRoot } from './preview-books.ts';
import { updateDays, type EditionUpdate } from './edition-updates.ts';

// Only the reviewed public projection is admitted. A release checkout can be shallow.
const digest = (input: string) => createHash('sha256').update(input).digest('hex');
const json = readFileSync('site/content/published-updates.json', 'utf8');
if (digest(json) !== '1e93d065807cab6f61ab4f1467482ecea72ffe1eb20f785e7e04d4cb56678f79') {
  throw new Error('Unexpected edition log. Review the public projection before updating the digest.');
}
const chapters: EditionUpdate[] = JSON.parse(json);

// Book-level releases share the dated log but never trigger a chapter visit notice.
type ReleaseNote = Omit<EditionUpdate, 'chapterId' | 'number'> & { chapterId?: never; number: null };
const booksRelease = '2026-12-20T17:53:36Z';
const releases: readonly ReleaseNote[] = [
  { bookId: 'life', locale: 'zh', number: null, changedAt: booksRelease, href: '/zh/books/everyday-life/about/',
    title: '第二册中文 PDF 校样', sentence: `“关于这一版”新增了“${volumeTwoProofLabel('zh')}”链接。` },
  { bookId: 'life', locale: 'en', number: null, changedAt: booksRelease, href: '/books/everyday-life/about/',
    title: 'Volume II in English · PDF proof', sentence: `Added “${volumeTwoProofLabel('en')}” to “About this edition”.` },
  { bookId: 'guide', locale: 'zh', number: null, changedAt: booksRelease, href: '/zh/books/production-guide/read/incident/',
    title: '第 18、19 章和尾声开放试读', sentence: '这三篇都是初稿，作者正在修订。' },
];
const updates = [...chapters, ...releases];

export function publishedLog({ bookId, locale }: ReaderScope) {
  const days = updateDays(updates, bookId, locale);
  const route = previewRoot(bookId, locale) + 'updates/';
  const title = locale === 'zh' ? '这一版改了什么' : 'What changed in this edition';
  return { days, route, title, sha256: digest(JSON.stringify(days)) };
}
