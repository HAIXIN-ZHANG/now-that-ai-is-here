import { useSyncExternalStore } from 'react';
import { mobileQuery } from './reader-sheet.tsx';

export const readMobile = () => window.matchMedia(mobileQuery).matches;
// Portrait tablets share the sheet but retain the list icon.
const phoneQuery = '(width < 600px)';
const readPhone = () => window.matchMedia(phoneQuery).matches;
const onServer = () => false;

function subscribeWidth(media: string, listener: () => void) {
  const query = window.matchMedia(media);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}
const subscribeMobile = subscribeWidth.bind(null, mobileQuery);
const subscribePhone = subscribeWidth.bind(null, phoneQuery);

export function useReaderMedia() {
  return {
    mobile: useSyncExternalStore(subscribeMobile, readMobile, onServer),
    phone: useSyncExternalStore(subscribePhone, readPhone, onServer),
  };
}
