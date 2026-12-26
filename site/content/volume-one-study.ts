import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Nodes, Paragraph, Text } from 'mdast';
import { withBasePath } from '../config/deployment.ts';
import type { Locale } from '../config/i18n.ts';
import type { LoadedChapter } from './load-book.ts';
import { chapterNumber, chapterPath } from './manifest.ts';
import { nodeText, walkMarkdown } from './markdown.ts';

type Mark = { termId: string; passageId: string; word: string; start16: number; end16: number };
type Term = { name: string; definition: string; chapterId: string; passageId: string };
type Step = { step: number; prev: string | null; next: string | null };
type Chapter = {
  number: number; title: string; path: string; sourceSha256: string;
  marks: Mark[]; routes: Record<string, Step>;
};
type Edition = {
  terms: Record<string, Term>;
  chapters: Record<string, Chapter>;
  routes: Record<string, { name: string; promise: string; chapterIds: string[] }>;
};

// Use the reviewed offsets only. A mark must fit inside one text node, even
// when the paragraph contains links or inline code that contribute to textContent.
function locate(node: Nodes, mark: Mark, start = 0): { node: Text; offset: number } | undefined {
  if (node.type === 'text') {
    const offset = mark.start16 - start;
    if (offset >= 0 && mark.end16 <= start + node.value.length &&
      node.value.slice(offset, mark.end16 - start) === mark.word) return { node, offset };
    return;
  }
  if (node.type !== 'paragraph' && node.type !== 'strong' && node.type !== 'emphasis') return;
  for (const child of node.children) {
    const end = start + nodeText(child).length;
    if (end > mark.start16) return locate(child, mark, start);
    start = end;
  }
}

export function routeHref(path: string, route: string) {
  return path + '?route=' + encodeURIComponent(route);
}

export function volumeOneStudy(book: readonly LoadedChapter[], locale: Locale) {
  const bytes = readFileSync('site/content/volume-one-study.json');
  if (createHash('sha256').update(bytes).digest('hex') !== '85956619959287d61708abd8556d0295f33cd4add2c496ac64031ba8bdb8d3ee') {
    throw new Error('Review the Volume I glossary and routes before changing the data.');
  }
  const edition: Edition = JSON.parse(bytes.toString('utf8')).editions[locale];
  const { terms, chapters, routes } = edition;
  const positions = new Map<Mark, { node: Text; offset: number }>();
  const sources = new Map(book.map(chapter => [chapter.entry.id, chapter]));
  if (sources.size !== book.length) throw new Error('Duplicate chapter in study edition.');
  for (const [id, chapter] of Object.entries(chapters)) {
    const source = sources.get(id);
    if (!source || source.entry.bookId !== 'work' || source.entry.locale !== locale || source.entry.archived ||
        source.entry.sha256 !== chapter.sourceSha256 || source.title !== chapter.title ||
        chapterNumber(source.entry) !== chapter.number || chapterPath(source.entry) !== chapter.path) {
      throw new Error('Study chapter changed: ' + id);
    }
    const paragraphs = new Map<string, Paragraph>();
    walkMarkdown(source.tree, node => {
      if (node.type !== 'paragraph' || !node.data?.passageId) return;
      const key = node.data.passageId;
      if (paragraphs.has(key)) throw new Error('Ambiguous study passage: ' + key);
      paragraphs.set(key, node);
    });
    for (const mark of chapter.marks) {
      const paragraph = paragraphs.get(mark.passageId);
      const position = paragraph && locate(paragraph, mark);
      if (!terms[mark.termId] || !position) throw new Error('Invalid study mark: ' + id + '/' + mark.termId);
      positions.set(mark, position);
    }
    for (const term of Object.values(terms)) {
      if (term.chapterId === id && !paragraphs.has(term.passageId)) throw new Error('Missing explanation: ' + term.name);
    }
  }
  return {
    terms, chapters, routes, positions,
    // Route membership alone never replaces the reader's ordinary chapter order.
    step(chapterId: string, activeRoute?: string): Step | undefined {
      if (!activeRoute || !Object.hasOwn(routes, activeRoute) || !Object.hasOwn(chapters, chapterId)) return;
      return chapters[chapterId].routes[activeRoute];
    },
    explanation(termId: string, origin: { chapterId: string; passageId: string }, basePath = '') {
      if (!Object.hasOwn(terms, termId)) return;
      const { chapterId, passageId } = terms[termId];
      if (origin.chapterId === chapterId && origin.passageId === passageId) return { kind: 'focus' as const, passageId };
      return { kind: 'link' as const, href: withBasePath(chapters[chapterId].path, basePath) + '#' + passageId };
    },
  };
}

type GlossaryEntry = {
  offset: number; word: string; definition: string; label: string; href?: string;
};
export type Glossary = ReadonlyMap<Text, readonly GlossaryEntry[]>;

// The Markdown renderer consumes this index on the server. Only a term's own
// sentence and destination cross the client boundary with the marked word.
export function glossaryForChapter(study: ReturnType<typeof volumeOneStudy>, chapter: LoadedChapter): Glossary | undefined {
  const { id, locale, bookId, archived, sha256 } = chapter.entry;
  const source = study.chapters[id];
  if (bookId !== 'work' || archived || !source?.marks.length) return;
  if (source.sourceSha256 !== sha256) throw new Error('Wrong glossary edition: ' + id);
  const glossary = new Map<Text, GlossaryEntry[]>();
  for (const mark of source.marks) {
    const { node, offset } = study.positions.get(mark)!;
    const { definition, chapterId } = study.terms[mark.termId];
    const { number, title } = study.chapters[chapterId];
    const label = (locale === 'zh' ? '第 ' + number + ' 章' : 'Chapter ' + number) + '  ·  ' + title;
    const target = study.explanation(mark.termId, { chapterId: id, passageId: mark.passageId }, process.env.NEXT_PUBLIC_BASE_PATH);
    if (!target) throw new Error('Missing glossary destination: ' + mark.termId);
    const entries = glossary.get(node) ?? [];
    entries.push({ offset, word: mark.word, definition, label, href: target.kind === 'link' ? target.href : undefined });
    glossary.set(node, entries);
  }
  for (const entries of glossary.values()) entries.sort((a, b) => a.offset - b.offset);
  return glossary;
}
