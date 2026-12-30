'use client';

import { useSyncExternalStore } from 'react';
import { Dialog, Drawer, type DialogProps } from 'paperglass';

const phone = '(max-width: 599px)';
function subscribe(update: () => void) {
  const media = window.matchMedia(phone);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

/** A window over the page: in the middle of a wide screen, and from the lower edge of a phone. */
export function Window(props: DialogProps) {
  const low = useSyncExternalStore(subscribe, () => window.matchMedia(phone).matches, () => false);
  return low ? <Drawer side="bottom" {...props} /> : <Dialog {...props} />;
}
