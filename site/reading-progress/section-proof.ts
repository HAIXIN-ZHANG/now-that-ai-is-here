import { createHash } from 'node:crypto';
import type { LoadedChapter } from '../content/load-book.ts';

// Build-time only. Include the whole section (links, code and figures included)
// and both boundaries. Ignore source offsets moved by edits elsewhere.
export function sectionProofs(chapter: LoadedChapter) {
  // The slice starts with the heading node, including its canonical data.id.
  // An identically worded replacement under another ID cannot reuse its proof.
  const blocks = chapter.tree.children;
  const starts = blocks.flatMap((node, i) => node.type === 'heading' ? [i] : []);
  const proofs = new Map<string, string>();
  for (let i = 1; i < starts.length; i++) {
    const start = starts[i], end = starts[i + 1] ?? blocks.length;
    const heading = blocks[start];
    if (heading.type !== 'heading' || !heading.data?.id || end === start + 1) continue;
    const section = [chapter.entry.locale, chapter.entry.id, chapter.entry.slug, chapter.title,
      blocks[starts[i - 1]], blocks.slice(start, end), blocks[end]];
    const canonical = JSON.stringify(section, (key, value) => key === 'position' ? undefined : value);
    proofs.set(heading.data.id, createHash('sha256').update(canonical).digest('base64url'));
  }
  return proofs;
}
