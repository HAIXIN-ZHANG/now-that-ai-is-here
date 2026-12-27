import Link from 'next/link';
import type { ReactNode } from 'react';
import { bookCatalog } from '../config/books.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { site } from '../config/site.ts';
import { VolumeOneDownload } from './volume-one-download.tsx';
import { readerFooter } from '../styled-system/recipes/reader-footer.js';

export function ReaderFooter({ locale, prefetch, languageHref, mapLink, volumeOneChapter = false, showLanguage = true, extra }: {
  locale: Locale; prefetch?: boolean; languageHref?: string; mapLink?: ReactNode; volumeOneChapter?: boolean; showLanguage?: boolean; extra?: ReactNode;
}) {
  const messages = getMessages(locale);
  const zh = locale === 'zh';
  const other = zh ? 'en' : 'zh';
  const title = <Link prefetch={prefetch} href={bookCatalog.work.editions[locale].home}>{messages.title}</Link>;
  const { url, name } = bookCatalog.work.rights.licence;
  const licence = <a href={url} rel="license">{name}</a>;
  const source = <a href={site.repository}>{zh ? '源文件在 GitHub' : 'Source on GitHub'}</a>;
  return <footer className={readerFooter()} aria-label={zh ? '关于本书' : 'About the book'}>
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
      {showLanguage && <Link prefetch={prefetch} href={languageHref ?? bookCatalog.work.editions[other].home} hrefLang={other} lang={zh ? 'en' : 'zh-CN'}>
        {zh ? languageHref === '/read/' ? 'English contents' : 'English' : '中文'}
      </Link>}
      {volumeOneChapter && <VolumeOneDownload locale={locale} compact />}
      {extra}
    </nav>
  </footer>;
}
