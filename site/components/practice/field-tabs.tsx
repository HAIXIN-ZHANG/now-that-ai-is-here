'use client';

import { Tab, TabList, TabPanel, Tabs } from 'paperglass';
import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { useWide } from '../ui/use-wide.ts';

export type FieldTab = { name: string; lists: number; facts: string; content: ReactNode };

// Kept for this browser tab only, so that Back from a list finds the field it was chosen in.
const key = 'vctw.practice.field', changeEvent = 'practice-field-change';
let chosenNow: string | null = null; // For a browser that keeps nothing.
function read() {
  try { return window.sessionStorage.getItem(key) ?? chosenNow; }
  catch { return chosenNow; }
}
function choose(name: string) {
  chosenNow = name;
  try { window.sessionStorage.setItem(key, name); }
  catch { /* This page still knows. */ }
  window.dispatchEvent(new Event(changeEvent));
}
function subscribe(update: () => void) {
  window.addEventListener(changeEvent, update);
  return () => window.removeEventListener(changeEvent, update);
}

/** One field of lists at a time. Every list is in the page, so without scripts all of them stand open. Figma page 29, LV · 05. */
export function FieldTabs({ label, fields }: { label: string; fields: readonly FieldTab[] }) {
  const saved = useSyncExternalStore(subscribe, read, () => null);
  const at = Math.max(0, fields.findIndex(({ name }) => name === saved)), { name: chosen } = fields[at];
  const strip = useRef<HTMLDivElement>(null);
  // On a phone the strip is wider than the screen. Only the strip moves, never the page.
  useEffect(() => {
    const list = strip.current, tab = list?.querySelectorAll<HTMLElement>('[role=tab]')[at];
    if (list && tab) list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2 });
  }, [at]);
  // The arrow keys follow the way the tabs stand. The library hands this on to its base.
  const direction = { orientation: useWide() ? 'vertical' : 'horizontal' };
  return <Tabs className="practice-fields" value={chosen} onValueChange={choose} style={{ '--at': at } as CSSProperties} {...direction}>
    <TabList ref={strip} label={label}>{fields.map(({ name, lists }) => <Tab key={name} value={name} count={lists}>{name}</Tab>)}</TabList>
    {fields.map(({ name, facts, content }) => <TabPanel key={name} value={name}>
      <div className="practice-field-name"><h3>{name}</h3><small>{facts}</small></div>
      {content}
    </TabPanel>)}
  </Tabs>;
}
