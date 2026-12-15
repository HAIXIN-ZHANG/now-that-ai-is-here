import assert from 'node:assert/strict';
import test from 'node:test';
import { getReaderEnglishBook, getRevisedBook } from '../site/content/book.ts';
import { marginNote } from '../site/content/margin-notes.ts';

test('four margin notes stay attached to each reviewed chapter and edition', async () => {
  for (const book of [await getRevisedBook(), await getReaderEnglishBook()]) {
    const counts: Record<string, number> = {};
    for (const { entry: { id, locale, sha256 }, tree } of book) {
      for (const block of tree.children) {
        if (block.type !== 'paragraph' || !block.data?.passageId) continue;
        const passage = block.data.passageId;
        if (!marginNote(id, locale, sha256, passage)) continue;
        counts[id] = (counts[id] ?? 0) + 1;
        assert.equal(marginNote(id, locale, 'changed', passage), undefined);
        assert.equal(marginNote(id, locale === 'zh' ? 'en' : 'zh', sha256, passage), undefined);
      }
    }
    assert.deepEqual(counts, { 'p3-turn-page': 4, 'p7-restore': 4 });
  }
});
