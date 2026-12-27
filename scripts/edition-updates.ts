// Run locally with full history. Never require Git during static builds.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmTableFromMarkdown } from 'mdast-util-gfm-table';
import { gfmTable } from 'micromark-extension-gfm-table';
import { getReaderEnglishBook, getRevisedBook } from '../site/content/book.ts';
import { inCatalogue } from '../site/config/books.ts';
import { previewChapters, previewEditions } from '../site/content/preview-books.ts';
import { chapterPath, chapterNumber } from '../site/content/manifest.ts';
import { nodeText, walkMarkdown } from '../site/content/markdown.ts';
import type { LoadedChapter } from '../site/content/load-book.ts';
import type { EditionUpdate } from '../site/content/edition-updates.ts';

const revisedEdition = 'db8185888bdfa5b16c500a72c3cf7c41e7111c26';
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' });
const file = (revision: string, path: string) => git('show', revision + ':' + path);
type ManifestRow = { source: string | null; sha256: string | null };

function sources(revision: string) {
  const rows = new Map<string, string>();
  for (const path of ['site/content/local-edition.ts', 'site/content/local-english-pairs.ts']) {
    // Read only the literal inventory. Do not execute code from history.
    const json = file(revision, path).match(/export const (?:localEntries|localEnglishPairs):[^=]+ = (\[[\s\S]*?\n\]);/);
    if (!json) throw new Error('Unrecognized edition inventory ' + path);
    for (const row of JSON.parse(json[1]) as ManifestRow[]) {
      if (row.source && row.sha256) rows.set(row.source, row.sha256);
    }
  }
  if (git('ls-tree', '--name-only', revision, 'book/editions/index.json').trim()) {
    const { entries }: { entries: ManifestRow[] } = JSON.parse(file(revision, 'book/editions/index.json'));
    for (const row of entries) if (row.source && row.sha256) rows.set('book/editions/' + row.source, row.sha256);
  }
  return rows;
}

type Piece = { heading: string; kind: 'text' | 'code' | 'table'; sentence: string };
type Change = { added: Piece[]; removed: Piece[] };

function sentences(source: string, locale: string) {
  const tree = fromMarkdown(source, { extensions: [gfmTable()], mdastExtensions: [gfmTableFromMarkdown()] });
  const splitter = new Intl.Segmenter(locale, { granularity: 'sentence' });
  let heading = '';
  const rows: Piece[] = [];
  walkMarkdown(tree, node => {
    if (node.type === 'heading') heading = nodeText(node);
    if (node.type === 'code') {
      for (const line of node.value.split('\n').map(line => line.trim()).filter(Boolean)) {
        rows.push({ heading, kind: 'code', sentence: line });
      }
      return;
    }
    if (!['paragraph', 'tableCell'].includes(node.type)) return;
    const text = nodeText(node).replace(/\s+/gu, ' ').trim();
    const kind = node.type === 'tableCell' ? 'table' : 'text';
    for (const part of splitter.segment(text)) rows.push({ heading, kind, sentence: part.segment.trim() });
  });
  return rows;
}

export function changes(before: string, after: string, locale: string) {
  const removed = sentences(before, locale);
  const added: Piece[] = [];
  for (const row of sentences(after, locale)) {
    const index = removed.findIndex(old => old.heading === row.heading &&
      old.kind === row.kind && old.sentence === row.sentence);
    if (index < 0) added.push(row);
    else removed.splice(index, 1);
  }
  return { added, removed };
}

function describe({ added, removed }: Change, heading: string, current: string, zh: boolean) {
  const kinds = new Set([...added, ...removed].map(piece => piece.kind));
  const names = zh ? { text: '文字', table: '表格', code: '代码示例' }
    : { text: 'text', table: 'table', code: 'code example' };
  const what = new Intl.ListFormat(zh ? 'zh' : 'en').format([...kinds].map(kind => names[kind]));
  const verb = !added.length ? 'removed' : !removed.length ? 'added' : 'revised';
  // A representative sentence must still be present in this very section.
  // Prefer a complete, substantive line over a transition or a tiny fragment.
  const quote = added.filter(row => row.kind === 'text' && current.includes(row.sentence)
    && row.sentence.length <= (zh ? 72 : 150) && /[。！？.!?][”’]?$/u.test(row.sentence))
    .sort((a, b) => b.sentence.length - a.sentence.length)[0]?.sentence;
  if (kinds.size === 1 && quote) {
    if (zh) return '“' + heading + '”' + (removed.length ? '中有一句改为' : '中新增的内容包括') + '“' + quote + '”';
    return 'In “' + heading + '”, ' + (removed.length ? 'one sentence now reads' : 'a new sentence reads') + ' “' + quote + '”';
  }
  if (zh) return ({ removed: '删减了', added: '补充了', revised: '调整了' }[verb]) + '“' + heading + '”中的' + what + '。';
  return (verb === 'removed' && what === 'text' ? 'Some ' : 'The ') + what + ' in “' + heading + '” ' + (kinds.size > 1 ? 'were ' : 'was ') + verb + '.';
}

export function sectionUpdates(chapter: LoadedChapter, change: Change, changedAt: string, revision: string) {
  const { entry, title } = chapter;
  const { bookId, locale, id: chapterId } = entry;
  if (!inCatalogue(bookId)) throw new Error('The dated log covers the catalogue only');
  const current = new Map<string, { id: string; text: string }>();
  let section;
  for (const node of chapter.tree.children) {
    if (node.type === 'heading' && node.data?.id) {
      section = { id: node.data.id, text: '' };
      current.set(nodeText(node), section);
    } else if (section) section.text += nodeText(node) + '\n';
  }
  const groups = new Map<string, Change>();
  for (const side of ['added', 'removed'] as const) {
    for (const row of change[side]) {
      const name = current.has(row.heading) ? row.heading : title;
      if (!groups.has(name)) groups.set(name, { added: [], removed: [] });
      groups.get(name)![side].push(row);
    }
  }
  return Array.from(groups, ([name, delta]): EditionUpdate => {
    // Identify the original change, independent of the current title, link, copy or row order.
    const headings = [...new Set([...delta.added, ...delta.removed].map(piece => piece.heading))].sort();
    const identity = JSON.stringify([revision, bookId, locale, chapterId, headings]);
    return {
      eventId: createHash('sha256').update(identity).digest('hex'),
      bookId, locale, chapterId, title, number: chapterNumber(entry) ?? null, changedAt,
      href: chapterPath(entry) + '#' + encodeURIComponent(current.get(name)?.id ?? chapter.headingIds[0]),
      sentence: describe(delta, name, current.get(name)?.text ?? '', locale === 'zh'),
    };
  });
}

export async function editionUpdates() {
  const chapters = [...await getRevisedBook(), ...await getReaderEnglishBook(), ...previewEditions().flatMap(previewChapters)];
  const commits = git('log', '--first-parent', '--format=%H %cI', revisedEdition + '..origin/main', '--',
    'site/content/local-edition.ts', 'site/content/local-english-pairs.ts', 'book/editions/index.json').trim();
  const updates: EditionUpdate[] = [];
  const evidence = [];
  for (const line of commits.split('\n').filter(Boolean)) {
    const [revision, date] = line.split(' ');
    const previous = revision + '^1';
    const old = sources(previous), next = sources(revision);
    for (const chapter of chapters) {
      const { entry } = chapter;
      const path = entry.bookId === 'work' ? entry.source : 'book/editions/' + entry.source;
      if (!old.has(path) || !next.has(path) || old.get(path) === next.get(path)) continue;
      const before = file(previous, path), after = file(revision, path);
      if (createHash('sha256').update(before).digest('hex') !== old.get(path) ||
          createHash('sha256').update(after).digest('hex') !== next.get(path)) throw new Error('Edition source mismatch');
      const change = changes(before, after, entry.locale);
      evidence.push({ revision, path, ...change });
      updates.push(...sectionUpdates(chapter, change, new Date(date).toISOString(), revision));
    }
  }
  // A reviewed summary replaces only its exact publicly generated sentence.
  // Never transfer an editorial judgment to a later revision or another section.
  const wording: Record<string, { before: string; after: string }> = JSON.parse(
    readFileSync('scripts/edition-summaries.json', 'utf8'));
  for (const update of updates) {
    const { bookId, locale, chapterId, changedAt, href } = update;
    const key = JSON.stringify([bookId, locale, chapterId, changedAt, href]);
    const reviewed = wording[key];
    if (!reviewed) continue;
    if (update.sentence !== reviewed.before) throw new Error('Edition summary needs a new review for ' + href);
    update.sentence = reviewed.after;
    delete wording[key];
  }
  if (Object.keys(wording).length) throw new Error('Unmatched edition summary');
  return { updates, evidence };
}

if (import.meta.main) {
  const { updates, evidence } = await editionUpdates();
  console.log(JSON.stringify(process.argv.includes('--private-evidence') ? evidence : updates, null, 2));
}
