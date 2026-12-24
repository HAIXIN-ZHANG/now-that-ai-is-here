'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '../../config/i18n.ts';
import type { BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { numberedChapters } from '../../content/search-chapters.ts';
import { paletteCommand, paletteSearch } from './palette.ts';
import { searchMessages } from './messages.ts';
import { indexFilename } from './search-source.ts';
import { SuggestionList, useSearchSuggestions } from './search-suggestions.tsx';
import { Button } from '../ui/button.tsx';
import { desktopPalette } from '../../styled-system/recipes/desktop-palette.js';

const path = (value: string) => withBasePath(value, process.env.NEXT_PUBLIC_BASE_PATH);
export type PaletteIndex = { lookup: ReturnType<typeof paletteSearch> };
type Props = {
  index?: PaletteIndex; onReady(index: PaletteIndex): void;
  locale: Locale; id: string; initial: string; close(): void; visit(): void; collapse(value: string): void;
};

function numberOf(book: BookId, id: string) {
  if (book === 'work') return numberedChapters.find(chapter => chapter.id === id)?.number;
  if (book === 'guide' && id === 'incident') return 18;
  if (book === 'guide' && id === 'fishing') return 19;
  const local = id.match(/^(?:essay|chapter)-(\d+)$/);
  return local ? Number(local[1]) : undefined;
}

export function DesktopPalette({ locale, id, initial, close, visit, collapse, index, onReady }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(initial);
  const [active, select] = useState(-1);
  const [composing, compose] = useState(false);
  const [attempt, retry] = useState(0);
  const [failed, setFailed] = useState(false);
  const zh = locale === 'zh';
  const m = searchMessages(locale);
  const labels = zh ? { work: '第一册', life: '第二册', guide: '制作指南' } : { work: 'Volume I', life: 'Volume II', guide: 'Guide' };
  useEffect(() => {
    const width = matchMedia('(min-width: 1024px)');
    const switchBack = () => { if (!width.matches) collapse(query); };
    width.addEventListener('change', switchBack);
    return () => width.removeEventListener('change', switchBack);
  }, [collapse, query]);
  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, [attempt]);
  useEffect(() => {
    if (index) return;
    const controller = new AbortController();
    const books: BookId[] = locale === 'en' ? ['work', 'life'] : ['work', 'life', 'guide'];
    async function prepare() {
      const entries = await Promise.all(books.map(async book => {
        const url = path('/search-index/palette-' + indexFilename(book, locale));
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error('Missing palette index');
        return [book, await response.json()];
      }));
      if (!controller.signal.aborted) onReady({ lookup: paletteSearch(locale, Object.fromEntries(entries)) });
    }
    void prepare().catch(() => {
      if (controller.signal.aborted) return;
      controller.abort();
      setFailed(true);
    });
    return () => controller.abort();
  }, [attempt, index, locale, onReady]);

  const groups = useMemo(() => index && !composing && query.trim()
    ? index.lookup(query).filter(group => group.unavailable || group.results.length > 0) : [], [index, composing, query]);
  const matches = groups.flatMap(group => group.results);
  const selected = matches[Math.max(active, 0)];
  // A new query selects its first result. Keep that item and its preview visible.
  useLayoutEffect(() => {
    if (results.current) results.current.scrollTop = 0;
  }, [query]);
  useLayoutEffect(() => {
    if (preview.current) preview.current.scrollTop = 0;
  }, [query, selected]);
  // Suggestions fill the empty field. The first character replaces them.
  const suggestions = useSearchSuggestions(locale);
  const suggested = !failed && !composing && !query.trim() ? suggestions.flatMap(group => group.results) : [];
  const current = selected ?? suggested[Math.max(active, 0)];
  const indexes = new Map(matches.map((hit, i) => [hit, i]));
  const option = (i: number) => id + '-result-' + i;
  return <div className={desktopPalette()} onKeyDown={event => {
    if (composing || event.nativeEvent.isComposing || event.keyCode === 229) {
      if (event.key === 'Escape') event.preventDefault();
      return;
    }
    if (event.target !== input.current && event.key !== 'Escape') return;
    const command = paletteCommand(event, active, suggested.length ? suggestions : groups);
    if (!command) return;
    if (command.action === 'visit') suggested[Math.max(0, active)]?.onContinue?.(event);
    event.preventDefault();
    if (command.action === 'close') close();
    if (command.action === 'select') {
      select(command.active);
      document.getElementById(option(Math.max(0, command.active)))?.scrollIntoView({ block: 'nearest' });
    }
    if (command.action === 'visit') document.getElementById(option(Math.max(0, active)))?.click();
  }}>
    <div className="search-toolbar">
      <div className="search-field">
        <span className="search-trigger-icon" aria-hidden="true" style={{ maskImage: 'url("' + path('/icons/reader/search.svg') + '")' }} />
        <input ref={input} role="combobox" aria-label={m.title} aria-expanded={!!current} aria-autocomplete="list"
          aria-controls={current ? id + '-list' : undefined} aria-activedescendant={current ? option(Math.max(0, active)) : undefined}
          placeholder={m.placeholder} maxLength={160} autoComplete="off" type="search" value={query}
          onChange={event => { setQuery(event.target.value); select(-1); }}
          onCompositionStart={() => compose(true)} onCompositionEnd={() => compose(false)} />
      </div>
      <span id={id + '-scope'}>{zh ? '仅搜中文' : 'English only'}</span>
    </div>
    {selected ? <div className="palette-body">
      <div ref={results} className="palette-list" role="listbox" aria-label={m.title} id={id + '-list'}>
        {groups.map(group => <div role="group" key={group.bookId} aria-label={labels[group.bookId]}>
          <p>{labels[group.bookId]}</p>
          {group.unavailable && <p>{group.unavailable}</p>}
          {group.results.map(result => {
            const i = indexes.get(result)!;
            const number = numberOf(group.bookId, result.chapterId);
            return <a key={result.href} id={option(i)} href={path(result.href)} role="option"
              aria-selected={selected === result} tabIndex={-1} onMouseMove={() => select(i)} onClick={visit}>
              <span className="palette-number">{number}</span>
              <span>{result.chapter}</span>
              {result.section && result.section !== result.chapter && <small>{result.section}</small>}
            </a>;
          })}
        </div>)}
      </div>
      <div ref={preview} className="palette-preview" aria-live="polite" aria-atomic="true">
        <small>{selected.chapter}</small>
        {selected.section && selected.chapter !== selected.section && <strong>{selected.section}</strong>}
        <p>{selected.preview.map((part, i) => part.matched ? <b key={i}>{part.text}</b> : part.text)}</p>
      </div>
    </div> : suggested.length ? <SuggestionList groups={suggestions} active={active} id={id + '-list'} label={zh ? '推荐阅读' : 'Suggested reading'}
      option={option} select={select} visit={visit} /> : <div className="palette-empty" role="status">
      {failed ? <>{m.failed} <Button visual={null} onClick={() => {
        setFailed(false); retry(value => value + 1);
      }}>{m.retry}</Button></> : !index ? m.loading : !query.trim() || composing ? m.ready : <>
        <strong>{zh ? '没有找到“' + query + '”' : 'No results for “' + query + '” in English'}</strong>
        <p>{zh ? '试试另一本书里的说法，或切换到英文搜索。' : 'Try wording from another book or switch to Chinese.'}</p>
      </>}
    </div>}
    <footer><span className="palette-keys">{selected ? (zh ? '↑ ↓　选择　　 Enter　跳到原文' : '↑ ↓　Select　　 Enter　Go to passage')
      : !!suggested.length && (zh ? '↑ ↓　选择　　 Enter　打开' : '↑ ↓　Select　　 Enter　Open')}</span>
      <Button visual={null} onClick={close}><span className="palette-keys">Esc{'　'}</span>{m.close}</Button>
    </footer>
  </div>;
}
