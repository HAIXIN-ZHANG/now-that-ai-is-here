'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { chapterVisitKeys, type ReaderScope } from '../../config/reader-scope.ts';
import { changedSinceVisit } from '../../content/edition-updates.ts';
import '../../styles/update-log.css';

type Props = ReaderScope & { chapterId: string; route: string; changedAt?: string };

export function UpdateNotice({ bookId, locale, chapterId, route, changedAt }: Props) {
  const { key, legacyKey } = chapterVisitKeys({ bookId, locale }, chapterId, process.env.NEXT_PUBLIC_BASE_PATH ?? '');
  const [shown, show] = useState('');
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const before = localStorage.getItem(key) ?? (legacyKey && localStorage.getItem(legacyKey));
        const previous = before && /^[1-9]\d*$/.test(before) ? Number(before) : undefined;
        localStorage.setItem(key, String(Date.now()));
        if (changedAt && changedSinceVisit({ changedAt }, previous)) show(key);
      } catch { /* Without a visit record there is no evidence of a change. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, [key, legacyKey, changedAt]);
  if (shown !== key) return null;
  const zh = locale === 'zh';
  return <aside className="update-notice">
    <p>{bookId === 'life'
      ? zh ? '上次读过以后，这一篇有更新' : 'This essay has changed since your last visit.'
      : zh ? '上次读过以后，这一章有更新' : 'This chapter has changed since your last visit.'}</p>
    <Link href={route}>{zh ? '查看更新记录' : 'View updates'}</Link>
    <button type="button" onClick={() => show('')}>{zh ? '关闭' : 'Dismiss'}</button>
  </aside>;
}
