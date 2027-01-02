import { useCallback, useSyncExternalStore } from 'react';

// setTimeout cannot wait longer than this, about 24 days.
const LONGEST = 2 ** 31 - 1;

/** Calls `changed` when the time has come, also on a page that stays open, or slept while it came. */
export function whenOver(until: number, changed: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = () => {
    clearTimeout(timer);
    const left = until - Date.now();
    if (left > 0) timer = setTimeout(wait, Math.min(left, LONGEST));
    else changed();
  };
  const seen = () => { if (document.visibilityState === 'visible') wait(); };
  if (until > Date.now()) wait();
  document.addEventListener('visibilitychange', seen);
  return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', seen); };
}

/**
 * Whether a mark still holds, by the reader's own clock. The page is built long before, so the mark is sent hidden:
 * give it `hidden={!fresh}`, `data-until` and `suppressHydrationWarning`, and put RevealFresh right after what holds it.
 */
export function useFresh(until: number) {
  const subscribe = useCallback((changed: () => void) => whenOver(until, changed), [until]);
  return useSyncExternalStore(subscribe, () => Date.now() < until, () => false);
}
