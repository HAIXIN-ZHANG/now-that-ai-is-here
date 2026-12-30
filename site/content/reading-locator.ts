import published from '../reading-progress/published-sections.json' with { type: 'json' };
import { sectionProofs } from '../reading-progress/section-proof.ts';
import type { LoadedChapter } from './load-book.ts';
import type { ReadingLocator } from '../reading-progress/model.ts';
import { inCatalogue } from '../config/books.ts';
import { chapterNumber, chapterPath } from './manifest.ts';
import { nodeText, walkMarkdown } from './markdown.ts';

// Released sources by locale and chapter. See docs/release.md for the baseline.
// Each row stores the source SHA followed by sectionProofs values in document order.
const baseline: Readonly<Record<string, readonly string[]>> = published;

// Public identity/heading projection only; manuscript text and internal paths remain server-side.
export function readingLocator(chapter: LoadedChapter): ReadingLocator {
  const headings: { id: string; title: string }[] = [];
  walkMarkdown(chapter.tree, node => {
    if (node.type === 'heading' && node.data?.id) headings.push({ id: node.data.id, title: nodeText(node) });
  });
  const { bookId, locale, id, sha256, revision, archived } = chapter.entry;
  const locator = { chapterId: id, title: chapter.title, href: chapterPath(chapter.entry), sourceHash: sha256, headings,
    ...(inCatalogue(bookId) && bookId !== 'life' ? {} : { number: chapterNumber(chapter.entry) ?? null }) };
  const previous = baseline[locale + '/' + id];
  if (bookId !== 'work' || revision !== 'revised' || archived || !previous || previous[0] === sha256) return locator;
  const [sourceHash, ...proofs] = previous;
  const verified = [...sectionProofs(chapter)].filter(([, hash]) => proofs.includes(hash)).map(([id]) => id);
  return verified.length ? { ...locator, previous: { sourceHash, verified } } : locator;
}
