import type { Locale } from '../config/i18n.ts';
import { publicText } from './build-search-index.ts';
import { nodeText } from './markdown.ts';
import { practiceEditions, stagesOf, topicParts } from './practice.ts';
import { shelfList } from './shelf-books.ts';
import type { ShelfList } from './shelf-list.ts';
import type { ExplanationIndex, ExplanationSection, SiteEntry, SiteIndex } from './site-index.ts';
import type { TopicBlock, TopicText } from './topic-text.ts';

const stageNames = (item: Parameters<typeof stagesOf>[0]) => stagesOf(item).map(stage => stage.name).filter(Boolean);

/** The written topics of one language, each once: where its canonical address is, not where a project borrows it. */
function writtenTopics(locale: Locale) {
  const { open, canonicalTopicPath, lists, project, topic: practiceTopic, topicPath } = practiceEditions[locale];
  return (open ? [...lists, project] : []).flatMap(list => list.topics.flatMap(({ id }, index) => {
    const topic = practiceTopic(id), href = topicPath(list, id);
    return topic && canonicalTopicPath(list, id) === href ? [{ list, index, topic, href }] : [];
  }));
}

// Only what a reader can open today. An unwritten checklist or topic has nothing to find yet.
function practiceEntries(locale: Locale): SiteEntry[] {
  const { open, listPath, list: practiceList, lists: practiceLists, paths: practicePaths, project: practiceProject, writtenTopics: written } = practiceEditions[locale];
  if (!open) return [];
  const zh = locale === 'zh';
  const lists = practiceLists.filter(written);
  const entry = (kind: SiteEntry['kind'], slug: string, rest: Pick<SiteEntry, 'title' | 'line' | 'place' | 'words'>): SiteEntry =>
    ({ section: 'practice', kind, ...rest, href: listPath(slug) });
  return [
    entry('project', practiceProject.slug, {
      title: practiceProject.name, line: zh ? '先做出能打开的网页，再一版一版加。' : 'Build a page that takes an enrolment and remembers it.', place: zh ? '从零开始' : 'Starting from scratch',
      words: [...practiceProject.versions.map(version => version.name), ...stageNames(practiceProject)],
    }),
    ...practicePaths.filter(path => path.lists.map(practiceList).some(written)).map(path => entry('path', path.slug, {
      title: path.name, line: path.note, place: '',
      words: [path.overview?.line ?? '', ...stageNames(path), ...path.lists.map(practiceList).filter(written).map(list => list.name)].filter(Boolean),
    })),
    ...lists.map(list => entry('list', list.slug, { title: list.name, line: list.overview?.line ?? '', place: list.field, words: stageNames(list) })),
    ...writtenTopics(locale).map(({ list, index, topic, href }): SiteEntry => ({ section: 'practice', kind: 'topic', title: topic.name, line: topic.line,
      place: zh ? `${list.name} · 第 ${index + 1} 个` : `${list.name} · Topic ${index + 1}`, words: topic.steps, href })),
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

/** What a block says, one line for each part that can be shown alone. A line of code without a word in it finds nothing. */
function linesOf(block: Exclude<TopicBlock, { kind: 'heading' }>): string[] {
  switch (block.kind) {
    case 'paragraph': return [block.content.map(publicText).join('')];
    case 'list': return block.list.children.map(publicText);
    case 'table': return block.table.children.map(publicText);
    // Code to copy is the starting code of the prompt, which search leaves out.
    case 'example': return block.copy ? [] : [block.code, block.output ?? ''].join('\n').split('\n').filter(line => /[\p{L}\p{N}]/u.test(line));
    case 'live': return [];
    case 'picture': return block.picture.kind === 'pieces' ? [block.picture.pieces.join(' '), ...block.picture.caption]
      : block.picture.parts.flatMap(({ label, lines }) => [label, ...lines.map(({ speaker, text }) => speaker + ' ' + text)]);
  }
}

/** An explanation by its headings. What stands before the first one belongs to the text as a whole. */
function sectionsOf({ blocks }: TopicText): ExplanationSection[] {
  const sections: ExplanationSection[] = [{ id: topicParts.text, title: '', lines: [] }];
  for (const block of blocks) {
    if (block.kind === 'heading') sections.push({ id: block.id, title: block.content.map(nodeText).join(''), lines: [] });
    else sections.at(-1)!.lines.push(...linesOf(block).map(line => line.replace(/\s+/gu, ' ').trim()).filter(Boolean));
  }
  return sections.filter(({ title, lines }) => title || lines.length);
}

/** The explanations that pages show. The prompt is no part of them. */
export function buildExplanationIndex(locale: Locale): ExplanationIndex {
  return { version: 1, locale, topics: writtenTopics(locale).flatMap(({ topic, href }) => topic.text ? [{ href, sections: sectionsOf(topic.text) }] : []) };
}
