import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { filterOptions, type ShelfFilter, type ShelfList, type ShelfOrder } from '../../content/shelf-list.ts';
import { shelfAnswer, shelfStatus } from '../../content/shelf-text.ts';
import { useSheetDrag } from '../reading/reader-sheet.tsx';
import { Button } from '../ui/button.tsx';
import { Dialog } from '../ui/dialog.tsx';
import { dismissDetails } from '../ui/dismiss-details.ts';
import { followLight } from '../ui/follow-light.ts';
import { IconButton } from '../ui/icon-button.tsx';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { shelfSheet } from '../../styled-system/recipes/shelf-sheet.js';

type Menu = 'status' | 'tag' | 'language';
type Option = { id: string; name: string; books?: number };
const menus: readonly Menu[] = ['status', 'tag', 'language'];
const menuNames = { status: '状态', tag: '题材', language: '语言' } as const;
const languageNames: Record<Locale, string> = { zh: '中文', en: 'English' };

function nameOf(list: ShelfList, kind: keyof ShelfFilter, id: string) {
  if (kind === 'status') return shelfStatus.zh[id as keyof typeof shelfStatus.zh];
  if (kind === 'language') return languageNames[id as Locale];
  return (kind === 'tag' ? list.tags : kind === 'series' ? list.series : list.categories)[id];
}

const chevron = <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path d="m5.5 7.3 3.5 3.5 3.5-3.5" /></svg>;
const cross = <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="m4.5 4.5 7 7m0-7-7 7" /></svg>;

/** One choice out of a few, side by side. */
export function Segments({ label, options, chosen, choose }: { label: string; options: readonly Option[]; chosen?: string; choose: (id?: string) => void }) {
  return <div className="shelf-segments" role="group" aria-label={label}>
    {[{ id: undefined, name: '全部' }, ...options].map(({ id, name }) =>
      <Button key={name} visual={null} aria-pressed={id === chosen} onClick={() => { if (id !== chosen) choose(id); }}>{name}</Button>)}
  </div>;
}

/** A list below its own word. Choosing closes it, and so do Escape, a press elsewhere and moving on with the keyboard. */
function ChoiceMenu({ label, word, end, options, chosen, choose }: {
  label: string; word: string; end?: boolean; options: readonly { id?: string; name: string; books?: number }[]; chosen?: string; choose: (id?: string) => void;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => dismissDetails(menu.current!), []);
  function close() {
    menu.current!.open = false;
    menu.current!.querySelector('summary')!.focus({ preventScroll: true });
  }
  return <details ref={menu} className="shelf-menu" data-end={end || undefined} data-chosen={end && chosen ? true : undefined}
    onKeyDown={event => {
      if (event.key === 'Escape' && menu.current!.open) { event.preventDefault(); close(); }
      // Only the Tab key counts as leaving. Safari does not focus a pressed button, so a rule on focus alone would close the list before its click.
      if (event.key === 'Tab') requestAnimationFrame(() => { if (menu.current && !menu.current.contains(document.activeElement)) menu.current.open = false; });
    }}>
    <summary><span className="visually-hidden">{end ? '' : label + '：'}</span>{word}{chevron}</summary>
    <ul aria-label={label}>{options.map(({ id, name, books }) => <li key={name}>
      <Button visual={null} aria-pressed={id === chosen} onClick={() => { close(); if (id !== chosen) choose(id); }}>
        <span>{name}</span>{books !== undefined && <small>{books}<span className="visually-hidden"> 本</span></small>}
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7" /></svg>
      </Button>
    </li>)}</ul>
  </details>;
}

const orderNames: Record<ShelfOrder, string> = { updated: '最近更新', newest: '最新上架' };
export function OrderMenu({ orders, order, choose }: { orders: readonly ShelfOrder[]; order: ShelfOrder; choose: (order: ShelfOrder) => void }) {
  if (!orders.length) return null;
  return <ChoiceMenu label="排序" word={orderNames[order]} chosen={order} choose={id => choose(id as ShelfOrder)}
    options={orders.map(id => ({ id, name: orderNames[id] }))} />;
}

/** Every chosen condition as a word that a press takes away. The kind of book is chosen above and shows there. */
export function ChosenFilters({ list, filter, choose, clear }: { list: ShelfList; filter: ShelfFilter; choose: (filter: ShelfFilter) => void; clear: () => void }) {
  const chosen = (['status', 'tag', 'language', 'series'] as const).flatMap(kind => filter[kind] ? [{ kind, name: nameOf(list, kind, filter[kind]) }] : []);
  if (!chosen.length) return null;
  return <div className="shelf-chosen">
    {chosen.map(({ kind, name }) => <Button key={kind} visual={null} className="shelf-chip" onClick={() => choose({ ...filter, [kind]: undefined })}>
      <span><span className="visually-hidden">取消筛选：</span>{name}{cross}</span>
    </Button>)}
    {(chosen.length > 1 || filter.category) && <Button visual={null} className="shelf-text-button" onClick={clear}>全部清空</Button>}
  </div>;
}

type FilterProps = { list: ShelfList; filter: ShelfFilter; query: string; choose: (filter: ShelfFilter) => void };

/** The three menus of a wide screen. A phone gets the same choices in a sheet. */
export function FilterMenus({ list, filter, query, choose }: FilterProps) {
  const offered = filterOptions(list, filter, query);
  return <div className="shelf-menus">{menus.map(kind => {
    const options = offered[kind].map(({ id, books }) => ({ id, books, name: nameOf(list, kind, id) }));
    if (!options.length) return null;
    const chosen = filter[kind];
    return <ChoiceMenu key={kind} end label={menuNames[kind]} word={menuNames[kind] + (chosen ? '：' + nameOf(list, kind, chosen) : '')} chosen={chosen}
      options={[{ name: '全部' }, ...options]} choose={id => choose({ ...filter, [kind]: id })} />;
  })}</div>;
}

function Topics({ options, chosen, choose }: { options: readonly Option[]; chosen?: string; choose: (id?: string) => void }) {
  return <div className="shelf-topics" role="group" aria-label={menuNames.tag}>
    {[{ id: undefined, name: '全部' }, ...options].map(({ id, name }) =>
      <Button key={name} visual={null} aria-pressed={id === chosen} onClick={() => choose(id)}>{name}</Button>)}
  </div>;
}

/** Holds the choices back until the reader asks for the books. Closing it in any other way drops them. */
export function FilterSheet({ list, filter, query, choose }: FilterProps) {
  const sheet = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState<ShelfFilter | null>(null);
  const wanted = pending ?? filter;
  const { handle, resetDrag } = useSheetDrag(move);
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function move(open: boolean) {
    const dialog = sheet.current!;
    const from = dialog.open ? getComputedStyle(dialog).transform : 'translateY(100%)';
    dialog.style.transform = '';
    dialog.dataset.closing = String(!open);
    if (open && !dialog.open) dialog.showModal();
    if (calm()) { if (!open) dialog.close(); return; }
    const motion = dialog.animate([{ transform: from }, { transform: open ? 'none' : 'translateY(100%)' }],
      { duration: open ? 380 : 260, easing: open ? 'cubic-bezier(.22,.82,.24,1)' : 'cubic-bezier(.32,.72,0,1)' });
    if (!open) motion.onfinish = () => dialog.close();
  }
  // A phone that is turned gets the menus, so the sheet must not stay above them.
  useEffect(() => {
    const wide = matchMedia('(min-width: 768px)');
    const leave = () => { if (wide.matches) sheet.current?.close(); };
    wide.addEventListener('change', leave);
    return () => wide.removeEventListener('change', leave);
  }, []);

  const offered = filterOptions(list, wanted, query);
  const part = (kind: Menu, control: (options: Option[]) => ReactNode) => {
    const options = offered[kind].map(({ id, books }) => ({ id, books, name: nameOf(list, kind, id) }));
    return !!options.length && <div className="shelf-sheet-part"><small aria-hidden="true">{menuNames[kind]}</small>{control(options)}</div>;
  };
  const segments = (kind: Menu) => part(kind, options =>
    <Segments label={menuNames[kind]} options={options} chosen={wanted[kind]} choose={id => setPending({ ...wanted, [kind]: id })} />);
  const active = menus.some(kind => filter[kind]) || filter.series;
  return <div className="shelf-sheet-control">
    <Button visual={null} className="shelf-chip" data-chosen={active ? true : undefined} aria-haspopup="dialog" onClick={() => { setPending(filter); move(true); }}>
      <span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M2 4.5h12M4 8h8M6 11.5h4" /></svg>筛选</span>
    </Button>
    <Dialog ref={sheet} className={shelfSheet()} aria-labelledby="shelf-sheet-title" onDismiss={() => move(false)}
      onClose={() => { resetDrag(); sheet.current!.style.transform = ''; setPending(null); }}>
      {handle}
      <div className="shelf-sheet-opening">
        <h2 id="shelf-sheet-title">筛选</h2>
        <IconButton visual={null} label="关闭" onClick={() => move(false)}><span>{cross}</span></IconButton>
      </div>
      <div className="shelf-sheet-body">
        {segments('status')}
        {part('tag', options => <Topics options={options} chosen={wanted.tag} choose={id => setPending({ ...wanted, tag: id })} />)}
        {segments('language')}
      </div>
      <div className="shelf-sheet-actions">
        <Button visual={null} className="shelf-text-button" onClick={() => setPending({ category: filter.category })}>清空</Button>
        <Button visual={null} className={primaryAction()} onPointerMove={followLight} onClick={() => { move(false); choose(wanted); }}>
          看 {shelfAnswer(list, { filter: wanted, query, order: 'updated' }).found.length} 本
        </Button>
      </div>
    </Dialog>
  </div>;
}
