// Run locally with full history. Never require Git during static builds.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmTableFromMarkdown } from 'mdast-util-gfm-table';
import { gfmTable } from 'micromark-extension-gfm-table';
import { getReaderEnglishBook, getRevisedBook } from '../site/content/book.ts';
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

function sentences(source: string, locale: string) {
  const tree = fromMarkdown(source, { extensions: [gfmTable()], mdastExtensions: [gfmTableFromMarkdown()] });
  const splitter = new Intl.Segmenter(locale, { granularity: 'sentence' });
  let heading = '';
  const rows: { heading: string; sentence: string }[] = [];
  walkMarkdown(tree, node => {
    if (node.type === 'heading') heading = nodeText(node);
    if (node.type === 'code') {
      for (const line of node.value.split('\n').map(line => line.trim()).filter(Boolean)) {
        rows.push({ heading, sentence: line });
      }
      return;
    }
    if (!['paragraph', 'heading', 'tableCell'].includes(node.type)) return;
    const text = nodeText(node).replace(/\s+/gu, ' ').trim();
    for (const part of splitter.segment(text)) rows.push({ heading, sentence: part.segment.trim() });
  });
  return rows;
}

export function changedSentences(chapter: LoadedChapter, before: string, after: string, changedAt: string) {
  const { entry, title } = chapter;
  const { bookId, locale, id: chapterId } = entry;
  const current = new Map<string, string>();
  for (const node of chapter.tree.children) {
    if (node.type === 'heading' && node.data?.id) current.set(nodeText(node), node.data.id);
  }
  const old = sentences(before, locale);
  const next = sentences(after, locale);
  const counts = new Map<string, number>();
  for (const { sentence } of old) counts.set(sentence, (counts.get(sentence) ?? 0) + 1);
  const rows: EditionUpdate[] = [];
  function record(heading: string, sentence: string) {
    const id = current.get(heading) ?? chapter.headingIds[0];
    rows.push({
      bookId, locale, chapterId, title, number: chapterNumber(entry) ?? null, changedAt,
      href: chapterPath(entry) + '#' + encodeURIComponent(id), sentence,
    });
  }
  for (const { heading, sentence } of next) {
    const count = counts.get(sentence) ?? 0;
    if (count) counts.set(sentence, count - 1);
    else record(heading, locale === 'zh' ? '这一处改为“' + sentence + '”' : 'This passage now reads “' + sentence + '”');
  }
  // Keep pure deletions visible without republishing obsolete guidance.
  if (!rows.length) {
    const removed = old.find(row => counts.get(row.sentence));
    if (removed) record(removed.heading, locale === 'zh'
      ? '删去了“' + removed.heading + '”中的一段文字。' : 'A passage was removed from “' + removed.heading + '”.');
  }
  return rows;
}

export async function editionUpdates() {
  const chapters = [...await getRevisedBook(), ...await getReaderEnglishBook(), ...previewEditions().flatMap(previewChapters)];
  const commits = git('log', '--first-parent', '--format=%H %cI', revisedEdition + '..origin/main', '--',
    'site/content/local-edition.ts', 'site/content/local-english-pairs.ts', 'book/editions/index.json').trim();
  const updates: EditionUpdate[] = [];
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
      updates.push(...changedSentences(chapter, before, after, new Date(date).toISOString()));
    }
  }
  return updates;
}

if (import.meta.main) console.log(JSON.stringify(await editionUpdates(), null, 2));
