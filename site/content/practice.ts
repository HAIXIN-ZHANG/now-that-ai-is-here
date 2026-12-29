import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import catalogue from './practice-catalogue.json' with { type: 'json' };
import { practiceWords } from '../config/practice-words.ts';
import { parseTopicText, splitTopicText, type TopicText } from './topic-text.ts';

// The practice section offers checklists and prompts. A reader pastes one prompt into their own AI,
// which does the explaining. Prompt sources live in book/practice/zh; this module only assembles them.
type Stage = { name: string; start: number; end: number; result?: string };
type Overview = { line: string; stages: Stage[] };
export type PaidService = 'aws' | 'ai';
// What a reader must already be able to do, and what to do first inside one list. docs/roadmap.md defines both.
const topicLevels = ['beginner', 'intermediate', 'senior'] as const, topicAdvice = ['first', 'common', 'later'] as const;
export type TopicLevel = typeof topicLevels[number];
export type TopicAdvice = typeof topicAdvice[number];
export type CatalogueTopic = { id: string; title: string; level: TopicLevel; advice: TopicAdvice; paid?: PaidService };
export type PracticeList = {
  slug: string; name: string; field: string;
  // One prompt that serves the whole list until each topic has its own.
  shared?: string; overview?: Overview; topics: CatalogueTopic[];
};
// One system the reader builds, in versions. Version 1 borrows its topics from the checklists,
// so it reads like a list with its own order, contents and next topic.
export type PracticeProject = PracticeList & {
  versions: { name: string; line: string; uses?: string }[];
  stages: Stage[];
  // Chapters of Volume I about the same system.
  chapters: string[];
};
export type PracticePath = { slug: string; name: string; note: string; lists: string[]; overview?: Overview };
// A goal's id comes from its words. Adding or moving goals never puts an old tick on another line.
export type PracticeGoal = { id: string; text: string };
export type PracticeTopic = {
  id: string; name: string; line: string; need: string; time: string; out: string; paid?: PaidService;
  // The folder this topic shares with others: a key of `folders` in the catalogue.
  where?: string;
  steps: string[]; goals: PracticeGoal[]; prompt: string;
  // The work needs no code editor, so the page can say so.
  noCode: boolean;
  // What the page explains before the prompt, or null until it is written. It is never part of the prompt.
  text: TopicText | null;
  // The same version line the prompt carries, so feedback names what the reader used.
  version: string;
};
/** Enough to send a returning reader back to a topic without loading its prompt. `covers` names the topics an earlier shared prompt stood in for. Other places cover their own topic. */
export type PracticePlace = { id: string; list: string; title: string; place: string; href: string; covers?: string[] };

const source = path.join(process.cwd(), 'book/practice/zh');
export const practiceRoot = '/zh/practice/';
export const practiceTitle = '动手做：让 AI 带着你学编程';
export const { lists: practiceLists, paths: practicePaths } = catalogue as { lists: PracticeList[]; paths: PracticePath[] };
/** The ids of a topic page's own parts. A heading in its text never takes one of them. */
export const topicParts = { text: 'text', work: 'work', prompt: 'prompt-text', help: 'help', finished: 'finished' } as const;

/** Both tags are required, so that a new topic cannot go out without them. */
export function checkTopicTags(topics: readonly { id: string; title: string; level?: unknown; advice?: unknown }[]): void {
  for (const { id, title, level, advice } of topics) {
    for (const [tag, value, values] of [['level', level, topicLevels], ['advice', advice, topicAdvice]] as const) {
      if (!values.some(item => item === value)) throw new Error(`Practice topic ${id} (${title}) needs "${tag}" in practice-catalogue.json: ${values.join(', ')}`);
    }
  }
}
checkTopicTags([...practiceLists.flatMap(list => list.topics), ...catalogue.project.topics.filter(topic => typeof topic !== 'string')]);
const listed = new Map(practiceLists.flatMap(list => list.topics.map(topic => [topic.id, { list, topic }] as const)));
export const practiceProject: PracticeProject = {
  ...catalogue.project, field: '',
  topics: catalogue.project.topics.map(item => {
    if (typeof item !== 'string') return item as CatalogueTopic;
    const found = listed.get(item);
    if (!found) throw new Error('Unknown project topic: ' + item);
    return found.topic;
  }),
};
export const howToUsePath = practiceRoot + 'how-to-use/';
export const practiceFields = [...new Set(practiceLists.map(list => list.field))];

export const listPath = (slug: string) => practiceRoot + slug + '/';
export const topicPath = (list: PracticeList, id: string) => listPath(list.slug) + id + '/';

/** The checklist a topic belongs to. A project borrows topics from several. */
export const practiceHome = (list: PracticeList, id: string): PracticeList => listed.get(id)?.list ?? list;

/** A project borrows topics. Their address under a checklist stays the public one. */
export const canonicalTopicPath = (list: PracticeList, id: string) => topicPath(practiceHome(list, id), id);

export function practiceList(slug: string): PracticeList {
  const list = practiceLists.find(item => item.slug === slug);
  if (!list) throw new Error('Unknown practice list: ' + slug);
  return list;
}

/** The one sentence a page shows about a shared folder. */
export function practiceFolder(key: string): string {
  const line = (catalogue.folders as Record<string, string>)[key];
  if (!line) throw new Error('Unknown practice folder: ' + key);
  return line;
}

export type PracticeSource = { fields: Record<string, string>; body: string };
function readSource(file: string): PracticeSource {
  const text = readFileSync(path.join(source, file), 'utf8');
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!match) throw new Error('Practice source has no front matter: ' + file);
  const fields = Object.fromEntries(match[1].split('\n').map(line => {
    const split = line.indexOf(': ');
    return [line.slice(0, split), line.slice(split + 2)];
  }));
  return { fields, body: match[2] };
}

// The version ends in a mark taken from the whole text, so any two texts can be told apart in feedback.
function assemble(title: string, id: string, checked: string, instructions: string, body: string) {
  const rules = readFileSync(path.join(source, instructions), 'utf8');
  const text = (version: string) => `# ${title}\n\n> 整段复制，贴进一个新对话。推荐付费版的 Codex 或 Claude；免费版和别的 AI 也可以试。能选的话，选会思考的模型，推理强度选中等（medium），打开联网。\n` +
    `> 版本：${version}（资料核对于 ${checked}）。讲解由你的 AI 现场写，没有人逐条审核过。\n\n` +
    `${rules}\n${body}\n---\n\n现在开始。先问我“开始前问”里的问题，等我回答。\n`;
  const version = `${id} ${checked}`;
  const marked = `${version}-${createHash('sha256').update(text(version)).digest('hex').slice(0, 6)}`;
  return { version: marked, prompt: text(marked) };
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
  const goals = [...section(body, '学完能做到').matchAll(/^- (.+)/gm)].map(match => match[1].replace(/。$/, ''))
    .map(text => ({ id: createHash('sha256').update(text).digest('hex').slice(0, 8), text }));
  if (steps.length < 3 || goals.length < 2) throw new Error('Practice prompt has too few steps or goals');
  return { steps, goals };
}

function readText(id: string, text: string | null): TopicText | null {
  if (text === null) return null;
  try { return parseTopicText(text, ['main', ...Object.values(topicParts)]); } catch (error) {
    throw new Error('The text of practice topic ' + id + ' cannot be shown. ' + (error as Error).message, { cause: error });
  }
}

/** A topic as its file has it, or null while it is still being written. */
export function practiceSource(id: string): PracticeSource | null {
  try { return readSource('topics/' + id + '.md'); } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

const topics = new Map<string, PracticeTopic | null>();
function loadTopic(id: string): PracticeTopic | null {
  const file = practiceSource(id);
  if (!file) return null;
  const { fields } = file;
  const { text, prompt: body } = splitTopicText(file.body);
  for (const key of ['name', 'line', 'need', 'time', 'out', 'checked']) {
    if (!fields[key]) throw new Error('Practice prompt ' + id + ' is missing ' + key);
  }
  if (fields.where !== undefined) practiceFolder(fields.where);
  return { id, name: fields.name, line: fields.line, need: fields.need, time: fields.time, out: fields.out,
    paid: fields.paid as PaidService | undefined, where: fields.where, ...outline(body),
    noCode: body.includes('### 起始代码\n\n不用写代码'), text: readText(id, text),
    ...assemble(fields.name, id, fields.checked, 'instructions-topic.md', body) };
}

/** The first words of a prompt, to show what a reader copies: its lines without the notes above them and the empty ones. */
export const promptPreview = ({ prompt }: PracticeTopic): string[] => prompt.split('\n').filter(line => line && !line.startsWith('>')).slice(0, 6);

/** Which topics of a list carry the ring for “do this first”. A ring marks a choice, so a list where every topic comes first has none. */
export function ringedTopics({ topics: all }: PracticeList): ReadonlySet<string> {
  const first = all.filter(topic => topic.advice === 'first');
  return new Set(first.length < all.length ? first.map(topic => topic.id) : []);
}
/** The levels that a list has, the easiest first. */
export const levelsIn = ({ topics: all }: PracticeList): TopicLevel[] => topicLevels.filter(level => all.some(topic => topic.level === level));

/** A written topic prompt, or null while it is still being written. */
export function practiceTopic(id: string): PracticeTopic | null {
  let topic = topics.get(id);
  if (topic === undefined) { topic = loadTopic(id); topics.set(id, topic); }
  return topic;
}

export const stagesOf = (item: PracticeList | PracticePath, unnamed = ''): Stage[] =>
  ('stages' in item ? (item as PracticeProject).stages : item.overview?.stages) ?? [{ name: unnamed, start: 1, end: 'topics' in item ? item.topics.length : item.lists.length }];

export function overviewPrompt(item: PracticeList | PracticePath): string {
  if (!item.overview) throw new Error('No overview for ' + item.slug);
  const isList = 'topics' in item;
  const { fields, body } = readSource('overviews/' + (isList ? '' : 'path-') + item.slug + '.md');
  const units = isList ? item.topics.map(topic => topic.title) : item.lists.map(slug => practiceList(slug).name);
  const route = '\n### 路线\n\n' + item.overview.stages.map((stage, index) =>
    `${index + 1}. **${stage.name}：** ${units.slice(stage.start - 1, stage.end).join('；')}`).join('\n') + '\n';
  return assemble(item.name + ' · 全貌', fields.id + '-overview', fields.checked, 'instructions-overview.md', body + route).prompt;
}

/** What the device remembers as the last place. A topic opened from the project resumes in the project. */
export const placeId = (list: PracticeList, id: string) => list === practiceProject ? list.slug + '/' + id : id;

/** Topic pages of one list, in reading order. An earlier shared prompt comes last: its page still opens, but no new reader is sent there. */
export function listPlaces(list: PracticeList): (PracticePlace & { topic: string })[] {
  const places = list.topics.flatMap((topic, index) => {
    const written = practiceTopic(topic.id);
    return written ? [{ id: placeId(list, topic.id), list: list.slug, topic: topic.id, title: written.name, place: `${list.name} · 第 ${index + 1} 个`,
      href: topicPath(list, topic.id) }] : [];
  });
  if (!list.shared) return places;
  const shared = practiceTopic(list.shared);
  if (!shared) throw new Error('Missing shared prompt: ' + list.shared);
  return [...places, { id: shared.id, list: list.slug, topic: shared.id, title: shared.name, place: list.name, href: topicPath(list, shared.id),
    covers: list.topics.map(topic => topic.id) }];
}

export const allPlaces = (): PracticePlace[] => [practiceProject, ...practiceLists].flatMap(listPlaces)
  .map(({ id, list, title, place, href, covers }) => ({ id, list, title, place, href, covers }));

/** Every practice page, for the export check. The sitemap keeps only pages that are their own canonical address. */
export function practiceRoutes(): { route: string; title: string; canonical: string }[] {
  const page = (route: string, name?: string, canonical = route) => ({ route, canonical, title: name ? name + ' · 动手做' : practiceTitle });
  return [
    page(practiceRoot), page(howToUsePath, '怎么用'),
    ...[practiceProject, ...practicePaths, ...practiceLists].map(item => page(listPath(item.slug), item.name)),
    ...[practiceProject, ...practiceLists].flatMap(list => listPlaces(list)
      .map(place => page(place.href, place.title, canonicalTopicPath(list, place.topic)))),
  ];
}

// Known only when every topic in the range carries its own estimate.
function writtenMinutes(list: PracticeList, { start, end }: Pick<Stage, 'start' | 'end'>) {
  let total = 0;
  for (const topic of list.topics.slice(start - 1, end)) {
    const minutes = /^约 (\d+) 分钟/.exec(practiceTopic(topic.id)?.time ?? '')?.[1];
    if (!minutes) return null;
    total += Number(minutes);
  }
  return total;
}
export function stageTime(list: PracticeList, stage: Stage) {
  const total = writtenMinutes(list, stage);
  if (total === null) return null;
  return practiceWords.zh.duration(total);
}
/** For longer stretches, to the nearest half hour. */
export function roughTime(list: PracticeList, range: Pick<Stage, 'start' | 'end'>) {
  const total = writtenMinutes(list, range);
  if (total === null) return null;
  const halves = Math.max(1, Math.round(total / 30));
  const hours = Math.floor(halves / 2);
  if (!hours) return '约半小时';
  return halves % 2 ? `约 ${hours} 个半小时` : `约 ${hours} 小时`;
}

/** Whether a checklist can be followed yet: all of it, its first topics, or none. */
export const writtenTopics = (list: PracticeList) => list.topics.filter(topic => practiceTopic(topic.id)).length;
export function listState(list: PracticeList): 'written' | 'started' | 'empty' {
  const written = writtenTopics(list);
  return written === list.topics.length ? 'written' : written ? 'started' : 'empty';
}
