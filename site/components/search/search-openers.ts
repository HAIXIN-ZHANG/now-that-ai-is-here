import { useEffect, useRef } from 'react';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';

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

// A slow page can still be on its way when the reader opens search again. The words then go along to that page.
const handover = 'vctw.search.handover';
let leaving: { to: string; until: number } | undefined;
function forget() {
  leaving = undefined;
  try { sessionStorage.removeItem(handover); } catch { /* Storage can be blocked. */ }
}
export function leaveFor(href: string) {
  forget();
  leaving = { to: href, until: Date.now() + 10_000 };
}

function handOver(query: string) {
  if (!leaving || leaving.until < Date.now() || leaving.to === window.location.href) return;
  try { sessionStorage.setItem(handover, JSON.stringify({ ...leaving, query })); } catch { /* Storage can be blocked. */ }
}

function takeHandover() {
  try {
    const { to, until, query } = JSON.parse(sessionStorage.getItem(handover) ?? '{}') as { to?: string; until?: number; query?: string };
    sessionStorage.removeItem(handover);
    return to === window.location.href && until! > Date.now() ? query : undefined;
  } catch { return undefined; }
}

type Openers = {
  dock: boolean; locale: Locale; browse: string; query: string; open: boolean;
  hasVisibleTrigger: () => boolean; show: (words?: string) => void;
};

// Besides its button, search opens from a pending query, a contents-page link and the keyboard.
export function useSearchOpeners({ dock, locale, browse, query, open, hasVisibleTrigger, show }: Openers) {
  const incomingSearch = useRef(false);
  useEffect(() => { if (open) handOver(query); }, [open, query]);
  // Back can return to this very page, still loaded. It is not on its way anywhere then.
  useEffect(() => {
    const returned = (event: PageTransitionEvent) => { if (event.persisted) forget(); };
    window.addEventListener('pageshow', returned);
    return () => window.removeEventListener('pageshow', returned);
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const words = takeHandover();
      if (words !== undefined) show(words);
    });
    return () => cancelAnimationFrame(frame);
  }, [show]);
  useEffect(() => {
    if (incomingSearch.current || dock || locale !== 'zh' ||
        window.location.pathname !== withBasePath(browse, process.env.NEXT_PUBLIC_BASE_PATH)) return;
    const term = new URLSearchParams(window.location.search).get('search');
    if (!term) return;
    const frame = requestAnimationFrame(() => {
      incomingSearch.current = true;
      show(term.slice(0, 160));
    });
    return () => cancelAnimationFrame(frame);
  }, [browse, dock, locale, show]);
  useEffect(() => {
    if (dock) return;
    const words = (event: Event) => show((event as CustomEvent<string>).detail);
    window.addEventListener(searchWords, words);
    return () => window.removeEventListener(searchWords, words);
  }, [dock, show]);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.isComposing || event.altKey || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest('input, textarea, select'))) return;
      if (!dock && document.querySelector('.reader-header')) return;
      if (!dock && !hasVisibleTrigger()) return;
      event.preventDefault(); show();
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, [dock, hasVisibleTrigger, show]);
}
