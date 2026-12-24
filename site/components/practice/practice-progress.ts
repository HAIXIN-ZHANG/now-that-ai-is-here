'use client';

import { useSyncExternalStore } from 'react';
import type { PracticePlace } from '../../content/practice.ts';

// Topic ids do not depend on language, so one record serves every edition. It never leaves the device.
const key = 'vctw.practice.v1';
const changeEvent = 'practice-progress-change';
type Progress = { last: string | null; known: readonly string[]; checked: readonly string[] };
const empty: Progress = { last: null, known: [], checked: [] };
const names = (value: unknown) => Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];

export function parsePractice(raw: string | null): Progress {
  if (!raw) return empty;
  try {
    const { last, known, checked } = JSON.parse(raw);
    return { last: typeof last === 'string' ? last : null, known: names(known), checked: names(checked) };
  } catch { return empty; }
}

let raw: string | null = null;
let current = empty;
let temporary = false; // Storage is unavailable. Keep this visit's marks in memory.

function read(): Progress {
  if (temporary) return current;
  try {
    const stored = window.localStorage.getItem(key);
    if (stored !== raw) { raw = stored; current = parsePractice(stored); }
  } catch { temporary = true; }
  return current;
}

function write(next: Progress) {
  current = next;
  try {
    raw = JSON.stringify(next);
    window.localStorage.setItem(key, raw);
    temporary = false;
  } catch { temporary = true; }
  window.dispatchEvent(new Event(changeEvent));
}

function subscribe(update: () => void) {
  function external(event: StorageEvent) { if (event.key === key || event.key === null) update(); }
  window.addEventListener(changeEvent, update);
  window.addEventListener('storage', external);
  return () => { window.removeEventListener(changeEvent, update); window.removeEventListener('storage', external); };
}

export const usePractice = () => useSyncExternalStore(subscribe, read, () => empty);
export const rememberPlace = (id: string) => write({ ...read(), last: id });
/** One topic can be opened from its checklist or from the project. The part after the slash names the topic. */
export const topicOf = (place: string) => place.slice(place.lastIndexOf('/') + 1);
/** The first topic not marked as known, from a position onwards and then from the start. An earlier shared prompt counts only for a reader who is on it. */
export function firstUnknown<Place extends PracticePlace>(places: readonly Place[], known: readonly string[], from = 0) {
  return [...places.slice(from), ...places]
    .find((place, index) => (!place.covers || index === 0) && (place.covers ?? [topicOf(place.id)]).some(id => !known.includes(id)));
}
/** Going on from the topic in progress moves the place along. Looking around does not. */
export function moveOn(from: string, to: string) {
  const { last } = read();
  if (last && topicOf(last) === topicOf(from)) rememberPlace(to);
}
export function mark(kind: 'known' | 'checked', id: string, on: boolean) {
  const progress = read();
  write({ ...progress, [kind]: [...progress[kind].filter(item => item !== id), ...(on ? [id] : [])] });
}
