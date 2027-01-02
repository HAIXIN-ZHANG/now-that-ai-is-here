import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Locale } from '../config/i18n.ts';
import { practiceWords } from '../config/practice-words.ts';
import { backendPractice, type GivenPractice } from './backend-practice.ts';
import catalogue from './practice-catalogue.json' with { type: 'json' };
import { practiceFormats } from './practice-format.ts';
import englishNames from './practice-names-en.json' with { type: 'json' };
import { openInEnglish } from './practice-opening.ts';
import { parseTopicText, splitTopicText, type TopicText } from './topic-text.ts';

// The practice section offers checklists and prompts. A reader pastes one prompt into their own AI, which does the explaining.
// Prompt sources live in book/practice, in one folder for each language; this module only assembles them. The catalogue is
// Chinese and names everything that is planned. The English edition holds only what a reader can open in English.
export type Stage = { name: string; start: number; end: number; result?: string };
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
  // A list of one small topic that stands at the door. Its page goes back to the front page, and on to this list or project.
  leadsTo?: string;
};
// One system the reader builds, in versions. It borrows most of its topics from the checklists,
// so it reads like a list with its own order, contents and next topic. A version that is written has
// stages; the topics of all versions stand in one list, so the last of one leads to the first of the next.
// A version keeps its number when the backend hides the whole of another one.
export type ProjectVersion = { number: number; name: string; line: string; uses?: string; note?: string; stages?: Stage[] };
export type PracticeProject = PracticeList & {
  versions: ProjectVersion[];
  // The stages of every written version, in order.
  stages: Stage[];
  // Chapters of Volume I about the same system.
  chapters: string[];
};
export type PracticePath = { slug: string; name: string; note: string; lists: string[]; overview?: Overview };
export type PracticeSource = { fields: Record<string, string>; body: string };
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
checkTopicTags([...catalogue.lists.flatMap(list => list.topics), ...catalogue.project.topics.filter(topic => typeof topic !== 'string')]);

/** What one edition offers. `open` is false while the English one has nothing to open. */
export type PracticeContents = {
  open: boolean; lists: PracticeList[]; paths: PracticePath[]; project: PracticeProject;
  /** The other edition has topics that this one lacks. */
  moreInChinese: boolean;
};

const planned: Pick<PracticeContents, 'lists' | 'paths' | 'project'> = (() => {
  const { lists, paths } = catalogue as { lists: PracticeList[]; paths: PracticePath[] };
  const listed = new Map(lists.flatMap(list => list.topics.map(topic => [topic.id, topic] as const)));
  const versions: ProjectVersion[] = catalogue.project.versions.map((version, index) => ({ number: index + 1, ...version }));
  return { lists, paths, project: { ...catalogue.project, versions, stages: versions.flatMap(({ stages }) => stages ?? []), field: '', topics: catalogue.project.topics.map(item => {
    if (typeof item !== 'string') return item as CatalogueTopic;
    const topic = listed.get(item);
    if (!topic) throw new Error('Unknown project topic: ' + item);
    return topic;
  }) } };
})();

/** The project up to one of its written versions, with the topics that lead there. */
function upToVersion(project: PracticeProject, count: number): PracticeProject {
  const versions = project.versions.slice(0, count), stages = versions.flatMap(version => version.stages ?? []);
  return { ...project, versions, stages, topics: project.topics.slice(0, stages.at(-1)?.end ?? 0) };
}
/** Version 1 ends in a page that works, and it is what the front door promises. Later versions go on from there. While the backend hides all of it, the first that is open stands in. */
export const firstVersion = (project: PracticeProject) => upToVersion(project, 1);

export type EnglishNames = {
  fields: Record<string, string>;
  // The first versions, in order. A version needs its words here before its last topic arrives in English.
  project: { name: string; versions: { name: string; line: string; uses?: string; note?: string; stages: { name: string; result: string }[] }[] };
  paths: Record<string, { name: string; note: string; waitsFor?: string; overview?: { line: string; stages: string[] } }>;
  lists: Record<string, { name: string; overview?: { line: string; stages: string[] } }>; topics: Record<string, string>;
};

/** The English edition, cut down to what is open. Its project holds the versions whose topics are all in English, up to the first that is not. A name that an open page needs and does not have stops the build. */
export function englishContents(names: EnglishNames, written: { zh: ReadonlySet<string>; en: ReadonlySet<string> }, { lists, paths, project: whole } = planned): PracticeContents {
  const ids = (list: PracticeList) => list.topics.map(topic => topic.id);
  const inEnglish = ({ stages }: ProjectVersion) => Boolean(stages) && ids(whole).slice(stages![0]!.start - 1, stages!.at(-1)!.end).every(id => written.en.has(id));
  const waitingVersion = whole.versions.findIndex(version => !inEnglish(version));
  const open = openInEnglish({ project: ids(firstVersion(whole)), lists: lists.map(list => ({ slug: list.slug, named: list.slug in names.lists, topics: ids(list) })),
    paths: paths.map(({ slug, lists: slugs }) => ({ slug, named: slug in names.paths, lists: slugs, waitsFor: names.paths[slug]?.waitsFor })) }, written);
  const missing: string[] = [];
  const named = (name: string | undefined, what: string) => { if (!name) missing.push(what); return name ?? ''; };
  const topics = (list: PracticeList) => list.topics.filter(({ id }) => written.en.has(id)).map(topic => ({ ...topic, title: named(names.topics[topic.id], 'topics ' + topic.id) }));
  // The stages keep their order and lose the topics that are not there yet.
  const overview = (item: PracticeList | PracticePath, own: { line: string; stages: string[] } | undefined, has: (index: number) => boolean): Overview | undefined => {
    if (!item.overview) return undefined;
    const { stages } = item.overview;
    if (own?.stages.length !== stages.length) { missing.push(`overview of ${item.slug}, with ${stages.length} stages`); return undefined; }
    let last = 0;
    return { line: own.line, stages: stages.flatMap(({ start, end }, index) => {
      const count = Array.from({ length: end - start + 1 }, (_, i) => start - 1 + i).filter(has).length, first = last + 1;
      last += count;
      return count ? [{ name: own.stages[index]!, start: first, end: last }] : [];
    }) };
  };
  const project = upToVersion(whole, waitingVersion < 0 ? whole.versions.length : waitingVersion);
  const versions = project.versions.map(({ number, stages = [], uses, note }, index): ProjectVersion => {
    const own = names.project.versions[index];
    if (own?.stages.length !== stages.length || Boolean(own.uses) !== Boolean(uses) || Boolean(own.note) !== Boolean(note)) {
      missing.push(`version ${index + 1} of the project, with ${stages.length} stages and what the Chinese one says`);
      return { number, name: '', line: '' };
    }
    return { ...own, number, stages: stages.map((stage, i) => ({ ...stage, ...own.stages[i] })) };
  });
  const contents: PracticeContents = {
    open: open.project, moreInChinese: open.moreInChinese,
    lists: lists.filter(({ slug }) => open.lists.includes(slug)).map(list => ({
      slug: list.slug, field: named(names.fields[list.field], 'fields ' + list.field), name: named(names.lists[list.slug]?.name, 'lists ' + list.slug),
      topics: topics(list), overview: overview(list, names.lists[list.slug]?.overview, index => written.en.has(list.topics[index]!.id)),
    })),
    paths: paths.filter(({ slug }) => open.paths.includes(slug)).map(path => ({
      slug: path.slug, name: named(names.paths[path.slug]?.name, 'paths ' + path.slug), note: named(names.paths[path.slug]?.note, 'paths ' + path.slug),
      lists: path.lists.filter(slug => open.lists.includes(slug)), overview: overview(path, names.paths[path.slug]?.overview, index => open.lists.includes(path.lists[index]!)),
    })),
    project: { slug: project.slug, name: names.project.name, field: '', versions, chapters: project.chapters,
      topics: topics(project), stages: versions.flatMap(({ stages }) => stages ?? []) },
  };
  if (missing.length) throw new Error('practice-names-en.json lacks: ' + [...new Set(missing)].join('; '));
  return contents;
}

/** The parts of a list, or all of it as one part without stages. */
export const stagesOf = (item: PracticeList | PracticePath, unnamed = ''): Stage[] =>
  ('stages' in item ? (item as PracticeProject).stages : item.overview?.stages) ?? [{ name: unnamed, start: 1, end: 'topics' in item ? item.topics.length : item.lists.length }];

/** The first words of a prompt, to show what a reader copies: its lines without the notes above them and the empty ones. */
export const promptPreview = ({ prompt }: PracticeTopic): string[] => prompt.split('\n').filter(line => line && !line.startsWith('>')).slice(0, 6);

/** Which topics of a list carry the ring for “do this first”. A ring marks a choice, so a list where every topic comes first has none. */
export function ringedTopics({ topics: all }: PracticeList): ReadonlySet<string> {
  const first = all.filter(topic => topic.advice === 'first');
  return new Set(first.length < all.length ? first.map(topic => topic.id) : []);
}
/** The levels that a list has, the easiest first. */
export const levelsIn = ({ topics: all }: PracticeList): TopicLevel[] => topicLevels.filter(level => all.some(topic => topic.level === level));

function writtenIds(locale: Locale): ReadonlySet<string> {
  try {
    return new Set(readdirSync(path.join(process.cwd(), 'book/practice', locale, 'topics')).filter(file => file.endsWith('.md')).map(file => file.slice(0, -3)));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return new Set();
    throw error;
  }
}

/** 动手做 in one language: its checklists, addresses, topics and prompts. */
export type PracticeEdition = ReturnType<typeof createEdition>;
export function createEdition(locale: Locale, { open, lists, paths, project, moreInChinese }: PracticeContents, given?: GivenPractice) {
  const words = practiceWords[locale], format = practiceFormats[locale], folder = path.join(process.cwd(), 'book/practice', locale);
  const root = locale === 'zh' ? '/zh/practice/' : '/practice/', guide = root + 'how-to-use/';
  const title = locale === 'zh' ? '动手做：让 AI 带着你学编程' : words.section;
  const listed = new Map(lists.flatMap(list => list.topics.map(topic => [topic.id, list] as const)));
  const everyList = open ? [project, ...lists] : [];

  /** The small topic on the front page, where this edition has one. */
  const doorstep = lists.find(({ leadsTo }) => leadsTo);
  const listPath = (slug: string) => root + slug + '/';
  const topicPath = (list: PracticeList, id: string) => listPath(list.slug) + id + '/';
  /** The checklist a topic belongs to. A project borrows topics from several. */
  const home = (list: PracticeList, id: string): PracticeList => listed.get(id) ?? list;
  /** A project borrows topics. Their address under a checklist, once there is one, stays the public one. */
  const canonicalTopicPath = (list: PracticeList, id: string) => topicPath(home(list, id), id);
  function list(slug: string): PracticeList {
    const found = lists.find(item => item.slug === slug);
    if (!found) throw new Error('Unknown practice list: ' + slug);
    return found;
  }
  /** What a page says about a shared folder. */
  function folderLine(key: string): string {
    const own = given?.folder(key);
    if (own) return own;
    const line = (catalogue.folders as Record<string, string>)[key];
    if (!line) throw new Error('Unknown practice folder: ' + key);
    return words.folderLine(key, line);
  }

  function readSource(file: string): PracticeSource {
    const text = readFileSync(path.join(folder, file), 'utf8');
    const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
    if (!match) throw new Error('Practice source has no front matter: ' + file);
    const fields = Object.fromEntries(match[1].split('\n').map(line => {
      const split = line.indexOf(': ');
      return [line.slice(0, split), line.slice(split + 2)];
    }));
    return { fields, body: match[2] };
  }
  /** A file as it is, or null while it is still being written. */
  function readWritten(file: string): PracticeSource | null {
    try { return readSource(file); } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }
  }
  const source = (id: string) => readWritten('topics/' + id + '.md');

  // The version ends in a mark taken from the whole text, so any two texts can be told apart in feedback.
  function assemble(name: string, id: string, checked: string, instructions: string, body: string) {
    const rules = readFileSync(path.join(folder, instructions), 'utf8');
    const text = (version: string) => `# ${name}\n\n${format.before(version, checked)}\n\n${rules}\n${body}\n---\n\n${format.after}\n`;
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
    const steps = [...section(body, format.steps).matchAll(/^\| \d \| (.+?) \| /gm)]
      .map(match => format.firstSentence(match[1].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')));
    const goals = [...section(body, format.goals).matchAll(/^- (.+)/gm)].map(match => format.withoutStop(match[1]))
      .map(text => ({ id: createHash('sha256').update(text).digest('hex').slice(0, 8), text }));
    if (steps.length < 3 || goals.length < 2) throw new Error('Practice prompt has too few steps or goals');
    return { steps, goals };
  }

  function readText(id: string, text: string | null): TopicText | null {
    if (text === null) return null;
    try { return parseTopicText(text, ['main', ...Object.values(topicParts)], format); } catch (error) {
      throw new Error('The text of practice topic ' + id + ' cannot be shown. ' + (error as Error).message, { cause: error });
    }
  }

  function loadTopic(id: string): PracticeTopic | null {
    const file = source(id);
    if (!file) return null;
    const { fields } = file;
    const { text, prompt: body } = splitTopicText(file.body, format);
    for (const key of ['name', 'line', 'need', 'time', 'out', 'checked']) {
      if (!fields[key]) throw new Error('Practice prompt ' + id + ' is missing ' + key);
    }
    if (fields.where !== undefined) folderLine(fields.where);
    return { id, name: fields.name, line: fields.line, need: fields.need, time: fields.time, out: fields.out,
      paid: fields.paid as PaidService | undefined, where: fields.where, ...outline(body),
      noCode: body.includes(`### ${format.code}\n\n${format.noCode}`), text: readText(id, text),
      ...assemble(fields.name, id, fields.checked, 'instructions-topic.md', body) };
  }
  const topics = new Map<string, PracticeTopic | null>();
  /** A written topic prompt, or null while it is still being written. */
  function topic(id: string): PracticeTopic | null {
    let loaded = topics.get(id);
    if (loaded === undefined) { loaded = given ? given.topic(id, readText) : loadTopic(id); topics.set(id, loaded); }
    return loaded;
  }

  /** The prompt about a whole list or path. Null where it has none, or none in this language yet. */
  function overviewPrompt(item: PracticeList | PracticePath): string | null {
    if (given) return given.overview(item.slug);
    const isList = 'topics' in item, file = item.overview && readWritten('overviews/' + (isList ? '' : 'path-') + item.slug + '.md');
    if (!item.overview || !file) return null;
    const units = isList ? item.topics.map(entry => entry.title) : item.lists.map(slug => list(slug).name);
    const route = `\n### ${format.route}\n\n` + item.overview.stages.map((stage, index) =>
      format.stage(index + 1, stage.name, units.slice(stage.start - 1, stage.end))).join('\n') + '\n';
    return assemble(format.bigPicture(item.name), file.fields.id + '-overview', file.fields.checked, 'instructions-overview.md', file.body + route).prompt;
  }

  /** What the device remembers as the last place. A topic opened from the project resumes in the project. Both languages use the same ids. */
  const placeId = (from: PracticeList, id: string) => from === project ? from.slug + '/' + id : id;
  /** Topic pages of one list, in reading order. An earlier shared prompt comes last: its page still opens, but no new reader is sent there. */
  function places(from: PracticeList): (PracticePlace & { topic: string })[] {
    const own = from.topics.flatMap((entry, index) => {
      const written = topic(entry.id);
      return written ? [{ id: placeId(from, entry.id), list: from.slug, topic: entry.id, title: written.name, place: words.position(from.name, index + 1, from === project),
        href: topicPath(from, entry.id) }] : [];
    });
    if (!from.shared) return own;
    const shared = topic(from.shared);
    if (!shared) throw new Error('Missing shared prompt: ' + from.shared);
    return [...own, { id: shared.id, list: from.slug, topic: shared.id, title: shared.name, place: from.name, href: topicPath(from, shared.id),
      covers: from.topics.map(entry => entry.id) }];
  }
  const allPlaces = (): PracticePlace[] => everyList.flatMap(places)
    .map(({ id, list: slug, title: name, place, href, covers }) => ({ id, list: slug, title: name, place, href, covers }));

  /** Every practice page, for the export check. The sitemap keeps only pages that are their own canonical address. */
  function routes(): { route: string; title: string; canonical: string }[] {
    if (!open) return [];
    const page = (route: string, name?: string, canonical = route) => ({ route, canonical, title: name ? `${name} · ${words.section}` : title });
    return [
      page(root), page(guide, words.howTo.title),
      ...[project, ...paths, ...lists].map(item => page(listPath(item.slug), item.name)),
      ...everyList.flatMap(from => places(from).map(place => page(place.href, place.title, canonicalTopicPath(from, place.topic)))),
    ];
  }

  function writtenMinutes(from: PracticeList, { start, end }: Pick<Stage, 'start' | 'end'>) {
    let total = 0;
    for (const { id } of from.topics.slice(start - 1, end)) {
      const minutes = format.minutes.exec(topic(id)?.time ?? '')?.[1];
      if (!minutes) return null;
      total += Number(minutes);
    }
    return total;
  }
  // Both are known only when every topic in the range carries its own estimate.
  function stageTime(from: PracticeList, stage: Stage) {
    const total = writtenMinutes(from, stage);
    return total === null ? null : words.duration(total);
  }
  /** For longer stretches, to the nearest half hour. */
  function roughTime(from: PracticeList, range: Pick<Stage, 'start' | 'end'>) {
    const total = writtenMinutes(from, range);
    return total === null ? null : words.roughly(Math.max(1, Math.round(total / 30)));
  }

  const writtenTopics = (from: PracticeList) => from.topics.filter(entry => topic(entry.id)).length;
  /** Whether a checklist can be followed yet: all that is planned for it, its first topics, or none. */
  function listState(from: PracticeList): 'written' | 'started' | 'empty' {
    const written = writtenTopics(from), all = practiceEditions.zh.lists.find(({ slug }) => slug === from.slug) ?? from;
    return written === all.topics.length ? 'written' : written ? 'started' : 'empty';
  }
  /** The checklist that holds a topic, or the project, or nothing while it cannot be opened. */
  const topicAddress = (id: string) => {
    const from = everyList.toReversed().find(item => item.topics.some(entry => entry.id === id));
    return from && topic(id) ? canonicalTopicPath(from, id) : undefined;
  };

  return {
    locale, open, root, guide, title, lists, paths, project, doorstep, moreInChinese, fields: [...new Set(lists.map(item => item.field))],
    list, listPath, topicPath, canonicalTopicPath, home, folderLine, topic, source, overviewPrompt,
    placeId, places, allPlaces, routes, topicAddress, stageTime, roughTime, writtenTopics, listState,
  };
}

const english = () => {
  const written = { zh: writtenIds('zh'), en: writtenIds('en') }, known = new Set([planned.project, ...planned.lists].flatMap(list => list.topics.map(topic => topic.id)));
  const unknown = [...written.en].filter(id => !known.has(id));
  if (unknown.length) throw new Error('book/practice/en has topics that are not in practice-catalogue.json: ' + unknown.join(', '));
  return englishContents(englishNames, written);
};
const given = backendPractice();
export const practiceEditions: Record<Locale, PracticeEdition> = given ? {
  zh: createEdition('zh', given.zh.contents, given.zh),
  en: createEdition('en', given.en.contents, given.en),
} : {
  zh: createEdition('zh', { ...planned, open: true, moreInChinese: false }),
  en: createEdition('en', english()),
};

type Editions = Record<Locale, PracticeEdition>;
const addresses = new WeakMap<PracticeEdition, ReadonlySet<string>>();
/** The same page in the other language, or nothing while it has none. A topic can stand under another list there. */
export function practicePair(locale: Locale, route: string, editions: Editions = practiceEditions): string | undefined {
  const edition = editions[locale === 'zh' ? 'en' : 'zh'];
  if (!addresses.has(edition)) addresses.set(edition, new Set(edition.routes().map(page => page.route)));
  const below = route.slice(editions[locale].root.length), same = edition.root + below;
  return addresses.get(edition)!.has(same) ? same : edition.topicAddress(below.split('/')[1] ?? '');
}

/** The language link in the footer: the same page, or else the other language's first practice page, which the link then names. Nothing while the other edition is closed. */
export function footerLanguage(locale: Locale, route: string, editions: Editions = practiceEditions): { href: string; name: string } | undefined {
  const zh = locale === 'zh', { open, root } = editions[zh ? 'en' : 'zh'], pair = practicePair(locale, route, editions);
  if (pair) return { href: pair, name: zh ? 'English' : '中文' };
  return open ? { href: root, name: zh ? '英文版动手做' : '中文版动手做' } : undefined;
}

// Existing routes and the change log describe the Chinese edition only.
export const {
  root: practiceRoot, title: practiceTitle, lists: practiceLists, paths: practicePaths, project: practiceProject,
  guide: howToUsePath, fields: practiceFields, listPath, topicPath, home: practiceHome, canonicalTopicPath,
  list: practiceList, folderLine: practiceFolder, source: practiceSource, topic: practiceTopic,
  placeId, places: listPlaces, allPlaces, routes: practiceRoutes,
  stageTime, roughTime, writtenTopics, listState,
} = practiceEditions.zh;

/** From the backend it can be missing: the prompt names every topic, so it goes when one of them is hidden. */
export function overviewPrompt(item: PracticeList | PracticePath): string | null {
  const prompt = practiceEditions.zh.overviewPrompt(item);
  if (prompt === null && !given) throw new Error('No overview for ' + item.slug);
  return prompt;
}
