import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { coverTitle, titleWords } from '../site/content/cover-title.ts';
import { coverArt, type CoverTitle } from '../site/content/shelf-cover.ts';

const upright: CoverTitle = { place: 'columns', size: 48, leading: 1.18, lines: ['半页纸'] };
const below: CoverTitle = { place: 'bottom', size: 40.8, leading: 1.12, lines: ['Notes on', 'a Drawer'] };
const books = ['novels', 'short-stories', 'essays', null].flatMap(category => Array.from({ length: 150 }, (_, i) => ({ id: `book-${i}`, category })));

test('a book keeps its cover for ever', () => {
  // Every ground and every mark. When this fails, covers that readers know would change:
  // keep the old drawing for the books that are out and add the new one beside it.
  const covers = books.flatMap(({ id, category }) => [upright, below].map(title => coverArt(id, category, title)));
  assert.equal(createHash('sha256').update(JSON.stringify(covers)).digest('hex'), 'dd3f0c955f6e6e0f3f2d99dd5603dc2b23ea322e60340b220b3109d2d6db6edb');
  assert.equal(new Set(covers.map(({ ground }) => ground)).size, 15);
});

test('a new title keeps the colours, and every drawing is complete', () => {
  for (const { id, category } of books) {
    const [first, second] = [upright, below].map(title => coverArt(id, category, title));
    assert.deepEqual([first.ground, first.ink, first.mark], [second.ground, second.ink, second.mark]);
    assert.doesNotMatch(JSON.stringify([first, second]), /NaN|Infinity|null/);
  }
});

test('a title breaks between words and fits its cover', () => {
  assert.deepEqual(titleWords('怎样和一盆绿萝相处').slice(0, 3), ['怎样', '和', '一盆']);
  const lines = (title: string, place: 'columns' | 'rows') => Array.from({ length: 40 }, (_, i) => coverTitle(`book-${i}`, title))
    .find(cover => (cover.place === 'columns') === (place === 'columns'))?.lines;
  assert.deepEqual(lines('飞船晚点四十年', 'columns'), ['飞船晚点', '四十年']);
  assert.deepEqual(lines('重生之我在公司修打印机', 'columns'), ['重生之我在', '公司修打印机']);
  assert.deepEqual(lines('楼下的猫今天请假', 'rows'), ['楼下的猫', '今天请假']);
  assert.equal(lines('Notes on a Drawer', 'columns'), undefined);
  assert.equal(lines('最后一块饼干是谁吃的？', 'rows')?.join(''), '最后一块饼干是谁吃的？');
  // Too long for a cover: it ends in a mark that says so, and the page beside it has the whole title.
  const long = coverTitle('book-1', '很长很长的书名'.repeat(12));
  assert.ok(long.lines.length <= 6 && long.lines.at(-1)!.endsWith('…'));
});
