import type { Locale } from '../config/i18n.ts';
import {
  practiceEditions, stagesOf,
} from './practice.ts';
import { shelfList } from './shelf-books.ts';
import type { ShelfList } from './shelf-list.ts';
import type { SiteEntry, SiteIndex } from './site-index.ts';

const stageNames = (item: Parameters<typeof stagesOf>[0]) => stagesOf(item).map(stage => stage.name).filter(Boolean);

// Only what a reader can open today. An unwritten checklist or topic has nothing to find yet.
function practiceEntries(locale: Locale): SiteEntry[] {
  const { open, canonicalTopicPath, listPath, list: practiceList, lists: practiceLists, paths: practicePaths,
    project: practiceProject, topic: practiceTopic, writtenTopics } = practiceEditions[locale];
  if (!open) return [];
  const zh = locale === 'zh';
  const lists = practiceLists.filter(writtenTopics);
  const entry = (kind: SiteEntry['kind'], slug: string, rest: Pick<SiteEntry, 'title' | 'line' | 'place' | 'words'>): SiteEntry =>
    ({ section: 'practice', kind, ...rest, href: listPath(slug) });
  return [
    entry('project', practiceProject.slug, {
      title: practiceProject.name, line: zh ? '先做出能打开的网页，再一版一版加。' : 'Build a page that takes an enrolment and remembers it.', place: zh ? '从零开始' : 'Starting from scratch',
      words: [...practiceProject.versions.map(version => version.name), ...stageNames(practiceProject)],
    }),
    ...practicePaths.filter(path => path.lists.map(practiceList).some(writtenTopics)).map(path => entry('path', path.slug, {
      title: path.name, line: path.note, place: '',
      words: [path.overview?.line ?? '', ...stageNames(path), ...path.lists.map(practiceList).filter(writtenTopics).map(list => list.name)].filter(Boolean),
    })),
    ...lists.map(list => entry('list', list.slug, { title: list.name, line: list.overview?.line ?? '', place: list.field, words: stageNames(list) })),
    ...[...lists, practiceProject].flatMap(list => list.topics.flatMap(({ id }, index): SiteEntry[] => {
      const topic = practiceTopic(id);
      return topic && canonicalTopicPath(list, id) === listPath(list.slug) + id + '/' ? [{ section: 'practice', kind: 'topic', title: topic.name, line: topic.line, place: zh ? `${list.name} · 第 ${index + 1} 个` : `${list.name} · Topic ${index + 1}`,
        words: topic.steps, href: canonicalTopicPath(list, id) }] : [];
    })),
  ];
}

// A book by its title, its line and its tags. Its text is searched from its own pages only.
function shelfEntries({ books, categories, tags, locale }: ShelfList): SiteEntry[] {
  return books.flatMap(({ category, tags: keys, editions }): SiteEntry[] => {
    const edition = editions[locale];
    return edition ? [{ section: 'shelf', kind: 'book', title: edition.title, line: edition.line ?? '',
      place: [category && categories[category], locale === 'zh' ? '中文' : 'English'].filter(Boolean).join(' · '),
      words: keys.map(key => tags[key]), href: edition.home }] : [];
  });
}

export function buildSiteIndex(locale: Locale, shelf: ShelfList = shelfList(locale)): SiteIndex {
  return { version: 1, locale, entries: [...practiceEntries(locale), ...shelfEntries(shelf)] };
}
