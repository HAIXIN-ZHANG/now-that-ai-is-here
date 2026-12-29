import assert from 'node:assert/strict';
import test from 'node:test';
import { getReaderEnglishBook, getRevisedBook } from '../site/content/book.ts';
import { marginNote, marginNotes } from '../site/content/margin-notes.ts';

test('a margin note shows only at its own paragraph, chapter and language', async () => {
  const book = [...await getRevisedBook(), ...await getReaderEnglishBook()];
  let shown = 0;
  for (const { id, locale, passages } of marginNotes) {
    const found = book.flatMap(({ entry, tree }) => tree.children.flatMap(block => {
      const passage = block.type === 'paragraph' ? block.data?.passageId : undefined;
      return passage && Object.hasOwn(passages, passage) ? [{ entry, passage }] : [];
    }));
    for (const { entry, passage } of found) {
      shown++;
      assert.equal(marginNote(entry.id, entry.locale, passage), entry.id === id && entry.locale === locale ? passages[passage] : undefined);
    }
  }
  assert.ok(shown);
  assert.equal(marginNote(marginNotes[0].id, marginNotes[0].locale, 'passage-of-an-edited-paragraph'), undefined);
});
