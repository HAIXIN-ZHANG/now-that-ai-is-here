'use client';

import Link from 'next/link';
import { useReadingRoute } from './reading-route.tsx';
import type { CSSProperties, MouseEvent, ReactNode, RefObject } from 'react';
import { useLayoutEffect, useRef } from 'react';
import { bookCatalog, inCatalogue, readingRoot, type BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import type { FormerChapters } from '../../reading-progress/model.ts';
import { getMessages } from '../../config/i18n.ts';
import { withBasePath } from '../../config/deployment.ts';
import { site } from '../../config/site.ts';
import { BooksLink } from '../books-link.tsx';
import { LanguageSwitch } from '../language-switch.tsx';
import { AppearanceControl } from '../appearance-control.tsx';
import { SearchControl } from '../search/search-control.tsx';
import { ReadingDisclosure } from './reading-disclosure.tsx';
import { ChapterLanguageSwitch, type ChapterLanguage } from './chapter-language.tsx';
import { ReaderSheet, centreCurrentChapter } from './reader-sheet.tsx';
import { ReaderTextSettings } from './reader-text-settings.tsx';
import { ReaderIcon } from './reader-icon.tsx';
import { chromeMessages, numberedPlace } from './reader-chrome-messages.ts';
import { useChapterEndDock } from './use-chapter-end-dock.ts';
import { useDockFocus, useTouchReturnFocus, type ContentsMode } from './use-dock-focus.ts';
import { useReaderMedia } from './use-reader-media.ts';
import { useReaderScroll } from './use-reader-scroll.ts';
import { ReaderBookmarkList, toastText, useChapterBookmarks } from './reader-bookmarks.tsx';
import { Button } from '../ui/button.tsx';
import { IconButton } from '../ui/icon-button.tsx';
import { MaskIcon } from '../ui/mask-icon.tsx';
import { routeProgress } from '../../styled-system/recipes/route-progress.js';
import { readerHeader } from '../../styled-system/recipes/reader-header.js';
import { readerDock } from '../../styled-system/recipes/reader-dock.js';

export type ReaderChapter = {
  bookId: BookId;
  /** Set for a shelf book, which the catalogue does not list. */
  bookTitle?: string;
  /** Numbers of a shelf book's chapters that moved or were withdrawn. */
  former?: FormerChapters;
  title: string;
  sourceHash: string;
  language?: ChapterLanguage;
  next?: { href: string; title: string; number: number | undefined; overview: boolean };
};
type WideContents = { id: string; open: boolean; toggle: () => void };
type Bookmarks = ReturnType<typeof useChapterBookmarks>;
type Props = {
  locale: Locale;
  layout: RefObject<HTMLDivElement | null>;
  chapter: ReaderChapter;
  navigation: ReactNode;
  outline: ReactNode;
  bookInfo: ReactNode;
  mapLink?: ReactNode;
  continuation: ReactNode;
  onPin?: () => void;
  wideContents?: WideContents;
};

export function ReaderContentsLinks({ locale }: { locale: Locale }) {
  return <div className="reader-contents-links">
    <LanguageSwitch locale={locale} />
    <a href={site.repository}>GitHub ↗</a>
  </div>;
}

function HeaderTitle({ locale, chapter }: { locale: Locale; chapter: ReaderChapter }) {
  const messages = getMessages(locale);
  const work = chapter.bookId === 'work';
  const title = inCatalogue(chapter.bookId) ? bookCatalog[chapter.bookId].editions[locale].title : chapter.bookTitle;
  const route = useReadingRoute();
  const routeTitle = route && (route.left ? chromeMessages(locale).chapter(route.stop.number) : route.stop.progress);
  return <Link prefetch={work ? false : undefined} className="reader-header-title" href={work ? bookCatalog.work.editions[locale].home : readingRoot(chapter.bookId, locale)} aria-label={`${routeTitle || `${title} ${chapter.title}`} · ${work ? messages.bookHome : messages.contents}`}>
    {routeTitle ? <span className={routeProgress()} data-left={route?.left}>{routeTitle}</span> : <>
      <span className="reader-book-title">{title}</span>
      <span className="reader-current-title" aria-hidden="true">{chapter.title}</span>
    </>}
  </Link>;
}

function NearbyChapters({ children }: { children: ReactNode }) {
  return <Button visual={null} className="reader-nearby" onClick={event => {
    const body = event.currentTarget.closest<HTMLElement>('.reader-sheet-body');
    const link = body?.querySelector<HTMLAnchorElement>('.reader-book-navigation a[aria-current="page"]');
    if (!body || !link) return;
    centreCurrentChapter(body);
    link.focus({ preventScroll: true });
  }}>{children}</Button>;
}

const contentsIcon = <MaskIcon name="section-list" className="reading-disclosure-icon" />;
const progressSlot = <span className="reader-progress-slot" aria-hidden="true" />;

// Contents take one of three forms: a fixed side panel, a bottom sheet or a native disclosure.
function ContentsControl({ locale, mode, wide, centreCurrent, readPercent, mapLink, onPin, children }: {
  locale: Locale; mode: ContentsMode; wide?: WideContents; centreCurrent: boolean; readPercent?: number;
  mapLink?: ReactNode; onPin?: () => void; children: ReactNode;
}) {
  const m = chromeMessages(locale);
  if (wide) return <Button visual={null} data-wide-contents-trigger className="reader-dock-action"
    aria-expanded={wide.open} aria-controls={wide.id} onClick={wide.toggle}
    onKeyDown={event => {
      if (event.key !== 'Escape' || !wide.open) return;
      event.preventDefault();
      wide.toggle();
    }}>
    {contentsIcon}<span>{m.contents}</span>
  </Button>;
  if (mode === 'sheet') return <ReaderSheet kind="contents" centreCurrent={centreCurrent} triggerLabel={m.contents} title={m.contents} done={m.done}
    triggerName={readPercent === undefined ? undefined : m.contentsRead(readPercent)}
    icon={readPercent === undefined ? contentsIcon : progressSlot}
    actions={mapLink}><NearbyChapters>{m.nearby}</NearbyChapters>{children}</ReaderSheet>;
  return <ReadingDisclosure label={m.contents} dock centreCurrent={centreCurrent}>
    {(mapLink || onPin) && <div className="reader-contents-actions">
      {mapLink}
      {onPin && <Button visual={null} data-contents-pin onClick={onPin}>{m.pin}</Button>}
    </div>}
    {children}
  </ReadingDisclosure>;
}

function SettingsControl({ locale, mobile }: { locale: Locale; mobile: boolean }) {
  if (!mobile) return <AppearanceControl locale={locale} dock />;
  const m = chromeMessages(locale);
  return <ReaderSheet kind="text" triggerLabel={m.settings} title={m.settingsTitle}
    done={m.done} icon={<span className="reader-aa" aria-hidden="true">Aa</span>}>
    <ReaderTextSettings locale={locale} />
  </ReaderSheet>;
}

// At the end of a chapter the dock offers the next one, or the next stop on a reading route.
function useNextPlace(chapter: ReaderChapter, locale: Locale) {
  const m = chromeMessages(locale);
  const route = useReadingRoute();
  const stop = route && !route.left ? route.stop : undefined;
  const next = stop ? stop.next && { ...stop.next, overview: false } : chapter.next;
  if (!next) return undefined;
  const action = stop ? m.nextStop : next.overview ? m.nextOverview : m.nextChapter;
  return { href: next.href, title: next.title, action, number: numberedPlace(chapter.bookId, locale, next.number) };
}

function EndDock({ locale, next, shown, showTools }: {
  locale: Locale; next: NonNullable<ReturnType<typeof useNextPlace>>; shown: boolean; showTools: (event: MouseEvent) => void;
}) {
  return <div className="reader-end-dock" inert={!shown}>
    <IconButton visual={null} label={chromeMessages(locale).showTools} className="reader-end-tools" onClick={showTools}><ReaderIcon name="grid" /></IconButton>
    <a className="reader-end-go" data-chapter-link="dock" href={withBasePath(next.href, process.env.NEXT_PUBLIC_BASE_PATH)} aria-label={[next.action, next.number, next.title].filter(Boolean).join(' · ')}>
      <span>{next.action}{next.number && ` · ${next.number}`}</span><span aria-hidden="true">›</span>
    </a>
  </div>;
}

function BookmarkButton({ locale, bookmarks }: { locale: Locale; bookmarks: Bookmarks }) {
  const m = chromeMessages(locale);
  const { saved, toast, toggle } = bookmarks;
  return <IconButton visual={null} className="reader-save-bookmark"
    data-reader-hint={saved ? m.removeHint : m.saveHint} label={saved ? m.remove : m.save}
    aria-pressed={saved} data-bookmark-effect={toast === 'added' || toast === 'removed' ? toast : undefined}
    onClick={toggle}><ReaderIcon name="bookmark" filled={saved} /></IconButton>;
}

function BookmarkToast({ locale, bookmarks }: { locale: Locale; bookmarks: Bookmarks }) {
  const { toast, undo, undoChange } = bookmarks;
  return <>
    {toast === 'added' && <span className="reader-bookmark-ribbon" aria-hidden="true" />}
    <div className="reader-bookmark-toast" data-visible={toast !== null}>
      <span role="status">{toast ? toastText(locale === 'zh', toast) : ''}</span>
      {(toast === 'added' || toast === 'removed') && undo &&
        <Button visual={null} onClick={undoChange}>{chromeMessages(locale).undo}</Button>}
    </div>
  </>;
}

export function ReaderChrome({ locale, layout, chapter, navigation, outline, bookInfo, continuation, mapLink, onPin, wideContents }: Props) {
  const m = chromeMessages(locale);
  const work = chapter.bookId === 'work';
  const header = useRef<HTMLElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const dockShell = useRef<HTMLDivElement>(null);
  const contentsControl = useRef<HTMLDivElement>(null);
  const settingsControl = useRef<HTMLDivElement>(null);
  const focusOnReveal = useRef(false);
  const { mobile, phone } = useReaderMedia();
  const bookmarks = useChapterBookmarks(layout, chapter, locale);
  const next = useNextPlace(chapter, locale);
  const { showNext, restoreTools } = useChapterEndDock(layout, dockShell, mobile && Boolean(next), chapter.sourceHash);
  useTouchReturnFocus(dockShell, phone);
  const { progress, collapsed, setCollapsed } = useReaderScroll({ header, layout, dock });

  // Transfer keyboard focus when the tools leave inert, before the next
  // keystroke can move to a different control.
  useLayoutEffect(() => {
    if (!focusOnReveal.current || collapsed || showNext) return;
    focusOnReveal.current = false;
    contentsControl.current?.querySelector<HTMLElement>('.reader-dock-action')?.focus({ preventScroll: true });
  }, [collapsed, showNext]);
  const { contentsMode, contentsFocus, settingsFocus } = useDockFocus({
    contentsControl, settingsControl, mobile, wide: Boolean(wideContents),
  });

  function showTools(event: MouseEvent) {
    // A keyboard activation has no click count.
    focusOnReveal.current = event.detail === 0;
    setCollapsed(false);
  }
  const folded = collapsed && !showNext;
  const progressInDock = phone && contentsMode === 'sheet' && progress > 0 && !showNext;
  return <header ref={header} className={'site-header ' + readerHeader()}>
    <div className="reader-header-books"><BooksLink prefetch={work ? false : undefined} locale={locale}>
      <ReaderIcon name="back" /><span>{getMessages(locale).books}</span>
    </BooksLink></div>
    <HeaderTitle locale={locale} chapter={chapter} />
    <div ref={dockShell} className={readerDock()} data-collapsed={folded} data-next-mode={showNext}>
      <div ref={dock} className="reading-tools reader-dock-controls" role="navigation" aria-label={m.tools} inert={collapsed || showNext}>
        <div ref={contentsControl} className="reader-contents" {...contentsFocus}>
          <ContentsControl locale={locale} mode={contentsMode} wide={wideContents} centreCurrent={!work}
            readPercent={progressInDock ? progress : undefined} mapLink={mapLink} onPin={onPin}>
            {outline && <div className="reader-outline">{outline}</div>}
            <div className="reader-book-navigation">
              <div id="reader-book-navigation">{navigation}</div>
              {bookInfo}
            </div>
            {work && <ReaderContentsLinks locale={locale} />}
          </ContentsControl>
        </div>
        <SearchControl locale={locale} bookId={chapter.bookId} dock />
        <div ref={settingsControl} {...settingsFocus}>
          <SettingsControl locale={locale} mobile={mobile} />
        </div>
        <ReaderBookmarkList locale={locale} bookmarks={bookmarks} continuation={continuation} sheet={mobile} former={chapter.former} />
      </div>
      {next && <EndDock locale={locale} next={next} shown={showNext} showTools={event => { showTools(event); restoreTools(); }} />}
      {/* One number stays mounted across both dock states. */}
      {progressInDock && <span className="reader-dock-percent" aria-hidden="true">{progress}%</span>}
      {folded && <Button visual={null} className="reader-progress-pill" aria-label={m.expandTools(progress)} onClick={showTools}>
        <span className="reader-progress-ring" aria-hidden="true" style={{ '--reader-percent': `${progress}%` } as CSSProperties} />
        {progressInDock ? progressSlot : `${progress}%`}</Button>}
    </div>
    <div className="reader-header-actions">
      {chapter.language && <ChapterLanguageSwitch locale={locale} chapter={chapter.language} />}
      <BookmarkButton locale={locale} bookmarks={bookmarks} />
    </div>
    <div className="reader-progress-track" aria-hidden="true"><div style={{ width: `${progress}%` }} /></div>
    <BookmarkToast locale={locale} bookmarks={bookmarks} />
  </header>;
}
