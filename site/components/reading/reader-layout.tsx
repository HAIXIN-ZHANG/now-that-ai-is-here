'use client';

import type { ReactNode } from 'react';
import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { getMessages } from '../../config/i18n.ts';
import { useTheme } from '../../theme/use-theme.ts';
import { useReaderTone } from '../../theme/use-reader-tone.ts';
import { rememberBookReturn } from './book-return.ts';
import { ReaderChrome, ReaderContentsLinks } from './reader-chrome.tsx';
import { useReaderContentsPreference } from './reader-contents-preference.ts';
import { ReaderWideContents } from './reader-wide-contents.tsx';
import type { ReaderChapter } from './reader-chrome.tsx';
import { recoveryNotice } from '../../styled-system/recipes/recovery-notice.js';
import { ReaderFooter } from '../reader-footer.tsx';
import { useReadingArrival } from './use-reading-arrival.ts';
import { chapterLayout } from '../../styled-system/recipes/chapter-layout.js';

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
  const movedSection = useReadingArrival(root, ready, chapter.bookId, locale);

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
  }} className={chapterLayout()} data-reader-locale={locale} data-enhanced={ready}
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
        {movedSection && <p className={recoveryNotice()} role="status">{zh
          ? '你分享的那一节已经换了位置，先帮你打开这一章的开头。'
          : 'That section has moved. You’re at the start of this chapter.'}</p>}
        {children}
      </div>
    </div>
    {footer ?? <ReaderFooter prefetch={false} volumeOneChapter={chapter.bookId === 'work'} locale={locale} languageHref={chapter.language?.href} mapLink={mapLink} showLanguage={zh} />}
  </div>;
}
