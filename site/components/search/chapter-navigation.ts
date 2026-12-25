import type { MouseEvent, RefObject } from 'react';
import { startReaderSearchNavigation } from './reader-search-navigation.ts';

export type PendingNavigation = RefObject<(() => void) | null>;

// Follows a chapter result and moves focus to its title once the chapter is on the page.
export function followChapterResult(event: MouseEvent<HTMLAnchorElement>, chapterId: string, pending: PendingNavigation) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const destination = new URL(event.currentTarget.href);
  const focusChapter = () => {
    if (window.location.href !== destination.href) return false;
    const title = document.querySelector<HTMLElement>(`article[data-chapter-id="${CSS.escape(chapterId)}"] h1`);
    if (!title) return false;
    title.focus({ preventScroll: true }); title.scrollIntoView({ block: 'start', behavior: 'instant' });
    return true;
  };
  if (window.location.pathname === destination.pathname) {
    event.preventDefault(); window.history.pushState(null, '', destination.href); focusChapter();
    return;
  }
  // Focus belongs only to this exact navigation, not a later section URL or user action.
  const sourceURL = window.location.href, controller = new AbortController();
  startReaderSearchNavigation(sourceURL, destination.href);
  let expiry = 0;
  const observer = new MutationObserver(() => {
    if (window.location.href !== sourceURL && window.location.href !== destination.href || focusChapter()) cleanup();
  });
  const cleanup = () => {
    observer.disconnect(); controller.abort(); window.clearTimeout(expiry);
    if (pending.current === cleanup) pending.current = null;
  };
  observer.observe(document.getElementById('main') ?? document.body, { childList: true, subtree: true });
  pending.current = cleanup;
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'popstate', 'hashchange', 'pagehide']) {
    window.addEventListener(type, cleanup, { capture: true, passive: true, signal: controller.signal });
  }
  // A failed/abandoned route must not retain a focus observer indefinitely; this never retries navigation.
  expiry = window.setTimeout(cleanup, 10_000);
}
