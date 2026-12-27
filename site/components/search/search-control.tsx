'use client';

import { useCallback, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { KeyboardEvent, MouseEvent } from 'react';
import type { Locale } from '../../config/i18n.ts';
import type { SearchEntry } from '../../content/search.ts';
import type { BookId } from '../../config/books.ts';
import { chapterRoot } from '../../config/reader-scope.ts';
import { searchEntries, groupSearchMatches } from '../../content/search.ts';
import { Button } from '../ui/button.tsx';
import { Dialog } from '../ui/dialog.tsx';
import { MaskIcon } from '../ui/mask-icon.tsx';
import { followChapterResult } from './chapter-navigation.ts';
import { searchMessages } from './messages.ts';
import { DesktopPalette, type PaletteIndex } from './desktop-palette.tsx';
import { keepReaderSearchOpen } from './reader-search-navigation.ts';
import { closeDockPanels, useSearchOpeners } from './search-openers.ts';
import { SearchResults } from './search-results.tsx';
import { searchSummary } from './search-summary.ts';
import { useSearchIndex } from './use-search-index.ts';
import { searchDialog } from '../../styled-system/recipes/search-dialog.js';

type SearchProps = { bookId?: BookId; locale: Locale; dock?: boolean; landing?: boolean; series?: boolean };

export function SearchControl({ bookId = 'work', locale, dock = false, landing = false, series = false }: SearchProps) {
  // A pending fetch, query and results belong to this edition only.
  return <EditionSearch key={bookId + locale} locale={locale} bookId={bookId} dock={dock} landing={landing} series={series} />;
}

function SearchTrigger({ id, dock, landing, locale, title, onOpen }: {
  id: string; dock: boolean; landing: boolean; locale: Locale; title: string; onOpen: () => void;
}) {
  return <Button visual={dock || landing ? null : 'search'} className={dock ? 'search-trigger reader-dock-action' : 'search-trigger'} aria-label={title} aria-haspopup="dialog" aria-controls={id}
    onClick={event => {
      // WebKit can leave pointer focus on <main>. Give the native dialog its real return target.
      event.currentTarget.focus({ preventScroll: true });
      onOpen();
    }}>
    <MaskIcon name="search" className="search-trigger-icon" />
    <span className="search-trigger-label">{dock ? (locale === 'zh' ? '搜索' : 'Search') : title}</span>
    {!dock && <kbd aria-hidden="true">⌘ / Ctrl K</kbd>}
  </Button>;
}

function EditionSearch({ locale, bookId, dock, landing, series }: Required<SearchProps>) {
  const [palette, setPalette] = useState(false);
  // Keep only a successful lookup on this keyed edition. Closing the palette
  // still disposes its pending request, query, results and retry state.
  const [paletteIndex, setPaletteIndex] = useState<PaletteIndex>();
  const m = searchMessages(locale, bookId), id = useId();
  const { index, status, load: loadIndex, trial } = useSearchIndex(locale, bookId);
  const scope = bookId !== 'work' ? m.scope : trial ? '搜索范围：第一册中文修订版' : locale === 'en' ? 'Search scope: full English texts in this edition' : m.scope;
  const browse = chapterRoot({ bookId, locale });
  const dialog = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null), results = useRef<HTMLOListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null), chapterNavigation = useRef<(() => void) | null>(null);
  const [query, setQuery] = useState(''), [composing, setComposing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const open = useCallback((acrossBooks = false) => {
    if (!dialog.current || dialog.current.open) return;
    setPalette(acrossBooks);
    // Returning to the same query does not fire an input change.
    setExpanded(false);
    returnFocus.current = closeDockPanels(dialog.current.previousElementSibling as HTMLElement | null);
    dialog.current.showModal(); input.current?.focus({ preventScroll: true });
    if (!acrossBooks && status === 'idle') void loadIndex();
  }, [loadIndex, status]);
  const openWith = useCallback((term: string, acrossBooks = false) => {
    setExpanded(false);
    setQuery(term);
    open(acrossBooks);
  }, [open]);
  const hasVisibleTrigger = useCallback(() => Boolean(dialog.current?.previousElementSibling?.getClientRects().length), []);
  useSearchOpeners({ dock, series, locale, browse, hasVisibleTrigger, open, openWith });

  const matches = useMemo(() => index && !composing ? searchEntries(index, query, locale, bookId) : [], [index, query, locale, bookId, composing]);
  const groups = groupSearchMatches(matches);
  const preview = groups.slice(0, 10).map(group => group[0]);
  const visible = expanded ? matches : preview;
  const canExpand = !expanded && matches.length > preview.length;
  const { headline, searching, emptyCorpus, noResults, missingEnglishText, englishCoverage } = searchSummary({
    locale, bookId, trial, status, index, query, composing, matchCount: matches.length,
  });
  function expandResults(after?: string) {
    const previous = new Set(preview.map(match => match.href));
    const start = after ? matches.findIndex(match => match.href === after) + 1 : 0;
    const next = matches.findIndex((match, i) => i >= start && !previous.has(match.href));
    const firstNew = matches.findIndex(match => !previous.has(match.href));
    setExpanded(true);
    requestAnimationFrame(() => {
      if (dialog.current?.open) results.current?.querySelectorAll('a')[next >= 0 ? next : firstNew]?.focus();
    });
  }
  function closeForNavigation() {
    // Native result anchors assign destination focus after the dialog's immediate restoration.
    returnFocus.current = null;
    chapterNavigation.current?.();
    dialog.current?.close();
  }
  function navigateChapter(event: MouseEvent<HTMLAnchorElement>, entry: SearchEntry) {
    closeForNavigation();
    followChapterResult(event, entry.chapterId, chapterNavigation);
  }
  function moveThroughResults(event: KeyboardEvent) {
    if (palette) return;
    if (composing || event.nativeEvent.isComposing || event.keyCode === 229) {
      if (event.key === 'Escape') event.preventDefault();
      return;
    }
    // Search inputs may consume Escape to clear text before the dialog sees a cancel event.
    if (event.key === 'Escape') { event.preventDefault(); dialog.current?.close(); return; }
    const links = [...(results.current?.querySelectorAll<HTMLAnchorElement>('a') || [])];
    const active = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === 'ArrowDown' && links.length && (event.target === input.current || active >= 0)) {
      event.preventDefault();
      if (canExpand && active === links.length - 1) expandResults(visible[active].href);
      else links[Math.min(active + 1, links.length - 1)].focus();
    } else if (event.key === 'ArrowUp' && active >= 0) {
      event.preventDefault(); if (active === 0) input.current?.focus(); else links[active - 1].focus();
    } else if (event.key === 'Enter' && event.target === input.current && links.length) {
      event.preventDefault(); links[0].click();
    }
  }
  function restoreFocus() {
    if (!dialog.current?.open) setPalette(false);
    // A delayed close event must not undo the next keyboard action.
    if (document.activeElement === document.body && returnFocus.current?.isConnected &&
        returnFocus.current.getClientRects().length) returnFocus.current.focus({ preventScroll: true });
  }
  return <>
    <SearchTrigger id={id} dock={dock} landing={landing} locale={locale} title={m.title} onOpen={() => {
      keepReaderSearchOpen(window.location.href, query);
      open(series);
    }} />
    <Dialog ref={dialog} id={id} className={searchDialog()} aria-labelledby={`${id}-title`} aria-describedby={`${id}-scope`} data-reader-search
      onCancel={event => { if (composing) event.preventDefault(); }}
      onClose={restoreFocus} onKeyDown={moveThroughResults}>
      <h2 id={`${id}-title`} className="visually-hidden">{m.title}</h2>
      {palette ? <DesktopPalette index={paletteIndex} onReady={setPaletteIndex} locale={locale} id={id} initial={query} close={() => dialog.current?.close()} visit={closeForNavigation}
        collapse={value => {
          setQuery(value);
          setPalette(false);
          if (status === 'idle') void loadIndex();
          requestAnimationFrame(() => input.current?.focus());
        }} /> : <>
      <div className="search-toolbar">
        <label className="visually-hidden" htmlFor={`${id}-input`}>{m.title}</label>
        <div className="search-field">
          <MaskIcon name="search" className="search-trigger-icon" />
          <input ref={input} id={`${id}-input`} type="search" value={query} maxLength={160} autoComplete="off" placeholder={m.placeholder}
            onChange={event => { setExpanded(false); setQuery(event.target.value); }} onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)} />
          {query && <Button visual={null} className="search-clear" aria-label={m.clear} onClick={() => {
            setExpanded(false); setQuery(''); input.current?.focus();
          }}>×</Button>}
        </div>
        <Button visual={null} className="search-close" onClick={() => dialog.current?.close()}>{m.close}</Button>
      </div>
      <section className="search-feedback" aria-busy={status === 'loading'} data-empty={emptyCorpus || noResults || undefined}>
        <p className="search-status" role="status">{headline}</p>
        {missingEnglishText && <p>Chapter {missingEnglishText.number} is not available in full in English.</p>}
        {status === 'error' ? <><p>{m.retryHint}</p><Button visual="quiet" onClick={() => void loadIndex()}>{m.retry}</Button>{' '}
          <Link href={browse} onClick={closeForNavigation}>{m.browse}</Link></>
          : emptyCorpus || noResults ? <>
            {englishCoverage && <p>English search covers {englishCoverage}.</p>}
            {noResults && !emptyCorpus && !missingEnglishText && <p>{m.fewer}</p>}
            <Link href={browse} onClick={closeForNavigation}>{locale === 'en' ? 'Open contents' : m.browse}</Link>
          </> : status !== 'loading' && !searching ? <p>{m.hint}</p> : null}
        {status === 'ready' && !!matches.length && <SearchResults list={results} edition={{ locale, bookId, trial }} results={visible} query={query}
          sectionCounts={expanded ? undefined : groups.map(group => group.filter(hit => hit.kind === 'section').length)}
          onChapter={navigateChapter} onSection={closeForNavigation} />}
        {canExpand && <Button visual="quiet" className="search-show-more" onClick={() => expandResults()}>
          {locale === 'zh' ? `展开全部 ${matches.length} 条匹配` : `Show all ${matches.length} matches`}
        </Button>}
      </section>
      <footer className="search-palette-footer">
        <span aria-hidden="true">{locale === 'zh' ? '↑↓ 选择 · 回车打开 · Esc 关闭' : '↑↓ Select · Enter to open · Esc to close'}</span>
        <Button visual="quiet" className="search-across" onClick={() => setPalette(true)}>
          {locale === 'zh' ? '跨书搜索' : 'Search all books'} · ⌘ / Ctrl K
        </Button>
        <span className="search-scope"  id={`${id}-scope`}>{scope}</span>
      </footer>
      </>}
    </Dialog>
  </>;
}
