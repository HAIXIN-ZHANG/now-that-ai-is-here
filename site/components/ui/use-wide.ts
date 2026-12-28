'use client';

import { useSyncExternalStore } from 'react';

const wide = () => matchMedia('(min-width: 768px)');
function subscribe(update: () => void) {
  const media = wide();
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

/** Whether the window is wider than a phone. The server answers no, so CSS shows both forms alike until the page starts. */
export const useWide = () => useSyncExternalStore(subscribe, () => wide().matches, () => false);
