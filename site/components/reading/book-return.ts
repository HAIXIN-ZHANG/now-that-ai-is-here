import { isPagePlace, placeInPage, type PagePlace } from './resume-point.ts';

const bookReturnKey = 'vctwBookReturn';

export function rememberBookReturn(focus?: 'map' | 'chapter', link?: string) {
  const article = document.querySelector<HTMLElement>('article.chapter-prose');
  if (!article) return;
  try {
    window.history.replaceState({
      ...window.history.state,
      [bookReturnKey]: {
        // Earlier versions saved and read only the pixels in top.
        href: window.location.href, top: window.scrollY, place: placeInPage(article),
        focus, link, origin: link ? performance.timeOrigin : undefined,
      },
    }, '');
  } catch { /* The book link stays usable when history updates are unavailable. */ }
}

export function returningToChapter() {
  const position = window.history.state?.[bookReturnKey];
  if (position?.focus !== 'chapter' || position.href !== window.location.href) return false;
  // Soft navigation shares a document. A new document must be a traversal, not a reload.
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  return position.origin === performance.timeOrigin || navigation?.type === 'back_forward';
}

export function clearBookReturn() {
  const next = { ...window.history.state };
  delete next[bookReturnKey];
  try { window.history.replaceState(next, ''); } catch { /* Keep native history usable. */ }
}

export function takeBookReturn(): { top: number; place?: PagePlace; focus?: 'map' | 'chapter'; link?: string } | undefined {
  const state = window.history.state;
  const position = state?.[bookReturnKey];
  if (position?.href !== window.location.href || !Number.isFinite(position.top) || position.top < 0) return;
  const place = isPagePlace(position.place) ? position.place : undefined;
  // A reader can go Forward and Back again without interacting with this chapter.
  if (returningToChapter()) return { top: position.top, place, focus: 'chapter', link: position.link };
  clearBookReturn();
  if (position.focus !== 'chapter') return { top: position.top, place, focus: position.focus === 'map' ? 'map' : undefined };
}
