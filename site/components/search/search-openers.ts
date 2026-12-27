import { useEffect, useRef } from 'react';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { takeReaderSearchAt } from './reader-search-navigation.ts';

// Closes whatever the reader's toolbar has open and names the control that should get focus back.
export function closeDockPanels(trigger: HTMLElement | null) {
  const active = document.activeElement;
  const dock = trigger?.closest('.reader-dock');
  const sheet = dock?.querySelector<HTMLDialogElement>('.reader-v4-sheet[open]');
  const disclosure = dock?.querySelector<HTMLDetailsElement>('.reader-contents details[open]');
  const appearance = dock?.querySelector<HTMLElement>('.appearance-panel:popover-open');
  const inDismissedPanel = [sheet, disclosure, appearance].some(panel => panel?.contains(active));
  const previousTrigger = sheet?.previousElementSibling ?? disclosure?.querySelector('summary') ?? appearance?.previousElementSibling;
  sheet?.close();
  if (disclosure) disclosure.open = false;
  appearance?.hidePopover();
  if (inDismissedPanel && previousTrigger instanceof HTMLElement) return previousTrigger;
  return active instanceof HTMLElement && active !== document.body ? active : trigger;
}

const searchWords = 'search-chapters';
/** Opens the page's own search with these words already in it. */
export function searchChapters(query: string) {
  window.dispatchEvent(new CustomEvent(searchWords, { detail: query }));
}

type Openers = {
  dock: boolean; series: boolean; locale: Locale; browse: string;
  hasVisibleTrigger: () => boolean; open: (acrossBooks?: boolean) => void; openWith: (query: string, acrossBooks?: boolean) => void;
};

// Besides its button, search opens from a pending query, a contents-page link and the keyboard.
export function useSearchOpeners({ dock, series, locale, browse, hasVisibleTrigger, open, openWith }: Openers) {
  const incomingSearch = useRef(false);
  useEffect(() => {
    if (!dock) return;
    const frame = window.requestAnimationFrame(() => {
      const query = takeReaderSearchAt(window.location.href);
      if (query !== undefined) openWith(query);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [dock, openWith]);
  useEffect(() => {
    if (incomingSearch.current || dock || locale !== 'zh' ||
        window.location.pathname !== withBasePath(browse, process.env.NEXT_PUBLIC_BASE_PATH)) return;
    const term = new URLSearchParams(window.location.search).get('search');
    if (!term) return;
    const frame = requestAnimationFrame(() => {
      incomingSearch.current = true;
      openWith(term.slice(0, 160));
    });
    return () => cancelAnimationFrame(frame);
  }, [browse, dock, locale, openWith]);
  useEffect(() => {
    if (dock) return;
    const words = (event: Event) => openWith((event as CustomEvent<string>).detail, series);
    window.addEventListener(searchWords, words);
    return () => window.removeEventListener(searchWords, words);
  }, [dock, openWith, series]);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.isComposing || event.altKey || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest('input, textarea, select'))) return;
      if (!dock && document.querySelector('.reader-header')) return;
      if (!dock && !hasVisibleTrigger()) return;
      event.preventDefault(); open(series || matchMedia('(min-width: 1024px)').matches);
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, [dock, hasVisibleTrigger, open, series]);
}
