import { bookCatalog, type BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { requestedChapter } from '../../content/search-chapters.ts';
import type { buildPaletteIndex } from '../../content/build-search-index.ts';
import { highlightSearch, normalizeSearch, readSearchIndex, searchEntries } from '../../content/search.ts';

type Index = ReturnType<typeof buildPaletteIndex>;
const books = ['work', 'life', 'guide'] as const;

// Bind the source and validate its routes once, before accepting a query.
// No English guide request or fallback to another language.
export function paletteSearch(locale: Locale, indexes: Partial<Record<BookId, Index>>) {
  const groups = books.map(bookId => {
    const title = bookCatalog[bookId].editions[locale].title;
    if (locale === 'en' && bookId === 'guide') return { bookId, title, unavailable: 'Chinese only' };
    const index = indexes[bookId];
    if (!index) throw new Error('Missing palette index for ' + bookId);
    readSearchIndex(index, locale, bookId);
    return { bookId, title, index };
  });

  return (query: string) => {
    const terms = normalizeSearch(query).split(' ');
    const latin = terms.filter(term => /^\p{Script=Latin}+$/u.test(term));
    function wholeWords(value: string) {
      if (!latin.length) return true;
      const words = new Set(normalizeSearch(value).match(/[\p{Script=Latin}\p{N}_]+/gu));
      return latin.every(term => words.has(term));
    }
    function preview(text: string, whole: boolean) {
      const parts = highlightSearch(text, query);
      if (!whole || !latin.length) return parts;
      return parts.map((part, i) => {
        if (!part.matched || !latin.includes(normalizeSearch(part.text))) return part;
        const attached = /[\p{Script=Latin}\p{N}_]$/u.test(parts[i - 1]?.text ?? '') ||
          /^[\p{Script=Latin}\p{N}_]/u.test(parts[i + 1]?.text ?? '');
        return attached ? { ...part, matched: false } : part;
      });
    }
    return groups.map(({ bookId, title, unavailable, index }) => {
      if (!index) return { bookId, title, unavailable, results: [] };
      const numbered = bookId === 'work' && requestedChapter(normalizeSearch(query));
      const exact = new Set<string>();
      const hits = searchEntries(index, query, locale, bookId).map(match => {
        const { entry } = match;
        const rows = index.passages[entry.href] ?? [];
        // Prefer a complete passage match. A section-level match (for example
        // a code block or multiple paragraphs) retains its real heading target.
        const candidates = match.kind === 'section' ? rows.filter(row => {
          const text = normalizeSearch(row.text);
          return terms.every(term => text.includes(term));
        }) : [];
        const passage = candidates.find(row => wholeWords(row.text)) ?? candidates[0];
        const href = passage && /^passage-[a-f0-9]{24}(?:-\d+)?$/.test(passage.id)
          ? entry.href.split('#')[0] + '?section=' + encodeURIComponent(entry.headingId) + '#' + passage.id
          : match.href;
        const chapterOnly = match.kind === 'chapter';
        const whole = wholeWords(passage?.text ?? (chapterOnly ? entry.chapterTitle : entry.headingTitle + ' ' + entry.text));
        if (passage && whole) exact.add(entry.chapterId);
        const heading = entry.chapterTitle + ' ' + entry.headingTitle;
        // The sheet scorer also rewards partial heading matches. Do not give
        // "Line" that boost for "Lin" when ranking whole-word passages.
        const headingRank = !latin.length ? 0 : wholeWords(heading) ? 1 :
          latin.some(term => normalizeSearch(heading).includes(term)) ? -1 : 0;
        return {
          whole, headingRank,
          href, chapter: entry.chapterTitle, section: chapterOnly ? '' : entry.headingTitle,
          chapterId: entry.chapterId, kind: passage ? 'passage' : match.kind,
          get preview() {
            if (chapterOnly) return preview(entry.chapterTitle, whole);
            const text = passage?.text ?? match.excerpt;
            return preview(terms.some(term => normalizeSearch(text).includes(term)) ? text : entry.headingTitle, whole);
          },
        };
      });
      // Keep partial input useful until this book has a whole-word hit.
      const hasWord = hits.some(hit => hit.whole);
      const results = numbered ? hits : hits.filter(hit => (!hasWord || hit.whole) &&
        (hit.kind !== 'chapter' || !exact.has(hit.chapterId)))
        .sort((a, b) => Number(b.kind === 'passage') - Number(a.kind === 'passage') || b.headingRank - a.headingRank);
      return { bookId, title, unavailable, results };
    });
  };
}

type Group = ReturnType<ReturnType<typeof paletteSearch>>[number];
type Key = Pick<KeyboardEvent, 'key'> & Partial<Pick<KeyboardEvent,
  'ctrlKey' | 'metaKey' | 'altKey' | 'isComposing' | 'keyCode' | 'defaultPrevented'>>;

// null means closed, -1 means the query input. The surface owns the actual
// focus and navigation so this code cannot replace the current reader sheet.
export function paletteCommand(event: Key, active: number | null, groups: readonly Group[], editing = false) {
  if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey) return;
  if (event.ctrlKey || event.metaKey) {
    if (!editing && event.key.toLowerCase() === 'k') return { action: 'open', active: -1 } as const;
    return;
  }
  if (active === null) return;
  if (event.key === 'Escape') return { action: 'close', restoreFocus: true } as const;
  const results = groups.flatMap(group => group.results);
  if (event.key === 'ArrowDown' && results.length) {
    return { action: 'select', active: Math.min(active + 1, results.length - 1) } as const;
  }
  if (event.key === 'ArrowUp' && active >= 0) return { action: 'select', active: active - 1 } as const;
  const result = results[Math.max(0, active)];
  if (event.key === 'Enter' && result) return { action: 'visit', href: result.href, highlightMs: 2000 } as const;
}
