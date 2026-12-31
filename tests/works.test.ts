import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { bookCatalog } from '../site/config/books.ts';
import { published } from '../site/config/published.ts';
import { publishedView, register, type Work } from '../site/config/works.ts';
import { chapterNumber } from '../site/content/manifest.ts';
import { checkEntries, previewChapters, previewEditions, type PreviewEntry } from '../site/content/preview-books.ts';

// An invented work. Real unpublished text never belongs in this public repository.
const story: Work = {
  ...register.works.guide, path: 'books/paper-boat/', revision: '2026-01-01',
  rights: { licence: { name: 'All rights reserved', url: null }, author: { zh: '虚构作者', en: 'Nobody Real' }, year: 2026 },
  editions: { zh: { title: '虚构的纸船', shortName: '纸船', scope: '虚构短篇', status: '一篇', readerCover: '/covers/paper-boat.webp' } },
  named: { en: { title: 'The Invented Paper Boat', shortName: 'Boat', scope: 'Invented', readerCover: '/covers/paper-boat-en.webp' } },
};
const having = (change: Partial<Work>) => ({ ...register, works: { ...register.works, 'paper-boat': { ...story, ...change } } });
const words = /paper-boat|纸船|Paper Boat|虚构|Nobody Real/;

test('a draft leaves the published view exactly as it was, and publishing it is one word', () => {
  assert.deepEqual(publishedView(having({ visibility: 'draft' })), publishedView(register));
  assert.match(JSON.stringify(publishedView(having({}))), words);
  const hidden = { sections: { ...register.sections, stories: { ...register.sections.books, visibility: 'draft' as const } }, works: register.works };
  assert.deepEqual(publishedView(hidden), publishedView(register));
  assert.throws(() => publishedView({ ...hidden, works: { boat: { ...story, section: 'stories' } } }), /section is not published/);
});

test('a work without its own rights stops the build, even as a draft', () => {
  const { licence, author, year } = story.rights;
  for (const rights of [undefined, {}, { author, year }, { licence, year }, { licence, author }, { licence: { name: 'Unclear' }, author, year }]) {
    assert.throws(() => publishedView(having({ visibility: 'draft', rights: rights as Work['rights'] })), /"paper-boat": declare its own licence/);
  }
  assert.equal(publishedView(having({})).works['paper-boat'].rights.licence.url, null, 'never the books’ licence');
});

test('an ID or address that is already in use is refused', () => {
  assert.throws(() => publishedView(having({ path: 'books/production-guide/' })), /another work has this path/);
  assert.throws(() => publishedView(having({ path: 'books/everyday-life/' })), /belongs to a book/);
  assert.throws(() => publishedView({ ...register, works: { life: story } }), /belongs to a book/);
});

test('the site reads the current published view, and every listed text belongs to a registered work', () => {
  assert.deepEqual(published, publishedView(register), 'run npm run codegen');
  const index: Record<string, { bookId: string }[]> = JSON.parse(readFileSync('book/editions/index.json', 'utf8'));
  const known = new Set([...Object.keys(bookCatalog), ...Object.keys(register.works)]);
  for (const { bookId } of Object.values(index).flat()) assert.ok(known.has(bookId), bookId);
});

test('every text in book/editions is listed once, with a title and an address of its own', () => {
  const index: Record<'entries' | 'about', PreviewEntry[]> = JSON.parse(readFileSync('book/editions/index.json', 'utf8'));
  const rows = [...index.entries, ...index.about];
  const files = readdirSync('book/editions', { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.md'));
  // The notes about Volume I are read by name, so they have no row.
  assert.deepEqual(rows.map(row => row.source).sort(), files.filter(file => !file.startsWith('about/work-')).sort());
  assert.ok(rows.every(row => row.title && row.slug));
  assert.equal(new Set(rows.map(row => [row.bookId, row.locale, row.slug].join())).size, rows.length);
});

test('an edition opens whole, in its own words, with its drafts labelled', () => {
  const original = previewEditions().find(row => row.bookId === 'guide' && row.locale === 'zh')!.entries, drafts = register.works.guide.drafts;
  // Invented titles. Only the places come from the real edition.
  const english = original.map((row, order): PreviewEntry => ({ ...row, locale: 'en', title: 'Invented ' + order, source: row.source!.replace('/zh/', '/en/'),
    label: row.kind === 'opening' ? 'Preface' : row.kind === 'closing' ? 'Afterword' : 'Chapter ' + order, partTitle: row.part === null ? null : 'Part ' + row.part + ' · Invented' }));
  checkEntries(original, 'guide/zh', drafts);
  checkEntries(english, 'guide/en', drafts, original);
  const changed = (order: number, change: Partial<PreviewEntry>) => english.map((row, i) => i === order ? { ...row, ...change } : row);
  for (const [rows, reason] of [
    [english.slice(0, -1), /Not the pieces of the original/],
    [changed(18, { draft: undefined }), /Invalid draft status or numbering at guide\/en\/18/],
    [changed(5, { draft: true }), /Invalid draft status or numbering at guide\/en\/05/],
    [changed(3, { label: '第3章' }), /numbering at guide\/en\/03/], [changed(20, { label: '尾声' }), /numbering at guide\/en\/20/],
    [changed(2, { part: 3, partTitle: english[18].partTitle }), /numbering at guide\/en\/02/],
    [changed(8, { partTitle: 'Part 2 · Another' }), /numbering at guide\/en\/08/],
    [changed(4, { title: original[4].title }), /Not the piece of the original at guide\/en\/04/],
    [english.map(row => ({ ...row, partTitle: original[row.order].partTitle })), /Not the piece of the original at guide\/en\/01/],
  ] as const) assert.throws(() => checkEntries(rows, 'guide/en', drafts, original), reason);
});

test('an essay added later has no number, moves no other address and can wait for its translation', () => {
  const [zh, en] = (['zh', 'en'] as const).map(locale => previewEditions().find(row => row.bookId === 'life' && row.locale === locale)!.entries);
  const added = zh.filter(row => row.kind === 'essay' && row.number === null);
  assert.deepEqual(added.map(({ slug }) => [slug, en.some(row => row.slug === slug)]), [['one-dish', true], ['oven-clock', true]]);
  checkEntries(zh, 'life/zh');
  checkEntries(en, 'life/en', [], zh);
  checkEntries(en.filter(row => row.slug !== 'one-dish').map((row, order) => ({ ...row, order })), 'life/en', [], zh);
  const changed = (slug: string, change: Partial<PreviewEntry>) => zh.map(row => row.slug === slug ? { ...row, ...change } : row);
  for (const rows of [changed('one-dish', { slug: 'essay-53' }), changed('one-dish', { label: '' }), changed('essay-30', { slug: 'essay-31', number: 31 }), zh.filter(row => row.number !== 30)]) {
    assert.throws(() => checkEntries(rows, 'life/zh'));
  }
  assert.throws(() => checkEntries(en.filter(row => row.number !== 52), 'life/en', [], zh), /Not the pieces of the original/);
  assert.deepEqual(previewChapters(previewEditions().find(row => row.bookId === 'life' && row.locale === 'zh')!).filter(({ entry }) => ['essay-29', 'one-dish', 'essay-30', 'essay-52'].includes(entry.id))
    .map(({ entry }) => chapterNumber(entry)), [29, undefined, 30, 52]);
});
