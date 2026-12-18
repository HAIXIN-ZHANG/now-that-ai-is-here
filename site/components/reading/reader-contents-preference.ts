'use client';

import { useSyncExternalStore } from 'react';

const desktop = '(min-width: 1200px)';
const canPin = '(min-width: 1024px)';
const key = 'vctw.reader-contents-pinned.v1';
const eventName = 'reader-contents-preference';
const no = () => false;

let inMemory = false;
let sessionOnly = false;

function currentPin() {
  if (!sessionOnly) {
    try { inMemory = localStorage.getItem(key) === '1'; }
    catch { sessionOnly = true; }
  }
  return inMemory;
}

function subscribePin(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) listener();
  }
  window.addEventListener(eventName, listener);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener('storage', onStorage);
  };
}

function subscribeWidth(listener: () => void) {
  const viewport = window.matchMedia(desktop);
  const tablet = window.matchMedia(canPin);
  tablet.addEventListener('change', listener);
  viewport.addEventListener('change', listener);
  return () => {
    tablet.removeEventListener('change', listener);
    viewport.removeEventListener('change', listener);
  };
}

export function useReaderContentsPreference() {
  const width = useSyncExternalStore(subscribeWidth,
    () => window.matchMedia(desktop).matches ? 'desktop' : window.matchMedia(canPin).matches ? 'tablet' : 'small',
    () => 'small');
  const pinned = useSyncExternalStore(subscribePin, currentPin, no);
  function setPinned(next: boolean) {
    inMemory = next;
    try {
      if (next) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
      sessionOnly = false;
    } catch {
      sessionOnly = true;
    }
    window.dispatchEvent(new Event(eventName));
  }
  return { wide: width === 'desktop' || width === 'tablet' && pinned, tablet: width === 'tablet', pinned, setPinned };
}
