import assert from 'node:assert/strict';
import test from 'node:test';
import { openSnapshot, type Snapshot, type SnapshotTopic, type SnapshotWork } from '../site/content/backend-content.ts';
import { practiceFrom } from '../site/content/backend-practice.ts';

type Extra = { details?: Record<string, unknown>; visibility?: 'public' | 'locked'; body?: SnapshotTopic['body'] };
const item = (collection: string, id: string, { details = {}, visibility = 'public', body = { text: 'Text of ' + id } }: Extra = {}): SnapshotTopic => ({
  collection, id, locale: 'zh', title: 'About ' + id, visibility, written: body !== null || visibility === 'locked',
  details: { level: 'beginner', advice: 'first', ...details }, body, sha256: body && 'a'.repeat(64),
});
const facts = { line: 'Line', need: 'Nothing', time: '约 10 分钟', out: 'A page', no_code: true, where: 'work', folder: 'the work folder' };
const prompt = { text: null, prompt: '# Prompt', prompt_version: 'one 2026-12-31-abcdef', steps: ['Look'], goals: [{ id: '1', text: 'See' }] };
const items = [
  item('practice', 'one', { details: facts, body: prompt }), item('practice', 'planned', { body: null }),
  item('practice', 'closed', { visibility: 'locked', body: null }), item('practice', 'two', { details: { ...facts, paid: 'ai' }, body: prompt }),
  item('practice', 'earlier', { details: { ...facts, shared: true }, body: prompt }), item('life', 'opening'), item('life', 'essay-01'),
];
const pick = (...ids: string[]) => ids.map(id => items.find(row => row.id === id)!);
const work: Omit<SnapshotWork, 'id' | 'kind' | 'title'> = { locale: 'zh', overview: null, details: {}, courses: [], sections: [] };
const snapshot: Snapshot = {
  release: null, items,
  works: [
    { ...work, id: 'project', kind: 'course', title: 'Project', sections: [{ title: 'Start', details: { result: 'It opens' }, items: pick('one') }, { title: 'Locked', details: {}, items: pick('closed') }, { title: 'End', details: {}, items: pick('two') }],
      details: { project: true, chapters: ['F01'], versions: [{ name: 'V1', line: 'Works', stages: [{ name: 'Start', start: 1, end: 1 }, { name: 'Locked', start: 2, end: 2 }, { name: 'End', start: 3, end: 3 }] }] } },
    { ...work, id: 'list', kind: 'course', title: 'List', overview: 'All of it', details: { field: 'Web', line: 'Why' },
      sections: [{ title: 'Only', details: {}, items: pick('one', 'closed', 'planned') }, { title: null, details: {}, items: pick('earlier') }] },
    { ...work, id: 'plain', kind: 'course', title: 'Plain', details: { field: 'Web' }, sections: [{ title: null, details: {}, items: pick('two') }] },
    { ...work, id: 'empty', kind: 'course', title: 'Empty', details: { field: 'Web' }, sections: [{ title: null, details: {}, items: pick('closed') }] },
    { ...work, id: 'path', kind: 'path', title: 'Path', details: { note: 'Go', line: 'Far' }, courses: [{ id: 'list', stage: 'First' }, { id: 'empty', stage: 'First' }, { id: 'plain', stage: 'Then' }] },
    { ...work, id: 'life', kind: 'book', title: 'Life', sections: [{ title: null, details: {}, items: pick('opening', 'essay-01') }] },
  ],
};

test('动手做 from the backend leaves out what is locked and moves the stages up', () => {
  const { contents: { lists, paths, project }, topic, overview, folder } = practiceFrom(openSnapshot(snapshot), 'zh');
  assert.deepEqual(project.topics.map(({ id }) => id), ['one', 'two']);
  const stages = [{ name: 'Start', start: 1, end: 1, result: 'It opens' }, { name: 'End', start: 2, end: 2 }];
  assert.deepEqual(project.stages, stages);
  assert.deepEqual(project.versions, [{ name: 'V1', line: 'Works', stages }]);

  assert.deepEqual(lists.map(({ slug }) => slug), ['list', 'plain']);
  assert.deepEqual([lists[0].topics.map(({ id }) => id), lists[0].shared, lists[0].overview], [['one', 'planned'], 'earlier', { line: 'Why', stages: [{ name: 'Only', start: 1, end: 2 }] }]);
  // stagesOf() reads this key, so a list without stages must not have it.
  assert.ok(!('stages' in lists[1]) && !lists[1].overview);
  assert.deepEqual([paths[0].lists, paths[0].overview?.stages], [['list', 'plain'], [{ name: 'First', start: 1, end: 1 }, { name: 'Then', start: 2, end: 2 }]]);

  const written = topic('two', () => null);
  assert.deepEqual([written?.name, written?.paid, written?.prompt, written?.noCode, folder('work')], ['About two', 'ai', '# Prompt', true, 'the work folder']);
  assert.deepEqual([topic('planned', () => null), topic('closed', () => null), overview('list')], [null, null, 'All of it']);
});

test('the build stops without the project, or when a topic arrives incomplete', () => {
  assert.throws(() => practiceFrom(openSnapshot({ ...snapshot, works: snapshot.works.slice(1) }), 'zh'), /no practice project in zh/);
  const broken = snapshot.items.map(row => row.id === 'one' ? { ...row, details: { ...row.details, need: '' } } : row);
  assert.throws(() => practiceFrom(openSnapshot({ ...snapshot, items: broken }), 'zh').topic('one', () => null), /topic one \(zh\) without need/);
});

test('a book must have the chapters that the site lists, in that order', () => {
  const content = openSnapshot(snapshot);
  content.checkBook('life', 'zh', ['opening', 'essay-01']);
  assert.deepEqual(content.chapter('life', 'zh', 'opening'), { text: 'Text of opening', sha256: 'a'.repeat(64) });
  for (const ids of [['opening'], ['essay-01', 'opening'], ['opening', 'essay-01', 'essay-02']]) assert.throws(() => content.checkBook('life', 'zh', ids), /list different chapters of "life" \(zh\)/);
  const locked = openSnapshot({ ...snapshot, items: snapshot.items.map(row => row.id === 'opening' ? { ...row, visibility: 'locked', body: null, sha256: null } : row) });
  assert.throws(() => locked.checkBook('life', 'zh', ['opening', 'essay-01']), /Only on the site: opening/);
  assert.throws(() => locked.chapter('life', 'zh', 'opening'), /no open text for life\/zh\/opening/);
});
