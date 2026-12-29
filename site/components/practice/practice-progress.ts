'use client';

import { useSyncExternalStore } from 'react';
import type { PracticeLocale } from '../../config/practice-words.ts';
import type { PracticePlace } from '../../content/practice.ts';

// Topic ids do not depend on language, so this record serves every edition. It never leaves the device.
const key = 'vctw.practice.v1';
// When the last place was kept. It has a key of its own, so that the record above stays as every version wrote it.
const activityKey = key + '.activity';
// The prompts that were copied, as language/topic: each language has a prompt of its own. Their pages then point to the help.
const copiedKey = key + '.copied';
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
  function external(event: StorageEvent) { if (event.key === null || [key, activityKey, copiedKey].includes(event.key)) update(); }
  window.addEventListener(changeEvent, update);
  window.addEventListener('storage', external);
  return () => { window.removeEventListener(changeEvent, update); window.removeEventListener('storage', external); };
}

export const usePractice = () => useSyncExternalStore(subscribe, read, () => empty);
export function rememberPlace(id: string) {
  try { window.localStorage.setItem(activityKey, JSON.stringify({ last: id, readAt: Date.now() })); }
  catch { /* Only the order of two places on the home page depends on it. */ }
  write({ ...read(), last: id });
}
let copiedNow: readonly string[] = []; // This visit's, for a browser that keeps nothing.
/** Records from before English had prompts name only the topic. Those prompts were Chinese. */
export const parseCopied = (raw: string | null) => names(JSON.parse(raw ?? '[]')).map(id => id.includes('/') ? id : 'zh/' + id);
function copiedPrompts(): readonly string[] {
  try { return parseCopied(window.localStorage.getItem(copiedKey)).concat(copiedNow); }
  catch { return copiedNow; }
}
const promptOf = (topic: string, locale: PracticeLocale) => locale + '/' + topic;
export const useCopied = (topic: string, locale: PracticeLocale) =>
  useSyncExternalStore(subscribe, () => copiedPrompts().includes(promptOf(topic, locale)), () => false);
/** The reader has the prompt of this topic in this language. Its place becomes the one to resume. */
export function rememberCopy(topic: string, place: string, locale: PracticeLocale) {
  copiedNow = [...copiedNow, promptOf(topic, locale)];
  try { window.localStorage.setItem(copiedKey, JSON.stringify([...new Set(copiedPrompts())])); }
  catch { /* The page still knows until it is closed. */ }
  rememberPlace(place);
}
function readAt(): number {
  try {
    const { last, readAt } = JSON.parse(window.localStorage.getItem(activityKey) ?? '{}');
    return last === read().last && Number.isSafeInteger(readAt) && readAt <= Date.now() ? readAt : 0;
  } catch { return 0; }
}
/** When the reader last moved the practice place, or 0 for a place from before this was kept. */
export const usePracticeReadAt = () => useSyncExternalStore(subscribe, readAt, () => 0);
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
