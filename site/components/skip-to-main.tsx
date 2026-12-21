'use client';

import type { MouseEvent } from 'react';

function skip(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const main = document.getElementById('main');
  if (!main) return;
  // A native fragment creates an empty history entry. After a client navigation,
  // Back then restores the URL without restoring the directory that owns it.
  if (location.hash !== '#main') history.pushState(null, '', '#main');
  event.preventDefault();
  main.focus({ preventScroll: true });
  main.scrollIntoView();
}

export function SkipToMain({ children }: { children: string }) {
  return <a className="skip-link" href="#main" onClick={skip}>{children}</a>;
}
