import assert from 'node:assert/strict';
import test from 'node:test';
import { openSnapshot, type Snapshot, type SnapshotTopic, type SnapshotWork } from '../site/content/backend-content.ts';
import type { Locale } from '../site/config/i18n.ts';
import { practiceFrom } from '../site/content/backend-practice.ts';
import { createEdition, firstVersion, footerLanguage, practicePair } from '../site/content/practice.ts';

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
      details: { project: true, chapters: ['F01'], versions: [{ number: 1, name: 'V1', line: 'Works', stages: [{ name: 'Start' }, { name: 'Locked' }, { name: 'End' }] }] } },
    { ...work, id: 'list', kind: 'course', title: 'List', overview: 'All of it', details: { field: 'Web', line: 'Why' },
      sections: [{ title: 'Only', details: {}, items: pick('one', 'closed', 'planned') }, { title: null, details: {}, items: pick('earlier') }] },
    { ...work, id: 'plain', kind: 'course', title: 'Plain', details: { field: 'Web' }, sections: [{ title: null, details: {}, items: pick('two') }] },
    { ...work, id: 'empty', kind: 'course', title: 'Empty', details: { field: 'Web' }, sections: [{ title: null, details: {}, items: pick('closed') }] },
    { ...work, id: 'path', kind: 'path', title: 'Path', overview: 'The way', details: { note: 'Go', line: 'Far' }, courses: [{ id: 'list', stage: 'First' }, { id: 'empty', stage: 'First' }, { id: 'plain', stage: 'Then' }] },
    { ...work, id: 'life', kind: 'book', title: 'Life', sections: [{ title: null, details: {}, items: pick('opening', 'essay-01') }] },
  ],
};

test('动手做 from the backend leaves out what is locked and moves the stages up', () => {
  const { contents: { lists, paths, project }, topic, folder } = practiceFrom(openSnapshot(snapshot), 'zh');
  assert.deepEqual(project.topics.map(({ id }) => id), ['one', 'two']);
  const stages = [{ name: 'Start', start: 1, end: 1, result: 'It opens' }, { name: 'End', start: 2, end: 2 }];
  assert.deepEqual(project.stages, stages);
  assert.deepEqual(project.versions, [{ number: 1, name: 'V1', line: 'Works', stages }]);

  assert.deepEqual(lists.map(({ slug }) => slug), ['list', 'plain']);
  assert.deepEqual([lists[0].topics.map(({ id }) => id), lists[0].shared, lists[0].overview], [['one', 'planned'], 'earlier', { line: 'Why', stages: [{ name: 'Only', start: 1, end: 2 }] }]);
  // stagesOf() reads this key, so a list without stages must not have it.
  assert.ok(!('stages' in lists[1]) && !lists[1].overview);
  assert.deepEqual([paths[0].lists, paths[0].overview?.stages], [['list', 'plain'], [{ name: 'First', start: 1, end: 1 }, { name: 'Then', start: 2, end: 2 }]]);

  const written = topic('two', () => null);
  assert.deepEqual([written?.name, written?.paid, written?.prompt, written?.noCode, folder('work')], ['About two', 'ai', '# Prompt', true, 'the work folder']);
  assert.deepEqual([topic('planned', () => null), topic('closed', () => null)], [null, null]);
});

test('an overview prompt goes while it names a topic or a course that is locked', () => {
  const overviews = (closed: Snapshot) => ['list', 'path'].map(practiceFrom(openSnapshot(closed), 'zh').overview);
  assert.deepEqual(overviews(snapshot), [null, null]);
  const opened = items.map(row => row.id === 'closed' ? item('practice', 'closed', { details: facts, body: prompt }) : row) as SnapshotTopic[];
  const works = snapshot.works.map(row => ({ ...row, sections: row.sections.map(section => ({ ...section, items: section.items.map(({ id }) => opened.find(topic => topic.id === id)!) })) }));
  assert.deepEqual(overviews({ release: null, works, items: opened }), ['All of it', 'The way']);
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

// A project in versions, "v<version>-<stage>-<topic>", and checklists, as the API answers when some of it is hidden or locked:
// what is hidden is not in it, a part without an open item is not either, and a locked item comes without its body.
type Closed = { hidden?: string[]; locked?: string[] };
const five = [1, 2, 3, 4, 5].map(version => [1, 2].map(stage => [1, 2].map(topic => `v${version}-${stage}-${topic}`)));
const whole = (version: number) => five[version - 1]!.flat();
function edition(locale: Locale, lists: Record<string, string[]>, { hidden = [], locked = [] }: Closed = {}, planned = false) {
  const row = (id: string) => ({ ...item('practice', id, locked.includes(id) ? { visibility: 'locked', body: null } : { details: facts, body: prompt }), locale });
  const course = (id: string, details: Record<string, unknown>, sections: { title: string | null; ids: string[] }[]): SnapshotWork[] => {
    const open = sections.map(({ title, ids }) => ({ title, details: {}, items: ids.filter(topic => !hidden.includes(topic)).map(row) })).filter(({ items: rows }) => rows.length);
    return hidden.includes(id) ? [] : [{ ...work, id, locale, kind: 'course', title: id, details, sections: open }];
  };
  // The API numbers the versions, and then leaves out each stage and each version that has only hidden topics.
  const versions = [...five.map((stages, v) => ({ number: v + 1, name: 'Version ' + (v + 1), line: 'Line',
    stages: stages.flatMap((ids, i) => ids.every(id => hidden.includes(id)) ? [] : [{ name: `S${v + 1}-${i + 1}` }]) })).filter(({ stages }) => stages.length),
    ...planned ? [{ number: 6, name: 'Version 6', line: 'Not yet' }] : []];
  const works = [...course('project', { project: true, versions }, five.flatMap((stages, v) => stages.map((ids, i) => ({ title: `S${v + 1}-${i + 1}`, ids })))),
    ...Object.entries(lists).flatMap(([id, ids]) => course(id, { field: 'Web' }, [{ title: null, ids }]))];
  const rows = new Map(works.flatMap(({ sections }) => sections.flatMap(section => section.items as SnapshotTopic[])).map(topic => [topic.id, topic]));
  const given = practiceFrom(openSnapshot({ release: null, works, items: [...rows.values()] }), locale);
  return createEdition(locale, given.contents, given);
}

test('the versions of the project keep their numbers when topics are hidden or locked', () => {
  const all = five.flat(2), numbers = [1, 2, 3, 4, 5, 6];
  for (const [what, closed, gone] of [
    ['nothing', [], []], ['the last version', whole(5), [5]], ['one in the middle', whole(3), [3]], ['the first', whole(1), [1]], ['two of them', [...whole(2), ...whole(4)], [2, 4]],
    ['one stage', five[2]![0]!, []], ['one topic', ['v3-1-2'], []], ['all but one topic', whole(3).slice(1), []],
  ] as const) for (const how of ['hidden', 'locked']) {
    const { project, places, routes } = edition('zh', {}, { [how]: [...closed] }, true), name = `${what} ${how}`;
    const open = all.filter(id => !(closed as readonly string[]).includes(id));
    assert.deepEqual(project.topics.map(({ id }) => id), open, name);
    // The one that is still to be written has no stages, and no written version may look like it.
    assert.deepEqual(project.versions.map(({ number, name: own, stages }) => [number, own, Boolean(stages?.length), Boolean(stages)]),
      numbers.filter(number => !(gone as readonly number[]).includes(number)).map(number => [number, 'Version ' + number, number < 6, number < 6]), name);
    // Every stage holds its own topics, and together they are the list, each topic once.
    const held = project.versions.flatMap(({ number, stages = [] }) => stages.flatMap(({ name: stage, start, end }) => {
      const ids = project.topics.slice(start - 1, end).map(({ id }) => id);
      assert.ok(ids.length && ids.every(id => id.startsWith(`v${number}-`) && 'S' + id.slice(1, 4) === stage), `${name}: ${stage}`);
      return ids;
    }));
    assert.deepEqual(held, open, name);
    assert.deepEqual(places(project).map(({ topic }) => topic), open, name);
    assert.equal(routes().length, 3 + open.length, name);
    assert.deepEqual(firstVersion(project).topics.map(({ id }) => id), open.filter(id => id[1] === open[0]![1]), name);
  }
  assert.throws(() => edition('zh', {}, { hidden: all }), /no practice project in zh/);
});

test('each language has its own versions', () => {
  const zh = edition('zh', {}, { hidden: whole(5) }), en = edition('en', {}, { hidden: whole(2) });
  assert.deepEqual([zh, en].map(({ project }) => project.versions.map(({ number }) => number)), [[1, 2, 3, 4], [1, 3, 4, 5]]);
});

test('the footer of a practice page never links to a page that is hidden in the other language', () => {
  const lists = { git: ['commit', 'push'], ai: ['ask'] }, home = { zh: '/zh/practice/', en: '/practice/' };
  const same = { zh: 'English', en: '中文' }, section = { zh: '英文版动手做', en: '中文版动手做' };
  for (const locale of ['zh', 'en'] as const) {
    const other = locale === 'zh' ? 'en' : 'zh', from = home[locale], to = home[other];
    const link = (closed: Closed, there: Record<string, string[]> = lists) => {
      const editions = { [locale]: edition(locale, lists), [other]: edition(other, there, closed) } as Parameters<typeof footerLanguage>[2] & object;
      const open = new Set(editions[other].routes().map(({ route }) => route));
      // Whatever is closed there, every page here has a link that opens, and the header agrees with it.
      for (const { route } of editions[locale].routes()) {
        const { href, name } = footerLanguage(locale, route, editions)!, pair = practicePair(locale, route, editions);
        assert.ok(open.has(href), href);
        assert.deepEqual([href, name], pair ? [pair, same[locale]] : [to, section[locale]]);
      }
      return (route: string) => Object.values(footerLanguage(locale, from + route, editions)!);
    };
    const all = link({});
    for (const route of ['', 'how-to-use/', 'git/', 'git/push/', 'project/', 'project/v5-1-1/']) assert.deepEqual(all(route), [to + route, same[locale]]);
    const noList = link({ hidden: ['git'] });
    for (const route of ['git/', 'git/push/']) assert.deepEqual(noList(route), [to, section[locale]]);
    assert.deepEqual(noList('ai/ask/'), [to + 'ai/ask/', same[locale]]);
    for (const closed of [{ hidden: ['push'] }, { locked: ['push'] }]) {
      const link2 = link(closed);
      assert.deepEqual([link2('git/push/'), link2('git/'), link2('git/commit/')], [[to, section[locale]], [to + 'git/', same[locale]], [to + 'git/commit/', same[locale]]]);
    }
    // The topic is in another list there.
    assert.deepEqual(link({}, { ai: ['ask', 'push'], git: ['commit'] })('git/push/'), [to + 'ai/push/', same[locale]]);
  }
});
