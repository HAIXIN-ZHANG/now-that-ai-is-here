import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { englishPracticeOpen } from '../site/config/published.ts';
import catalogue from '../site/content/practice-catalogue.json' with { type: 'json' };
import englishNames from '../site/content/practice-names-en.json' with { type: 'json' };
import { firstUnknown, parseCopied, parsePractice } from '../site/components/practice/practice-progress.ts';
import {
  allPlaces, checkTopicTags, englishContents, listPlaces, listState, overviewPrompt, practiceEditions, practiceFolder, practiceList, practiceLists, practicePaths, practiceProject, practiceRoutes, practiceTopic,
  ringedTopics, roughTime, stagesOf, stageTime,
} from '../site/content/practice.ts';
import { parseTopicText, splitTopicText } from '../site/content/topic-text.ts';
import { practiceDirections, writtenTopicsOn } from '../site/content/practice-directions.ts';

const everything = [...practicePaths, ...practiceLists];

test('checklists have unique addresses and cover every topic once, in order', () => {
  assert.equal(new Set(practiceRoutes().map(page => page.route)).size, practiceRoutes().length);
  const ids = practiceLists.flatMap(list => list.topics.map(topic => topic.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  for (const path of practicePaths) assert.equal(new Set(path.lists.map(slug => practiceList(slug).slug)).size, path.lists.length);
  for (const item of [practiceProject, ...everything]) {
    let last = 0;
    for (const stage of stagesOf(item)) {
      assert.equal(stage.start, last + 1, item.slug);
      assert.ok(stage.end >= stage.start, item.slug);
      last = stage.end;
    }
    assert.equal(last, 'topics' in item ? item.topics.length : item.lists.length, item.slug);
  }
});

test('the project borrows topics in its own order without a second public address', () => {
  const ids = practiceProject.topics.map(topic => topic.id);
  assert.equal(new Set(ids).size, ids.length);
  const own = ids.filter(id => !practiceLists.some(list => list.topics.some(topic => topic.id === id)));
  assert.deepEqual(own, ['signup-page-put-it-together', 'signup-api-put-it-together', 'signup-two-browsers-put-it-together',
    'signup-ask-put-it-together', 'signup-rules-put-it-together', 'signup-online-put-it-together',
    'signup-last-seat-put-it-together', 'signup-letters-put-it-together', 'signup-restore-put-it-together',
    'signup-half-the-money-put-it-together', 'signup-ten-times-put-it-together', 'signup-explain-it-put-it-together']);
  // A version on the page must stay complete, and the first is the page's strongest suggestion.
  assert.ok(ids.every(id => practiceTopic(id)));
  assert.equal(roughTime(practiceProject, practiceProject.stages[0]), '约 3 小时');
  const routes = practiceRoutes();
  for (const { topic, href } of listPlaces(practiceProject).filter(place => !own.includes(place.topic))) {
    const { canonical } = routes.find(page => page.route === href)!;
    assert.ok(canonical !== href && canonical.endsWith('/' + topic + '/'), href);
    assert.ok(routes.some(page => page.route === canonical && page.canonical === canonical), canonical);
  }
  const places = allPlaces();
  assert.equal(new Set(places.map(place => place.id)).size, places.length);
  assert.equal(places.find(place => place.id === 'course-signup/git-01-first-commit')?.place, '课程报名系统 · 第 5 个');
  assert.equal(places.find(place => place.id === 'git-01-first-commit')?.place, 'Git 和 GitHub · 第 1 个');
});

test('each written version has its own stages, and a new one leaves the places before it alone', () => {
  const { versions, topics } = practiceProject;
  assert.deepEqual(versions.map(({ stages }) => stages && [stages[0]!.start, stages.at(-1)!.end]), [[1, 25], [26, 57], [58, 85], [86, 101], [102, 117]]);
  // Readers have these saved, by topic and by position.
  assert.deepEqual([topics[0]!.id, topics[21]!.id, topics[24]!.id],
    ['command-line-what-a-terminal-is-and-moving-between-folders', 'signup-page-put-it-together', 'git-08-pull-request']);
  const names = practiceProject.stages.map(({ name }) => name);
  assert.equal(new Set(names).size, names.length);
});

test('English shows each version whose topics are all in English, and never mentions one that is only in Chinese', () => {
  const { open, project, routes, allPlaces: englishPlaces } = practiceEditions.en, ids = practiceProject.topics.map(({ id }) => id);
  assert.ok(open);
  // The versions that open today are counted from the files, so a later one needs no change here.
  const written = (locale: string) => new Set(readdirSync(`book/practice/${locale}/topics`).map(file => file.replace(/\.md$/, '')));
  const zh = written('zh'), en = written('en'), ends = practiceProject.versions.flatMap(({ stages }) => stages ? [stages.at(-1)!.end] : []);
  const last = ends.filter(end => ids.slice(0, end).every(id => en.has(id))).at(-1)!;
  assert.ok(last >= 57);
  assert.deepEqual(project.topics.map(({ id }) => id), ids.slice(0, last));
  assert.equal(project.stages.at(-1)!.end, last);
  assert.equal(project.versions.length, ends.indexOf(last) + 1);
  assert.doesNotMatch(JSON.stringify(project), /[\u3400-\u9fff]/);
  const inProject = (href: string) => href.startsWith('/practice/course-signup/');
  assert.equal(routes().filter(({ route }) => inProject(route)).length, 1 + last);
  assert.equal(englishPlaces().filter(({ href }) => inProject(href)).length, last);
  // One missing topic closes its version and those after it. Only version one is the condition for the front door.
  const without = (id: string) => englishContents(englishNames, { zh, en: new Set([...en].filter(item => item !== id)) });
  const one = without(ids[25]!);
  assert.deepEqual([one.open, one.project.versions.length, one.project.topics.length, one.project.stages.at(-1)!.end], [true, 1, 25, 25]);
  const none = without(ids[0]!);
  assert.deepEqual([none.open, none.project.versions.length, none.project.topics.length], [false, 0, 0]);
  // A version whose topics are all there stops the build until it has its English words.
  const { versions } = englishNames.project;
  assert.throws(() => englishContents({ ...englishNames, project: { ...englishNames.project, versions: versions.slice(0, 1) } }, { zh, en }), /version 2 of the project/);
  assert.ok(englishPracticeOpen);
});

test('an English name opens a list or a direction, and topics that are only in Chinese close neither', () => {
  const step = (id: string) => ({ id, title: id, level: 'beginner' as const, advice: 'first' as const });
  const stage = (start: number, end: number) => ({ name: '一段', start, end });
  const list = (slug: string, ...ids: string[]) => ({ slug, name: slug, field: '通用基础', topics: ids.map(step), overview: { line: '一句', stages: [stage(1, 1), ...(ids.length > 1 ? [stage(2, ids.length)] : [])] } });
  const project = { ...practiceProject, versions: [{ number: 1, name: '一', line: '一', stages: [{ ...stage(1, 1), result: '一' }] }], stages: [], topics: [step('door')] };
  const words = (stages: string[]) => ({ line: 'A line', stages });
  const names = { fields: { 通用基础: 'Basics' }, project: { name: 'Project', versions: [{ name: 'One', line: 'One', stages: [{ name: 'One', result: 'One' }] }] },
    topics: { door: 'Door', a1: 'A1', a2: 'A2', a3: 'A3' }, lists: { a: { name: 'A', overview: words(['First', 'Second']) } },
    paths: { way: { name: 'Way', note: 'A way', overview: words(['Start', 'Go on']) } } };
  const lists = [list('a', 'a1', 'a2', 'a3'), list('b', 'b1')];
  const paths = [{ slug: 'way', name: '路', note: '路', lists: ['a', 'b'], overview: { line: '一句', stages: [stage(1, 1), stage(2, 2)] } }];
  const zh = new Set(['door', 'a1', 'a2', 'a3', 'b1']);
  const english = (en: string[], own: Parameters<typeof englishContents>[0] = names) => englishContents(own, { zh, en: new Set(en) }, { lists, paths, project });
  const shown = ({ lists, paths }: ReturnType<typeof englishContents>) => [lists.map(({ slug, topics }) => [slug, ...topics.map(({ id }) => id)]), paths.map(({ slug, lists }) => [slug, ...lists])];

  // One topic of the English list, and a whole list in the English direction, are only in Chinese.
  const some = english(['door', 'a1', 'a2']);
  assert.deepEqual(shown(some), [[['a', 'a1', 'a2']], [['way', 'a']]]);
  assert.deepEqual(some.lists[0]!.overview!.stages, [{ name: 'First', start: 1, end: 1 }, { name: 'Second', start: 2, end: 2 }]);
  assert.deepEqual(some.paths[0]!.overview!.stages, [{ name: 'Start', start: 1, end: 1 }]);
  assert.ok(some.moreInChinese);
  // The next translation goes behind the topics that were there, which keep their place.
  assert.deepEqual(shown(english(['door', 'a1', 'a2', 'a3']))[0], [['a', 'a1', 'a2', 'a3']]);
  // A list without an English name stays closed, even when its topics are in English.
  const unnamed = english(['door', 'a1', 'a2', 'a3', 'b1']);
  assert.deepEqual([unnamed.lists.map(({ slug }) => slug), unnamed.moreInChinese], [['a'], false]);
  // So does a named one without any topic in English, and a direction without a name or without the list it waits for.
  assert.deepEqual(shown(english(['door'])), [[], []]);
  assert.deepEqual(english(['door', 'a1'], { ...names, paths: {} }).paths, []);
  assert.deepEqual(english(['door', 'a1'], { ...names, paths: { way: { ...names.paths.way, waitsFor: 'b' } } }).paths, []);
  // A part that opens needs all its other names.
  assert.throws(() => english(['door', 'a1'], { ...names, topics: { door: 'Door' } }), /topics a1/);
  assert.throws(() => english(['door', 'a1'], { ...names, lists: { a: { name: 'A' } } }), /overview of a/);
});

test('a goal keeps its id wherever it moves', () => {
  for (const { topic } of practiceLists.flatMap(listPlaces)) {
    const { goals } = practiceTopic(topic)!;
    assert.equal(new Set(goals.map(goal => goal.id)).size, goals.length, topic);
    for (const goal of goals) assert.match(goal.id, /^[0-9a-f]{8}$/);
  }
});

test('going on skips known topics and starts over before giving up', () => {
  const places = listPlaces(practiceList('git-and-github')).slice(0, 3);
  const [first, second, third] = places.map(place => place.topic);
  assert.equal(firstUnknown(places, [second], 1)?.topic, third);
  assert.equal(firstUnknown(places, [second, third], 1)?.topic, first);
  assert.equal(firstUnknown(places, [first, second, third], 1), undefined);
  // An earlier shared prompt keeps its page for readers who are on it. Everyone else goes to the small topics.
  const shared = practiceLists.find(list => list.shared)!;
  const ids = shared.topics.map(topic => topic.id);
  const all = listPlaces(shared);
  assert.equal(all.at(-1)!.id, shared.shared);
  assert.equal(firstUnknown(all, [])?.id, ids[0]);
  assert.equal(firstUnknown(all, ids.slice(1), ids.length - 1)?.id, ids[0]);
  assert.equal(firstUnknown(all, ids.slice(1), ids.length)?.id, shared.shared);
  assert.equal(firstUnknown(all, ids, ids.length), undefined);
  for (const list of practiceLists.filter(list => list.shared)) assert.equal(listState(list), 'written', list.slug);
});

// Real checklists get finished, so an unfinished one is put together here.
const [firstOfGit] = practiceList('git-and-github').topics;
const halfWritten = { ...practiceList('git-and-github'), topics: [firstOfGit, { ...firstOfGit, id: 'not-written-yet' }] };

test('a checklist says whether it can be followed yet', () => {
  // Lists fill up while topics are being written, so only a finished one is named.
  assert.equal(listState(practiceList('javascript')), 'written');
  assert.equal(listState({ ...halfWritten, topics: halfWritten.topics.slice(1) }), 'empty');
  assert.equal(listState(halfWritten), 'started');
});

test('the first push replaces the made-up email from the first commit', () => {
  assert.match(practiceTopic('git-01-first-commit')!.prompt, /practice@example\.com/);
  assert.match(practiceTopic('git-07-remote')!.prompt, /\| 1 \|[^\n]*`git config user\.email`[^\n]*不是 `practice@example\.com`/);
});

test('a page names the same shared folder as its prompt', () => {
  assert.throws(() => practiceFolder('no-such-folder'), /Unknown practice folder/);
  const keys = Object.keys(catalogue.folders);
  // Whole names only: `scripts-signup` is not `ts-signup`.
  const name = '(?<![\\w-])(' + keys.join('|') + ')(?![\\w-])';
  const made = new RegExp('mkdir ' + name);
  // Being told not to work inside a folder is not using it.
  const named = new RegExp('(?<!不要建在 `)' + name);
  const shown = new Set<string | undefined>();
  // A few project topics give readers who skipped the project a folder of their own.
  const ownFolder: string[] = [];
  for (const file of readdirSync('book/practice/zh/topics')) {
    const { where, prompt } = practiceTopic(file.replace(/\.md$/, ''))!;
    shown.add(where);
    const part = (heading: string) => (prompt.split('\n### ' + heading + '\n')[1] ?? '').split('\n### ')[0];
    // A setup uses the shared folder it creates. If it creates none, it names its own folder before any other.
    // Without a setup, the steps name it.
    const setup = part('起始代码');
    const used = made.exec(setup) ?? named.exec(setup) ?? new RegExp('`' + name + '`').exec(part('步骤'));
    assert.equal(where, used?.[1], file);
    const other = [...setup.matchAll(/(?:^|[ &])cd ([\w-]+)/gm)].some(([, folder]) => folder !== where);
    if (!where || !other) continue;
    ownFolder.push(file);
    assert.match(practiceFolder(where), /只做这一个主题的，AI 会告诉你用哪个文件夹/, file);
  }
  assert.deepEqual(ownFolder.sort(), ['git-05-branches.md', 'git-08-pull-request.md', 'git-readme.md']);
  for (const key of keys) assert.ok(shown.has(key), key);
  // Version one keeps one site from topic to topic, and so do the pieces that put a version together.
  const together = practiceProject.topics.filter(({ id }, index) => index < 25 || id.endsWith('-put-it-together'));
  assert.ok(together.every(({ id }) => practiceTopic(id)!.where));
});

test('setup commands stop at an existing folder and never touch the global Git identity', () => {
  let setups = 0;
  for (const file of readdirSync('book/practice/zh/topics')) {
    const text = readFileSync('book/practice/zh/topics/' + file, 'utf8');
    assert.doesNotMatch(text, /`git config --global/, file);
    for (const [, block] of text.matchAll(/```bash\n([\s\S]*?)\n```/g)) {
      const lines = block.split('\n');
      // create-vite cancels at an existing folder but still reports success, so it must fill one that mkdir just made.
      if (block.includes('create vite')) {
        assert.match(lines[0], /^mkdir /, file);
        assert.match(block, /^npm create vite@latest \. /m, file);
      }
      if (!/^mkdir /m.test(block)) continue;
      setups++;
      // One chain: when mkdir fails, nothing after it can write into someone's files.
      assert.ok(lines.slice(0, -1).every(line => line.endsWith(' &&')), file);
      // The next line enters the folder just made, or the rest would land outside it.
      for (const [index, line] of lines.entries()) {
        const folder = /^mkdir ([\w-]+) &&$/.exec(line)?.[1];
        if (folder) assert.ok(['cd ' + folder + ' &&', 'cd ' + folder].includes(lines[index + 1]), file);
      }
      if (!block.includes('git commit')) continue;
      const order = ['git init', 'git config user.name', 'git config user.email', 'git commit'].map(start => lines.findIndex(line => line.startsWith(start)));
      assert.ok(order[0] >= 0 && order.every((at, index) => !index || at > order[index - 1]), file);
    }
  }
  assert.ok(setups > 0);
});

test('every written prompt is complete, reachable and self-contained', () => {
  const files = readdirSync('book/practice/zh/topics').map(name => name.replace(/\.md$/, ''));
  const reachable = new Set([practiceProject, ...practiceLists].flatMap(listPlaces).map(place => place.topic));
  assert.deepEqual([...reachable].sort(), files.sort());
  for (const id of files) {
    const topic = practiceTopic(id)!;
    assert.ok(topic.prompt.startsWith('# ' + topic.name + '\n'), id);
    assert.ok(topic.prompt.includes('版本：' + topic.version + '（'), id);
    // The mark covers every line the reader copies, down to the opening and closing ones.
    const [, version, mark] = new RegExp(`^(${id} \\d{4}-\\d{2}-\\d{2})-([0-9a-f]{6})$`).exec(topic.version)!;
    assert.equal(createHash('sha256').update(topic.prompt.replace(topic.version, version)).digest('hex').slice(0, 6), mark, id);
    for (const part of ['## 你的任务', '### 开始前问', '### 步骤', '### 依据', '现在开始。先问我']) assert.ok(topic.prompt.includes(part), id + part);
    const listed = practiceLists.flatMap(list => list.topics).find(item => item.id === id);
    if (listed) assert.deepEqual([topic.name, topic.paid], [listed.title, listed.paid], id);
  }
  assert.equal(practiceTopic('not-written'), null);
});

test('every topic has its two tags, and a missing one stops the build by name', () => {
  const topic = { id: 'arrays', title: '数组和循环', level: 'beginner', advice: 'first' };
  assert.doesNotThrow(() => checkTopicTags([topic]));
  assert.throws(() => checkTopicTags([topic, { ...topic, level: undefined }]), /arrays \(数组和循环\) needs "level"/);
  assert.throws(() => checkTopicTags([{ ...topic, advice: 'soon' }]), /arrays \(数组和循环\) needs "advice"/);
  // A ring marks a choice: nothing is ringed where every topic comes first, or none does.
  const ringed = (advice: ('first' | 'common')[]) => ringedTopics({ ...practiceLists[0]!, topics: advice.map((value, index) => ({ ...practiceLists[0]!.topics[0]!, id: 't' + index, advice: value })) });
  assert.deepEqual([...ringed(['first', 'common'])], ['t0']);
  assert.equal(ringed(['first', 'first']).size + ringed(['common', 'common']).size, 0);
});

test('the text of a topic never reaches its prompt', () => {
  const prompt = '## 主题：一\n\n### 步骤\n', text = '开头。\n\n### 一段\n\n正文。';
  assert.deepEqual(splitTopicText(`## 讲解\n\n${text}\n\n${prompt}`), { text, prompt });
  assert.deepEqual(splitTopicText(prompt), { text: null, prompt });
  assert.throws(() => splitTopicText(prompt + '\n## 讲解\n\n' + text), /must be the first heading/);
  const written = readdirSync('book/practice/zh/topics').map(file => practiceTopic(file.replace(/\.md$/, ''))!);
  // Every topic explains itself before the reader starts the work.
  assert.deepEqual(written.filter(topic => !topic.text).map(topic => topic.id), []);
  for (const { id, prompt } of written) assert.ok(!prompt.includes('## 讲解') && prompt.includes('\n## 主题'), id);
});

test('a text says how long it takes and names what it cannot show', () => {
  const text = parseTopicText(`${'字'.repeat(301)}\n\n### 卡住了\n\n\`\`\`js\nconsole.log(1)\n\`\`\`\n\n打印出来：\n\n\`\`\`text\n1\n\`\`\``, ['卡住了']);
  assert.equal(text.minutes, 2);
  // The page's own parts keep their addresses.
  assert.notEqual(text.headings[0]!.id, '卡住了');
  assert.deepEqual(text.blocks.at(-1), { kind: 'example', lang: 'js', code: 'console.log(1)', output: '1', then: undefined });
  for (const [source, error] of [['### 一\n\n![图](a.png)', /cannot show this Markdown/], ['## 一', /written as ###/], ['没有标题', /needs headings/], ['### 一\n\n```\n1\n```', /name its language/]] as const) {
    assert.throws(() => parseTopicText(source), error);
  }
});

test('the JavaScript in every text runs and prints what the page says', () => {
  for (const file of readdirSync('book/practice/zh/topics')) {
    const examples = practiceTopic(file.replace(/\.md$/, ''))!.text?.blocks.filter(block => block.kind === 'example' && block.lang === 'js') ?? [];
    let code = '', printed = '';
    for (const example of examples) {
      if (example.kind !== 'example' || example.then === 'not run') continue;
      // One that continues runs after those before it, so only what it adds is compared.
      const before = example.then === 'continues' ? printed : '';
      code = example.then === 'continues' ? code + '\n' + example.code : example.code;
      const { status, stdout, stderr } = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8', timeout: 10_000 });
      assert.equal(status, 0, file + '\n' + example.code + '\n' + stderr);
      printed = stdout;
      if (example.output !== undefined) assert.equal(stdout.slice(before.length).trimEnd(), example.output, file + '\n' + example.code);
    }
  }
});

test('paid practice warns before it starts and cleans up at the end', () => {
  const paid = practiceLists.flatMap(listPlaces).map(place => practiceTopic(place.id)!).filter(topic => topic.paid);
  assert.deepEqual([...new Set(paid.map(topic => topic.paid))].sort(), ['ai', 'aws']);
  for (const { id, prompt } of paid) {
    assert.ok(prompt.indexOf('### 先说钱') > 0 && prompt.indexOf('### 先说钱') < prompt.indexOf('### 步骤'), id);
    assert.ok(prompt.includes('### 清理'), id);
  }
});

test('overview prompts carry the same route as the page', () => {
  const written = everything.filter(item => item.overview);
  assert.equal(written.length, readdirSync('book/practice/zh/overviews').length);
  for (const item of written) {
    const route = overviewPrompt(item)!.split('### 路线')[1];
    const units = 'topics' in item ? item.topics.map(topic => topic.title) : item.lists.map(slug => practiceList(slug).name);
    for (const unit of units) assert.ok(route.includes(unit), item.slug + ': ' + unit);
  }
});

test('stage times add up only when every topic has an estimate', () => {
  const git = practiceList('git-and-github');
  assert.equal(stageTime(git, stagesOf(git)[0]), '约 1 小时 55 分钟');
  assert.equal(stageTime(halfWritten, stagesOf(halfWritten)[0]), null);
});

test('saved practice tolerates missing, broken and unexpected data', () => {
  const empty = { last: null, known: [], checked: [] };
  for (const raw of [null, '', '{', 'null', '3', '{"last":5,"known":"x"}']) assert.deepEqual(parsePractice(raw), empty);
  assert.deepEqual(parsePractice('{"last":"a","known":["b",1],"checked":["a:0"]}'), { last: 'a', known: ['b'], checked: ['a:0'] });
  // A copied prompt recorded without a language was the Chinese one.
  assert.deepEqual(parseCopied('["git-01-first-commit","en/git-04-undo"]'), ['zh/git-01-first-commit', 'en/git-04-undo']);
});

test('the landing page directions lead to real paths and count their written topics once', () => {
  type Catalogue = { paths: { slug: string; lists: string[] }[]; lists: { slug: string; topics: { id: string }[] }[]; project: { versions: { stages?: { end: number }[] }[]; topics: (string | { id: string })[] } };
  const { paths, lists, project }: Catalogue = JSON.parse(readFileSync('site/content/practice-catalogue.json', 'utf8'));
  const written = new Set(readdirSync('book/practice/zh/topics').map(file => file.replace(/\.md$/, '')));
  const routes = new Set(practiceRoutes().map(page => page.route));
  const directions = practiceDirections();
  assert.deepEqual(directions.map(({ name, href }) => [name, href]), [
    ['还没想好', '/zh/practice/' + practiceProject.slug + '/'], ['前端', '/zh/practice/frontend/'], ['后端', '/zh/practice/backend-node/'],
    ['全栈', '/zh/practice/full-stack/'], ['AI 应用', '/zh/practice/ai-engineer/'], ['用 AI 写代码', '/zh/practice/coding-with-ai/'],
  ]);
  for (const { name, href, model, count } of directions) {
    assert.ok(routes.has(href), href);
    for (const file of [model, model + '-frames', model + '-frames-phone']) assert.ok(readFileSync(`site/public/practice-models/${file}.webp`).length, file);
    // Counted here from the catalogue and the topic files, not with the page's own functions.
    const path = paths.find(item => item.slug === href.split('/')[3]);
    const topics = path ? lists.filter(list => path.lists.includes(list.slug)).flatMap(list => list.topics) : project.topics.slice(0, project.versions[0]!.stages!.at(-1)!.end);
    const expected = new Set(topics.map(topic => typeof topic === 'string' ? topic : topic.id).filter(id => written.has(id))).size;
    assert.equal(count, expected + (name === '后端' ? ' 个基础主题' : ' 个主题'), name);
  }
  assert.throws(() => writtenTopicsOn('no-such-path'), /Unknown practice path/);
});

test('both S3 exercises condition uploads and deletes on the recorded object', () => {
  for (const id of ['aws-s3-files-and-static-pages', 'aws-cloudfront-and-domain-names']) {
    const { prompt } = practiceTopic(id)!;
    const commands = prompt.match(/aws s3api (?:put|delete)-object [^`\n]+/g) ?? [];
    assert.ok(commands.some(command => command.includes('put-object ')), id);
    assert.ok(commands.some(command => command.includes('delete-object ')), id);
    for (const command of commands) {
      assert.match(command, command.includes('delete-object ') ? / --if-match / : / --if-(?:none-)?match /, id);
    }
    assert.doesNotMatch(prompt, /aws s3 rm |aws s3 rb [^`\n]*--force/, id);
  }
});

test('AWS preflight keeps ECS failures visible and checks all alarm types', () => {
  const ecs = practiceTopic('aws-run-a-backend-in-containers')!.prompt;
  const lookup = ecs.match(/aws ecs describe-services [^`\n]+/)?.[0];
  assert.ok(lookup);
  assert.doesNotMatch(lookup, /--query/);
  const watch = practiceTopic('aws-cloudwatch-read-logs-and-set-alarms')!.prompt;
  const beforeWrite = watch.split('aws cloudwatch put-metric-alarm')[0]!;
  const types = beforeWrite.match(/--alarm-types ([A-Za-z ]+)/)?.[1]?.trim().split(/ +/);
  assert.deepEqual(types?.sort(), ['CompositeAlarm', 'LogAlarm', 'MetricAlarm']);
});
