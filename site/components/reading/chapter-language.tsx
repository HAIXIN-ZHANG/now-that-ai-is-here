'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from 'paperglass';
import type { Locale } from '../../config/i18n.ts';
import { Window } from '../ui/window.tsx';
import { chapterLanguage } from '../../styled-system/recipes/chapter-language.js';

export type ChapterLanguage = {
  href: string;
  english: 'full' | 'overview' | 'unavailable';
  englishTitle?: string;
  englishEdition?: 'original' | 'revised';
  trial?: boolean;
};

export function ChapterLanguageSwitch({ locale, chapter }: { locale: Locale; chapter: ChapterLanguage }) {
  const zh = locale === 'zh';
  const other = zh ? 'en' : 'zh';
  const visible = zh ? 'EN' : '中文';
  const label = zh ? '阅读语言' : 'Reading language';
  const [open, setOpen] = useState(false);
  const notice = !zh ? 'Switching opens the Chinese chapter at the beginning.'
    : chapter.english === 'unavailable' ? '这一章暂无英文版。可以前往英文目录。'
      : chapter.englishEdition === 'original' && chapter.trial && chapter.english === 'full'
        ? '这个修订稿的英译尚未接入。可先阅读初版英文。'
        : '切换后从对应的英文页面开头阅读。';
  const destination = zh
    ? chapter.english === 'unavailable' ? '打开英文目录'
      : chapter.english === 'full' ? chapter.englishEdition === 'original' ? '初版英文全文' : '英文全文'
        : '英文概览 · 正文为中文'
    : chapter.trial ? 'Read the paired Chinese chapter' : 'Read the Chinese original';
  return <div className={chapterLanguage()}>
    <Button variant="plain" className="chapter-language-trigger" aria-haspopup="dialog" aria-label={`${visible} · ${label}`} onClick={event => {
      // WebKit can leave pointer focus on <main>. Give the window its real return target.
      event.currentTarget.focus({ preventScroll: true });
      setOpen(true);
    }}>{visible}</Button>
    <Link href={chapter.href} hrefLang={other} className="chapter-language-native" aria-label={`${visible} · ${destination}`}>
      {visible}
    </Link>
    <Window open={open} onOpenChange={setOpen} title={label} closeLabel={zh ? '完成' : 'Done'} className="chapter-language-panel">
      <ul>
        <li aria-current="true">
          <strong>{zh ? '中文' : 'English'}</strong>
          <small>{zh ? chapter.trial ? '当前篇章' : '初版' : chapter.english === 'overview' ? 'Current edition · Overview' : chapter.trial ? 'Full text' : 'Original edition'}</small>
        </li>
        <li><Link href={chapter.href} hrefLang={other}>
          <strong lang={zh ? 'en' : 'zh-CN'}>{zh ? 'English' : '中文'}</strong>
          <small>{destination}{chapter.englishTitle && zh && chapter.english !== 'unavailable' && <> · <span lang="en">{chapter.englishTitle}</span></>}</small>
        </Link></li>
      </ul>
      <p>{notice}</p>
    </Window>
  </div>;
}
