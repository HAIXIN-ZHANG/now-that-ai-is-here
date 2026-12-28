import assert from 'node:assert/strict';
import test from 'node:test';
import { shelfIsOpen } from '../site/config/shelf-open.ts';
import { allUpdates, checklistChanges, homeUpdates, newestUpdates, type UpdateRow } from '../site/content/all-updates.ts';
import {
  practiceLogBehind, readPracticeLog, recordRelease, recordWording, topicFingerprints, type PracticeLog,
} from '../site/content/practice-log.ts';
import { practiceList } from '../site/content/practice.ts';

test('the update log knows every practice topic as readers see it now', () => {
  const behind = practiceLogBehind();
  assert.equal(behind, null, behind ?? undefined);
});

const log: PracticeLog = { releases: [{ date: '2027-01-04', new: ['a', 'b'], changed: [] }], fingerprints: { a: '1', b: '1' } };

test('a release adds new and changed topics once, and one day has one entry', () => {
  const next = recordRelease(log, { a: '2', b: '1', c: '1' }, '2027-01-05');
  assert.deepEqual(next, { releases: [{ date: '2027-01-05', new: ['c'], changed: ['a'] }, ...log.releases], fingerprints: { a: '2', b: '1', c: '1' } });
  // A topic that arrived earlier the same day is still only new. The later release comes first.
  assert.deepEqual(recordRelease(next, { a: '2', b: '1', c: '2', d: '1' }, '2027-01-05').releases[0], { date: '2027-01-05', new: ['d', 'c'], changed: ['a'] });
  assert.deepEqual(recordRelease(log, { b: '1' }, '2027-01-05'), { releases: [{ date: '2027-01-04', new: ['b'], changed: [] }], fingerprints: { b: '1' } });
  for (const [today, date] of [[{ a: '1', b: '1' }, '2027-01-05'], [{ a: '2', b: '1' }, '2027-01-03'], [{ a: '2', b: '1' }, '2027-02-30']] as const) {
    assert.throws(() => recordRelease(log, today, date));
  }
});

test('new wording leaves no entry, and a new topic cannot pass as wording', () => {
  const today = { a: '2', b: '2', c: '1' };
  assert.deepEqual(recordWording(log, today, ['b']), { topics: ['b'], log: { ...log, fingerprints: { a: '1', b: '2' } } });
  assert.match(practiceLogBehind(recordWording(log, today).log, today)!, /New \(1\): c/);
  assert.throws(() => recordWording(log, today, ['c']), /nothing to record: c/);
});

test('a damaged log stops the build', () => {
  for (const broken of [
    { ...log, releases: [...log.releases, ...log.releases] }, { ...log, fingerprints: { a: '1' } }, { ...log, fingerprints: { ...log.fingerprints, c: '1' } },
    { ...log, releases: [{ date: '2027-13-04', new: ['a', 'b'], changed: [] }] },
  ]) assert.throws(() => readPracticeLog(JSON.stringify(broken)), /practice-updates\.json/);
  assert.equal(Object.keys(topicFingerprints()).length, Object.keys(readPracticeLog().fingerprints).length);
});

test('the table joins every section by day, and the English one has only what is in English', () => {
  const rows = allUpdates('zh');
  assert.deepEqual(rows.map(({ date }) => date), rows.map(({ date }) => date).sort().reverse());
  assert.equal(new Set(rows.map(({ date, href, name }) => [date, href, name].join())).size, rows.length, 'one row for each checklist and day');
  assert.deepEqual(new Set(rows.map(({ section }) => section)), new Set(['books', 'practice', ...shelfIsOpen ? ['shelf'] : []]));
  const on = (day: string, name: string) => rows.find(row => row.date === day && row.name === name)!;
  assert.deepEqual([on('2026-12-27', 'Node.js 和 Express').kind, on('2026-12-26', 'JavaScript').kind], ['新增 15 个主题', '改过']);
  const several = on('2026-12-14', '只有三条追踪，能说哪一次慢？');
  assert.equal(several.kind, '改了 2 处');
  assert.ok(several.detail!.startsWith('其中一句：'));
  assert.ok(allUpdates('en').every(({ href }) => !href.startsWith('/zh/')));
});

test('the home page has the five newest rows, and no open section is missing', () => {
  const row = (section: UpdateRow['section'], date: string): UpdateRow => ({ section, date, href: '/', name: section, place: [], kind: null, detail: null });
  const many = [...Array.from({ length: 6 }, (_, i) => row('practice', `2027-01-1${9 - i}`)), row('shelf', '2027-01-03'), row('books', '2027-01-02')];
  assert.deepEqual(newestUpdates(many).map(({ name }) => name), ['practice', 'practice', 'practice', 'shelf', 'books']);
  assert.deepEqual(newestUpdates(many.slice(0, 5)), many.slice(0, 5));
  assert.equal(newestUpdates(many.slice(5)).length, 3);
  assert.deepEqual(new Set(homeUpdates('zh').map(({ section }) => section)).size, shelfIsOpen ? 3 : 2);
});

test('a checklist marks what joined or changed later, never a list that is new as a whole', () => {
  const marks = (slug: string) => [...checklistChanges(practiceList(slug)).marks];
  assert.deepEqual(marks('node-and-express'), []);
  assert.deepEqual(marks('javascript'), [['javascript-variables-and-basic-types', { kind: '改过', date: '2026-12-26' }]]);
  assert.ok(marks('html').length === 2 && marks('html').every(([, { kind }]) => kind === '新增'));
});
