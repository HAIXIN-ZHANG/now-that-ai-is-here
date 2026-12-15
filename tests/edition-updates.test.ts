import assert from 'node:assert/strict';
import test from 'node:test';
import { changes, sectionUpdates } from '../scripts/edition-updates.ts';
import { changedSinceVisit, updateDays } from '../site/content/edition-updates.ts';
import { getRevisedBook, getReaderEnglishBook } from '../site/content/book.ts';
import { previewChapters, previewEditions } from '../site/content/preview-books.ts';

function changedSentences(chapter: Parameters<typeof sectionUpdates>[0], before: string, after: string, at: string) {
  return sectionUpdates(chapter, changes(before, after, chapter.entry.locale), at);
}

const when = '2026-12-14T17:38:53.000Z';
test('edition entries point to a real heading, isolate the sentence, and never publish paths', async () => {
  const chapter = (await getRevisedBook()).find(row => row.entry.id === 'p7-restore')!;
  const heading = chapter.headings[2];
  const before = '## ' + heading.title + '\n\n前句。中句。后句。';
  const [entry] = changedSentences(chapter, before, before.replace('中句', '[修订](private-path.md)'), when);
  assert.match(entry.sentence, /调整了/);
  assert.doesNotMatch(entry.sentence, /修订/);
  const grouped = changedSentences(chapter, before, before + '\n\n新增内容。\n\n```sql\nLIMIT 3;\n```', when);
  assert.equal(grouped.length, 1);
  assert.match(grouped[0].sentence, /补充了.*代码示例/);
  assert.doesNotMatch(grouped[0].sentence, /LIMIT/);
  assert.equal(entry.href, '/zh/read/p7-restore/#' + encodeURIComponent(heading.id));
  assert.equal(entry.number, 40);
  assert.doesNotMatch(JSON.stringify(entry), /sha|private-path|source|reviewer|commit/);
  assert.deepEqual(changedSentences(chapter, before, before, when), []);
  assert.equal(updateDays([entry], 'work', 'zh')[0].date, '2026-12-15');
  assert.deepEqual(updateDays([entry], 'work', 'en'), []);
  assert.deepEqual(updateDays([entry], 'life', 'zh'), []);
  assert.equal(changedSinceVisit(entry), false);
  assert.equal(changedSinceVisit(entry, Date.parse(when) - 1), true);
  assert.equal(changedSinceVisit(entry, Date.parse(when) - 1, Date.parse(when)), false);
});

test('English deletions, empty editions and same-day ordering do not expose previous text', async () => {
  const chapter = (await getReaderEnglishBook())[0];
  const [first] = changedSentences(chapter, '# A\n\nOld. Next.', '# A\n\nNext.', when);
  assert.match(first.sentence, /removed/);
  assert.doesNotMatch(first.sentence, /Old/);
  const [second] = changedSentences(chapter, '# A', '# A\n\nNew.', '2026-12-15T06:00:00.000Z');
  assert.deepEqual(updateDays([first, second], 'work', 'en')[0].updates, [second, first]);
  assert.deepEqual(updateDays([], 'work', 'en'), []);
  for (const edition of previewEditions()) {
    const chapter = previewChapters(edition)[1];
    const [update] = changedSentences(chapter, '# A', '# A\n\nNew.', when);
    assert.equal(update.bookId, edition.bookId);
    assert.equal(update.locale, edition.locale);
    assert.match(update.href, /^\/(zh\/)?books\/(everyday-life|production-guide)\/read\//);
  }
});
