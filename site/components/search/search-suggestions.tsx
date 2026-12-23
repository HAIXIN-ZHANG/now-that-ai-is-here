'use client';

import { useEffect, useState, type SyntheticEvent } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { SearchSuggestions, Suggestion } from '../../content/search-suggestions.ts';
import { searchSuggestions } from '../../styled-system/recipes/search-suggestions.js';
import { useLatestReading } from '../reading/latest-reading.ts';
import { suggestionsFilename } from './search-source.ts';

const path = (value: string) => withBasePath(value, process.env.NEXT_PUBLIC_BASE_PATH);
// The file changes only with a release, so reopening search never flashes empty.
const loaded = new Map<Locale, SearchSuggestions>();

type Row = Suggestion & { onContinue?: (event: SyntheticEvent) => void };
export type SuggestionGroup = { key: 'resume' | 'routes' | 'revised'; label: string; results: Row[] };

export function useSearchSuggestions(locale: Locale): SuggestionGroup[] {
  const [data, setData] = useState(() => loaded.get(locale));
  const latest = useLatestReading(data?.books ?? [], locale);
  useEffect(() => {
    if (loaded.has(locale)) return;
    const controller = new AbortController();
    async function load() {
      const response = await fetch(path('/search-index/' + suggestionsFilename(locale)), { signal: controller.signal });
      if (!response.ok) return;
      const value: SearchSuggestions = await response.json();
      loaded.set(locale, value);
      if (!controller.signal.aborted) setData(value);
    }
    // Search itself still works without its suggestions.
    void load().catch(() => {});
    return () => controller.abort();
  }, [locale]);
  if (!data) return [];
  const zh = locale === 'zh';
  // On the chapter itself, its own place is not somewhere to continue.
  const elsewhere = latest && path(latest.saved.chapter.href) !== window.location.pathname;
  const groups: SuggestionGroup[] = [
    { key: 'resume', label: zh ? '接着读' : 'Continue reading', results: elsewhere ? [{
      title: latest.saved.chapter.title, meta: latest.book + ' · ' + latest.label,
      href: latest.saved.href, onContinue: latest.saved.onContinue,
    }] : [] },
    { key: 'routes', label: zh ? '不知道从哪儿开始' : 'Where to start', results: data.routes },
    { key: 'revised', label: zh ? '最近改过' : 'Recently revised', results: data.revised },
  ];
  return groups.filter(group => group.results.length);
}

export function SuggestionList({ groups, active, id, label, option, select, visit }: {
  groups: SuggestionGroup[]; active: number; id: string; label: string;
  option(index: number): string; select(index: number): void; visit(): void;
}) {
  const styles = searchSuggestions();
  const rows = groups.flatMap(group => group.results);
  return <div className={styles.root} role="listbox" aria-label={label} id={id}>
    {groups.map(group => <div role="group" key={group.key} aria-label={group.label} data-group={group.key}>
      <div className={styles.label} aria-hidden="true">{group.label}</div>
      <div className={styles.rows}>
        {group.results.map(row => {
          const index = rows.indexOf(row);
          return <a key={row.href} id={option(index)} className={styles.row} href={path(row.href)} role="option"
            aria-selected={index === Math.max(0, active)} tabIndex={-1} onMouseMove={() => select(index)}
            onClick={event => { row.onContinue?.(event); visit(); }}>
            <span className={styles.title}>{row.title}</span>
            <span className={styles.meta}>{row.meta}</span>
            <span className={styles.enter} aria-hidden="true">↵</span>
          </a>;
        })}
      </div>
    </div>)}
  </div>;
}
