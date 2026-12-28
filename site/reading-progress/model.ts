import { ownsChapter, type ReaderScope } from '../config/reader-scope.ts';

export type ReadingLocator = {
  chapterId: string; title: string; href: string; sourceHash: string;
  previous?: { sourceHash: string; verified: readonly string[] };
  headings: readonly { id: string; title: string }[];
  /** The number shown for a shelf chapter, or null for a preface and a book in one piece. Its address can hold another. */
  number?: number | null;
};
/**
 * Chapter numbers of a shelf book that were published and have no text of their own now: the number that
 * has the text, or null where it was withdrawn. No number is ever given to another text.
 */
export type FormerChapters = Readonly<Record<string, string | null>>;
export type ReadingPoint = { passageId: string | null; fraction: number };
export type ReadingPosition = { version: 1; chapterId: string; headingId: string | null; sourceHash: string; point?: ReadingPoint };
const passagePattern = /^passage-[a-f0-9]{24}(?:-[1-9]\d{0,5})?$/;

function validPoint(point: unknown): point is ReadingPoint {
  return !!point && typeof point === 'object' && Object.keys(point).length === 2 &&
    'passageId' in point && (point.passageId === null || typeof point.passageId === 'string' && passagePattern.test(point.passageId)) &&
    'fraction' in point && typeof point.fraction === 'number' && point.fraction >= 0 && point.fraction <= 1;
}

export const readingStorageKey = 'vctw.reading.v1.last';

export function parseReadingPosition(raw: string | null): ReadingPosition | null {
  if (!raw || raw.length > 2048) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Object.keys(value).length !== ('point' in value ? 5 : 4) ||
      ('point' in value && (!validPoint(value.point) || !('headingId' in value) || !value.headingId)) ||
      !('version' in value) || value.version !== 1 || !('chapterId' in value) || typeof value.chapterId !== 'string' ||
      !/^[a-zA-Z0-9-]{1,80}$/.test(value.chapterId) || !('sourceHash' in value) || typeof value.sourceHash !== 'string' ||
      !/^[a-f0-9]{64}$/.test(value.sourceHash) || !('headingId' in value) ||
      value.headingId !== null && (typeof value.headingId !== 'string' || !value.headingId.length || value.headingId.length > 512)) return null;
    return value as ReadingPosition;
  } catch { return null; }
}

/** The withdrawn chapter that a saved place names. The place itself stays stored until the reader opens another chapter. */
export function withdrawnChapter(raw: string | null, former: FormerChapters = {}) {
  const id = parseReadingPosition(raw)?.chapterId;
  return id && Object.hasOwn(former, id) && former[id] === null ? id : null;
}

export function resolveReadingPosition(raw: string | null, chapters: readonly ReadingLocator[], scope?: ReaderScope, former: FormerChapters = {}) {
  const position = parseReadingPosition(raw);
  const id = position && Object.hasOwn(former, position.chapterId) ? former[position.chapterId] : position?.chapterId;
  const chapter = position && chapters.find(item => item.chapterId === id && (!scope || ownsChapter(scope, item.href)));
  if (!position || !chapter) return null;
  const heading = chapter.sourceHash === position.sourceHash
    ? chapter.headings.find(item => item.id === position.headingId) : undefined;
  // An essay has no subsection headings. Keep its occasional nearby passage in
  // the existing local record, never free text, coordinates or a stored URL.
  const nearby = scope?.bookId === 'life' && chapter.headings.length === 1 &&
    chapter.sourceHash === position.sourceHash && position.headingId !== null &&
    passagePattern.test(position.headingId);
  const stale = chapter.sourceHash !== position.sourceHash || position.headingId !== null && !heading && !nearby;
  const old = stale && position.headingId && chapter.previous?.sourceHash === position.sourceHash &&
    chapter.previous.verified.includes(position.headingId) ? chapter.headings.find(item => item.id === position.headingId) : undefined;
  const recovered = old && { title: old.title, href: `${chapter.href}#${encodeURIComponent(old.id)}` };
  const anchor = nearby ? position.headingId : heading?.id;
  return { chapter, heading, stale, recovered, nearby, href: chapter.href + (anchor ? '#' + encodeURIComponent(anchor) : '') };
}
