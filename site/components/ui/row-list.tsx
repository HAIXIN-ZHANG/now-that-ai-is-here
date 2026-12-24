import Link from 'next/link';
import type { ReactNode } from 'react';
import { rowList } from '../../styled-system/recipes/row-list.js';

/** Numbered from start, or a plain list without it. */
export function RowList({ start, className, children }: { start?: number; className?: string; children: ReactNode }) {
  const classes = className ? rowList() + ' ' + className : rowList();
  return start === undefined ? <ul className={classes}>{children}</ul> : <ol className={classes} start={start}>{children}</ol>;
}

/** Without a link the row stays readable but leads nowhere. The end control is never part of the link. */
export function Row({ number, title, note, meta, href, end }: {
  number: number; title: string; note?: string; meta?: ReactNode; href?: string; end?: ReactNode;
}) {
  const content = <>
    <small className="row-number" aria-hidden="true">{number}</small>
    <span className="row-title">{title}{note && <small>{note}</small>}</span>
    {meta && <small className="row-meta">{meta}</small>}
  </>;
  return <li>{href ? <Link prefetch={false} className="row" href={href}>{content}</Link> : <div className="row">{content}</div>}{end}</li>;
}

/** Folds away a few links, or with rows a numbered list of its own inside the same card. */
export function FoldRow({ title, note, more, less, open, rows, empty, children }: {
  title: string; note?: string; more: string; less: string; open?: boolean; rows?: boolean; empty?: boolean; children: ReactNode;
}) {
  return <li><details className={rows ? 'fold-rows' : undefined} data-empty={empty || undefined} open={open}>
    <summary><span>{title}{note && <small>{note}</small>}</span><small className="fold-more">{more}</small><small className="fold-less">{less}</small></summary>
    <div>{children}</div>
  </details></li>;
}

/** A name with one or more links at the end of its row. */
export function LinksRow({ title, children }: { title: string; children: ReactNode }) {
  return <li><div className="row-links"><span>{title}</span><span>{children}</span></div></li>;
}
