'use client';

import type { ReactNode } from 'react';
import { withBasePath } from '../../config/deployment.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { HomeCover } from './home-cover.tsx';
import { RecoveredSectionLink, useLastPosition } from './continue-reading.tsx';
import { placeLabel, ReadingLink, resumeNote } from './resume-card.tsx';
import { readingRestart } from '../../styled-system/recipes/reading-restart.js';

export function ChineseHomeHero({ title, description, chapters, routes, actions }: {
  title: string;
  description: string;
  chapters: readonly ReadingLocator[];
  routes: ReactNode;
  actions: ReactNode;
}) {
  const saved = useLastPosition('zh', chapters);
  const first = chapters[0].href;
  const resuming = saved && saved.href !== first;
  // The place lives in this browser only. Say so beside it.
  const card = saved && { book: 'work' as const, locale: 'zh' as const, saved, place: placeLabel({ id: 'work', chapters }, 'zh', saved.chapter),
    note: saved.stale ? resumeNote(saved, 'zh') : [resumeNote(saved, 'zh'), '只保存在这台设备上'].filter(Boolean).join(' · ') };
  return <section className="v4-home-hero" data-returning={Boolean(saved)} aria-labelledby="book-title">
    <HomeCover locale="zh" compact={Boolean(saved)} />
    <div className="v4-home-introduction">
      <h1 id="book-title">{title.split(/(?<=，)/).map(line => <span key={line}>{line}</span>)}</h1>
      <p>{description}</p>
      {!saved && <blockquote className="v4-home-quote">页面说报名成功，为什么名单里没有你？</blockquote>}
    </div>
    <div className="v4-home-reading" id="start-reading">
      {resuming && <ReadingLink key="resume" locale="zh" onClick={saved.onContinue}
        href={withBasePath(saved.href, process.env.NEXT_PUBLIC_BASE_PATH)} card={card} />}
      <ReadingLink key="opening" locale="zh" className={resuming ? readingRestart() : 'v4-home-primary'}
        href={withBasePath(first, process.env.NEXT_PUBLIC_BASE_PATH)} label={resuming ? '从头开始' : '开始阅读'} card={!resuming && card} />
      <RecoveredSectionLink result={saved} locale="zh" />
    </div>
    {routes}
    {actions}
  </section>;
}
