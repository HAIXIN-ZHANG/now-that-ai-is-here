import assert from 'node:assert/strict';
import test from 'node:test';
import { chapterManifest } from '../site/content/manifest.ts';
import { parseMarkdown } from '../site/content/markdown.ts';
import { buildSearchIndex } from '../site/content/build-search-index.ts';
import { readSearchIndex, searchEntries } from '../site/content/search.ts';
import { indexFilename, searchSource } from '../site/components/search/search-source.ts';
import { generateStaticParams } from '../site/app/search-index/[locale]/route.ts';
import { bookmarkStorageKey, chapterRoot, type ReaderScope } from '../site/config/reader-scope.ts';
import { changeBookmark, loadBookmarks, subscribeBookmarks } from '../site/components/reading/bookmark-store.ts';
import { resolveReadingPosition } from '../site/reading-progress/model.ts';
import { readingKey, readingStore } from '../site/reading-progress/store.ts';

const scopes = [
  { bookId: 'work', locale: 'zh' }, { bookId: 'work', locale: 'en' },
  { bookId: 'life', locale: 'zh' }, { bookId: 'life', locale: 'en' },
] satisfies ReaderScope[];
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const origin = 'https://reader.example';
const fixture = scopes.map(({ bookId, locale }) => {
  const title = bookId + '-' + locale;
  return {
    entry: { ...chapterManifest[0], bookId, locale, title, slug: 'same', id: 'p4-roll-call' },
    ...parseMarkdown('# ' + title + '\n\n## Same\n\nNeedle ' + title),
  };
});

test('search scopes identical IDs, paths, topics and language to the selected edition', () => {
  const files = generateStaticParams().map(item => item.locale);
  assert.ok(files.includes('zh.json') && files.includes('en.json'));
  assert.equal(new Set(files).size, files.length);
  const names = new Set<string>();
  for (const book of ['work', 'life', 'guide'] as const) {
    for (const locale of ['zh', 'en'] as const) {
      const name = indexFilename(book, locale);
      assert.equal(searchSource(locale, book).path, '/search-index/' + name);
      names.add(name);
    }
  }
  assert.equal(names.size, 6);
  for (const { bookId, locale } of scopes) {
    const index = buildSearchIndex(fixture, locale, bookId);
    assert.equal(readSearchIndex(index, locale, bookId), index);
    const hits = searchEntries(index, 'needle', locale, bookId);
    assert.equal(hits.length, 1);
    assert.equal(hits[0].href, chapterRoot({ bookId, locale }) + 'same/#same');
    assert.equal(hits[0].entry.chapterTitle, bookId + '-' + locale);
    if (bookId === 'life') {
      for (const query of ['Chapter 21', '事务', 'transactions']) assert.deepEqual(searchEntries(index, query, locale, bookId), []);
    }
    for (const other of scopes) {
      if (bookId === other.bookId && locale === other.locale) continue;
      assert.throws(() => readSearchIndex(index, other.locale, other.bookId));
      assert.throws(() => readSearchIndex({ ...index, locale: other.locale, bookId: other.bookId }, other.locale, other.bookId));
      assert.deepEqual(searchEntries(index, 'needle', other.locale, other.bookId), []);
    }
  }
});

function localBrowser() {
  const values = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
  const browser = Object.assign(new EventTarget(), { location: { origin }, localStorage });
  Object.defineProperty(globalThis, 'window', { value: browser, configurable: true });
  return values;
}

test('same chapter ID in four editions resumes within its own book, without touching either legacy key', () => {
  const values = localBrowser();
  assert.equal(readingKey('work', 'zh'), 'vctw.reading.v1.last');
  assert.equal(readingKey('work', 'en'), 'vctw.reading.v1.en.last');
  const chapters = scopes.map(scope => ({
    chapterId: 'same', href: chapterRoot(scope) + 'same/', title: 'Title', sourceHash: 'a'.repeat(64),
    headings: scopes.map((_, i) => ({ id: 's' + i, title: 'Part ' + i })),
  }));
  let notifications = 0;
  const unsubscribe = readingStore('work', 'zh').subscribe(() => notifications++);
  scopes.forEach(({ bookId, locale }, i) => {
    assert.ok(readingStore(bookId, locale).write({ version: 1, chapterId: 'same', headingId: 's' + i, sourceHash: 'a'.repeat(64) }));
  });
  unsubscribe();
  assert.equal(values.size, 4);
  assert.equal(notifications, 1);
  assert.ok(!values.has(readingKey('guide', 'zh')));
  scopes.forEach((scope, i) => {
    const raw = readingStore(scope.bookId, scope.locale).getSnapshot();
    assert.equal(resolveReadingPosition(raw, chapters, scope)?.href, chapters[i].href + '#s' + i);
    assert.equal(resolveReadingPosition(raw, chapters.filter((_, j) => j !== i), scope), null);
  });
});

test('editing one bookmark retains unseen languages, old URLs and unrecognised records', () => {
  const values = localBrowser();
  const marks = scopes.map(scope => ({
    href: prefix + chapterRoot(scope) + 'same/?section=one&v=abcdef012345#passage-a',
    title: 'A', label: scope.bookId + scope.locale,
  }));
  const oldKey = 'vctw.reader-bookmarks.v1' + prefix;
  const old = { ...marks[0], href: origin + marks[0].href.replace('/same/', '/original-same/') };
  const retained = [old, marks[1], { unrelated: 'future-format' }];
  values.set(oldKey, JSON.stringify(retained));
  let events = 0;
  const off = subscribeBookmarks(scopes[0], () => events++);
  assert.deepEqual(loadBookmarks(scopes[0]), [old]);
  assert.deepEqual(loadBookmarks(scopes[1]), [marks[1]]);
  for (const i of [2, 3]) {
    assert.deepEqual(changeBookmark(scopes[i], marks[i], true), [marks[i]]);
    assert.equal(changeBookmark(scopes[i], marks[0], false), null);
    assert.equal(changeBookmark(scopes[i], marks[5 - i], true), null);
    assert.deepEqual(loadBookmarks(scopes[i]), [marks[i]]);
  }
  assert.equal(events, 0);
  assert.equal(values.get(oldKey), JSON.stringify(retained));
  assert.equal(changeBookmark(scopes[0], marks[1], false), null);
  assert.deepEqual(changeBookmark(scopes[0], marks[0], true), [marks[0], old]);
  assert.deepEqual(changeBookmark(scopes[0], marks[0], false), [old]);
  off();
  assert.equal(events, 2);
  assert.equal(values.get(oldKey), JSON.stringify(retained));
  assert.equal(values.size, 3);
  assert.ok(!values.has(bookmarkStorageKey('guide', 'zh', prefix)));
  values.set(oldKey, 'bad');
  assert.equal(changeBookmark(scopes[1], marks[1], false), null);
  assert.equal(values.get(oldKey), 'bad');
});
