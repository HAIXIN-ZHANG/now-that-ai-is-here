import assert from 'node:assert/strict';
import test from 'node:test';
import { getReaderEnglishBook, getRevisedBook } from '../site/content/book.ts';
import { chapterNeighbors, chapterPath } from '../site/content/manifest.ts';
import { nodeText, walkMarkdown } from '../site/content/markdown.ts';
import { volumeOneStudy } from '../site/content/volume-one-study.ts';

for (const locale of ['zh', 'en'] as const) {
  const load = locale === 'zh' ? getRevisedBook : getReaderEnglishBook;
  test(locale + ' glossary: each reviewed target is local to this edition, with no recursive links', async () => {
    const book = await load();
    const study = volumeOneStudy(book, locale);
    const terms = Object.entries(study.terms);
    assert.equal(terms.length, 28);
    assert.equal(Object.keys(study.chapters).length, 49);
    let same = 0;
    for (const [id, term] of terms) {
      const target = book.find(item => item.entry.id === term.chapterId)!;
      const matches: string[] = [];
      walkMarkdown(target.tree, node => {
        if (node.type === 'paragraph' && node.data?.passageId === term.passageId) matches.push(nodeText(node));
      });
      assert.equal(matches.length, 1);
      assert.ok(matches[0].trim() && term.name.trim() && term.definition.trim());
      assert.deepEqual(study.explanation(id, term), { kind: 'focus', passageId: term.passageId });
      const mark = study.chapters[term.chapterId].marks.find(item => item.termId === id);
      if (mark?.passageId === term.passageId) same++;
      for (const prefix of ['', '/vibe-coding-then-what']) {
        assert.deepEqual(study.explanation(id, { chapterId: 'opening', passageId: '' }, prefix),
          { kind: 'link', href: prefix + chapterPath(target.entry) + '#' + term.passageId });
      }
    }
    assert.equal(same, 26);
    const marks = Object.values(study.chapters).flatMap(chapter => chapter.marks);
    assert.equal(marks.length, locale === 'zh' ? 52 : 54);
    assert.deepEqual(new Set(marks.map(m => m.termId)), new Set(Object.keys(study.terms)));
    if (locale === 'en') {
      for (const [number, word] of [[7, 'design tokens'], [8, 'paper prototypes']] as const) {
        const chapter = Object.values(study.chapters).find(item => item.number === number)!;
        assert.ok(chapter.marks.some(mark => mark.word === word && mark.end16 - mark.start16 === word.length));
      }
    }
  });

  test(locale + ' routes require an explicit choice, preserve stops and leave ordinary order alone', async () => {
    const book = await load();
    const entries = book.map(item => item.entry);
    const study = volumeOneStudy(book, locale);
    assert.deepEqual(Object.keys(study.routes).sort(), ['backend', 'frontend', 'product']);
    for (const [route, { chapterIds }] of Object.entries(study.routes)) {
      assert.equal(chapterIds.length, 8);
      assert.equal(new Set(chapterIds).size, 8);
      for (const id of Object.keys(study.chapters)) {
        const i = chapterIds.indexOf(id);
        assert.equal(study.step(id), undefined);
        assert.deepEqual(study.step(id, route), i < 0 ? undefined : {
          step: i + 1, prev: chapterIds[i - 1] ?? null, next: chapterIds[i + 1] ?? null,
        });
      }
    }
    const numbers = (route: string) => study.routes[route].chapterIds.map(id => study.chapters[id].number);
    assert.deepEqual(numbers('frontend'), [2, 4, 6, 8, 9, 10, 11, 36]);
    assert.deepEqual(numbers('product'), [1, 5, 6, 19, 35, 43, 47, 49]);
    assert.deepEqual(numbers('backend'), [12, 13, 15, 21, 26, 24, 25, 40]);
    const six = entries.find(item => item.id === study.routes.frontend.chapterIds[2])!;
    const adjacent = chapterNeighbors(entries, six);
    assert.equal(study.chapters[adjacent.next!.id].number, 7);
    assert.equal(study.chapters[adjacent.previous!.id].number, 5);
  });

  test(locale + ' glossary rejects source drift and never relocates a mark by searching for its text', async () => {
    const book = await load();
    const source = book.find(item => item.entry.id === 'F01')!;
    const replace = (chapter: typeof source) => book.map(item => item === source ? chapter : item);
    assert.throws(() => volumeOneStudy(replace({ ...source, entry: { ...source.entry, sha256: '0'.repeat(64) } }), locale),
      /Study chapter changed/);
    const { passageId } = volumeOneStudy(book, locale).chapters.F01.marks[0];
    for (const mode of ['shift', 'link']) {
      const chapter = structuredClone(source);
      walkMarkdown(chapter.tree, node => {
        if (node.type !== 'paragraph' || node.data?.passageId !== passageId) return;
        const text = { type: 'text' as const, value: nodeText(node) };
        node.children = mode === 'shift' ? [{ ...text, value: 'x' + text.value }] : [{ type: 'link', url: '/', children: [text] }];
      });
      assert.throws(() => volumeOneStudy(replace(chapter), locale), /Invalid study mark/);
    }
  });
}
