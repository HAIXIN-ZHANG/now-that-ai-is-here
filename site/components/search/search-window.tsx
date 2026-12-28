'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type RefObject } from 'react';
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
import { searchMessages } from './messages.ts';
import { markMatches, searchKey, type SearchGroup, type SearchRow, type SiteSearch } from './site-search.ts';

export type SearchStatus = 'idle' | 'loading' | 'ready' | 'failed';
type Visit = (event: MouseEvent<HTMLAnchorElement>) => void;

/** A section starts with this many results, so that the others stay in sight. One more is shown rather than announced. */
const firstRows = 3;
const address = (href: string) => withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH);

function Marked({ text, words, whole }: { text: string; words: string; whole: boolean }) {
  return markMatches(text, words, whole).map((part, i) => part.matched ? <mark key={i}>{part.text}</mark> : part.text);
}

function actionOf({ kind }: SearchRow, m: ReturnType<typeof searchMessages>) {
  if (kind === 'chapter') return m.start;
  if (kind === 'section') return m.passage;
  return kind === 'project' ? m.project : kind === 'topic' || kind === 'book' ? m.open : m.list;
}

/** The results that are shown, and one last row in a section that has more. */
function rowsOf(groups: readonly SearchGroup[], expanded: readonly SectionId[]) {
  let index = 0;
  return groups.map(({ section, rows }) => {
    const all = expanded.includes(section) || rows.length <= firstRows + 1;
    const start = index, shown = all ? rows : rows.slice(0, firstRows), rest = rows.length - shown.length;
    index += shown.length + Number(rest > 0);
    return { section, start, shown, rest };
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

export type SearchWindowProps = {
  id: string; locale: Locale; input: RefObject<HTMLInputElement | null>;
  /** The section the reader is in, whose results come first. */
  section?: SectionId;
  /** The contents to offer when search cannot load. */
  browse: string;
  search?: SiteSearch; status: SearchStatus; load(): void;
  query: string; setQuery(value: string): void; close(): void; visit: Visit;
};

export function SearchWindow({ id, locale, input, section, browse, search, status, load, query, setQuery, close, visit }: SearchWindowProps) {
  const m = searchMessages(locale), list = useRef<HTMLDivElement>(null);
  // While an input method composes, the results stay those of the last finished words.
  const [words, setWords] = useState(query);
  const [chosen, choose] = useState<number>();
  const [expanded, setExpanded] = useState<readonly SectionId[]>([]);
  const sections = useMemo(() => siteSections(locale, section), [locale, section]);
  const asked = Boolean(normalizeSearch(words));
  const found = useMemo(() => search && asked ? search(words, sections.map(item => item.id)) : undefined, [search, asked, words, sections]);
  const groups = useMemo(() => rowsOf(found ?? [], expanded), [found, expanded]);
  const last = groups.at(-1), count = last ? last.start + last.shown.length + Number(last.rest > 0) : 0;
  const total = found?.reduce((sum, { rows }) => sum + rows.length, 0) ?? 0;
  const waiting = asked && !search, failed = waiting && status === 'failed';
  const links = !waiting && !count;
  // The first result is chosen as it appears. A section is chosen by the reader only.
  const active = Math.min(chosen ?? (count ? 0 : -1), (links ? sections.length : count) - 1);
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

  function look(value: string) {
    setWords(value); choose(undefined); setExpanded([]);
    if (list.current) list.current.scrollTop = 0;
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.target !== input.current && event.key !== 'Escape') return;
    const command = searchKey(event.nativeEvent, active, waiting ? 0 : links ? sections.length : count);
    if (!command) return;
    event.preventDefault();
    if (command.action === 'close') return close();
    if (command.action === 'open') return document.getElementById(option(active))?.click();
    choose(command.active);
    if (command.active === 0 && list.current) list.current.scrollTop = 0;
    document.getElementById(option(command.active))?.scrollIntoView({ block: 'nearest' });
  }
  const names = Object.fromEntries(sections.map(({ id: key, name }) => [key, name]));
  const optionProps = (index: number) => ({
    id: option(index), role: 'option', tabIndex: -1, 'aria-selected': index === active, onMouseMove: () => { if (index !== active) choose(index); },
  } as const);

  return <div className="search-window" onKeyDown={onKeyDown}>
    <h2 id={`${id}-title`} className="visually-hidden">{m.name}</h2>
    <p role="status" className="visually-hidden">{failed ? m.failed : waiting ? m.loading : !asked ? '' : total ? m.results(total) : m.none(words.trim())}</p>
    <div className="search-bar">
      <div className="search-field">
        <MaskIcon name="search" className="search-trigger-icon" />
        <input ref={input} type="search" role="combobox" aria-label={m.name} aria-describedby={`${id}-scope`} aria-autocomplete="list"
          aria-expanded={!waiting} aria-controls={waiting ? undefined : `${id}-list`} aria-activedescendant={!waiting && active >= 0 ? option(active) : undefined}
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
    {waiting ? <div className="search-notice" aria-busy={!failed}>
      <p>{failed ? m.failed : m.loading}</p>
      {failed && <div>
        <Button visual={null} className={quietAction()} onClick={() => { load(); input.current?.focus({ preventScroll: true }); }}>{m.retry}</Button>
        <a href={address(browse)} onClick={visit}>{m.contents}</a>
      </div>}
    </div> : links ? <div ref={list} className="search-ways">
      {asked && <h3>{m.none(words.trim())}</h3>}
      <div id={`${id}-list`} role="listbox" aria-label={m.sections} className={sectionLinks()}>{sections.map((item, index) =>
        <a key={item.id} {...optionProps(index)} {...sectionTarget(item)} onClick={visit}><SectionName section={item} /></a>)}</div>
    </div> : <div className="search-results">
      <div ref={list} id={`${id}-list`} role="listbox" aria-label={m.title} className="search-list" data-moved={chosen !== undefined || undefined}>
        {groups.map(({ section: key, start, shown, rest }) => <div key={key} role="group" aria-label={names[key]}>
          <p aria-hidden="true">{names[key]}</p>
          {shown.map((row, i) => <a key={row.href} {...optionProps(start + i)} href={address(row.href)} data-kind={row.kind} onClick={visit}>
            <span className="search-title"><Marked text={row.title} words={words} whole={row.whole} /></span>
            <span className="search-meta">{row.kind === 'chapter' || row.kind === 'section' ? row.meta : <Marked text={row.meta} words={words} whole={row.whole} />}</span>
            {row.excerpt && <span className="search-excerpt"><Marked text={row.excerpt} words={words} whole={row.whole} /></span>}
          </a>)}
          {rest > 0 && <Button visual={null} {...optionProps(start + shown.length)} className="search-more"
            onClick={() => { choose(start + shown.length); setExpanded([...expanded, key]); input.current?.focus({ preventScroll: true }); }}>{m.more(rest)}</Button>}
        </div>)}
      </div>
      {selected && <Preview row={selected} words={words} m={m} visit={visit} />}
    </div>}
    <footer>
      <span className="search-keys" aria-hidden="true"><span>↑↓ {m.select}</span><span>Enter {m.open}</span></span>
      <Button visual={null} onClick={close}><span className="search-keys" aria-hidden="true">Esc </span>{m.close}</Button>
    </footer>
  </div>;
}
