'use client';

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { chosenSection } from '../../config/updates-address.ts';
import { Segments } from '../ui/segments.tsx';

const changed = 'updates-address';
function subscribe(update: () => void) {
  window.addEventListener('popstate', update);
  window.addEventListener(changed, update);
  return () => {
    window.removeEventListener('popstate', update);
    window.removeEventListener(changed, update);
  };
}

type Option = { id: string; name: string; rows: string };

/**
 * Shows the rows of one section. The styles hide the others by the `data-chosen` of the table around this control,
 * which a small script on the page has already set for a reader who arrives with a choice in the address.
 */
export function UpdatesChoice({ options, all }: { options: readonly Option[]; all: Option }) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => '');
  const place = useRef<HTMLDivElement>(null);
  const [answered, setAnswered] = useState(false);
  const offered = options.map(({ id }) => id), chosen = chosenSection(search, offered);

  useLayoutEffect(() => {
    const table = place.current!.closest<HTMLElement>('[data-updates]')!;
    // Read the address itself: the first run still has the server's view, without a choice.
    const now = chosenSection(window.location.search, offered);
    if (now) table.dataset.chosen = now; else delete table.dataset.chosen;
  });

  function choose(id?: string) {
    window.history.pushState(null, '', window.location.pathname + (id ? '?section=' + id : ''));
    window.dispatchEvent(new Event(changed));
    setAnswered(true);
  }
  const shown = options.find(({ id }) => id === chosen) ?? all;
  return <div ref={place} className="updates-choice">
    <Segments label="栏目" options={options} chosen={chosen} choose={choose} />
    <p className="visually-hidden" role="status">{answered && `${shown.name}，${shown.rows}`}</p>
  </div>;
}
