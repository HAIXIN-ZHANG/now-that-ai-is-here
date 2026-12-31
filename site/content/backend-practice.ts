import type { Locale } from '../config/i18n.ts';
import { backendContent, type BackendContent, type SnapshotWork } from './backend-content.ts';
import type { CatalogueTopic, PaidService, PracticeContents, PracticeList, PracticePath, PracticeProject, PracticeTopic, ProjectVersion, Stage } from './practice.ts';
import type { TopicText } from './topic-text.ts';

// 动手做 as the backend gives it. What is hidden there is not in its answer, so a list is simply shorter here.
// The backend stores finished prompts, so nothing is put together again.
type Details = Partial<Record<string, unknown>>;
const text = (details: Details, name: string) => typeof details[name] === 'string' ? details[name] : undefined;

// The stages stand beside the list: only the project carries them itself, and stagesOf() tells the two apart by that.
function listOf({ id, title, details, sections }: SnapshotWork, open: (id: string) => boolean): { list: PracticeList; stages: Stage[] } {
  const topics: CatalogueTopic[] = [], stages: Stage[] = [];
  let shared: string | undefined;
  for (const section of sections) {
    const start = topics.length + 1;
    for (const { id: topic, title: name, visibility, written, details: tags } of section.items as (typeof section.items[number] & { details: Details })[]) {
      if (visibility !== 'public' || written && !open(topic)) continue;
      if (tags.shared) shared = topic;
      else topics.push({ id: topic, title: name, level: tags.level, advice: tags.advice, ...tags.paid ? { paid: tags.paid } : {} } as CatalogueTopic);
    }
    if (section.title && topics.length >= start) stages.push({ name: section.title, start, end: topics.length, ...section.details.result ? { result: section.details.result as string } : {} });
  }
  const line = text(details, 'line');
  return { list: { slug: id, name: title, field: text(details, 'field') ?? '', shared, topics, overview: line === undefined ? undefined : { line, stages } }, stages };
}

function pathOf({ id, title, details, courses }: SnapshotWork, lists: readonly PracticeList[]): PracticePath {
  const known = courses.filter(course => lists.some(({ slug }) => slug === course.id)), stages: Stage[] = [];
  known.forEach(({ stage }, index) => {
    if (stage && stages.at(-1)?.name === stage) stages.at(-1)!.end = index + 1;
    else if (stage) stages.push({ name: stage, start: index + 1, end: index + 1 });
  });
  const line = text(details, 'line');
  return { slug: id, name: title, note: text(details, 'note') ?? '', lists: known.map(course => course.id), overview: line === undefined ? undefined : { line, stages } };
}

/**
 * A written version names its stages with their places in the whole list. Hidden topics move those places.
 * A version that is written and has no open topic goes away. The backend numbers them before it hides any. One without stages is still to be written.
 */
function versionsOf(front?: { work: SnapshotWork; stages: Stage[] }): ProjectVersion[] {
  const versions = front?.work.details.versions as ProjectVersion[] | undefined ?? [];
  return versions.flatMap(version => {
    const stages = version.stages?.flatMap(({ name }) => front!.stages.find(stage => stage.name === name) ?? []);
    return stages?.length === 0 ? [] : [{ ...version, ...stages && { stages } }];
  });
}

export type GivenPractice = {
  contents: PracticeContents;
  overview: (slug: string) => string | null;
  folder: (key: string) => string | undefined;
  topic: (id: string, readText: (id: string, text: string | null) => TopicText | null) => PracticeTopic | null;
};

export function practiceFrom(content: BackendContent, locale: Locale): GivenPractice {
  const works = content.works(locale), open = (id: string) => Boolean(content.item('practice', locale, id)?.body);
  // A list without a topic would be a heading over nothing.
  const courses = works.filter(({ kind }) => kind === 'course').map(work => ({ work, ...listOf(work, open) })).filter(({ list }) => list.topics.length);
  const lists = courses.filter(({ work }) => !work.details.project).map(({ list }) => list);
  const front = courses.find(({ work }) => work.details.project);
  if (!front && (locale === 'zh' || works.some(({ kind }) => kind !== 'book'))) throw new Error(`The backend gives no practice project in ${locale}. The front page of 动手做 needs it`);
  const project: PracticeProject = {
    slug: '', name: '', topics: [], ...front?.list, stages: front?.stages ?? [], field: '', overview: undefined,
    versions: versionsOf(front), chapters: front?.work.details.chapters as string[] | undefined ?? [],
  };
  // An overview is one text that names every topic or course. The site leaves out what is locked, so then the overview goes too.
  const whole = ({ sections, courses: named }: SnapshotWork) => sections.every(({ items }) => items.every(({ visibility }) => visibility === 'public'))
    && named.every(({ id }) => lists.some(({ slug }) => slug === id));
  const overviews = new Map(works.map(work => [work.id, whole(work) ? work.overview : null]));
  const folders = new Map<unknown, unknown>();
  for (const { list } of courses) for (const { id } of list.topics) {
    const { where, folder } = content.item('practice', locale, id)?.details ?? {};
    folders.set(where, folder);
  }
  return {
    contents: {
      open: Boolean(front), lists, project, moreInChinese: false,
      paths: works.filter(({ kind }) => kind === 'path').map(work => pathOf(work, lists)).filter(path => path.lists.length),
    },
    overview: slug => overviews.get(slug) ?? null,
    folder: key => folders.get(key) as string | undefined,
    topic(id, readText) {
      const item = content.item('practice', locale, id);
      if (!item?.body) return null;
      const { title: name, details, body: { text: own, prompt, prompt_version: version, steps, goals } } = item;
      const fact = (key: string) => text(details, key) || (() => { throw new Error(`The backend gives practice topic ${id} (${locale}) without ${key}`); })();
      if (!prompt || !version || !steps?.length || !goals?.length) throw new Error(`The backend gives practice topic ${id} (${locale}) without a whole prompt`);
      return { id, name, line: fact('line'), need: fact('need'), time: fact('time'), out: fact('out'), paid: details.paid as PaidService | undefined,
        where: text(details, 'where'), steps, goals, noCode: details.no_code === true, text: readText(id, own), version, prompt };
    },
  };
}

export function backendPractice(): Record<Locale, GivenPractice> | null {
  const content = backendContent();
  if (!content) return null;
  const given = { zh: practiceFrom(content, 'zh'), en: practiceFrom(content, 'en') };
  // The English page says so while a topic can be opened in Chinese only.
  given.en.contents.moreInChinese = content.topics('zh').some(id => !content.item('practice', 'en', id)?.body);
  return given;
}
