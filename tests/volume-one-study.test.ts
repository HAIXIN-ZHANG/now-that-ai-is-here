import assert from 'node:assert/strict';
import test from 'node:test';
import { getReaderEnglishBook, getRevisedBook } from '../site/content/book.ts';
import { chapterNeighbors, chapterNumber, chapterPath } from '../site/content/manifest.ts';
import { nodeText, walkMarkdown } from '../site/content/markdown.ts';
import { volumeOneStudy } from '../site/content/volume-one-study.ts';

for (const locale of ['zh', 'en'] as const) {
  const load = locale === 'zh' ? getRevisedBook : getReaderEnglishBook;
  test(locale + ' glossary: every mark is on its word, and every explanation can be reached', async () => {
    const book = await load();
    const study = volumeOneStudy(book, locale);
    const numbered = book.filter(({ entry }) => chapterNumber(entry) !== undefined);
    assert.deepEqual(Object.keys(study.chapters), numbered.map(({ entry }) => entry.id));
    for (const { entry, tree } of numbered) {
      const text = new Map<string, string>();
      walkMarkdown(tree, node => { if (node.type === 'paragraph' && node.data?.passageId) text.set(node.data.passageId, nodeText(node)); });
      for (const mark of study.chapters[entry.id].marks) {
        assert.ok(study.terms[mark.termId], mark.termId);
        assert.equal(text.get(mark.passageId)?.slice(mark.start16, mark.end16), mark.word);
      }
      for (const [id, term] of Object.entries(study.terms).filter(([, term]) => term.chapterId === entry.id)) {
        assert.ok(term.name.trim() && term.definition.trim());
        assert.ok(!term.passageId || text.has(term.passageId), id);
        assert.deepEqual(study.explanation(id, term), { kind: 'focus', passageId: term.passageId });
        for (const prefix of ['', '/now-that-ai-is-here']) {
          assert.deepEqual(study.explanation(id, { chapterId: 'opening', passageId: '' }, prefix),
            { kind: 'link', href: prefix + chapterPath(entry) + (term.passageId ? '#' + term.passageId : '') });
        }
      }
    }
  });

  test(locale + ' glossary: an edit moves a mark, or takes only that one away', async () => {
    const book = await load();
    const before = volumeOneStudy(book, locale);
    const [id, { marks }] = Object.entries(before.chapters).find(([, chapter]) => chapter.marks.length > 1)!;
    const [first, ...others] = marks;
    // The edited paragraph gets another ID, as it does when the page is built from the file.
    const edited = (change: (value: string) => string) => {
      const copy = book.map(chapter => chapter.entry.id === id ? { ...chapter, tree: structuredClone(chapter.tree) } : chapter);
      walkMarkdown(copy.find(({ entry }) => entry.id === id)!.tree, node => {
        if (node.type !== 'paragraph' || node.data?.passageId !== first.passageId) return;
        node.data.passageId = 'edited';
        walkMarkdown(node, child => { if (child.type === 'text') child.value = change(child.value); });
      });
      return volumeOneStudy(copy, locale);
    };
    const longer = edited(value => value + ' ');
    assert.deepEqual(longer.chapters[id].marks.length, marks.length);
    assert.equal(longer.chapters[id].marks[0].word, first.word);
    assert.ok(!longer.skipped.some(line => line.includes(`has "${first.word}"`)));
    const elsewhere = others.filter(mark => mark.passageId !== first.passageId);
    const gone = edited(value => value.replaceAll(first.word, ''));
    assert.deepEqual(gone.chapters[id].marks.filter(mark => mark.passageId !== 'edited' && mark.termId !== first.termId), elsewhere);
    assert.deepEqual(Object.keys(gone.chapters), Object.keys(before.chapters));
  });

  test(locale + ' glossary: once the explaining paragraph changes, links open its chapter and the build says so', async () => {
    const book = await load();
    const before = volumeOneStudy(book, locale);
    const [termId, term] = Object.entries(before.terms).find(([, { passageId }]) => passageId)!;
    const edited = book.map(chapter => chapter.entry.id === term.chapterId ? { ...chapter, tree: structuredClone(chapter.tree) } : chapter);
    walkMarkdown(edited.find(({ entry }) => entry.id === term.chapterId)!.tree, node => {
      if (node.type === 'paragraph' && node.data?.passageId === term.passageId) node.data = { ...node.data, passageId: 'edited' };
    });
    const after = volumeOneStudy(edited, locale);
    assert.deepEqual(after.explanation(termId, { chapterId: 'opening' }), { kind: 'link', href: before.chapters[term.chapterId].path });
    assert.ok(after.skipped.some(line => line.includes(`explains "${term.name}"`)));
    const others = (terms: typeof before.terms) => Object.entries(terms).filter(([, { passageId, chapterId }]) => chapterId !== term.chapterId || (passageId && passageId !== term.passageId));
    assert.deepEqual(others(after.terms), others(before.terms));
  });

  test(locale + ' routes require an explicit choice, preserve stops and leave ordinary order alone', async () => {
    const book = await load();
    const study = volumeOneStudy(book, locale);
    assert.deepEqual(Object.keys(study.routes).sort(), ['backend', 'frontend', 'product']);
    for (const [route, { chapterIds }] of Object.entries(study.routes)) {
      assert.equal(new Set(chapterIds).size, chapterIds.length);
      for (const id of Object.keys(study.chapters)) {
        const i = chapterIds.indexOf(id);
        assert.equal(study.step(id), undefined);
        assert.deepEqual(study.step(id, route), i < 0 ? undefined : {
          step: i + 1, prev: chapterIds[i - 1] ?? null, next: chapterIds[i + 1] ?? null,
        });
      }
    }
    const entries = book.map(item => item.entry);
    const stop = entries.find(item => item.id === study.routes.frontend.chapterIds[2])!;
    assert.deepEqual(chapterNeighbors(entries, stop), { previous: entries[entries.indexOf(stop) - 1], next: entries[entries.indexOf(stop) + 1] });
  });
}
