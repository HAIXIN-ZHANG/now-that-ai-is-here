'use client';

import type { ReactNode } from 'react';
import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import type { Locale } from '../../config/i18n.ts';
import { getMessages } from '../../config/i18n.ts';
import { useTheme } from '../../theme/use-theme.ts';
import { useReaderTone } from '../../theme/use-reader-tone.ts';
import { clearBookReturn, takeBookReturn, rememberBookReturn } from './book-return.ts';
import { ReaderChrome, ReaderContentsLinks } from './reader-chrome.tsx';
import { useReaderContentsPreference } from './reader-contents-preference.ts';
import { ReaderWideContents } from './reader-wide-contents.tsx';
import type { ReaderChapter } from './reader-chrome.tsx';
import '../../styles/reader-chrome.css';
import '../../styles/reader-sheets.css';
import '../../styles/reader-wide-contents.css';
import '../../styles/chapter-edition.css';
import '../../styles/chapter-opener-end.css';
import '../../styles/reader-recovery.css';
import { ReaderFooter } from '../reader-footer.tsx';
import '../../styles/reader-editions.css';
import { rememberReloadPosition, takeReloadPosition } from './reload-position.ts';
import { takeContinue } from './resume-point.ts';
import { preserveReadingViewport } from './reading-viewport.ts';

const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

type ReaderLayoutProps = {
  locale: Locale;
  chapter: ReaderChapter;
  continuation: ReactNode;
  navigation: ReactNode;
  outline: ReactNode;
  bookInfo: ReactNode;
  mapLink?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

export function ReaderLayout({ locale, chapter, continuation, navigation, outline, bookInfo, mapLink, footer, children }: ReaderLayoutProps) {
  const root = useRef<HTMLDivElement>(null);
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);
  const zh = locale === 'zh';
  const railId = useId();
  const { wide, tablet, pinned, setPinned } = useReaderContentsPreference();
  const [movedSection, setMovedSection] = useState(false);
  const [openedChapter, setOpenedChapter] = useState<string | null>(null);
  const contentsOpen = wide && (pinned || openedChapter === chapter.sourceHash);
  const focusContentsOnOpen = useRef(false);
  function closeContents() {
    focusContentsOnOpen.current = false;
    setOpenedChapter(null);
    if (pinned) setPinned(false);
    root.current?.querySelector<HTMLElement>('[data-wide-contents-trigger]')?.focus({ preventScroll: true });
  }
  function toggleContents() {
    if (contentsOpen) closeContents();
    else {
      focusContentsOnOpen.current = true;
      setOpenedChapter(chapter.sourceHash);
    }
  }
  useLayoutEffect(() => {
    if (!contentsOpen || !focusContentsOnOpen.current) return;
    focusContentsOnOpen.current = false;
    root.current?.querySelector<HTMLElement>('[data-contents-pin]')?.focus({ preventScroll: true });
  }, [contentsOpen]);
  const { tone } = useReaderTone();
  const { accent } = useTheme();
  const readerAccent = accent === 'graphite' || accent === 'purple' ? accent : 'blue';
  useLayoutEffect(() => {
    const header = root.current?.querySelector<HTMLElement>('.reader-header');
    const measureHeader = () => root.current?.style.setProperty('--reader-header-height', `${header?.getBoundingClientRect().height ?? 68}px`);
    const observer = new ResizeObserver(measureHeader);
    if (header) observer.observe(header);
    measureHeader();
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const layout = root.current;
    if (!ready || !layout) return;
    const releaseViewport = preserveReadingViewport(layout);
    const header = layout.querySelector<HTMLElement>('.reader-header');
    const returnPlace = takeBookReturn();
    const reload = takeReloadPosition();
    let chapterReturn = returnPlace?.focus === 'chapter';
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
      resume ??= takeContinue(layout, { bookId: chapter.bookId, locale }, target);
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
    const schedule = () => { if (!frame && pendingHash) frame = window.requestAnimationFrame(correctFragment); };
    const navigate = () => {
      resume = undefined;
      if (!returnFrame) { setMovedSection(false); pendingHash = window.location.hash; schedule(); }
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
    if (reload && !returnPlace) {
      if (document.readyState === 'complete') restoreReload();
      else window.addEventListener('pageshow', restoreReload, { once: true });
    }
    if (returnPlace === undefined) schedule();
    else returnFrame = window.requestAnimationFrame(() => {
      returnFrame = 0;
      window.scrollTo({ top: returnPlace.top, behavior: 'instant' });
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
      window.cancelAnimationFrame(frame); window.cancelAnimationFrame(returnFrame); observer.disconnect(); window.removeEventListener('hashchange', navigate);
      window.removeEventListener('click', repeatFragment);
      for (const type of intents) window.removeEventListener(type, relinquish, true);
    };
  }, [ready, chapter.bookId, locale]);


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

  return <div ref={root} onClickCapture={event => {
    // The entry still carries its original shared passage even at chapter end.
    if (!location.hash || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[data-chapter-link]');
    if (!link || link.pathname === location.pathname) return;
    // A native hash jump can create an entry with no router state. Keep the next
    // chapter navigation native too so Back can restore the entire document.
    if (!window.history.state) event.stopPropagation();
    rememberBookReturn('chapter', link.dataset.chapterLink);
  }} className="chapter-layout" data-reader-locale={locale} data-enhanced={ready}
    data-reader-tone={tone} data-reader-accent={readerAccent} data-wide-contents={contentsOpen ? 'open' : undefined}>
    <a className="skip-link" href="#reader-chapter-end">{chapter.bookId === 'life'
      ? zh ? '跳到本篇末尾' : 'Skip to the end of this essay'
      : zh ? '跳到本章末尾' : 'Skip to the end of this chapter'}</a>
    <ReaderChrome key={chapter.bookId + locale} locale={locale} chapter={chapter} layout={root} navigation={navigation}
      outline={outline} bookInfo={bookInfo} continuation={continuation} mapLink={mapLink}
      onPin={tablet ? () => {
        focusContentsOnOpen.current = true;
        setPinned(true);
      } : undefined}
      wideContents={wide ? { id: railId, open: contentsOpen, toggle: toggleContents } : undefined} />
    {wide && <ReaderWideContents centreCurrent={chapter.bookId !== 'work'} id={railId} open={contentsOpen} pinned={pinned} locale={locale} chapterHash={chapter.sourceHash}
      togglePin={() => {
        if (tablet) {
          closeContents();
          return;
        }
        setOpenedChapter(chapter.sourceHash);
        setPinned(!pinned);
      }} dismiss={closeContents}>
      {navigation}
      {bookInfo}
      {chapter.bookId === 'work' && <ReaderContentsLinks locale={locale} />}
      {mapLink}
    </ReaderWideContents>}
    <div className="reader-body">
      <div className="chapter-column">
        {zh && chapter.bookId === 'work' && <p className="chapter-context visually-hidden">{getMessages(locale).chineseEdition}</p>}
        {movedSection && <p className="reader-recovery-notice" role="status">{zh
          ? '你分享的那一节已经换了位置，先帮你打开这一章的开头。'
          : 'That section has moved. You’re at the start of this chapter.'}</p>}
        {children}
      </div>
    </div>
    {footer ?? <ReaderFooter prefetch={false} volumeOneChapter={chapter.bookId === 'work'} locale={locale} languageHref={chapter.language?.href} mapLink={mapLink} showLanguage={zh} />}
  </div>;
}
