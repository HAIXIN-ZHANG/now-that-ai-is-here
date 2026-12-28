'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type RefObject } from 'react';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { siteSections, type SectionId } from '../../config/site-sections.ts';
import { normalizeSearch } from '../../content/search.ts';
import { quietAction } from '../../styled-system/recipes/quiet-action.js';
import { sectionLinks } from '../../styled-system/recipes/section-links.js';
import { SectionName, sectionTarget } from '../section-links.tsx';
import { Button } from '../ui/button.tsx';
import { IconButton } from '../ui/icon-button.tsx';
import { MaskIcon } from '../ui/mask-icon.tsx';
import { partNames } from './load-search.ts';
import { searchMessages } from './messages.ts';
import { markMatches, searchKey, type SearchGroup, type SearchRow } from './site-search.ts';
import type { SearchParts } from './use-search-parts.ts';

type Visit = (event: MouseEvent<HTMLAnchorElement>) => void;

const address = (href: string) => withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH);

function Marked({ text, words, whole }: { text: string; words: string; whole: boolean }) {
  return markMatches(text, words, whole).map((part, i) => part.matched ? <mark key={i}>{part.text}</mark> : part.text);
}

function actionOf({ kind }: SearchRow, m: ReturnType<typeof searchMessages>) {
  if (kind === 'chapter') return m.start;
  if (kind === 'section') return m.passage;
  return kind === 'project' ? m.project : kind === 'topic' || kind === 'book' ? m.open : m.list;
}

/** The rows that each section showed when the reader last touched them. */
type Kept = Partial<Record<SectionId, readonly string[]>>;

/** Sorts by the place in `order`, and leaves what is not there behind it, as it was. */
const after = <T,>(items: readonly T[], order: readonly string[], key: (item: T) => string) => {
  const place = (item: T) => (order.indexOf(key(item)) + 1 || order.length + 1);
  return items.toSorted((a, b) => place(a) - place(b));
};

/** The results that are shown, and one last row in a section that has more. What arrives later joins after what is kept. */
function rowsOf(groups: readonly SearchGroup[], expanded: readonly SectionId[], kept: Kept) {
  let index = 0;
  return after(groups, Object.keys(kept), group => group.section).map(({ section, rows: found }) => {
    const before = kept[section], firstRows = before?.length ?? 3, rows = after(found, before ?? [], row => row.href);
    // One more row is shown rather than announced, unless that would push down what the reader has touched.
    const all = expanded.includes(section) || rows.length <= firstRows + Number(!before);
    const start = index, shown = all ? rows : rows.slice(0, firstRows), rest = rows.length - shown.length;
    index += shown.length + Number(rest > 0);
    return { section, rows, start, shown, rest };
  });
}

function Preview({ row, words, m, visit }: { row: SearchRow; words: string; m: ReturnType<typeof searchMessages>; visit: Visit }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (box.current) box.current.scrollTop = 0; }, [row]);
  return <div ref={box} className="search-preview" aria-live="polite" aria-atomic="true">
    {row.place && <small>{row.place}</small>}
    <strong><Marked text={row.title} words={words} whole={row.whole} /></strong>
    {row.preview.map(text => <p key={text}><Marked text={text} words={words} whole={row.whole} /></p>)}
    <a href={address(row.href)} onClick={visit}>{actionOf(row, m)}</a>
  </div>;
}

/** One short sentence about what search cannot say yet, or nothing. Words count as not found only after every part has answered. */
function stateText({ failed, pending, allFailed }: SearchParts, found: boolean, words: string, locale: Locale, contents?: string) {
  const m = searchMessages(locale);
  if (pending) return found ? m.rest : m.loading;
  if (!failed.length) return found ? '' : m.none(words);
  if (allFailed) return contents ? m.failed : m.failedHere;
  const names = partNames(failed, locale);
  return found ? m.missing(names) : m.noneElsewhere(names, words);
}

/** A section above can still grow. Once the reader has touched the list, the row at hand stays at the same height on the screen. */
function useRowInPlace(listRef: RefObject<HTMLDivElement | null>, keys: readonly string[], option: (index: number) => string, chosen: number, touched: boolean) {
  const held = useRef<{ key: string; top: number }>(undefined);
  const topOf = (index: number) => {
    const row = document.getElementById(option(index)), box = listRef.current;
    return row && box ? row.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop : undefined;
  };
  function hold() {
    const from = listRef.current?.scrollTop ?? 0;
    const index = chosen >= 0 ? chosen : keys.findIndex((_, i) => (topOf(i) ?? 0) >= from), top = topOf(index);
    held.current = top === undefined ? undefined : { key: keys[index], top };
  }
  useLayoutEffect(() => {
    const before = held.current, now = before && touched ? topOf(keys.indexOf(before.key)) : undefined;
    const box = listRef.current;
    if (box && !touched) box.style.paddingBottom = '';
    if (box && before && now !== undefined && now !== before.top) {
      const from = box.scrollTop + now - before.top, end = box.lastElementChild!.getBoundingClientRect().bottom - box.getBoundingClientRect().top + box.scrollTop;
      // A short list cannot scroll that far without room below.
      box.style.paddingBottom = Math.max(0, from + box.clientHeight - end) + 'px';
      box.scrollTop = from;
    }
    hold();
  });
  return hold;
}

export type SearchWindowProps = {
  id: string; locale: Locale; input: RefObject<HTMLInputElement | null>;
  /** The section the reader is in, whose results come first. */
  section?: SectionId;
  /** The contents of the book the page belongs to, to offer when search cannot load. */
  contents?: string;
  parts: SearchParts;
  query: string; setQuery(value: string): void; close(): void; visit: Visit;
};

export function SearchWindow({ id, locale, input, section, contents, parts, query, setQuery, close, visit }: SearchWindowProps) {
  const { search, load, failed, pending, allFailed } = parts;
  const m = searchMessages(locale), list = useRef<HTMLDivElement>(null);
  // While an input method composes, the results stay those of the last finished words.
  const [words, setWords] = useState(query);
  // The key of the row that the reader chose, which stays chosen wherever it stands.
  const [chosen, setChosen] = useState<string>();
  const [kept, setKept] = useState<Kept>();
  const [expanded, setExpanded] = useState<readonly SectionId[]>([]);
  const sections = useMemo(() => siteSections(locale, section), [locale, section]);
  const asked = Boolean(normalizeSearch(words));
  const found = useMemo(() => asked ? search(words, sections.map(item => item.id)) : [], [search, asked, words, sections]);
  const groups = useMemo(() => rowsOf(found, expanded, kept ?? {}), [found, expanded, kept]);
  const total = found.reduce((sum, { rows }) => sum + rows.length, 0);
  // Nothing is said to be missing before every part has answered.
  const waiting = asked && !total && pending, links = !waiting && !total && !(asked && allFailed && contents);
  const keys = links ? sections.map(item => item.id) : groups.flatMap(({ section: key, shown, rest }) => [...shown.map(row => row.href), ...rest ? ['more-' + key] : []]);
  // The first result is chosen as it appears. A section is chosen by the reader only.
  const mine = chosen === undefined ? -1 : keys.indexOf(chosen), active = mine < 0 && total ? 0 : mine;
  const current = groups.find(({ start, shown }) => active >= start && active < start + shown.length);
  const selected = current?.shown[active - current.start];
  const option = (index: number) => `${id}-option-${index}`;

  // Words that came with the window, such as those from the shelf, need the indexes at once.
  useEffect(() => { if (asked) load(); }, [asked, load]);

  // The on-screen keyboard covers the page without making it shorter. The window ends above it, so the last result can be reached.
  useEffect(() => {
    const view = window.visualViewport, sheet = input.current?.closest('dialog');
    if (!view || !sheet) return;
    const fit = () => {
      // Zooming in with two fingers also changes these numbers, and must not change the window.
      const zoomed = view.scale > 1.01;
      sheet.style.setProperty('--search-height', zoomed ? '' : view.height + 'px');
      sheet.style.setProperty('--search-top', zoomed ? '' : view.offsetTop + 'px');
    };
    fit();
    view.addEventListener('resize', fit);
    view.addEventListener('scroll', fit);
    return () => { view.removeEventListener('resize', fit); view.removeEventListener('scroll', fit); };
  }, [input]);

  /** What the reader has touched stays in its order, with nothing put in between. */
  const keep = () => { setKept(Object.fromEntries(groups.map(({ section: key, shown }) => [key, shown.map(row => row.href)]))); };
  function choose(key: string) { setChosen(key); keep(); }

  const hold = useRowInPlace(list, keys, option, mine, Boolean(kept));

  function look(value: string) {
    setWords(value); setChosen(undefined); setKept(undefined); setExpanded([]);
    if (list.current) list.current.scrollTop = 0;
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.target !== input.current && event.key !== 'Escape') return;
    const command = searchKey(event.nativeEvent, active, keys.length);
    if (!command) return;
    event.preventDefault();
    if (command.action === 'close') return close();
    if (command.action === 'open') return document.getElementById(option(active))?.click();
    choose(keys[command.active]);
    if (command.active === 0 && list.current) list.current.scrollTop = 0;
    document.getElementById(option(command.active))?.scrollIntoView({ block: 'nearest' });
  }
  const names = Object.fromEntries(sections.map(({ id: key, name }) => [key, name]));
  const optionProps = (index: number) => ({
    id: option(index), role: 'option', tabIndex: -1, 'aria-selected': index === active, onMouseMove: () => { if (keys[index] !== chosen) choose(keys[index]); },
  } as const);

  const retry = <Button visual={null} className={quietAction()} onClick={() => { load(); input.current?.focus({ preventScroll: true }); }}>{m.retry}</Button>;
  // Below results it says what is not in them yet, where it moves nothing. Without results it stands in their place.
  const state = asked ? stateText(parts, total > 0, words.trim(), locale, contents) : '';

  return <div className="search-window" onKeyDown={onKeyDown}>
    <h2 id={`${id}-title`} className="visually-hidden">{m.name}</h2>
    <p role="status" className="visually-hidden">{total ? m.results(total) + (state && (locale === 'zh' ? '。' : '. ') + state) : state}</p>
    <div className="search-bar">
      <div className="search-field">
        <MaskIcon name="search" className="search-trigger-icon" />
        <input ref={input} type="search" role="combobox" aria-label={m.name} aria-describedby={`${id}-scope`} aria-autocomplete="list"
          aria-expanded={keys.length > 0} aria-controls={keys.length ? `${id}-list` : undefined} aria-activedescendant={active >= 0 ? option(active) : undefined}
          placeholder={m.placeholder} value={query} maxLength={160} autoComplete="off" enterKeyHint="search"
          onCompositionStart={load}
          onChange={event => {
            setQuery(event.target.value);
            if (!(event.nativeEvent as InputEvent).isComposing) look(event.target.value);
          }}
          onCompositionEnd={event => look(event.currentTarget.value)} />
        {query && <IconButton visual={null} label={m.clear} onClick={() => { setQuery(''); look(''); input.current?.focus(); }}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><circle cx="11" cy="11" r="11" /><path d="m7.4 7.4 7.2 7.2m0-7.2-7.2 7.2" /></svg>
        </IconButton>}
      </div>
      <span id={`${id}-scope`} className="search-scope">{m.scope}</span>
      <Button visual={null} className="search-close" onClick={close}>{m.close}</Button>
    </div>
    {!keys.length ? <div className="search-notice" aria-busy={waiting}>
      <p>{state}</p>
      {!waiting && contents && <div>{retry}<a href={address(contents)} onClick={visit}>{m.contents}</a></div>}
    </div> : links ? <div ref={list} className="search-ways">
      {asked && (failed.length ? <div className="search-notice"><p>{state}</p><div>{retry}</div></div> : <h3>{state}</h3>)}
      <div id={`${id}-list`} role="listbox" aria-label={m.sections} className={sectionLinks()}>{sections.map((item, index) =>
        <a key={item.id} {...optionProps(index)} {...sectionTarget(item)} onClick={visit}><SectionName section={item} /></a>)}</div>
    </div> : <div className="search-results">
      <div ref={list} id={`${id}-list`} role="listbox" aria-label={m.title} className="search-list" data-moved={chosen !== undefined || undefined}
        onPointerDown={keep} onScroll={() => { hold(); if (!kept && list.current?.scrollTop) keep(); }}>
        {groups.map(({ section: key, rows, start, shown, rest }) => <div key={key} role="group" aria-label={names[key]}>
          <p aria-hidden="true">{names[key]}</p>
          {shown.map((row, i) => <a key={row.href} {...optionProps(start + i)} href={address(row.href)} data-kind={row.kind} onClick={visit}>
            <span className="search-title"><Marked text={row.title} words={words} whole={row.whole} /></span>
            <span className="search-meta">{row.kind === 'chapter' || row.kind === 'section' ? row.meta : <Marked text={row.meta} words={words} whole={row.whole} />}</span>
            {row.excerpt && <span className="search-excerpt"><Marked text={row.excerpt} words={words} whole={row.whole} /></span>}
          </a>)}
          {rest > 0 && <Button visual={null} {...optionProps(start + shown.length)} className="search-more"
            onClick={() => { setChosen(rows[shown.length].href); setKept({ ...kept, [key]: rows.map(row => row.href) }); setExpanded([...expanded, key]); input.current?.focus({ preventScroll: true }); }}>{m.more(rest)}</Button>}
        </div>)}
      </div>
      {selected && <Preview row={selected} words={words} m={m} visit={visit} />}
    </div>}
    {total > 0 && state && <div className="search-rest"><p>{state}</p>{!pending && retry}</div>}
    <footer>
      <span className="search-keys" aria-hidden="true"><span>↑↓ {m.select}</span><span>Enter {m.open}</span></span>
      <Button visual={null} onClick={close}><span className="search-keys" aria-hidden="true">Esc </span>{m.close}</Button>
    </footer>
  </div>;
}
