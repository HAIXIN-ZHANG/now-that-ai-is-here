'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { centreCurrentChapter } from './reader-sheet.tsx';
import type { Locale } from '../../config/i18n.ts';
import { Button } from '../ui/button.tsx';
import { readerRail } from '../../styled-system/recipes/reader-rail.js';

export function sectionTracker(scroll: HTMLElement) {
  const layout = scroll.closest('.chapter-layout');
  const header = layout?.querySelector('.reader-header');
  const article = layout?.querySelector('.chapter-prose');
  const title = article?.querySelector('h1');
  const links = Array.from(scroll.querySelectorAll<HTMLAnchorElement>('.reader-current-chapter-outline a[href^="#"]'));
  const sections = links.flatMap(link => {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    return heading && article?.contains(heading) ? [{ link, heading }] : [];
  });
  return () => {
    const readingLine = (header?.getBoundingClientRect().bottom ?? 0) + 32;
    const current = title && title.getBoundingClientRect().bottom >= readingLine
      ? undefined : sections.findLast(section => section.heading.getBoundingClientRect().top <= readingLine);
    for (const section of sections) {
      if (section === current) section.link.setAttribute('aria-current', 'location');
      else section.link.removeAttribute('aria-current');
    }
    return current?.link;
  };
}

export function centreSection(scroll: HTMLElement, section?: HTMLAnchorElement) {
  if (!section) return;
  const row = section.getBoundingClientRect();
  scroll.scrollTop += row.top + row.height / 2 - scroll.getBoundingClientRect().top - scroll.clientHeight / 2;
}

export function ReaderWideContents({ id, locale, open, pinned, togglePin, dismiss, chapterHash, centreCurrent, children }: {
  id: string;
  locale: Locale;
  open: boolean;
  pinned: boolean;
  togglePin: () => void;
  dismiss: () => void;
  chapterHash: string;
  centreCurrent: boolean;
  children: ReactNode;
}) {
  const panel = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const zh = locale === 'zh';
  useEffect(() => {
    if (!open || !panel.current || !scroller.current) return;
    const scroll = scroller.current;
    const assignSection = sectionTracker(scroll);
    const chapter = scroll.querySelector('[aria-current="page"]');
    if (centreCurrent) centreCurrentChapter(scroll);
    else if (chapter) {
      const top = scroll.getBoundingClientRect().top;
      const groupTop = chapter.closest('section')?.getBoundingClientRect().top ?? top;
      scroll.scrollTop += Math.max(groupTop - top - 8, chapter.getBoundingClientRect().top - top - 116);
    }
    let frame = 0;

    function schedule() { if (!frame) frame = requestAnimationFrame(() => { frame = 0; assignSection(); }); }
    centreSection(scroll, assignSection());
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
      cancelAnimationFrame(frame);
    };
  }, [open, chapterHash, centreCurrent]);

  return <aside ref={panel} id={id} className={readerRail()} data-open={open}
    aria-labelledby={id + '-title'} aria-hidden={!open} inert={!open}
    onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
    }}>
    <div className="reader-wide-contents-heading">
      <h2 id={id + '-title'}>{zh ? '目录' : 'Contents'}</h2>
      <Button visual={null} data-contents-pin aria-pressed={pinned} onClick={togglePin}>
        {pinned ? (zh ? '取消固定' : 'Unpin') : (zh ? '固定' : 'Pin')}
      </Button>
    </div>
    <div ref={scroller} className="reader-wide-contents-scroll">{children}</div>
  </aside>;
}
