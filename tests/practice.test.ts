import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import { parsePractice } from '../site/components/practice/practice-progress.ts';
import {
  listPlaces, overviewPrompt, practiceList, practiceLists, practicePaths, practiceRoutes, practiceTopic, stagesOf, stageTime,
} from '../site/content/practice.ts';

const everything = [...practicePaths, ...practiceLists];

test('checklists have unique addresses and cover every topic once, in order', () => {
  assert.equal(new Set(practiceRoutes().map(page => page.route)).size, practiceRoutes().length);
  const ids = practiceLists.flatMap(list => list.topics.map(topic => topic.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  for (const path of practicePaths) assert.equal(new Set(path.lists.map(slug => practiceList(slug).slug)).size, path.lists.length);
  for (const item of everything) {
    let last = 0;
    for (const stage of stagesOf(item)) {
      assert.equal(stage.start, last + 1, item.slug);
      assert.ok(stage.end >= stage.start, item.slug);
      last = stage.end;
    }
    assert.equal(last, 'topics' in item ? item.topics.length : item.lists.length, item.slug);
  }
});

test('every written prompt is complete, reachable and self-contained', () => {
  const files = readdirSync('book/practice/zh/topics').map(name => name.replace(/\.md$/, ''));
  assert.deepEqual(practiceLists.flatMap(listPlaces).map(place => place.id).sort(), files.sort());
  for (const id of files) {
    const topic = practiceTopic(id)!;
    assert.ok(topic.prompt.startsWith('# ' + topic.name + '\n'), id);
    assert.ok(topic.prompt.includes('版本：' + topic.version), id);
    for (const part of ['## 你的任务', '### 开始前问', '### 步骤', '### 依据', '现在开始。先问我']) assert.ok(topic.prompt.includes(part), id + part);
    const listed = practiceLists.flatMap(list => list.topics).find(item => item.id === id);
    if (listed) assert.deepEqual([topic.name, topic.paid], [listed.title, listed.paid], id);
  }
  assert.equal(practiceTopic('not-written'), null);
});

test('paid practice warns before it starts and cleans up at the end', () => {
  const paid = practiceLists.flatMap(listPlaces).map(place => practiceTopic(place.id)!).filter(topic => topic.paid);
  assert.deepEqual(paid.map(topic => topic.paid).sort(), ['ai', 'aws']);
  for (const { id, prompt } of paid) {
    assert.ok(prompt.indexOf('### 先说钱') > 0 && prompt.indexOf('### 先说钱') < prompt.indexOf('### 步骤'), id);
    assert.ok(prompt.includes('### 清理'), id);
  }
});

test('overview prompts carry the same route as the page', () => {
  const written = everything.filter(item => item.overview);
  assert.equal(written.length, readdirSync('book/practice/zh/overviews').length);
  for (const item of written) {
    const route = overviewPrompt(item).split('### 路线')[1];
    const units = 'topics' in item ? item.topics.map(topic => topic.title) : item.lists.map(slug => practiceList(slug).name);
    for (const unit of units) assert.ok(route.includes(unit), item.slug + ': ' + unit);
  }
});

test('stage times add up only when every topic has an estimate', () => {
  const git = practiceList('git-and-github');
  assert.equal(stageTime(git, stagesOf(git)[0]), '约 1 小时 55 分钟');
  const aws = practiceList('aws');
  assert.equal(stageTime(aws, stagesOf(aws)[0]), null);
});

test('saved practice tolerates missing, broken and unexpected data', () => {
  const empty = { last: null, known: [], checked: [] };
  for (const raw of [null, '', '{', 'null', '3', '{"last":5,"known":"x"}']) assert.deepEqual(parsePractice(raw), empty);
  assert.deepEqual(parsePractice('{"last":"a","known":["b",1],"checked":["a:0"]}'), { last: 'a', known: ['b'], checked: ['a:0'] });
});
