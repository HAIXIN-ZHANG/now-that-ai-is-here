'use client';

import { useEffect } from 'react';
import { currentPoint, readingStops } from './resume-point.ts';
import type { ReadingLocator, ReadingPoint, ReadingPosition } from '../../reading-progress/model.ts';
import { readingStore, subscribeExternalReadingChange } from '../../reading-progress/store.ts';
import { ownsChapter, type ReaderScope } from '../../config/reader-scope.ts';
import { withBasePath } from '../../config/deployment.ts';

export const contentsHeadingLanded = 'reader-contents-heading-landed';

export function ReadingProgress({ chapter, locale, bookId }: ReaderScope & { chapter: ReadingLocator }) {
  useEffect(() => {
    if (!ownsChapter({ bookId, locale }, chapter.href)) return;
    const store = readingStore(bookId, locale);
    const article = document.querySelector<HTMLElement>(`article[data-chapter-id="${CSS.escape(chapter.chapterId)}"]`);
    if (!article) return;
    const layout = article.closest('.chapter-layout');
    const header = layout?.querySelector('.reader-header');
    const body = article.closest('.reader-body');
    const essay = bookId === 'life' && chapter.headings.length === 1;
    const stops = readingStops(article);
    const controller = new AbortController();
    let gesture: { y: number; expires: number; touch: boolean } | null = null;
    let unclaimed: { y: number; time: number } | null = null;
    let dragging = false, failed = false, lastAttempt = -Infinity, timer = 0, frame = 0, lastScrollY = window.scrollY, width = window.innerWidth;
    let pending: ReadingPosition | null = null, readAt = 0;
    const overlay = () => !!document.querySelector('dialog[open], .appearance-panel:popover-open');
    const suspended = () => document.visibilityState !== 'visible' || overlay();
    const position = (headingId: string | null): ReadingPosition => ({ version: 1, chapterId: chapter.chapterId, headingId, sourceHash: chapter.sourceHash });
    // Only a same-tab chapter turn counts. Loading, reloading and Back are passive.
    const turnKey = store.key + '.turn';
    try {
      const raw = sessionStorage.getItem(turnKey);
      if (raw) {
        sessionStorage.removeItem(turnKey);
        const { path, time } = JSON.parse(raw);
        if (path === location.pathname && path === withBasePath(chapter.href, process.env.NEXT_PUBLIC_BASE_PATH) &&
            Number.isSafeInteger(time) && time <= Date.now() && Date.now() - time < 30000 && !suspended()) {
          store.write(position(null), time);
        }
      }
    } catch { /* A page turn works even when storage is unavailable. */ }
    const flush = () => {
      window.clearTimeout(timer); timer = 0;
      if (!pending || failed || suspended() ||
          window.location.pathname !== withBasePath(chapter.href, process.env.NEXT_PUBLIC_BASE_PATH)) { pending = null; return; }
      const current = pending; pending = null; lastAttempt = window.performance.now();
      // A blocked/quota-limited recorder stays disabled until this chapter mounts again.
      failed = !store.write(current, readAt);
    };
    const stage = (headingId: string | null, point?: ReadingPoint) => {
      if (failed || suspended()) return;
      pending = position(headingId);
      readAt = Date.now();
      if (point) pending.point = point;
      const remaining = 750 - (window.performance.now() - lastAttempt);
      if (remaining <= 0) flush();
      else if (!timer) timer = window.setTimeout(flush, remaining);
    };
    const disarm = () => { gesture = null; dragging = false; };
    const cancelPending = () => {
      disarm(); pending = null; window.clearTimeout(timer); timer = 0;
      window.cancelAnimationFrame(frame); frame = 0;
    };
    const external = subscribeExternalReadingChange(cancelPending, store.key);
    const arm = (event: Event) => {
      if (!event.isTrusted || failed || suspended() || !(event.target instanceof Element)) return;
      const pan = event.type === 'wheel' || event.type === 'touchmove';
      if (pan) gesture = null; // A control must not inherit a recent gesture over prose.
      if (event.target.closest('input, textarea, select, [contenteditable], button, summary, [role="separator"]')) return;
      // A stationary pointer can be over the gutter or sticky header as the
      // document scrolls. Match the blank surfaces, never their controls.
      const surface = pan && (event.target === body || event.target === header || event.target === article.parentElement);
      // A long wheel jump can land beyond the last paragraph of an essay.
      const essayWheel = essay && event.type === 'wheel' && !event.target.closest('a, nav, [role="navigation"]') &&
        event.target.closest('.chapter-column') === article.parentElement;
      if (!surface && !essayWheel && !article.contains(event.target) &&
        event.target !== document.body && event.target !== document.documentElement) return;
      // Compositor scrolling can precede delivery of the trusted wheel event.
      // Compare against the last observed document scroll, not that already-moved offset.
      gesture = { y: lastScrollY, expires: window.performance.now() + 500, touch: event.type === 'touchmove' };
      // WebKit can even report the scroll first. The wheel then carries the earlier time.
      if (event.type === 'wheel' && unclaimed && event.timeStamp <= unclaimed.time) {
        gesture.y = unclaimed.y;
        record();
      }
      unclaimed = null;
    };
    const key = (event: KeyboardEvent) => {
      gesture = null;
      if (!event.altKey && !event.ctrlKey && !event.metaKey && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) arm(event);
    };
    const scroll = (event: Event) => {
      const now = window.performance.now();
      const claimed = gesture && now <= gesture.expires;
      // A swipe glides on after the finger lifts, with no more touch events. It is the reader's until it stops.
      if (claimed && gesture?.touch) gesture.expires = now + 500;
      unclaimed = claimed ? null : { y: lastScrollY, time: event.timeStamp };
      lastScrollY = window.scrollY;
      record();
    };
    const record = () => {
      const intent = gesture;
      const y = window.scrollY;
      if (!intent || window.performance.now() > intent.expires || suspended()) { gesture = null; return; }
      if (Math.abs(y - intent.y) < 1) return;
      const bounds = article.getBoundingClientRect();
      if (bounds.top >= window.innerHeight || bounds.bottom <= 0) return;
      const stickyBottom = header?.getBoundingClientRect().bottom ?? 0;
      const atEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const place = currentPoint(article, stops, stickyBottom + 32);
      if (essay && place?.point.passageId) return stage(place.point.passageId, place.point);
      const heading = [...chapter.headings].reverse().find(item => {
        const element = document.getElementById(item.id);
        return element && article.contains(element) && element.getBoundingClientRect().top <= (atEnd ? window.innerHeight : stickyBottom + 32);
      });
      stage(heading?.id ?? null, place?.section === heading?.id ? place?.point : undefined);
    };
    // An internal link can unmount this recorder inside the 750 ms write
    // interval. Commit the last deliberate scroll while still on its page,
    // before Next handles the click. Never save on pagehide or a passive move.
    const leaving = (event: MouseEvent) => {
      if (!event.isTrusted || event.defaultPrevented || event.button || event.metaKey ||
          event.ctrlKey || event.altKey || event.shiftKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (link && link.origin === location.origin && link.pathname !== location.pathname &&
          !link.hasAttribute('download') && (!link.target || link.target.toLowerCase() === '_self')) {
        flush();
        if (link.hasAttribute('data-chapter-link')) {
          try { sessionStorage.setItem(turnKey, JSON.stringify({ path: link.pathname, time: Date.now() })); }
          catch { /* The link still works without a progress record. */ }
        }
      }
    };
    const section = (event: MouseEvent) => {
      gesture = null;
      if (!event.isTrusted || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !(event.target instanceof Element)) return;
      const anchor = event.target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download') || anchor.target && anchor.target.toLowerCase() !== '_self') return;
      if (anchor.closest('.reader-bookmarks-continue')) return;
      const hash = anchor.hash, href = anchor.href;
      if (!hash || anchor.origin !== window.location.origin || anchor.pathname !== withBasePath(chapter.href, process.env.NEXT_PUBLIC_BASE_PATH) || anchor.search !== window.location.search) return;
      let target: HTMLElement | null;
      try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return; }
      if (!target || !article.contains(target)) return;
      const id = target.classList.contains('legacy-heading-target') ? target.getAttribute('aria-labelledby') : target.id;
      if (!chapter.headings.some(item => item.id === id)) return;
      queueMicrotask(() => {
        if (event.defaultPrevented || !anchor.isConnected) return;
        window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          if (window.location.href === href && document.activeElement === target) stage(id);
        });
      });
    };
    const contentsLanding = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || document.activeElement !== target || !article.contains(target) ||
        window.location.pathname !== withBasePath(chapter.href, process.env.NEXT_PUBLIC_BASE_PATH) ||
        !chapter.headings.some(heading => heading.id === target.id)) return;
      // A trusted contents selection is recorded once its closing animation has
      // finished and the target can actually take focus.
      stage(target.id);
    };
    const pointer = (event: PointerEvent) => {
      disarm();
      dragging = event.isTrusted && event.button === 0 && event.clientX >= document.documentElement.clientWidth;
      if (dragging) arm(event);
    };
    const listen = <K extends keyof WindowEventMap>(type: K, listener: (event: WindowEventMap[K]) => void, capture = false) => {
      window.addEventListener(type, listener, { passive: true, capture, signal: controller.signal });
    };
    listen('wheel', arm, true); listen('touchmove', arm, true); listen('keydown', key, true);
    listen('pointerdown', pointer, true); listen('pointermove', event => { if (dragging) arm(event); }, true);
    listen('pointerup', () => { dragging = false; });
    listen('scroll', scroll); listen('click', leaving, true); listen('click', section);
    article.addEventListener(contentsHeadingLanded, contentsLanding, { signal: controller.signal });
    for (const type of ['focusin', 'hashchange', 'popstate'] as const) listen(type, disarm);
    listen('resize', () => {
      // A phone's toolbars fold away during a swipe and change only the height.
      if (!gesture?.touch || window.innerWidth !== width) disarm();
      width = window.innerWidth;
    });
    listen('pagehide', cancelPending);
    document.addEventListener('visibilitychange', cancelPending, { signal: controller.signal });
    listen('beforetoggle', event => { if ((event as ToggleEvent).newState === 'open') cancelPending(); }, true);
    return () => {
      controller.abort(); external(); window.clearTimeout(timer); window.cancelAnimationFrame(frame);
    };
  }, [chapter, locale, bookId]);
  return null;
}
