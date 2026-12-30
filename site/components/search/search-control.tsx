'use client';

import { useCallback, useId, useRef, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { Button } from 'paperglass';
import { BareButton } from '../ui/bare-button.tsx';
import { hasEdition, inCatalogue, type BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { chapterRoot } from '../../config/reader-scope.ts';
import { bookAt, sectionAt } from '../../config/site-sections.ts';
import { searchDialog } from '../../styled-system/recipes/search-dialog.js';
import { Dialog } from '../ui/dialog.tsx';
import { MaskIcon } from '../ui/mask-icon.tsx';
import { searchMessages } from './messages.ts';
import { closeDockPanels, leaveFor, useSearchOpeners } from './search-openers.ts';
import { SearchWindow } from './search-window.tsx';
import { useSearchParts } from './use-search-parts.ts';

type SearchProps = { bookId?: BookId; locale: Locale; /** In the reader's toolbar, not in the header of a page. */ dock?: boolean };

/** The search button of a page and the one window it opens. */
export function SearchControl({ bookId = 'work', locale, dock = false }: SearchProps) {
  // The words, a pending request and its results belong to this edition only.
  return <EditionSearch key={bookId + locale} locale={locale} bookId={bookId} dock={dock} />;
}

function EditionSearch({ locale, bookId, dock }: Required<SearchProps>) {
  const m = searchMessages(locale), id = useId(), browse = chapterRoot({ bookId, locale });
  const dialog = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false), [query, setQuery] = useState('');
  // A page outside the books says nothing of a book, so its address decides. Only a shelf book is known by its page alone.
  const catalogued = open ? bookAt(window.location.pathname) : undefined;
  const book = !inCatalogue(bookId) ? bookId : catalogued && hasEdition(catalogued, locale) ? catalogued : undefined;
  const parts = useSearchParts(locale, book);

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
  const trigger = {
    'aria-label': m.name, 'aria-haspopup': 'dialog', 'aria-controls': id,
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      // WebKit can leave pointer focus on <main>. Give the native dialog its real return target.
      event.currentTarget.focus({ preventScroll: true });
      show();
    },
    children: <><MaskIcon name="search" className="search-trigger-icon" /><span className="search-trigger-label">{m.title}</span></>,
  } as const;
  return <>
    {dock ? <BareButton className="search-trigger reader-dock-action" {...trigger} /> : <Button variant="plain" className="search-trigger" {...trigger} />}
    <Dialog ref={dialog} id={id} className={searchDialog()} aria-labelledby={`${id}-title`} onClose={onClose}>
      {open && <SearchWindow id={id} locale={locale} input={input} section={sectionAt(window.location.pathname)} contents={book && chapterRoot({ bookId: book, locale })}
        parts={parts} query={query} setQuery={setQuery} close={() => dialog.current?.close()} visit={visit} />}
    </Dialog>
  </>;
}
