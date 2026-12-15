'use client';

import { useLayoutEffect, useState } from 'react';
import { addressedTarget } from '../components/reading/reading-viewport.ts';
import { applySizes, parseSizes, storageKey, type ReadingSizes } from './reading-size.ts';

// Prefer the destination only while its top is still at the native fragment
// clearance. Once the reader moves on, preserve the usual point in the prose.
function fragmentLanding() {
  const article = document.querySelector<HTMLElement>('.chapter-prose');
  const element = article && addressedTarget(article, true);
  if (!element) return;
  const rect = element.getBoundingClientRect();
  const margin = parseFloat(getComputedStyle(element).scrollMarginTop);
  if (rect.height && Math.abs(rect.top - margin) <= 1) return { element, rect };
}

function distance(rect: DOMRect, line: number) {
  return Math.max(rect.top - line, line - rect.bottom, 0);
}

let session: ReadingSizes = {};
let sessionOnly = false;
function loadSizes() {
  if (!sessionOnly) {
    try { session = parseSizes(localStorage.getItem(storageKey)); } catch { sessionOnly = true; }
  }
  return session;
}

export function useReadingSizes(onChange?: () => void) {
  const [values, setValues] = useState<ReadingSizes>({});
  const [temporary, setTemporary] = useState(false);
  useLayoutEffect(() => {
    function restore() {
      const next = loadSizes();
      applySizes(document.documentElement, next);
      setValues(next);
      setTemporary(sessionOnly);
    }
    restore();
    const changed = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) restore();
    };
    window.addEventListener('storage', changed);
    const updated = (event: Event) => {
      const next = (event as CustomEvent<ReadingSizes>).detail;
      if (next) setValues(next);
      setTemporary(sessionOnly);
    };
    window.addEventListener('reader-size-change', updated);
    return () => { window.removeEventListener('storage', changed); window.removeEventListener('reader-size-change', updated); };
  }, []);
  function update(next: ReadingSizes) {
    const line = window.innerHeight * .43;
    const blocks = document.querySelectorAll<HTMLElement>(
      '.chapter-prose > :is(p,figure,ul,ol,blockquote,pre,.comparison-table,.chapter-note-pair), .section-heading > :is(h1,h2,h3,h4)',
    );
    const landing = fragmentLanding();
    const passage = landing ?? [...blocks].map(element => ({ element, rect: element.getBoundingClientRect() }))
      .filter(({ rect }) => rect.height && rect.bottom > 56 && rect.top < window.innerHeight)
      .sort((a, b) => distance(a.rect, line) - distance(b.rect, line))[0];
    const point = landing?.rect.top ?? (passage && Math.max(passage.rect.top, Math.min(line, passage.rect.bottom)));
    const fraction = passage && point !== undefined ? (point - passage.rect.top) / passage.rect.height : 0;
    session = next;
    try { localStorage.setItem(storageKey, JSON.stringify(next)); sessionOnly = false; } catch { sessionOnly = true; }
    applySizes(document.documentElement, next);
    if (passage && point !== undefined && window.scrollY > 0) {
      const rect = passage.element.getBoundingClientRect();
      window.scrollBy({ top: rect.top + fraction * rect.height - point, behavior: 'instant' });
    }
    onChange?.();
    window.dispatchEvent(new CustomEvent('reader-size-change', { detail: next }));
  }
  return { values, update, sessionOnly: temporary };
}
