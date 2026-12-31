'use client';

import { useEffect } from 'react';
import { bookCatalog, type CatalogueId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { localePath, type Locale } from '../../config/i18n.ts';

/** The cover that travels between the home page and its book's page. One element on each page carries the name. */
export const coverPassage = (book: CatalogueId) => ({ viewTransitionName: 'cover-' + book });

// Without support, without scripts or with reduced motion, the page changes at once.
const css = `@media (prefers-reduced-motion:no-preference) and (scripting:enabled){@view-transition{navigation:auto}
::view-transition{pointer-events:none}
::view-transition-group(*),::view-transition-old(root),::view-transition-new(root){animation-duration:300ms;animation-timing-function:cubic-bezier(.2,.8,.2,1)}
::view-transition-new(book-words):only-child{animation-name:book-words-arrive;animation-duration:300ms}
@keyframes book-words-arrive{from{opacity:0;transform:translateY(8px)}}}`;

const id = 'cover-passage';
type Leaving = Event & { destination: { url: string } };

/** Stands on the home page and on the page of each of the three books. Figma page 29, LV · 04. */
export function CoverPassage({ locale }: { locale: Locale }) {
  useEffect(() => {
    const { navigation } = window as Window & { navigation?: EventTarget };
    const rules = document.querySelector<HTMLStyleElement>(`style[data-href~="${id}"]`);
    if (!navigation || !rules) return;
    const ends = [localePath(locale), ...Object.values(bookCatalog).map(book => book.editions[locale].home)]
      .map(path => withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH));
    const events = new AbortController(), { signal } = events;
    // Writing even the same value makes the browser read the rules again, and it then drops a transition that has begun.
    const ask = (on: boolean) => {
      const media = on ? '' : 'not all';
      if (rules.media === media) return;
      rules.media = media;
      void document.documentElement.offsetHeight; // Applies it now. A quick next page can come before the next frame.
    };
    // Chromium reports an error when only one of the two pages asks for a transition, so ask for none on the way to any other page.
    navigation.addEventListener('navigate', event => {
      ask(ends.includes(new URL((event as Leaving).destination.url).pathname));
    }, { signal });
    // A page that Back brings out of memory has to be ready again.
    window.addEventListener('pagehide', () => ask(true), { signal });
    ask(true);
    return () => { events.abort(); ask(false); };
  }, [locale]);
  // With an address and a precedence React puts it in the head. The arriving page has to know it before its first frame.
  return <style href={id} precedence="low">{css}</style>;
}
