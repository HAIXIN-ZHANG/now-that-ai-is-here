'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { IconButton, TextLink } from 'paperglass';
import { chapterVisitKeys, type ReaderScope } from '../../config/reader-scope.ts';
import { changedSinceVisit } from '../../content/edition-updates.ts';
import { crossIcon } from '../ui/cross-icon.tsx';
import { updateNotice } from '../../styled-system/recipes/update-notice.js';

type Props = ReaderScope & { chapterId: string; route: string; changedAt?: string };

export function UpdateNotice({ bookId, locale, chapterId, route, changedAt }: Props) {
  const { key, legacyKey } = chapterVisitKeys({ bookId, locale }, chapterId, process.env.NEXT_PUBLIC_BASE_PATH ?? '');
  const notice = useRef<HTMLElement>(null);
  const [shown, show] = useState<{ key: string; confirm: () => void }>();
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const read = () => localStorage.getItem(key) ?? (legacyKey && localStorage.getItem(legacyKey));
        const before = read();
        const previous = before && /^[1-9]\d*$/.test(before) ? Number(before) : undefined;
        const opened = Date.now();
        // A late acknowledgement must not overwrite another tab's visit or a reset.
        const confirm = () => {
          try {
            if (read() === before && (!previous || opened > previous)) localStorage.setItem(key, String(opened));
          } catch { /* Storage may have been disabled since the chapter opened. */ }
        };
        if (changedAt && changedSinceVisit({ changedAt }, previous)) show({ key, confirm });
        else confirm();
      } catch { /* Without a visit record there is no evidence of a change. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, [key, legacyKey, changedAt]);
  useEffect(() => {
    const element = notice.current;
    if (!element || shown?.key !== key || !('IntersectionObserver' in window)) return;
    // A reader who leaves near the top should still see the notice next time.
    const observer = new IntersectionObserver(entries => {
      if (!document.hidden && entries.some(entry => entry.intersectionRatio >= 0.5)) {
        shown.confirm();
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    const observe = () => {
      observer.disconnect();
      if (!document.hidden) observer.observe(element);
    };
    observe();
    document.addEventListener('visibilitychange', observe);
    return () => {
      document.removeEventListener('visibilitychange', observe);
      observer.disconnect();
    };
  }, [shown, key]);
  if (shown?.key !== key) return null;
  const zh = locale === 'zh';
  return <aside ref={notice} className={updateNotice()}>
    <p>{bookId === 'life'
      ? zh ? '上次读过以后，这一篇有更新' : 'This essay has changed since your last visit.'
      : zh ? '上次读过以后，这一章有更新' : 'This chapter has changed since your last visit.'}</p>
    <TextLink as={Link} href={route} onClick={shown.confirm}>{zh ? '查看更新记录' : 'View updates'}</TextLink>
    <IconButton label={zh ? '关闭' : 'Dismiss'} onClick={() => { shown.confirm(); show(undefined); }}>{crossIcon}</IconButton>
  </aside>;
}
