import type { SyntheticEvent } from 'react';
import type { ReaderScope } from '../../config/reader-scope.ts';
import { parseReadingPosition, type ReadingPoint } from '../../reading-progress/model.ts';
import { readingStore } from '../../reading-progress/store.ts';

// Measure the interval to the next anchor, including any intervening code,
// figures and whitespace. Recompute the same interval after reflow.
export function readingStops(article: HTMLElement) {
  return [...article.querySelectorAll<HTMLElement>(
    'h1[id],h2[id],h3[id],h4[id],h5[id],h6[id],p[id^="passage-"][data-passage-section]',
  )].filter(node => !node.closest('details'));
}

function interval(article: HTMLElement, stops: HTMLElement[], index: number) {
  const top = stops[index].getBoundingClientRect().top;
  const bottom = (stops[index + 1]?.getBoundingClientRect().top ?? article.getBoundingClientRect().bottom);
  return { top, height: bottom - top };
}

// How many anchors begin at or above the line.
function stopsAbove(stops: HTMLElement[], line: number) {
  let start = 0;
  let end = stops.length;
  while (start < end) {
    const mid = Math.floor((start + end) / 2);
    if (stops[mid].getBoundingClientRect().top <= line) start = mid + 1;
    else end = mid;
  }
  return start;
}

export function currentPoint(article: HTMLElement, stops: HTMLElement[], line: number) {
  const start = stopsAbove(stops, line);
  if (!start) return;
  const node = stops[start - 1];
  const { top, height } = interval(article, stops, start - 1);
  if (height <= 0) return;
  const passageId = node.dataset.passageSection ? node.id : null;
  // Keep the standard heading landing when the heading itself is still in view.
  if (!passageId && line - top <= node.getBoundingClientRect().height) return;
  // At the start of an illustration or table, keep its heading and lead
  // together when the whole figure fits below that heading. Deeper positions
  // and figures taller than the viewport still use the relative point.
  const heading = stops[start - 2];
  const figure = node.nextElementSibling;
  if (heading && heading.id === node.dataset.passageSection && figure?.matches('figure') &&
      node.getBoundingClientRect().bottom <= line + Number.parseFloat(getComputedStyle(node).lineHeight)) {
    const rect = figure.getBoundingClientRect();
    if (rect.top >= line - 32 && rect.bottom - heading.getBoundingClientRect().top <= window.innerHeight - line) return;
  }
  const point: ReadingPoint = { passageId, fraction: Math.min(1, (line - top) / height) };
  return { section: node.dataset.passageSection ?? node.id, point };
}

// A place in the page by label, not by pixels: the anchor being read, its order in the chapter and how far into it
// the reader was. Order -1 is above the first anchor. Without a label the order is past the last one, and the
// fraction measures what follows the text, down to the end of the page.
export type PagePlace = { id: string | null; order: number; fraction: number };

export function isPagePlace(value: unknown): value is PagePlace {
  if (!value || typeof value !== 'object') return false;
  const { id, order, fraction } = value as Partial<PagePlace>;
  return (id === null || typeof id === 'string') && Number.isSafeInteger(order) && order! >= -1 &&
    Number.isFinite(fraction) && fraction! >= 0 && fraction! <= 1;
}

const readingLine = () => (document.querySelector('.reader-header')?.getBoundingClientRect().bottom ?? 0) + 32;
const pageLeft = () => document.documentElement.scrollHeight - window.innerHeight - window.scrollY;

export function placeInPage(article: HTMLElement): PagePlace | undefined {
  const stops = readingStops(article), line = readingLine();
  if (!stops.length) return;
  const order = stopsAbove(stops, line) - 1;
  if (order < 0) return { id: null, order, fraction: 0 };
  const past = line - article.getBoundingClientRect().bottom;
  if (past >= 0) return { id: null, order: stops.length, fraction: Math.min(1, past / Math.max(1, past + pageLeft())) };
  const { top, height } = interval(article, stops, order);
  return { id: stops[order].id, order, fraction: height > 0 ? Math.min(1, (line - top) / height) : 0 };
}

export function returnToPlace(article: HTMLElement, { id, order, fraction }: PagePlace) {
  if (order < 0) return window.scrollTo({ top: 0, behavior: 'instant' });
  const stops = readingStops(article), line = readingLine();
  // A rewritten paragraph has a new label. The one now in its place is the nearest.
  const labelled = id === null ? stops.length : stops.findIndex(stop => stop.id === id);
  const index = labelled < 0 ? order : labelled;
  let delta: number;
  if (index < stops.length) {
    const { top, height } = interval(article, stops, index);
    delta = top + height * fraction - line;
  } else {
    // Past the last anchor. A chapter that became shorter opens at the end of the page.
    const past = line - article.getBoundingClientRect().bottom;
    delta = id === null ? (past + pageLeft()) * fraction - past : pageLeft();
  }
  if (Math.abs(delta) > 0.5) window.scrollBy({ top: delta, behavior: 'instant' });
}

const slot = 'vctw.continue-once';

// The public link remains an ordinary fragment. Only activating Continue in
// this tab can request the more precise position, never opening a shared URL.
// Search passes its Enter key press because the click it triggers is synthetic.
export function prepareContinue(event: SyntheticEvent, raw: string) {
  const native = event.nativeEvent as Partial<MouseEvent>;
  if (!event.isTrusted || event.defaultPrevented || native.button || native.metaKey || native.ctrlKey || native.altKey || native.shiftKey) return;
  try {
    sessionStorage.setItem(slot, JSON.stringify({ raw, time: Date.now() }));
  } catch { /* Native section navigation still works. */ }
}

export function takeContinue(layout: HTMLElement, scope: ReaderScope, target: HTMLElement) {
  try {
    const ticket = sessionStorage.getItem(slot);
    if (!ticket) return;
    sessionStorage.removeItem(slot);
    const { raw, time } = JSON.parse(ticket);
    if (location.search || !Number.isFinite(time) || time > Date.now() || Date.now() - time > 30000 ||
        raw !== readingStore(scope.bookId, scope.locale).getSnapshot()) return;
    const saved = parseReadingPosition(raw);
    const article = target.closest<HTMLElement>('article.chapter-prose');
    // The digest names the text. A shelf chapter can have another number since the place was saved.
    if (!saved?.point || saved.headingId !== target.id || !article || !layout.contains(article) ||
        article.dataset.sourceSha256 !== saved.sourceHash) return;
    const { passageId, fraction } = saved.point;
    const node = passageId ? document.getElementById(passageId) : target;
    if (!node || (node !== target && node.dataset.passageSection !== target.id)) return;
    const stops = readingStops(article);
    const index = stops.indexOf(node);
    if (index < 0) return;
    return (line: number) => {
      const { top, height } = interval(article, stops, index);
      if (!node.isConnected || height <= 0) return;
      node.focus({ preventScroll: true });
      const delta = top + height * fraction - line;
      if (Math.abs(delta) > 0.5) window.scrollBy({ top: delta, behavior: 'instant' });
    };
  } catch { /* An unavailable or expired handoff cannot change a shared link. */ }
}
