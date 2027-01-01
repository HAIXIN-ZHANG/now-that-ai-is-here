import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getRevisedBook } from '../site/content/book.ts';
import { dailyLines, dailyLineSources, homeShelf, makeBanners, readBanners, writeBanners } from '../site/content/home-page.ts';
import { previewEditions } from '../site/content/preview-books.ts';
import { shelfEditions } from '../site/content/shelf-books.ts';

test('every line of the day stands word for word in the text it names', async () => {
  const sources = await dailyLineSources(), work = await getRevisedBook();
  assert.equal(new Set(dailyLines.map(({ lines }) => lines.join(''))).size, dailyLines.length);
  for (const [i, { book, slug, lines }] of dailyLines.entries()) {
    const file = previewEditions().find(item => item.bookId === book && item.locale === 'zh')?.entries.find(entry => entry.slug === slug)?.source;
    const address = book === 'work' ? work.find(({ entry }) => entry.slug === slug)!.entry.source : file ? 'book/editions/' + file : `book/shelf/${book}/zh/${slug}.md`;
    // The last mark alone can be a full stop where the sentence goes on.
    const line = lines.join('').replace(/。$/, '');
    assert.ok(readFileSync(address, 'utf8').includes(line), `${address}: no longer has “${line}”`);
    assert.ok(sources[i]!.chapter && sources[i]!.href.endsWith(`/read/${slug}/`));
  }
});

test('each banner leads somewhere, and every book of the shelf has one, with or without a line of its own', () => {
  for (const banners of [readBanners(), makeBanners(), writeBanners()]) {
    assert.ok(banners.length > 0 || !homeShelf().length);
    for (const { id, href, over, lines, action } of banners) assert.ok(href.startsWith('/zh/') && over && action && lines.length && lines.every(Boolean), id);
  }
  assert.equal(makeBanners().length, 4);
  assert.deepEqual(writeBanners().map(({ id }) => id), homeShelf().map(({ id }) => id));
  assert.ok(homeShelf().length <= Math.min(5, new Set(shelfEditions().map(({ bookId }) => bookId)).size));
});
