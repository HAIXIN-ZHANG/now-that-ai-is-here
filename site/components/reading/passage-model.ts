import { ownsChapter, type ReaderScope } from '../../config/reader-scope.ts';
import type { FormerChapters } from '../../reading-progress/model.ts';
import { sectionUrl } from './sharing.ts';

export function passageUrl(location: string, headingId: string, passageId: string, version: string) {
  const result = new URL(sectionUrl(location, headingId));
  if (passageId) {
    result.searchParams.set('section', headingId);
    result.hash = passageId;
  }
  result.searchParams.set('v', version.slice(0, 12));
  return result.href;
}

export type Bookmark = { href: string; title: string; label: string };
// A source revision annotates a link. Locale, edition, section and fragment still identify the destination.
export function bookmarkKey(mark: Pick<Bookmark, 'href'>, origin: string) {
  const url = new URL(mark.href, origin);
  url.searchParams.delete('v');
  return url.href;
}

/**
 * Where a stored bookmark leads now. A renumbered chapter keeps its passage. A withdrawn one has nothing to
 * open, so the link goes to the book's own page. The stored record is never changed.
 */
export function bookmarkPlace({ href }: Pick<Bookmark, 'href'>, former: FormerChapters | undefined, origin: string) {
  const url = new URL(href, origin);
  const [, book, chapter] = url.pathname.match(/^(.*\/)read\/([^/]+)\/$/) ?? [];
  if (!former || !chapter || !Object.hasOwn(former, chapter)) return { href, withdrawn: false };
  const now = former[chapter];
  return now === null ? { href: book, withdrawn: true } : { href: `${book}read/${now}/${url.search}${url.hash}`, withdrawn: false };
}

export function distinctBookmarks(items: Bookmark[], origin: string) {
  const seen = new Set<string>();
  return items.filter(item => {
    const key = bookmarkKey(item, origin);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function isReaderBookmark(item: unknown, origin: string, prefix: string, scope?: ReaderScope): item is Bookmark {
  if (!item || typeof item !== 'object' ||
    !('href' in item) || typeof item.href !== 'string' ||
    !('title' in item) || typeof item.title !== 'string' ||
    !('label' in item) || typeof item.label !== 'string') return false;
  try {
    const url = new URL(item.href, origin);
    if (url.username || url.password || url.origin !== origin || !url.pathname.startsWith(prefix + '/')) return false;
    const path = url.pathname.slice(prefix.length);
    return scope ? ownsChapter(scope, path)
      : ownsChapter({ bookId: 'work', locale: 'zh' }, path) || ownsChapter({ bookId: 'work', locale: 'en' }, path);
  } catch { return false; }
}

export function readBookmarks(raw: string | null, origin: string, prefix: string): Bookmark[] {
  let data: unknown;
  try { data = JSON.parse(raw ?? '[]'); } catch { return []; }
  return Array.isArray(data) ? data.filter(item => isReaderBookmark(item, origin, prefix)) : [];
}

export function contextText(zh: boolean, title: string, section: string, excerpt: string, url: string, version: string) {
  return zh ? [
    '我想弄清楚这段话里的一个判断：', '', title + ' · ' + section,
    excerpt, '', '请分开说明原文支持的结论、你作的假设，以及还缺什么证据。', '', url, '原稿 SHA-256 ' + version,
  ].join('\n') : [
    'Help me examine a claim in this passage:', '', title + ' · ' + section,
    excerpt, '', 'Distinguish what the passage supports from your assumptions and any missing evidence.', '', url, 'Source SHA-256 ' + version,
  ].join('\n');
}
