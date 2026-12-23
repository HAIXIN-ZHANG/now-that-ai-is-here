'use client';

import { useReaderTone } from '../theme/use-reader-tone.ts';
import { Fragment, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { bookCatalog, readingRoot, type BookId } from '../config/books.ts';
import { alternateLocalePath, getMessages, localePath, type Locale } from '../config/i18n.ts';
import { site } from '../config/site.ts';
import { bookMapPath } from '../config/volume-map-paths.ts';
import { AppearanceControl } from './ui/appearance-control.tsx';
import { volumeOneDownloadLinks, volumeTwoProofs, volumeTwoProofLabel } from '../content/downloads.ts';
import { withBasePath } from '../config/deployment.ts';
import { usePathname } from 'next/navigation';
import { seriesFooter } from '../styled-system/recipes/series-footer.js';

const wide = () => matchMedia('(min-width: 768px)');
function subscribe(change: () => void) {
  const media = wide();
  media.addEventListener('change', change);
  return () => media.removeEventListener('change', change);
}

export function VolumeTwoDownload({ locale }: { locale: Locale }) {
  return <a data-volume-two-proof={locale} download
    href={withBasePath(volumeTwoProofs[locale].path, process.env.NEXT_PUBLIC_BASE_PATH)}>
    {volumeTwoProofLabel(locale)}
  </a>;
}

export function SeriesFooter({ locale, bookId = 'work', recovery = false }: { locale: Locale; bookId?: BookId; recovery?: boolean }) {
  const { tone } = useReaderTone();
  const columns = useSyncExternalStore(subscribe, () => wide().matches, () => false);
  const zh = locale === 'zh';
  const messages = getMessages(locale);
  const pathname = usePathname();
  const alternate = recovery ? localePath(zh ? 'en' : 'zh') : alternateLocalePath(pathname ?? localePath(locale), locale, process.env.NEXT_PUBLIC_BASE_PATH);
  const home = localePath(locale);
  const books = localePath(locale, 'books/');
  const root = books + { work: 'volume-one', life: 'everyday-life', guide: 'production-guide' }[bookId] + '/';
  const editions = [bookCatalog.work.editions[locale], bookCatalog.life.editions[locale],
    ...(zh ? [bookCatalog.guide.editions.zh] : [])];
  const groups = [
    { title: zh ? '三本书' : 'Books in English', links: <>
      {editions.map(({ title, home }) => <Fragment key={home}>
        <Link prefetch={false} href={home}>{title}</Link>
        {home === bookCatalog.life.editions[locale].home && <VolumeTwoDownload locale={locale} />}
      </Fragment>)}
      <Link prefetch={false} href={books}>{zh ? '选书' : 'Bookshelf'}</Link>
    </> },
    { title: zh ? '阅读 · 第一册' : 'Read Volume I', links: <>
      <Link prefetch={false} href={readingRoot('work', locale)}>{messages.contents}</Link>
      <Link prefetch={false} href={home + '#reading-routes'}>{zh ? '阅读路线' : 'Reading routes'}</Link>
      <Link prefetch={false} href={bookMapPath(locale)}>{zh ? '全书地图' : 'A map of the book'}</Link>
      {volumeOneDownloadLinks(locale).map(({ edition, path, label }) =>
        <a key={edition} data-pdf-edition={edition} download href={withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH)}>{label}</a>)}

    </> },
    { title: zh ? '这个项目' : 'Project', links: <>
      {bookId !== 'work' && <Link prefetch={false} href={root + 'about/'}>{zh ? '关于这一版' : 'About this edition'}</Link>}
      <Link prefetch={false} href={root + 'updates/'}>{zh ? '更新记录' : 'Updates'}</Link>
      <Link prefetch={false} href={root + 'known-issues/'}>{zh ? '已知问题' : 'Known issues'}</Link>
      <a href={site.repository}>GitHub ↗</a>
    </> },
    { title: zh ? '帮助' : 'Help', links: <>
      <a href={site.issues}>{messages.feedback} <span aria-hidden="true">↗</span></a>
      <AppearanceControl locale={locale} footer />
      {bookId !== 'guide' && <a href={withBasePath(alternate, process.env.NEXT_PUBLIC_BASE_PATH)}
        hrefLang={zh ? 'en' : 'zh'} lang={zh ? 'en' : 'zh-CN'}>{zh ? 'English' : '中文'}</a>}
    </> },
  ];
  return <footer className={seriesFooter()} data-reader-tone={tone}>
    <nav aria-label={zh ? '页尾链接' : 'Footer links'}>
      {groups.map(({ title, links }) => columns ? <section key={title}><h2>{title}</h2><div>{links}</div></section> : <details key={title}>
        <summary>{title}</summary>
        <div>{links}</div>
      </details>)}
    </nav>
    <div className="series-credits">
      <span>© {messages.authorName}</span>
      <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="license">CC BY-SA 4.0</a>
    </div>
  </footer>;
}
