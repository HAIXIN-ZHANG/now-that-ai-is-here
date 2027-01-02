import { practiceWords, type PracticeLocale } from '../config/practice-words.ts';
import {
  firstVersion, practiceEditions, practiceFields, practiceProject, type PracticeList, type PracticePlace,
} from './practice.ts';

// The six ways into the practice section, on the home page and on its own page. A model is a set of files in
// site/public/practice-models. A path is a direction in practice-catalogue.json, or the starter project.
// `lists` names the links on the practice page when there is more than one. The home page opens `path`.
type Direction = { model: string; name: string; note: string; path: string; unit?: string; lists?: Record<string, string> };
const directions: readonly Direction[] = [
  { model: 'compass', name: '还没想好', note: '从零做出一个网页', path: practiceProject.slug },
  { model: 'web-page', name: '前端', note: '喜欢界面和交互', path: 'frontend' },
  { model: 'database', name: '后端', note: '喜欢数据和系统', path: 'backend-node', unit: '个基础主题', lists: { 'backend-node': '用 Node.js', 'backend-python': '用 Python', 'backend-dotnet': '用 .NET', data: '做数据' } },
  { model: 'layers', name: '全栈', note: '自己做完一个应用', path: 'full-stack', lists: { 'full-stack': '看这份清单', 'full-stack-with-ai': '再加上 AI' } },
  { model: 'chip', name: 'AI 应用', note: '想把 AI 做进产品', path: 'ai-engineer' },
  { model: 'laptop', name: '用 AI 写代码', note: '会一点，想用好它', path: 'coding-with-ai' },
];

function listsOn(slug: string, locale: PracticeLocale = 'zh'): PracticeList[] {
  const { project: practiceProject, paths: practicePaths, list: practiceList } = practiceEditions[locale];
  if (slug === practiceProject.slug) return [firstVersion(practiceProject)];
  const path = practicePaths.find(item => item.slug === slug);
  if (!path) throw new Error('Unknown practice path: ' + slug);
  return path.lists.map(practiceList);
}

/** How many different topics a reader can open on this path today. A path without any stops the build. */
export function writtenTopicsOn(slug: string, locale: PracticeLocale = 'zh'): number {
  const { topic: practiceTopic } = practiceEditions[locale];
  const topics = new Set(listsOn(slug, locale).flatMap(list => list.topics.map(topic => topic.id)));
  const written = [...topics].filter(id => practiceTopic(id)).length;
  if (!written) throw new Error('Practice path has no written topics: ' + slug);
  return written;
}

function available(locale: PracticeLocale) {
  const { project, paths, open } = practiceEditions[locale];
  return directions.filter(({ path }) => open && (path === project.slug || paths.some(item => item.slug === path)));
}

export const practiceDirections = (locale: PracticeLocale = 'zh') => available(locale).map(({ path, model }) => {
  const { name, note, count } = practiceWords[locale].directions[model as keyof typeof practiceWords.zh.directions];
  return { model, name, note, href: practiceEditions[locale].listPath(path), count: count(writtenTopicsOn(path, locale)) };
});

export function directionLinks(locale: PracticeLocale = 'zh') {
  const { project, paths, listPath } = practiceEditions[locale], words = practiceWords[locale];
  return available(locale).filter(({ path }) => path !== project.slug).map(({ model, path, lists }) => ({
    model, name: words.directions[model as keyof typeof words.directions].name,
    links: (lists ? Object.keys(lists) : [path]).filter(slug => paths.some(item => item.slug === slug))
      .map(slug => ({ href: listPath(slug), label: words.pathLinks[slug] ?? words.seePath })),
  }));
}

/** The picture beside a place in this list: that of the first direction with the list, on its main path or then on another. The project's own is the web page it makes. */
export function listPicture(slug: string, locale: PracticeLocale = 'zh'): string {
  const open = available(locale).filter(({ path }) => path !== practiceProject.slug), paths = practiceEditions[locale].paths;
  const on = (path: string) => paths.some(item => item.slug === path) && listsOn(path, locale).some(list => list.slug === slug);
  return (open.find(({ path }) => on(path)) ?? open.find(({ lists }) => Object.keys(lists ?? {}).some(on)))?.model ?? 'web-page';
}

/** The picture beside an update. A list on no direction belongs to everyone, so it has the compass. */
export function updatePicture(slug: string): string {
  const model = listPicture(slug);
  return model === 'web-page' && slug !== practiceProject.slug && !listsOn('frontend').some(list => list.slug === slug) ? 'compass' : model;
}

/** The picture for each list that these places belong to. */
export const placePictures = (places: readonly PracticePlace[], locale: PracticeLocale = 'zh') => Object.fromEntries(places.map(({ list }) => [list, listPicture(list, locale)]));

/** What the practice page and the project's page set in the heading font. */
const { title, where, fromZero, fillGap, hasDirection, onlyOne } = practiceWords.zh.front;
export const practiceHeadings = [title, where, fromZero, fillGap, hasDirection, onlyOne, practiceWords.zh.preview.course, ...practiceEditions.zh.doorstep?.topics.map(({ title }) => title) ?? [],
  ...directionLinks().map(({ name }) => name), ...practiceFields, ...practiceProject.versions.map(({ name }) => name)];
