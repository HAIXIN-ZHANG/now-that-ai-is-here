import {
  listPath, practiceList, practicePaths, practiceProject, practiceTopic, type PracticeList,
} from './practice.ts';

// The six ways into the practice section on the Chinese landing page. A model is a pair of files in
// site/public/practice-models. A path is a direction in practice-catalogue.json, or the starter project.
type Direction = { model: string; name: string; note: string; path: string; unit?: string };
const directions: readonly Direction[] = [
  { model: 'compass', name: '还没想好', note: '从零做出一个网页', path: practiceProject.slug },
  { model: 'web-page', name: '前端', note: '喜欢界面和交互', path: 'frontend' },
  { model: 'database', name: '后端', note: '喜欢数据和系统', path: 'backend-node', unit: '个基础主题' },
  { model: 'layers', name: '全栈', note: '自己做完一个应用', path: 'full-stack' },
  { model: 'chip', name: 'AI 应用', note: '想把 AI 做进产品', path: 'ai-engineer' },
  { model: 'laptop', name: '用 AI 写代码', note: '会一点，想用好它', path: 'coding-with-ai' },
];

function listsOn(slug: string): PracticeList[] {
  if (slug === practiceProject.slug) return [practiceProject];
  const path = practicePaths.find(item => item.slug === slug);
  if (!path) throw new Error('Unknown practice path: ' + slug);
  return path.lists.map(practiceList);
}

/** How many different topics a reader can open on this path today. A path without any stops the build. */
export function writtenTopicsOn(slug: string): number {
  const topics = new Set(listsOn(slug).flatMap(list => list.topics.map(topic => topic.id)));
  const written = [...topics].filter(id => practiceTopic(id)).length;
  if (!written) throw new Error('Practice path has no written topics: ' + slug);
  return written;
}

export const practiceDirections = () => directions.map(({ path, unit = '个主题', ...direction }) =>
  ({ ...direction, href: listPath(path), count: `${writtenTopicsOn(path)} ${unit}` }));

/** The picture beside a place in this list: that of the first direction with the list. The project's own is the web page it makes. */
export function listPicture(slug: string): string {
  const direction = directions.find(({ path }) => path !== practiceProject.slug && listsOn(path).some(list => list.slug === slug));
  return direction?.model ?? 'web-page';
}
