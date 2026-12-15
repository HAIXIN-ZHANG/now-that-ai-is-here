import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { ReaderScope } from '../config/reader-scope.ts';
import { previewRoot } from './preview-books.ts';
import { updateDays, type EditionUpdate } from './edition-updates.ts';

// Only the reviewed public projection is admitted. A release checkout can be shallow.
const digest = (input: string) => createHash('sha256').update(input).digest('hex');
const json = readFileSync('site/content/published-updates.json', 'utf8');
if (digest(json) !== '1ff94a0e55f1ba155080f69c2d39a116379ee9650107bff941c53124900c8335') {
  throw new Error('Unexpected edition log. Review the public projection before updating the digest.');
}
const updates: EditionUpdate[] = JSON.parse(json);

export function publishedLog({ bookId, locale }: ReaderScope) {
  const days = updateDays(updates, bookId, locale);
  const route = previewRoot(bookId, locale) + 'updates/';
  const title = locale === 'zh' ? '这一版改了什么' : 'What changed in this edition';
  return { days, route, title, sha256: digest(JSON.stringify(days)) };
}
