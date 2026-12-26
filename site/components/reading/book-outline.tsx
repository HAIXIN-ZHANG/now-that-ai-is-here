'use client';

import { useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { bookShortName, readingRoot, type BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { Button } from '../ui/button.tsx';

export type OutlineRow = { label: string; title: string; href: string; draft?: true };
const panelId = (id: BookId) => 'outline-' + id;
const buttonId = (id: BookId) => panelId(id) + '-button';

/** Shows one book's outline at a time. Closing it, or pressing Escape inside its book, returns focus to the button that opened it. */
export function useBookOutline() {
  const [shown, show] = useState<BookId | null>(null);
  function close(id: BookId) {
    show(null);
    document.getElementById(buttonId(id))?.focus();
  }
  return {
    shown, close,
    toggle: (id: BookId) => show(shown === id ? null : id),
    closeOnEscape: (id: BookId) => (event: KeyboardEvent) => { if (shown === id && event.key === 'Escape') close(id); },
  };
}

/** Without JavaScript the same place links to the book's own contents page. */
export function OutlineButton({ id, locale, open, onClick }: { id: BookId; locale: Locale; open: boolean; onClick: () => void }) {
  const label = locale === 'zh' ? '目录' : 'Contents';
  return <>
    <Button visual={null} id={buttonId(id)} aria-expanded={open} aria-controls={panelId(id)} onClick={onClick}>
      {label} <span aria-hidden="true">{open ? '−' : '+'}</span>
    </Button>
    <noscript><a href={withBasePath(readingRoot(id, locale), process.env.NEXT_PUBLIC_BASE_PATH)}>{label}</a></noscript>
  </>;
}

export function BookOutline({ id, locale, rows, open, onClose }: {
  id: BookId; locale: Locale; rows: readonly OutlineRow[]; open: boolean; onClose: () => void;
}) {
  const zh = locale === 'zh';
  return <div className="shelf-outline" id={panelId(id)} hidden={!open}>
    <div>
      <small>{bookShortName(id, locale)} · {id === 'guide' ? '序、19 章与尾声' : rows.length + (zh ? id === 'work' ? ' 个部分' : ' 辑' : ' parts')}</small>
      <Button visual={null} onClick={onClose}>{zh ? '收起' : 'Close'} <span aria-hidden="true">−</span></Button>
    </div>
    <div>{rows.map(row => <Link prefetch={false} href={row.href} key={row.href}>
      <small>{row.label}</small>{row.title}
      {row.draft && <small className="shelf-draft">初稿</small>}
      <span aria-hidden="true">→</span>
    </Link>)}</div>
  </div>;
}
