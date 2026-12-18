import type { Nodes } from 'mdast';
import type { BookId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { loadedChaptersForBook, type LoadedChapter } from './load-book.ts';
import type { SearchEntry, SearchIndex } from './search.ts';
import { hasEnglishClosingNavigation } from '../components/reading/english-closing-navigation.ts';
import { chapterManifest, chapterPath } from './manifest.ts';
import { nodeText } from './markdown.ts';

function publicText(node: Nodes): string {
  if ('value' in node) return node.value;
  if ('children' in node) return node.children.map(publicText).join(['paragraph', 'heading', 'strong', 'emphasis', 'link', 'tableCell'].includes(node.type) ? '' : ' ');
  return node.type === 'break' ? ' ' : '';
}

export function buildSearchIndex(chapters: readonly LoadedChapter[], locale: Locale, bookId: BookId = 'work'): SearchIndex {
  const entries: SearchEntry[] = [];
  for (const chapter of loadedChaptersForBook(chapters, bookId).filter(item => item.entry.locale === locale)) {
    let current: SearchEntry | undefined;
    for (const node of chapter.tree.children) {
      if (node.type === 'heading') {
        const headingId = node.data?.id;
        if (!headingId) throw new Error('Search needs the reader heading IDs');
        current = {
          chapterId: chapter.entry.id, chapterTitle: chapter.title, headingId, headingTitle: nodeText(node),
          locale, sourceHash: chapter.entry.sha256, href: `${chapterPath(chapter.entry)}#${encodeURIComponent(headingId)}`, text: '',
        };
        entries.push(current);
      } else if (current) current.text = `${current.text} ${publicText(node)}`.replace(/\s+/gu, ' ').trim();
    }
  }
  // Keep the published Volume I index byte-compatible with cached clients.
  return bookId === 'work' ? { version: 1, locale, entries } : { version: 1, bookId, locale, entries };
}

// Produced only for the desktop palette. The v1 search sheets keep their existing bytes.
export function buildPaletteIndex(chapters: readonly LoadedChapter[], locale: Locale, bookId: BookId) {
  const index = buildSearchIndex(chapters, locale, bookId);
  const passages: Record<string, { id: string; text: string }[]> = {};
  for (const chapter of loadedChaptersForBook(chapters, bookId)) {
    if (chapter.entry.locale !== locale) continue;
    const blocks = chapter.tree.children;
    for (const [position, node] of blocks.entries()) {
      const previous = blocks[position - 1];
      // Captions and editorial navigation are consumed by the reader. Their
      // source paragraphs never receive a passage anchor in the rendered book.
      if (previous?.type === 'paragraph' && previous.children[0]?.type === 'image') continue;
      if (bookId === 'work' && locale === 'en' && position === blocks.length - 1 &&
          hasEnglishClosingNavigation(node, chapterManifest)) continue;
      if (node.type !== 'paragraph' || !node.data?.sectionId || !node.data.passageId) continue;
      const text = publicText(node).replace(/\s+/gu, ' ').trim();
      if (!text) continue;
      const href = chapterPath(chapter.entry) + '#' + encodeURIComponent(node.data.sectionId);
      (passages[href] ??= []).push({ id: node.data.passageId, text });
    }
  }
  return { ...index, passages };
}
