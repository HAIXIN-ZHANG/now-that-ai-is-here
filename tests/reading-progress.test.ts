import { getRevisedBook } from '../site/content/book.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadBook } from '../site/content/load-book.ts';
import { readingLocator } from '../site/content/reading-locator.ts';
import { parseReadingPosition, resolveReadingPosition, readingStorageKey } from '../site/reading-progress/model.ts';
import published from '../site/reading-progress/published-sections.json' with { type: 'json' };
import { createReadingStore } from '../site/reading-progress/store.ts';
import { legacyHeadingAliases } from '../site/content/manifest.ts';

const chapters = (await loadBook()).map(readingLocator);
const chapter = chapters[1];
const position = { version: 1 as const, chapterId: chapter.chapterId, headingId: chapter.headings[1].id, sourceHash: chapter.sourceHash };

test('Continue projects only current public identities and live headings from approved sources', () => {
  assert.equal(chapters.length, 51);
  assert.deepEqual(chapters.slice(0, 3).map(item => item.chapterId), ['opening', 'G01', 'F01']);
  for (const item of chapters) {
    assert.deepEqual(Object.keys(item).sort(), ['chapterId', 'headings', 'href', 'sourceHash', 'title']);
    assert.ok(item.headings.length >= 1);
    assert.equal(item.headings[0].title, item.title);
    assert.deepEqual(Object.keys(item.headings[0]).sort(), ['id', 'title']);
    assert.doesNotMatch(JSON.stringify(item), /book\/|docs\/|review|children|position/);
    for (const alias of legacyHeadingAliases.filter(alias => alias.chapterId === item.chapterId)) {
      assert.ok(!item.headings.some(heading => heading.id === alias.legacyId));
    }
  }
});

test('saved positions are bounded strict records, never stored URLs or executable content', () => {
  assert.deepEqual(parseReadingPosition(JSON.stringify(position)), position);
  assert.ok(parseReadingPosition(JSON.stringify({ ...position, headingId: null })));
  for (const raw of [null, '', 'broken', 'null', '[]', '"text"', '{}',
    JSON.stringify({ ...position, version: 2 }), JSON.stringify({ ...position, chapterId: '../outside' }),
    JSON.stringify({ ...position, sourceHash: 'invalid' }), JSON.stringify({ ...position, headingId: 3 }),
    JSON.stringify({ ...position, headingId: '' }), JSON.stringify({ ...position, headingId: 'x'.repeat(513) }),
    JSON.stringify({ ...position, href: 'https://untrusted.example/' }), ' '.repeat(2049)]) {
    assert.equal(parseReadingPosition(raw), null, String(raw).slice(0, 120));
  }
  const result = resolveReadingPosition(JSON.stringify(position), chapters);
  assert.equal(result!.href, `${chapter.href}#${encodeURIComponent(position.headingId)}`);
  assert.equal(result!.stale, false);
});

test('source and heading mismatches use the current chapter start; removed chapters disappear', () => {
  for (const replacement of [{ sourceHash: 'a'.repeat(64) }, { headingId: 'javascript:alert(1)' }, { headingId: legacyHeadingAliases[0].legacyId }]) {
    const result = resolveReadingPosition(JSON.stringify({ ...position, ...replacement }), chapters);
    assert.equal(result!.href, chapter.href);
    assert.equal(result!.stale, true);
    assert.equal(result!.heading, undefined);
  }
  assert.equal(resolveReadingPosition(JSON.stringify({ ...position, chapterId: 'removed' }), chapters), null);
  const start = resolveReadingPosition(JSON.stringify({ ...position, headingId: null }), chapters);
  assert.equal(start!.href, chapter.href);
  assert.equal(start!.stale, false);
});

test('storage guards getter/read/write/verification failures without a volatile success value', () => {
  for (const access of [() => { throw Error('getter denied'); }, () => null,
    () => ({ getItem() { throw Error('read denied'); }, setItem() {} }),
    () => ({ getItem() { return null; }, setItem() { throw Error('quota denied'); } }),
    () => ({ getItem() { return null; }, setItem() {} })]) {
    const store = createReadingStore(access);
    let notifications = 0;
    store.subscribe(() => notifications++);
    assert.equal(store.write(position), false);
    assert.equal(store.getSnapshot(), null);
    assert.equal(notifications, 0);
  }
});

test('stable storage snapshots reflect durable values and notify only after verified writes', () => {
  const values = new Map(); let writes = 0, notifications = 0;
  const store = createReadingStore(() => ({ getItem: key => values.get(key) ?? null, setItem(key, value) { writes++; values.set(key, value); } }));
  const unsubscribe = store.subscribe(() => notifications++);
  assert.equal(store.write(position), true);
  assert.equal(store.getSnapshot(), JSON.stringify(position));
  assert.equal(store.getSnapshot(), store.getSnapshot());
  assert.equal(store.write(position), true);
  assert.equal(writes, 1);
  assert.equal(notifications, 2);
  unsubscribe(); values.set(readingStorageKey, 'corrupt'); store.notify();
  assert.equal(store.getSnapshot(), null);
  assert.equal(notifications, 2);
});

test('a verified unchanged section is optional on a new revision, never the automatic destination', async () => {
  const revised = structuredClone((await getRevisedBook())[0]);
  assert.equal(revised.entry.id, 'opening');
  const [sourceHash] = published['zh/opening'];
  const headingId = '老师明天要带什么去开门';
  const saved = { version: 1, chapterId: revised.entry.id, sourceHash, headingId };
  // Simulate a new revision only when the fixture is still the published text.
  if (revised.entry.sha256 === sourceHash) revised.entry.sha256 = 'b'.repeat(64);
  delete revised.entry.localPreview;
  const resolve = (hash = sourceHash) =>
    resolveReadingPosition(JSON.stringify({ ...saved, sourceHash: hash }), [readingLocator(revised)])!;
  assert.equal(resolve().stale, true);
  assert.equal(resolve().href, '/zh/read/before-we-start/');
  assert.equal(resolve().recovered?.href, resolve().href + '#' + encodeURIComponent(headingId));
  const unknown = resolve('a'.repeat(64));
  assert.equal(unknown.stale, true);
  assert.equal(unknown.href, '/zh/read/before-we-start/');
  assert.equal(unknown.recovered, undefined);
  const index = revised.tree.children.findIndex(node => node.type === 'heading' && node.data?.id === headingId);
  assert.ok(index > 0);
  const target = revised.tree.children[index];
  assert.ok(target.type === 'heading' && target.data);
  target.data.id = 'same-title-different-id';
  assert.equal(resolve().recovered, undefined);
  assert.ok(!readingLocator(revised).previous?.verified.includes(target.data.id));
  target.data.id = headingId;
  revised.tree.children.splice(index + 1, 0, { type: 'paragraph', children: [{ type: 'text', value: 'Edited.' }] });
  assert.equal(resolve().recovered, undefined);
  revised.tree.children.splice(index + 1, 1);
  const neighbor = revised.tree.children.slice(index + 1).find(node => node.type === 'heading');
  assert.ok(neighbor);
  neighbor.children = [{ type: 'text', value: 'Renamed' }];
  assert.equal(resolve().recovered, undefined);
});

test('nearby locations require an essay with matching source, scope and a strictly shaped passage ID', () => {
  const scope = { bookId: 'life', locale: 'en' } as const;
  const essay = { ...chapter, href: '/books/everyday-life/read/essay-01/', chapterId: 'essay-01', headings: chapter.headings.slice(0, 1) };
  const record = { ...position, chapterId: essay.chapterId, headingId: 'passage-' + 'a'.repeat(24) + '-2' };
  const raw = JSON.stringify(record);
  const match = resolveReadingPosition(raw, [essay], scope);
  assert.equal(match?.href, essay.href + '#' + record.headingId);
  assert.equal(match?.nearby, true);
  assert.equal(resolveReadingPosition(raw, [essay], { ...scope, locale: 'zh' }), null);
  assert.equal(resolveReadingPosition(raw, [essay], { ...scope, bookId: 'work' }), null);
  assert.equal(resolveReadingPosition(raw, [{ ...essay, headings: chapter.headings }], scope)?.href, essay.href);
  for (const replacement of [{ sourceHash: '0'.repeat(64) }, { headingId: 'passage-bad' },
    { headingId: record.headingId + '/alt' }, { headingId: record.headingId + '?query' }]) {
    const changed = resolveReadingPosition(JSON.stringify({ ...record, ...replacement }), [essay], scope)!;
    assert.equal(changed.stale, true);
    assert.equal(changed.href, essay.href);
  }
});

test('a relative point preserves the section link and cannot bypass the edition or heading check', () => {
  const point = { passageId: 'passage-' + 'f'.repeat(24), fraction: 0.625 };
  const precise = { ...position, point };
  const raw = JSON.stringify(precise);
  assert.deepEqual(parseReadingPosition(raw), precise);
  const data = new Map<string, string>();
  let full = false;
  const store = createReadingStore(() => ({
    getItem: key => data.get(key) ?? null,
    setItem(key, value) {
      if (full && key.endsWith('.point')) throw Error('quota');
      data.set(key, value);
    },
    removeItem: key => data.delete(key),
  }));
  assert.ok(store.write(precise));
  assert.equal(data.get(readingStorageKey), JSON.stringify(position));
  assert.equal(store.getSnapshot(), raw);
  full = true;
  assert.equal(store.write({ ...position, point: { ...point, fraction: 0.81 } }), false);
  assert.equal(store.getSnapshot(), JSON.stringify(position));
  full = false;
  assert.ok(store.write(precise));
  const other = JSON.stringify({ ...position, headingId: null });
  data.set(readingStorageKey, other);
  assert.equal(store.getSnapshot(), other);
  assert.ok(store.write(position));
  assert.equal(store.getSnapshot(), JSON.stringify(position));
  data.set(readingStorageKey, raw);
  assert.equal(store.getSnapshot(), raw);
  assert.deepEqual(resolveReadingPosition(raw, chapters), resolveReadingPosition(JSON.stringify(position), chapters));
  for (const invalid of [null, [], {}, { ...point, fraction: -1 }, { ...point, fraction: 1.1 },
    { ...point, fraction: '0.5' }, { ...point, passageId: '#top' }, { ...point, href: '/other/' }]) {
    assert.equal(parseReadingPosition(JSON.stringify({ ...position, point: invalid })), null);
  }
  for (const replacement of [{ sourceHash: 'a'.repeat(64) }, { headingId: 'removed' }]) {
    const result = resolveReadingPosition(JSON.stringify({ ...precise, ...replacement }), chapters);
    assert.equal(result?.stale, true);
    assert.equal(result?.href, chapter.href);
  }
});

test('older tabs cannot replace a newer read and stale clocks never rank an unrelated position', () => {
  const data = new Map<string, string>();
  const access = () => ({
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
  const tab = createReadingStore(access), delayed = createReadingStore(access);
  assert.ok(tab.write(position));
  assert.equal(tab.getReadAt(), 0);
  assert.ok(tab.write(position, 1000));
  assert.ok(tab.write(position, 2000));
  assert.ok(delayed.write({ ...position, headingId: null }, 1500));
  assert.equal(tab.getReadAt(), 2000);
  assert.equal(tab.getSnapshot(), JSON.stringify(position));
  data.set(readingStorageKey, JSON.stringify({ ...position, sourceHash: 'a'.repeat(64) }));
  assert.equal(tab.getReadAt(), 0);
  data.set(readingStorageKey + '.activity', '{');
  assert.equal(tab.getReadAt(), 0);
});
