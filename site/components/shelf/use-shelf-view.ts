import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { booksPerBatch, readShelfAddress, shelfAddress, type ShelfList, type ShelfView } from '../../content/shelf-list.ts';

const changed = 'shelf-address';
const bookKey = 'shelfBook';

function subscribe(update: () => void) {
  window.addEventListener('popstate', update);
  window.addEventListener(changed, update);
  return () => {
    window.removeEventListener('popstate', update);
    window.removeEventListener(changed, update);
  };
}
const address = () => window.location.search;

function write(view: Partial<ShelfView>, how: 'push' | 'replace') {
  const search = shelfAddress(view);
  if (search === address()) return;
  window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', window.location.pathname + search);
  window.dispatchEvent(new Event(changed));
}

/**
 * The page address holds everything the reader chose, so Back, a reload and a shared link show the same list.
 * Typing changes the present entry a moment later: a held key would otherwise pass Safari's limit on changes.
 */
export function useShelfView(list: ShelfList) {
  const search = useSyncExternalStore(subscribe, address, () => '');
  const saved = useMemo(() => readShelfAddress(search, list), [search, list]);
  // `held` while an input method is still composing: those letters are not a search yet.
  const [draft, setDraft] = useState<{ text: string; held: boolean } | null>(null);
  const typed = draft && !draft.held ? draft.text.trim() : saved.query;
  const view = useMemo(() => typed === saved.query ? saved : { ...saved, query: typed, shown: booksPerBatch }, [saved, typed]);

  useEffect(() => {
    if (!draft || draft.held) return;
    const timer = window.setTimeout(() => write(view, 'replace'), 300);
    return () => window.clearTimeout(timer);
  }, [draft, view]);
  useEffect(() => {
    const back = () => setDraft(null);
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  return {
    view, text: draft?.text ?? saved.query,
    type: (text: string, held = false) => setDraft({ text, held }),
    /** A filter, an order or a cleared search is a step of its own, so Back takes it away again. */
    apply(change: Partial<ShelfView>) {
      write(view, 'replace');
      setDraft(null);
      write({ ...view, shown: booksPerBatch, ...change }, 'push');
    },
    showMore(shown: number) { write({ ...view, shown }, 'replace'); },
    /** Before a link leaves the page: keep the last letters typed, and the book that Back returns to. */
    leaveBy(id: string) {
      write(view, 'replace');
      window.history.replaceState({ ...window.history.state, [bookKey]: id }, '');
    },
  };
}

/** The book whose link the reader followed from this entry, once the page is back. */
export const bookLeftBy = (): unknown => window.history.state?.[bookKey];
