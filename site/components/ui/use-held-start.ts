import { useState, useSyncExternalStore } from 'react';

function onFocusChange(update: () => void) {
  const events = new AbortController(), { signal } = events;
  for (const type of ['focusin', 'focusout']) document.addEventListener(type, update, { signal });
  for (const type of ['focus', 'blur']) window.addEventListener(type, update, { signal });
  return () => events.abort();
}

/**
 * A saved place can arrive after the reader has already reached the link with the keyboard.
 * While this is true, show the link and the text around it as they were before the place arrived.
 * It ends when focus moves on or the reader leaves the window. From then on the link always follows the newest place.
 * A place at the link's own destination has nothing to hold back.
 */
export function useHeldStart(id: string, start: string, place: { href: string } | null | undefined) {
  const focused = useSyncExternalStore(onFocusChange, () => document.activeElement?.id === id && document.hasFocus(), () => false);
  const [shown, show] = useState(false);
  const held = !!place && !shown && focused && place.href !== start;
  if (place && !held && !shown) show(true);
  return held;
}
