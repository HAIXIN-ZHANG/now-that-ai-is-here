'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { withBasePath } from '../../config/deployment.ts';
import { getMessages } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { HomeCover } from './home-cover.tsx';
import { RecoveredSectionLink, useLastPosition } from './continue-reading.tsx';

export function ChineseHomeHero({ title, description, chapters, routes, actions }: {
  title: string;
  description: string;
  chapters: readonly ReadingLocator[];
  routes: ReactNode;
  actions: ReactNode;
}) {
  const saved = useLastPosition('zh', chapters);
  const m = getMessages('zh').continueReading;
  const first = chapters[0].href;
  const action = saved?.stale ? m.restart : saved ? '继续阅读' : '开始阅读';
  const labels = saved?.stale ? 'v4-last-chapter v4-last-fallback' : saved ? 'v4-last-chapter v4-last-section' : undefined;
  return <section className="v4-home-hero" data-returning={Boolean(saved)} aria-labelledby="book-title">
    <HomeCover locale="zh" compact={Boolean(saved)} />
    <div className="v4-home-introduction">
      <h1 id="book-title">{title.split(/(?<=，)/).map(line => <span key={line}>{line}</span>)}</h1>
      <p>{description}</p>
      {!saved && <blockquote className="v4-home-quote">页面说报名成功，为什么名单里没有你？</blockquote>}
    </div>
    <div className="v4-home-reading">
      {saved && <div className="v4-home-resume">
        <p>上次读到 · 只保存在这台设备上</p>
        <strong id="v4-last-chapter">{saved.chapter.title}</strong>
        <span id="v4-last-section">{saved.heading?.title ?? ''}</span>
        {saved.stale && <span id="v4-last-fallback">{saved.recovered ? '本章已更新。' : m.fallback}</span>}
      </div>}
      <a className="v4-home-primary" href={withBasePath(saved?.href ?? first, process.env.NEXT_PUBLIC_BASE_PATH)}
        hrefLang="zh" aria-describedby={labels}>{action}</a>
      <RecoveredSectionLink result={saved} locale="zh" />
      {saved && saved.href !== first && <Link prefetch={false} className="v4-home-restart" href={first} hrefLang="zh">从头开始</Link>}
    </div>
    {routes}
    {actions}
  </section>;
}
