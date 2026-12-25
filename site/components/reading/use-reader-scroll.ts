import { useEffect, useState, type RefObject } from 'react';
import { readMobile } from './use-reader-media.ts';

type ElementRef = RefObject<HTMLElement | null>;

// How far the reader is through the chapter, and whether the dock is folded away while they read on.
export function useReaderScroll({ header, layout, dock }: { header: ElementRef; layout: ElementRef; dock: ElementRef }) {
  const [collapsed, setCollapsed] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    let frame = 0;
    let previous = window.scrollY;
    let scrollIntentUntil = 0;
    function measure(source: 'scroll' | 'layout') {
      const article = layout.current?.querySelector('.chapter-prose');
      if (!article || !element) return;
      const y = Math.max(0, window.scrollY);
      const head = element.getBoundingClientRect().height;
      const rect = article.getBoundingClientRect();
      const mobile = readMobile();
      const readable = window.innerHeight - head - (mobile ? 76 : 0);
      const percent = Math.round(100 * Math.max(0, Math.min(1, (head - rect.top) / Math.max(1, rect.height - readable))));
      const lift = Math.min(y / 56, 1);
      setProgress(percent);
      element.style.setProperty('--reader-lift', String(lift));
      layout.current?.style.setProperty('--reader-lift', String(lift));
      if (!mobile || y < 120 || percent >= 97) setCollapsed(false);
      else if (source === 'scroll' && performance.now() <= scrollIntentUntil && Math.abs(y - previous) >= 4) {
        const focus = document.activeElement;
        const protectedControl = focus?.matches(':focus-visible') && dock.current?.contains(focus) ||
          element.querySelector('dialog[open], .appearance-panel:popover-open, details[open]');
        if (y < previous) setCollapsed(false);
        else if (!protectedControl) setCollapsed(true);
      }
      previous = y;
    }
    function scroll() {
      if (!frame) frame = window.requestAnimationFrame(() => { frame = 0; measure('scroll'); });
    }
    const resize = () => measure('layout');
    function readerIntent(event: Event) {
      // A wide-screen wheel gesture must not collapse the mobile dock when
      // narrowing the viewport restores the current passage by scrolling.
      if (event.isTrusted && readMobile()) scrollIntentUntil = performance.now() + 600;
    }
    function keyboardIntent(event: KeyboardEvent) {
      if (event.target instanceof Element && event.target.closest('input, textarea, select, button, summary, [contenteditable]')) return;
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) readerIntent(event);
    }
    const observer = new ResizeObserver(resize);
    if (layout.current) observer.observe(layout.current);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
    window.addEventListener('wheel', readerIntent, { passive: true });
    window.addEventListener('touchmove', readerIntent, { passive: true });
    window.addEventListener('keydown', keyboardIntent);
    resize();
    return () => {
      window.cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('scroll', scroll); window.removeEventListener('resize', resize);
      window.removeEventListener('wheel', readerIntent); window.removeEventListener('touchmove', readerIntent);
      window.removeEventListener('keydown', keyboardIntent);
    };
  }, [dock, header, layout]);

  return { progress, collapsed, setCollapsed };
}
