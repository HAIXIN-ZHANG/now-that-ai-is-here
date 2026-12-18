import assert from 'node:assert/strict';
import test from 'node:test';
import { bookmarkStorageKey, chapterRoot, chapterVisitKeys } from '../site/config/reader-scope.ts';

const pages = '/now-that-ai-is-here';
const legacy = '/vibe-coding-then-what';
const origin = 'https://reader.example';
const zh = { bookId: 'work', locale: 'zh' } as const;
const en = { bookId: 'work', locale: 'en' } as const;
const life = { bookId: 'life', locale: 'zh' } as const;

test('only Pages looks up old visits in precisely the same chapter, book and language', () => {
  for (const scope of [zh, en, life]) {
    const suffix = ':' + scope.bookId + ':' + scope.locale + ':same';
    assert.deepEqual(chapterVisitKeys(scope, 'same', pages), {
      key: 'vctw.chapter-visit.v1:' + pages + suffix,
      legacyKey: 'vctw.chapter-visit.v1:' + legacy + suffix,
    });
    for (const prefix of ['', '/custom', pages + '/preview']) {
      assert.equal(chapterVisitKeys(scope, 'same', prefix).legacyKey, null);
    }
  }
});

test('Pages carries both languages forward once and never revives deleted bookmarks', async t => {
  const previous = process.env.NEXT_PUBLIC_BASE_PATH;
  process.env.NEXT_PUBLIC_BASE_PATH = pages;
  t.after(() => {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_BASE_PATH;
    else process.env.NEXT_PUBLIC_BASE_PATH = previous;
    Reflect.deleteProperty(globalThis, 'window');
  });
  const { loadBookmarks, changeBookmark } = await import('../site/components/reading/bookmark-store.ts');
  const data = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  };
  Object.defineProperty(globalThis, 'window', { configurable: true, value:
    Object.assign(new EventTarget(), { location: { origin }, localStorage }) });
  const mark = (href: string) => ({ href, title: 'Chapter', label: 'Paragraph' });
  const path = chapterRoot(zh) + 'same/?v=123&from=' + legacy + '#part';
  const english = chapterRoot(en) + 'same/#section';
  const other = chapterRoot(life) + 'same/';
  const key = bookmarkStorageKey('work', 'zh', legacy);
  const old = JSON.stringify([
    mark(legacy + path), mark(origin + legacy + english), mark(legacy + other),
    mark('https://elsewhere.example' + legacy + path), mark(legacy + '/bad/..' + path),
    mark(pages + chapterRoot(zh) + 'other/'), { unsupported: true },
  ]);
  data.set(key, old);
  data.set(bookmarkStorageKey('life', 'zh', legacy), JSON.stringify([mark(legacy + other), mark(legacy + path)]));
  assert.deepEqual(loadBookmarks(zh), [mark(pages + path)]);
  assert.deepEqual(loadBookmarks(life), [mark(pages + other)]);
  assert.equal(data.size, 2);
  assert.deepEqual(changeBookmark(zh, mark(pages + path), false), []);
  assert.deepEqual(loadBookmarks(en), [mark(origin + pages + english)]);
  assert.deepEqual(changeBookmark(en, mark(pages + english), false), []);
  assert.equal(data.get(bookmarkStorageKey('work', 'zh', pages)), '[]');
  assert.deepEqual(loadBookmarks(zh), []);
  assert.deepEqual(loadBookmarks(en), []);
  assert.equal(data.get(key), old);
});
