import assert from 'node:assert/strict';
import test from 'node:test';
import { getRevisedBook, getReaderEnglishBook } from '../site/content/book.ts';
import { previewChapters, previewEditions } from '../site/content/preview-books.ts';
import { buildPaletteIndex } from '../site/content/build-search-index.ts';
import { buildSearchSuggestions } from '../site/content/search-suggestions.ts';
import { seriesUpdates } from '../site/content/published-log.ts';
import { paletteCommand, paletteSearch } from '../site/components/search/palette.ts';

test('the palette searches reviewed passages across books without borrowing another language', async () => {
  const extras = previewEditions();
  for (const locale of ['zh', 'en'] as const) {
    const work = buildPaletteIndex(await (locale === 'zh' ? getRevisedBook() : getReaderEnglishBook()), locale, 'work');
    const editions = extras.filter(item => item.locale === locale);
    const search = paletteSearch(locale, { work, ...Object.fromEntries(editions.map(edition =>
      [edition.bookId, buildPaletteIndex(previewChapters(edition), locale, edition.bookId)])) });
    const query = locale === 'zh' ? '我' : 'the';
    const groups = search(query);
    assert.deepEqual(groups.map(group => group.bookId), ['work', 'life', 'guide']);
    assert.equal(search('   ').flatMap(group => group.results).length, 0);
    for (const group of groups) {
      if (locale === 'en' && group.bookId === 'guide') {
        assert.equal(group.unavailable, 'Chinese only');
        assert.equal(group.results.length, 0);
        continue;
      }
      const passage = group.results.find(row => row.href.includes('#passage-'));
      assert.ok(passage);
      assert.ok(passage.preview.some(part => part.matched));
      assert.equal(passage.href.startsWith('/zh/'), locale === 'zh');
      assert.ok(passage.chapter && passage.section);
    }
    const [book] = search(locale === 'zh' ? '浏览器' : 'browser');
    const first = book.results[0];
    assert.equal(first.kind, 'passage');
    assert.ok(first.preview.some(part => part.matched));
    assert.match(first.href, /#passage-/);
    assert.ok(!book.results.some(row => row.chapterId === 'F01' && row.kind === 'chapter'));
    const chapter = search(locale === 'zh' ? '第 2 章' : 'Chapter 2')[0].results[0];
    assert.equal(chapter.kind, 'chapter');
    assert.equal(chapter.section, '');
    assert.equal(chapter.preview.map(part => part.text).join(''), chapter.chapter);
    if (locale === 'en') {
      for (const word of ['Lin', 'cat']) {
        const hits = search(word)[0].results;
        assert.ok(hits.length);
        assert.match(hits[0].preview.map(part => part.text).join(''), word === 'Lin' ? /\blin\b/i : /\bcat\b/i);
      }
      assert.ok(search('brows')[0].results.length);
    }
    const last = groups[0].results.length - 1;
    assert.deepEqual(paletteCommand({ key: 'ArrowDown' }, last, groups), { action: 'select', active: last + 1 });
    assert.deepEqual(paletteCommand({ key: 'ArrowUp' }, last + 1, groups), { action: 'select', active: last });
    assert.deepEqual(paletteCommand({ key: 'Enter' }, last + 1, groups),
      { action: 'visit', href: groups[1].results[0].href, highlightMs: 2000 });
    assert.throws(() => paletteSearch(locale === 'en' ? 'zh' : 'en', { work }), /Invalid search index/);
    assert.throws(() => paletteSearch(locale, { work, life: work }), /Invalid search index/);
  }
});

test('keyboard commands preserve composition, editing, focus return and empty searches', () => {
  for (const event of [{ key: 'K', metaKey: true }, { key: 'k', ctrlKey: true }]) {
    assert.deepEqual(paletteCommand(event, null, []), { action: 'open', active: -1 });
    assert.equal(paletteCommand(event, null, [], true), undefined);
  }
  assert.equal(paletteCommand({ key: 'Escape', isComposing: true }, 0, []), undefined);
  assert.deepEqual(paletteCommand({ key: 'Escape' }, -1, []), { action: 'close', restoreFocus: true });
  for (const key of ['ArrowDown', 'Enter', 'Tab']) assert.equal(paletteCommand({ key }, -1, []), undefined);
});

test('search suggestions use the reviewed routes and the newest distinct revised chapters', async () => {
  for (const locale of ['zh', 'en'] as const) {
    const zh = locale === 'zh';
    const { books, routes, revised } = await buildSearchSuggestions(locale);
    // Only an edition that exists in this language can offer a place to continue.
    assert.deepEqual(books.map(book => book.id), zh ? ['work', 'life', 'guide'] : ['work', 'life']);
    assert.deepEqual(routes.map(route => route.href.split('?')[1]), ['route=frontend', 'route=backend', 'route=product']);
    for (const route of routes) assert.match(route.meta, zh ? /^.+路线 · \d+ 章$/ : /^[A-Z][a-z]+(?:-end)? route · \d+ chapters$/);
    const updates = seriesUpdates(locale).filter(update => update.chapterId);
    const chapters = [...new Set(updates.map(update => update.bookId + '/' + update.chapterId))].slice(0, 2);
    assert.deepEqual(revised.map(row => row.href), chapters.map(key =>
      updates.find(update => update.bookId + '/' + update.chapterId === key)!.href));
    for (const row of revised) assert.match(row.meta, zh ? /^\S+ · 第 \d+ [章篇] · \d+ 月 \d+ 日$/ : / · (?:Chapter|Essay) \d+ · \d+ [A-Z][a-z]{2,3}$/);
    for (const row of [...routes, ...revised]) {
      assert.ok(row.title);
      assert.equal(row.href.startsWith('/zh/'), zh);
    }
  }
});
