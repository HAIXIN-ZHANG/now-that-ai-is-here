import type { CatalogueId } from '../../config/books.ts';

/** The cover that travels between the home page and its book's page. One element on each page carries the name. */
export const coverPassage = (book: CatalogueId) => ({ viewTransitionName: 'cover-' + book });

type Entry = { url: string | null; index: number };
type Navigation = EventTarget & { currentEntry: Entry | null; entries: () => Entry[] };
type Leaving = Event & { destination: { url: string } };
type Watching = Window & { navigation?: Navigation; passagesWatched?: true };

/**
 * Asks for a transition only between two of the `ends`. Chromium reports an error when one of the two pages does not ask for it.
 * The page also carries this function as text, so it uses nothing from outside itself.
 */
export function watchPassages(ends: string[]) {
  const page = window as Watching, { navigation } = page;
  if (page.passagesWatched || !navigation) return;
  page.passagesWatched = true;
  const isEnd = (url: string | null) => !!url && ends.includes(new URL(url).pathname);
  const ask = (on: boolean) => {
    const rules = document.querySelector<HTMLStyleElement>('style[data-href~="cover-passage"]'), media = on ? '' : 'not all';
    // Writing even the same value makes the browser read the rules again, and it then drops a transition that has begun.
    if (!rules || rules.media === media) return;
    rules.media = media;
    void document.documentElement.offsetHeight; // Applies it now. A quick next page can come before the next frame.
  };
  // The browser decides about Back and Forward before it tells the page. So at rest the answer is already the one for both of them.
  const rest = () => {
    const at = navigation.currentEntry?.index ?? 0;
    ask(isEnd(location.href) && navigation.entries().every(({ url, index }) => Math.abs(index - at) !== 1 || isEnd(url)));
  };
  navigation.addEventListener('currententrychange', rest);
  navigation.addEventListener('navigate', event => ask(isEnd(location.href) && isEnd((event as Leaving).destination.url)));
  // An arriving page asks until its own transition is over, also when Back brings it out of memory.
  window.addEventListener('pagehide', () => ask(isEnd(location.href)));
  window.addEventListener('pagereveal', event => {
    const { viewTransition } = event as Event & { viewTransition: { finished: Promise<void> } | null };
    if (viewTransition) viewTransition.finished.then(rest, rest);
    else rest();
  });
  if (document.readyState === 'complete') rest(); // Reached without a new load, so nothing is revealed.
}
