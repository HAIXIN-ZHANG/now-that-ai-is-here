import { readFileSync } from 'node:fs';
import path from 'node:path';
import catalogue from './practice-catalogue.json' with { type: 'json' };

// The practice section offers checklists and prompts. A reader pastes one prompt into their own AI,
// which does the explaining. Prompt sources live in book/practice/zh; this module only assembles them.
type Stage = { name: string; start: number; end: number };
type Overview = { line: string; stages: Stage[] };
export type PaidService = 'aws' | 'ai';
type CatalogueTopic = { id: string; title: string; paid?: PaidService };
export type PracticeList = {
  slug: string; name: string; field: string;
  // One prompt that serves the whole list until each topic has its own.
  shared?: string; overview?: Overview; topics: CatalogueTopic[];
};
export type PracticePath = { slug: string; name: string; note: string; lists: string[]; overview?: Overview };
export type PracticeTopic = {
  id: string; name: string; line: string; need: string; time: string; out: string; paid?: PaidService;
  steps: string[]; goals: string[]; prompt: string;
  // The same version line the prompt carries, so feedback names what the reader used.
  version: string;
};
// Enough to send a returning reader back to a topic without loading its prompt.
export type PracticePlace = { id: string; title: string; place: string; href: string };

const source = path.join(process.cwd(), 'book/practice/zh');
export const practiceRoot = '/zh/practice/';
export const { lists: practiceLists, paths: practicePaths } = catalogue as { lists: PracticeList[]; paths: PracticePath[] };
export const practiceFields = [...new Set(practiceLists.map(list => list.field))];

export const listPath = (slug: string) => practiceRoot + slug + '/';
export const topicPath = (list: PracticeList, id: string) => listPath(list.slug) + id + '/';

export function practiceList(slug: string): PracticeList {
  const list = practiceLists.find(item => item.slug === slug);
  if (!list) throw new Error('Unknown practice list: ' + slug);
  return list;
}

function readSource(file: string) {
  const text = readFileSync(path.join(source, file), 'utf8');
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!match) throw new Error('Practice source has no front matter: ' + file);
  const fields = Object.fromEntries(match[1].split('\n').map(line => {
    const split = line.indexOf(': ');
    return [line.slice(0, split), line.slice(split + 2)];
  }));
  return { fields, body: match[2] };
}

function assemble(title: string, version: string, checked: string, instructions: string, body: string) {
  const rules = readFileSync(path.join(source, instructions), 'utf8');
  return `# ${title}\n\n> 整段复制，贴进一个新对话。推荐付费版的 Codex 或 Claude；免费版和别的 AI 也可以试。能选的话，选会思考的模型，推理强度选中等（medium），打开联网。\n` +
    `> 版本：${version} ${checked}（资料也核对于这一天）。讲解由你的 AI 现场写，没有人逐条审核过。\n\n` +
    `${rules}\n${body}\n---\n\n现在开始。先问我“开始前问”里的问题，等我回答。\n`;
}

function section(body: string, heading: string) {
  const start = body.indexOf('### ' + heading + '\n');
  if (start < 0) throw new Error('Practice prompt is missing: ' + heading);
  return body.slice(start).split('\n### ', 1)[0];
}

// The page shows the prompt's own steps and goals, so the two cannot drift apart.
function outline(body: string) {
  const steps = [...section(body, '步骤').matchAll(/^\| \d \| (.+?) \| /gm)]
    .map(match => match[1].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').split('。')[0]);
  const goals = [...section(body, '学完能做到').matchAll(/^- (.+)/gm)].map(match => match[1].replace(/。$/, ''));
  if (steps.length < 3 || goals.length < 2) throw new Error('Practice prompt has too few steps or goals');
  return { steps, goals };
}

const topics = new Map<string, PracticeTopic | null>();
function loadTopic(id: string): PracticeTopic | null {
  let file;
  try { file = readSource('topics/' + id + '.md'); } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
  const { fields, body } = file;
  for (const key of ['name', 'line', 'need', 'time', 'out', 'checked']) {
    if (!fields[key]) throw new Error('Practice prompt ' + id + ' is missing ' + key);
  }
  return { id, name: fields.name, line: fields.line, need: fields.need, time: fields.time, out: fields.out,
    paid: fields.paid as PaidService | undefined, ...outline(body), version: `${id} ${fields.checked}`,
    prompt: assemble(fields.name, id, fields.checked, 'instructions-topic.md', body) };
}

/** A written topic prompt, or null while it is still being written. */
export function practiceTopic(id: string): PracticeTopic | null {
  let topic = topics.get(id);
  if (topic === undefined) { topic = loadTopic(id); topics.set(id, topic); }
  return topic;
}

export const stagesOf = (item: PracticeList | PracticePath, unnamed = ''): Stage[] =>
  item.overview?.stages ?? [{ name: unnamed, start: 1, end: 'topics' in item ? item.topics.length : item.lists.length }];

export function overviewPrompt(item: PracticeList | PracticePath): string {
  if (!item.overview) throw new Error('No overview for ' + item.slug);
  const isList = 'topics' in item;
  const { fields, body } = readSource('overviews/' + (isList ? '' : 'path-') + item.slug + '.md');
  const units = isList ? item.topics.map(topic => topic.title) : item.lists.map(slug => practiceList(slug).name);
  const route = '\n### 路线\n\n' + item.overview.stages.map((stage, index) =>
    `${index + 1}. **${stage.name}：** ${units.slice(stage.start - 1, stage.end).join('；')}`).join('\n') + '\n';
  return assemble(item.name + ' · 全貌', fields.id + '-overview', fields.checked, 'instructions-overview.md', body + route);
}

/** Topic pages of one list, in reading order. A shared prompt stands in for the whole list. */
export function listPlaces(list: PracticeList): (PracticePlace & { covers: string[] })[] {
  const places = list.topics.flatMap((topic, index) => {
    const written = practiceTopic(topic.id);
    return written ? [{ id: topic.id, title: written.name, place: `${list.name} · 第 ${index + 1} 个`,
      href: topicPath(list, topic.id), covers: [topic.id] }] : [];
  });
  if (!list.shared) return places;
  const shared = practiceTopic(list.shared);
  if (!shared) throw new Error('Missing shared prompt: ' + list.shared);
  return [{ id: shared.id, title: shared.name, place: list.name, href: topicPath(list, shared.id),
    covers: list.topics.map(topic => topic.id) }, ...places];
}

export const allPlaces = (): PracticePlace[] => practiceLists.flatMap(listPlaces)
  .map(({ id, title, place, href }) => ({ id, title, place, href }));

/** Every public practice page, used by the sitemap and the export check. */
export function practiceRoutes(): { route: string; title: string }[] {
  return [
    { route: practiceRoot, title: '动手做' },
    ...[...practicePaths, ...practiceLists].map(item => ({ route: listPath(item.slug), title: item.name + ' · 动手做' })),
    ...allPlaces().map(place => ({ route: place.href, title: place.title + ' · 动手做' })),
  ];
}

// Shown only when every topic in the stage carries its own estimate.
export function stageTime(list: PracticeList, stage: Stage) {
  let total = 0;
  for (const topic of list.topics.slice(stage.start - 1, stage.end)) {
    const minutes = /^约 (\d+) 分钟/.exec(practiceTopic(topic.id)?.time ?? '')?.[1];
    if (!minutes) return null;
    total += Number(minutes);
  }
  if (total < 60) return `约 ${total} 分钟`;
  return `约 ${Math.floor(total / 60)} 小时${total % 60 ? ` ${total % 60} 分钟` : ''}`;
}
