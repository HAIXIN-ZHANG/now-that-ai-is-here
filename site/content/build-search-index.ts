import type { Nodes, RootContent } from 'mdast';
import type { BookId } from '../config/books.ts';
import type { Locale } from '../config/i18n.ts';
import { loadedChaptersForBook, type LoadedChapter } from './load-book.ts';
import type { SearchEntry, SearchIndex } from './search.ts';
import { hasEnglishClosingNavigation } from './english-closing-navigation.ts';
import { chapterManifest, chapterPath } from './manifest.ts';
import { nodeText } from './markdown.ts';

export function publicText(node: Nodes): string {
  if ('value' in node) return node.value;
  if ('children' in node) return node.children.map(publicText).join(['paragraph', 'heading', 'strong', 'emphasis', 'link', 'tableCell'].includes(node.type) ? '' : ' ');
  return node.type === 'break' ? ' ' : '';
}

export function buildSearchIndex(chapters: readonly LoadedChapter[], locale: Locale, bookId: BookId = 'work'): SearchIndex {
  const entries: SearchEntry[] = [];
  for (const chapter of loadedChaptersForBook(chapters, bookId).filter(item => item.entry.locale === locale)) {
    const blocks = chapter.tree.children;
    // Captions and editorial navigation are consumed by the reader. Their source
    // paragraphs never receive a passage anchor in the rendered book.
    const anchored = (node: RootContent, position: number) => {
      const previous = blocks[position - 1];
      if (node.type !== 'paragraph' || previous?.type === 'paragraph' && previous.children[0]?.type === 'image') return undefined;
      const closing = bookId === 'work' && locale === 'en' && position === blocks.length - 1 && hasEnglishClosingNavigation(node, chapterManifest);
      return closing ? undefined : node.data?.passageId;
    };
    let current: SearchEntry | undefined;
    for (const [position, node] of blocks.entries()) {
      if (node.type === 'heading') {
        const headingId = node.data?.id;
        if (!headingId) throw new Error('Search needs the reader heading IDs');
        current = {
          chapterId: chapter.entry.id, chapterTitle: chapter.title, headingId, headingTitle: nodeText(node),
          locale, sourceHash: chapter.entry.sha256, href: `${chapterPath(chapter.entry)}#${encodeURIComponent(headingId)}`, text: '',
        };
        entries.push(current);
      } else if (current) {
        const text = publicText(node).replace(/\s+/gu, ' ').trim();
        if (!text) continue;
        const start = current.text ? current.text.length + 1 : 0, id = anchored(node, position);
        current.text = current.text ? current.text + ' ' + text : text;
        if (id) (current.passages ??= []).push([id, start, text.length]);
      }
    }
  }
  return bookId === 'work' ? { version: 1, locale, entries } : { version: 1, bookId, locale, entries };
}
