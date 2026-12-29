'use client';

import { useEffect, useState, type KeyboardEvent, type MouseEvent } from 'react';
import Link from 'next/link';
import { bookCatalog, bookScope, bookShortName, readingRoot, type CatalogueId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { getMessages, type Locale } from '../../config/i18n.ts';
import { Button } from '../ui/button.tsx';

export type OutlineRow = { label: string; title: string; href: string; draft?: true };
const panelId = (id: CatalogueId) => 'outline-' + id;
const buttonId = (id: CatalogueId) => panelId(id) + '-button';

/** Shows one book's outline at a time. Closing it, or pressing Escape inside its book, returns focus to the button that opened it. */
export function useBookOutline() {
  const [shown, show] = useState<CatalogueId | null>(null);
  useEffect(() => {
    const panel = shown && document.getElementById(panelId(shown));
    // On a phone the outline can open below the window. Bring in just enough of the page to show it.
    if (!panel || panel.firstElementChild!.getBoundingClientRect().bottom <= window.innerHeight) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    panel.scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' });
  }, [shown]);
  function close(id: CatalogueId) {
    show(null);
    document.getElementById(buttonId(id))?.focus();
  }
  return {
    shown, close,
    toggle: (id: CatalogueId) => (event: MouseEvent<HTMLElement>) => {
      // Safari does not focus a button that is clicked, and Escape would then not reach this book.
      event.currentTarget.focus({ preventScroll: true });
      show(shown === id ? null : id);
    },
    closeOnEscape: (id: CatalogueId) => (event: KeyboardEvent) => { if (shown === id && event.key === 'Escape') close(id); },
  };
}

/**
 * Ends the visible part of a long outline in the middle of a line of text, so that it is plain that the list goes on.
 * Titles wrap differently in every book, width and text size, so the rows are measured. The style sheet's own height is the starting point.
 */
function cutThroughRow(list: HTMLDivElement | null) {
  if (!list) return;
  const observer = new ResizeObserver(() => {
    list.style.removeProperty('--outline-height');
    const limit = parseFloat(getComputedStyle(list).maxHeight);
    if (list.scrollHeight <= limit) return;
    const start = list.getBoundingClientRect().top - list.scrollTop;
    for (const row of list.children) {
      const { top, height: size } = row.getBoundingClientRect(), height = top - start, line = parseFloat(getComputedStyle(row).lineHeight);
      if (height + size > limit) {
        list.style.setProperty('--outline-height', height + (size - Math.floor(size / line) * line + line) / 2 + 'px');
        return;
      }
    }
  });
  for (const row of list.children) observer.observe(row);
  return () => observer.disconnect();
}

/** Without JavaScript the same place links to the book's own contents page. */
export function OutlineButton({ id, locale, open, onClick }: { id: CatalogueId; locale: Locale; open: boolean; onClick: (event: MouseEvent<HTMLElement>) => void }) {
  const label = locale === 'zh' ? '目录' : 'Contents';
  const name = label + ' · ' + bookCatalog[id].editions[locale]!.title;
  return <>
    <Button visual={null} id={buttonId(id)} aria-expanded={open} aria-controls={panelId(id)} aria-label={name} onClick={onClick}>
      {label} <span aria-hidden="true">{open ? '−' : '+'}</span>
    </Button>
    <noscript><a href={withBasePath(readingRoot(id, locale), process.env.NEXT_PUBLIC_BASE_PATH)} aria-label={name}>{label}</a></noscript>
  </>;
}

export function BookOutline({ id, locale, rows, open, onClose }: {
  id: CatalogueId; locale: Locale; rows: readonly OutlineRow[]; open: boolean; onClose: () => void;
}) {
  const zh = locale === 'zh';
  // The outline of Volumes I and II lists their parts. Any other lists every text, which the book's own line already counts.
  const parts = id === 'work' ? zh ? ' 个部分' : ' parts' : id === 'life' ? zh ? ' 辑' : ' parts' : null;
  return <div className="shelf-outline" id={panelId(id)} hidden={!open}>
    <div>
      <small>{parts ? <>{bookShortName(id, locale)} · {rows.length + parts}</> : bookScope(id, locale)}</small>
      <Button visual={null} onClick={onClose}>{zh ? '收起' : 'Close'} <span aria-hidden="true">−</span></Button>
    </div>
    <div ref={cutThroughRow}>{rows.map(row => <Link prefetch={false} href={row.href} key={row.href} data-word={row.label.length > 2 || undefined}>
      <small>{row.label}</small>{row.title}
      {row.draft && <small className="shelf-draft">{getMessages(locale).draft}</small>}
      <span aria-hidden="true">→</span>
    </Link>)}</div>
  </div>;
}
