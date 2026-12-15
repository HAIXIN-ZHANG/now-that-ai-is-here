import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { ReaderScope } from '../config/reader-scope.ts';
import { previewRoot } from './preview-books.ts';
import { updateDays, type EditionUpdate } from './edition-updates.ts';

// Only the reviewed public projection is admitted. A release checkout can be shallow.
const digest = (input: string) => createHash('sha256').update(input).digest('hex');
const json = readFileSync('site/content/published-updates.json', 'utf8');
if (digest(json) !== '6d45f3b21db50dad076ac9aca32290aacc7b5aaa5e9073ff51fbdc0961c54da8') {
  throw new Error('Unexpected edition log. Review the public projection before updating the digest.');
}
const updates: EditionUpdate[] = JSON.parse(json);

export function publishedLog({ bookId, locale }: ReaderScope) {
  const days = updateDays(updates, bookId, locale);
  const route = previewRoot(bookId, locale) + 'updates/';
  const title = locale === 'zh' ? '这一版改了什么' : 'What changed in this edition';
  return { days, route, title, sha256: digest(JSON.stringify(days)) };
}
