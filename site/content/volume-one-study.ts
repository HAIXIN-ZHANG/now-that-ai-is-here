import { readFileSync } from 'node:fs';
import type { Nodes, Paragraph, Text } from 'mdast';
import { withBasePath } from '../config/deployment.ts';
import type { Locale } from '../config/i18n.ts';
import type { LoadedChapter } from './load-book.ts';
import { chapterNumber, chapterPath } from './manifest.ts';
import { nodeText, walkMarkdown } from './markdown.ts';

type Mark = { termId: string; passageId: string; word: string; start16: number; end16: number };
type Term = { name: string; definition: string; chapterId: string; passageId?: string };
type Step = { step: number; prev: string | null; next: string | null };
type Reviewed = { marks: Mark[]; routes: Record<string, Step> };
type Edition = {
  terms: Record<string, Term>;
  chapters: Record<string, Reviewed>;
  routes: Record<string, { name: string; promise: string; chapterIds: string[] }>;
};
type Place = { node: Text; offset: number; start: number; passageId: string };

// A mark must fit inside one text node, even when the paragraph contains links
// or inline code that contribute to textContent.
function occurrences(node: Nodes, word: string, passageId: string, start = 0): Place[] {
  if (node.type === 'text') {
    return [...node.value.matchAll(new RegExp(RegExp.escape(word), 'gu'))]
      .map(({ index }) => ({ node, offset: index, start: start + index, passageId }));
  }
  if (node.type !== 'paragraph' && node.type !== 'strong' && node.type !== 'emphasis') return [];
  return node.children.flatMap(child => {
    const found = occurrences(child, word, passageId, start);
    start += nodeText(child).length;
    return found;
  });
}

const wholeWord = ({ node, offset }: Place, word: string) =>
  !/^[a-z]/i.test(word) || !/[a-z]/i.test((node.value[offset - 1] ?? '') + (node.value[offset + word.length] ?? ''));

/** The reviewed place of a mark. After an edit to its paragraph, the same word nearest to that place in the chapter. */
function placeOf(paragraphs: ReadonlyMap<string, Paragraph>, { passageId, word, start16 }: Mark) {
  const own = paragraphs.get(passageId);
  const reviewed = own && occurrences(own, word, passageId).find(({ start }) => start === start16);
  return reviewed ?? [...paragraphs].flatMap(([id, node]) => occurrences(node, word, id)).filter(place => wholeWord(place, word))
    .sort((a, b) => Math.abs(a.start - start16) - Math.abs(b.start - start16))[0];
}

export function routeHref(path: string, route: string) {
  return path + '?route=' + encodeURIComponent(route);
}

export function volumeOneStudy(book: readonly LoadedChapter[], locale: Locale) {
  const reviewed: Edition = JSON.parse(readFileSync('site/content/volume-one-study.json', 'utf8')).editions[locale];
  const { routes } = reviewed, terms = structuredClone(reviewed.terms);
  const positions = new Map<Mark, Place>();
  /** What an edit took away, for the build's warnings. */
  const skipped: string[] = [];
  const chapters: Record<string, Reviewed & { number: number; title: string; path: string }> = {};
  for (const { entry, title, tree } of book) {
    const number = chapterNumber(entry), { id } = entry;
    if (number === undefined) continue;
    if (entry.bookId !== 'work' || entry.locale !== locale || entry.archived || chapters[id]) throw new Error('Wrong or repeated study chapter: ' + id);
    const paragraphs = new Map<string, Paragraph>();
    walkMarkdown(tree, node => {
      if (node.type === 'paragraph' && node.data?.passageId) paragraphs.set(node.data.passageId, node);
    });
    const { marks: old, routes: steps } = reviewed.chapters[id] ?? { marks: [], routes: {} };
    const marks = old.flatMap(mark => {
      const place = placeOf(paragraphs, mark);
      if (!place) {
        skipped.push(`chapter ${number} no longer has "${mark.word}", so that glossary mark is left out`);
        return [];
      }
      const { start, passageId } = place, moved = { ...mark, passageId, start16: start, end16: start + mark.word.length };
      positions.set(moved, place);
      return [moved];
    });
    for (const [termId, term] of Object.entries(terms)) {
      if (term.chapterId !== id || paragraphs.has(term.passageId!)) continue;
      // The explained word leads to the edited paragraph. Without one, the link opens the chapter.
      const index = old.findIndex(mark => mark.termId === termId && mark.passageId === term.passageId);
      term.passageId = index < 0 ? undefined : marks.find(mark => mark.termId === termId)?.passageId;
      if (!term.passageId) skipped.push(`chapter ${number} no longer has the paragraph that explains "${term.name}", so its links open the chapter`);
    }
    chapters[id] = { number, title, path: chapterPath(entry), marks, routes: steps };
  }
  for (const id of [...Object.keys(reviewed.chapters), ...Object.values(terms).map(term => term.chapterId), ...Object.values(routes).flatMap(route => route.chapterIds)]) {
    if (!chapters[id]) throw new Error('Missing study chapter: ' + id);
  }
  return {
    terms, chapters, routes, positions, skipped,
    // Route membership alone never replaces the reader's ordinary chapter order.
    step(chapterId: string, activeRoute?: string): Step | undefined {
      if (!activeRoute || !Object.hasOwn(routes, activeRoute) || !Object.hasOwn(chapters, chapterId)) return;
      return chapters[chapterId].routes[activeRoute];
    },
    explanation(termId: string, origin: { chapterId: string; passageId?: string }, basePath = '') {
      if (!Object.hasOwn(terms, termId)) return;
      const { chapterId, passageId } = terms[termId];
      if (origin.chapterId === chapterId && (!passageId || origin.passageId === passageId)) return { kind: 'focus' as const, passageId };
      return { kind: 'link' as const, href: withBasePath(chapters[chapterId].path, basePath) + (passageId ? '#' + passageId : '') };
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
  const { id, locale, bookId, archived } = chapter.entry;
  const source = study.chapters[id];
  if (bookId !== 'work' || archived || !source?.marks.length) return;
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
  for (const [node, entries] of glossary) {
    entries.sort((a, b) => a.offset - b.offset);
    glossary.set(node, entries.filter(({ offset }, i) => !i || offset >= entries[i - 1].offset + entries[i - 1].word.length));
  }
  return glossary;
}
