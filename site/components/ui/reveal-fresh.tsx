'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => {};
const reveal = 'for(const mark of document.currentScript.parentNode.querySelectorAll("[data-until]"))if(Date.now()<Number(mark.dataset.until))mark.hidden=false';

/**
 * Shows the marks beside it that still hold, before they are drawn. Only the page that the server sent needs it:
 * useFresh does the same for a reader who comes from another page of the site, where a script would not run.
 */
export function RevealFresh() {
  const sent = useSyncExternalStore(never, () => false, () => true);
  return sent && <script dangerouslySetInnerHTML={{ __html: reveal }} />;
}
