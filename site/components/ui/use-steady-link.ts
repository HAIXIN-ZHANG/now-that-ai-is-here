import { useState, useSyncExternalStore } from 'react';

type Destination = { href: string; label: string; onClick?: (event: React.SyntheticEvent) => void };

function onFocusChange(update: () => void) {
  document.addEventListener('focusin', update);
  document.addEventListener('focusout', update);
  return () => {
    document.removeEventListener('focusin', update);
    document.removeEventListener('focusout', update);
  };
}

/**
 * A saved place can arrive after the reader has already reached the link with the keyboard.
 * The link then keeps the destination they heard, and takes the new one once focus moves on.
 */
export function useSteadyLink(id: string, next: Destination): Destination {
  const focused = useSyncExternalStore(onFocusChange, () => document.activeElement?.id === id, () => false);
  const [shown, show] = useState({ href: next.href, label: next.label });
  if (focused && shown.href !== next.href) return shown;
  if (shown.href !== next.href || shown.label !== next.label) show({ href: next.href, label: next.label });
  return next;
}
