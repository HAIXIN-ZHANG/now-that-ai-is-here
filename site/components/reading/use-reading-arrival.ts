import { useLayoutEffect, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import type { BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { clearBookReturn, takeBookReturn } from './book-return.ts';
import { preserveReadingViewport } from './reading-viewport.ts';
import { rememberReloadPosition, takeReloadPosition } from './reload-position.ts';
import { returnToPlace, takeContinue } from './resume-point.ts';

// Lands a reader where they meant to go: a shared section, a saved place, a reload, or the
// chapter they came back to. Reports when the section named in the link no longer exists.
export function useReadingArrival(root: RefObject<HTMLElement | null>, ready: boolean, bookId: BookId, locale: Locale) {
  const [movedSection, setMovedSection] = useState(false);

  useLayoutEffect(() => {
    const layout = root.current;
    if (!ready || !layout) return;
    const releaseViewport = preserveReadingViewport(layout);
    const header = layout.querySelector<HTMLElement>('.reader-header');
    const returnPlace = takeBookReturn();
    const reload = takeReloadPosition();
    let chapterReturn = returnPlace?.focus === 'chapter';
    const article = layout.querySelector<HTMLElement>('article.chapter-prose');
    const place = returnPlace?.place;
    // Until the reader acts, a late font or the browser's own old offset must not move the paragraph away.
    let restorePlace = article && place ? () => returnToPlace(article, place) : undefined;
    let pendingHash = returnPlace === undefined ? window.location.hash : '';
    let resume: ReturnType<typeof takeContinue>;
    let frame = 0;
    let returnFrame = 0;
    let reloadFrame = 0;
    const restoreReload = () => {
      if (reload) reloadFrame = window.requestAnimationFrame(reload);
    };
    const cancelReload = () => {
      window.removeEventListener('pageshow', restoreReload);
      window.cancelAnimationFrame(reloadFrame);
    };
    const correctFragment = () => {
      frame = 0;
      if (restorePlace) { restorePlace(); return; }
      if (!pendingHash || pendingHash !== window.location.hash) return;
      let target: HTMLElement | null = null;
      try { target = document.getElementById(decodeURIComponent(pendingHash.slice(1))); }
      catch { /* A malformed fragment has no target. */ }
      if (!target) {
        if (pendingHash.toLowerCase() === '#top' || /^#passage-[a-f0-9]{24}(?:-\d+)?$/.test(pendingHash)) return;
        pendingHash = '';
        setMovedSection(true);
        const chapterStart = new URL(window.location.href);
        chapterStart.hash = '';
        window.history.replaceState(window.history.state, '', chapterStart);
        layout.querySelector<HTMLElement>('.chapter-prose h1')?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
      if (!layout.contains(target)) return;
      resume ??= takeContinue(layout, { bookId, locale }, target);
      if (resume) {
        resume((header?.getBoundingClientRect().bottom ?? 0) + 32);
        return;
      }
      if (target.matches('.first-edition-fragment:target') && document.activeElement !== target) {
        target.focus({ preventScroll: true });
      }
      if (document.activeElement !== target) return;
      // Native fragment navigation can precede the measurement of the sticky tools.
      layout.style.setProperty('--reader-header-height', `${header?.getBoundingClientRect().height ?? 68}px`);
      const clearance = Number.parseFloat(getComputedStyle(target).scrollMarginTop);
      if (Math.abs(target.getBoundingClientRect().top - clearance) > 1) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    const schedule = () => { if (!frame && (pendingHash || restorePlace)) frame = window.requestAnimationFrame(correctFragment); };
    const navigate = () => {
      resume = undefined;
      if (!returnFrame) { restorePlace = undefined; setMovedSection(false); pendingHash = window.location.hash; schedule(); }
    };
    const repeatFragment = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement) || !layout.contains(link) || link.hasAttribute('download') || link.target && link.target.toLowerCase() !== '_self') return;
      const href = link.href, hash = link.hash;
      if (!hash || href !== window.location.href) return;
      try {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (!target || !layout.contains(target)) return;
      } catch { return; }
      // Repeating a native fragment does not emit hashchange. Re-arm after all click handlers,
      // without replacing the browser's focus/scroll or overriding a canceled navigation.
      queueMicrotask(() => {
        if (event.defaultPrevented || !link.isConnected || href !== window.location.href) return;
        pendingHash = hash; schedule();
      });
    };
    // A fragment owns its landing only until the reader deliberately scrolls or interacts again.
    const relinquish = () => {
      cancelReload();
      resume = undefined;
      restorePlace = undefined;
      pendingHash = '';
      if (chapterReturn) { clearBookReturn(); chapterReturn = false; }
      window.cancelAnimationFrame(returnFrame);
      returnFrame = 0;
    };
    const observer = new ResizeObserver(schedule);
    for (const element of [header, layout.querySelector('.reader-body')]) if (element) observer.observe(element);
    window.addEventListener('hashchange', navigate);
    window.addEventListener('click', repeatFragment);
    const intents = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const;
    for (const type of intents) window.addEventListener(type, relinquish, { capture: true, passive: true });
    window.addEventListener('pagehide', rememberReloadPosition);
    if (restorePlace) window.addEventListener('pageshow', schedule, { once: true });
    if (reload && !returnPlace) {
      if (document.readyState === 'complete') restoreReload();
      else window.addEventListener('pageshow', restoreReload, { once: true });
    }
    if (returnPlace === undefined) schedule();
    else returnFrame = window.requestAnimationFrame(() => {
      returnFrame = 0;
      if (restorePlace) restorePlace();
      else window.scrollTo({ top: returnPlace.top, behavior: 'instant' });
      if (returnPlace.focus === 'chapter') {
        const link = Array.from(layout.querySelectorAll<HTMLAnchorElement>('a[data-chapter-link]'))
          .find(item => item.dataset.chapterLink === returnPlace.link && item.getClientRects().length && !item.closest('[inert]'));
        link?.focus({ preventScroll: true });
        return;
      }
      const selector = returnPlace.focus === 'map'
        ? '.reader-header .reader-contents .reader-dock-action, .reader-header .reader-progress-pill'
        : '.reader-header .books-link';
      Array.from(layout.querySelectorAll<HTMLElement>(selector)).find(control => control.getClientRects().length)
        ?.focus({ preventScroll: true });
    });
    return () => {
      releaseViewport();
      cancelReload();
      window.removeEventListener('pagehide', rememberReloadPosition);
      window.removeEventListener('pageshow', schedule);
      window.cancelAnimationFrame(frame); window.cancelAnimationFrame(returnFrame); observer.disconnect(); window.removeEventListener('hashchange', navigate);
      window.removeEventListener('click', repeatFragment);
      for (const type of intents) window.removeEventListener(type, relinquish, true);
    };
  }, [root, ready, bookId, locale]);

  useLayoutEffect(() => {
    if (!movedSection) return;
    const dismiss = () => { if (window.scrollY > 72) setMovedSection(false); };
    // Remove the in-flow notice before the browser restores the previous entry's
    // scroll position. Waiting for hashchange lets scroll anchoring shift it again.
    const dismissBeforeRestore = () => flushSync(() => setMovedSection(false));
    window.addEventListener('popstate', dismissBeforeRestore);
    window.addEventListener('scroll', dismiss, { passive: true });
    return () => {
      window.removeEventListener('popstate', dismissBeforeRestore);
      window.removeEventListener('scroll', dismiss);
    };
  }, [movedSection]);

  return movedSection;
}
