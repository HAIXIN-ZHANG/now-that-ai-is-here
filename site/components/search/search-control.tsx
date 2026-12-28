'use client';

import { useCallback, useId, useRef, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import type { BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { chapterRoot } from '../../config/reader-scope.ts';
import { sectionAt } from '../../config/site-sections.ts';
import { searchDialog } from '../../styled-system/recipes/search-dialog.js';
import { Button } from '../ui/button.tsx';
import { Dialog } from '../ui/dialog.tsx';
import { MaskIcon } from '../ui/mask-icon.tsx';
import { loadSearch } from './load-search.ts';
import { searchMessages } from './messages.ts';
import { closeDockPanels, leaveFor, useSearchOpeners } from './search-openers.ts';
import { SearchWindow, type SearchStatus } from './search-window.tsx';
import type { SiteSearch } from './site-search.ts';

type SearchProps = { bookId?: BookId; locale: Locale; /** In the reader's toolbar, not in the header of a page. */ dock?: boolean };

/** The search button of a page and the one window it opens. */
export function SearchControl({ bookId = 'work', locale, dock = false }: SearchProps) {
  // The words, a pending request and its results belong to this edition only.
  return <EditionSearch key={bookId + locale} locale={locale} bookId={bookId} dock={dock} />;
}

function EditionSearch({ locale, bookId, dock }: Required<SearchProps>) {
  const m = searchMessages(locale), id = useId(), browse = chapterRoot({ bookId, locale });
  const dialog = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null), requested = useRef(false);
  const [open, setOpen] = useState(false), [query, setQuery] = useState('');
  const [search, setSearch] = useState<SiteSearch>(), [status, setStatus] = useState<SearchStatus>('idle');

  const load = useCallback(() => {
    if (requested.current) return;
    requested.current = true;
    setStatus('loading');
    loadSearch(bookId, locale).then(ready => { setSearch(() => ready); setStatus('ready'); },
      () => { requested.current = false; setStatus('failed'); });
  }, [bookId, locale]);

  const show = useCallback((words?: string) => {
    if (!dialog.current || dialog.current.open) return;
    returnFocus.current = closeDockPanels(dialog.current.previousElementSibling as HTMLElement | null);
    // A phone shows its keyboard only when the field takes focus inside the tap itself.
    flushSync(() => { setOpen(true); if (words !== undefined) setQuery(words); });
    dialog.current.showModal();
    input.current?.focus({ preventScroll: true });
    // The words stay for another look, and typing replaces them.
    input.current?.select();
  }, []);
  const hasVisibleTrigger = useCallback(() => Boolean(dialog.current?.previousElementSibling?.getClientRects().length), []);
  useSearchOpeners({ dock, locale, browse, query, open, hasVisibleTrigger, show });

  function visit(event: MouseEvent<HTMLAnchorElement>) {
    // A new tab leaves this page and its search as they are.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    leaveFor(event.currentTarget.href);
    // The place that opens takes the focus.
    returnFocus.current = null;
    dialog.current?.close();
  }
  function onClose() {
    // A delayed close event must not undo the next opening.
    if (dialog.current?.open) return;
    setOpen(false);
    if (document.activeElement === document.body && returnFocus.current?.isConnected &&
        returnFocus.current.getClientRects().length) returnFocus.current.focus({ preventScroll: true });
  }
  return <>
    <Button visual={null} className={dock ? 'search-trigger reader-dock-action' : 'search-trigger'} aria-label={m.name} aria-haspopup="dialog" aria-controls={id}
      onClick={event => {
        // WebKit can leave pointer focus on <main>. Give the native dialog its real return target.
        event.currentTarget.focus({ preventScroll: true });
        show();
      }}>
      <MaskIcon name="search" className="search-trigger-icon" />
      <span className="search-trigger-label">{m.title}</span>
    </Button>
    <Dialog ref={dialog} id={id} className={searchDialog()} aria-labelledby={`${id}-title`} onClose={onClose}>
      {open && <SearchWindow id={id} locale={locale} input={input} section={sectionAt(window.location.pathname)} browse={browse}
        search={search} status={status} load={load} query={query} setQuery={setQuery} close={() => dialog.current?.close()} visit={visit} />}
    </Dialog>
  </>;
}
