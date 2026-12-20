import { SeriesFooter } from './series-footer.tsx';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { site } from '../config/site.ts';
import { VolumeOneDownload } from './volume-one-download.tsx';

export function ReaderFooter({ locale, prefetch, languageHref, mapLink, volumeOneChapter = false, roomyCredits = false, showLanguage = true, showFeedback = false, extra }: {
  locale: Locale; prefetch?: boolean; languageHref?: string; mapLink?: ReactNode; volumeOneChapter?: boolean; roomyCredits?: boolean; showLanguage?: boolean; showFeedback?: boolean; extra?: ReactNode;
}) {
  if (roomyCredits) return <SeriesFooter locale={locale} />;
  const messages = getMessages(locale);
  const zh = locale === 'zh';
  const other = zh ? 'en' : 'zh';
  const title = <Link prefetch={prefetch} href={localePath(locale)}>{messages.title}</Link>;
  const licence = <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="license">CC BY-SA 4.0</a>;
  const source = <a href={site.repository}>{zh ? '源文件在 GitHub' : 'Source on GitHub'}</a>;
  return <footer className="v4-reader-footer" data-volume-one={volumeOneChapter || undefined} aria-label={zh ? '关于本书' : 'About the book'}>
    <div>
      <p>{title}{volumeOneChapter
        ? <span className="chapter-footer-byline">{messages.authorName}</span>
        : <> · {messages.authorName}</>}</p>
      <p>{licence} · {source}</p>
    </div>
    <nav aria-label={zh ? '页尾链接' : 'Footer links'}>
      <Link prefetch={prefetch} href={localePath(locale, 'read/')}>{messages.contents}</Link>
      {mapLink}
      {!volumeOneChapter && <VolumeOneDownload locale={locale} />}
      {showFeedback && <a href={site.issues}>{messages.feedback}</a>}
      {showLanguage && <Link prefetch={prefetch} href={languageHref ?? localePath(other)} hrefLang={other} lang={zh ? 'en' : 'zh-CN'}>
        {zh ? languageHref === '/read/' ? 'English contents' : 'English' : '中文'}
      </Link>}
      {volumeOneChapter && <VolumeOneDownload locale={locale} compact />}
      {extra}
    </nav>
  </footer>;
}
