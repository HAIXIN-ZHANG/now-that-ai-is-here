'use client';

import { useReaderTone } from '../theme/use-reader-tone.ts';
import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { bookCatalog, bookRoot, booksIn, hasEdition, inCatalogue, readingRoot, type BookId, type ShelfFacts } from '../config/books.ts';
import { published } from '../config/published.ts';
import { bookSelectionPath, getMessages, languageSwitchTarget, localePath, type Locale } from '../config/i18n.ts';
import { site } from '../config/site.ts';
import { bookMapPath } from '../config/volume-map-paths.ts';
import { AppearanceControl } from './appearance-control.tsx';
import { volumeOneDownloadLinks, volumeTwoProofDownload, volumeTwoProofs, volumeTwoProofLabel } from '../content/downloads.ts';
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

/** Who wrote the book on this page and how it may be used. A shelf book states its own. */
function Credits({ bookId, locale, shelf, besideShelf }: { bookId: BookId; locale: Locale; shelf?: ShelfFacts; besideShelf: boolean }) {
  const { author, licence } = inCatalogue(bookId)
    ? { author: bookCatalog[bookId].rights.author[locale], licence: bookCatalog[bookId].rights.licence } : shelf!;
  return <div className="series-credits">
    <span>© {author}</span>
    <span>{besideShelf && '三本书：'}{licence.url ? <a href={licence.url} rel="license">{licence.name}</a> : licence.name}</span>
  </div>;
}

export function SeriesFooter({ locale, bookId = 'work', recovery = false, shelf, besideShelf = false }: {
  locale: Locale; bookId?: BookId; recovery?: boolean; shelf?: ShelfFacts & { alternate?: string };
  /** A Chinese page that also shows shelf books, which this licence does not cover. */
  besideShelf?: boolean;
}) {
  const { tone } = useReaderTone();
  const columns = useSyncExternalStore(subscribe, () => wide().matches, () => false);
  const zh = locale === 'zh';
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH;
  const proof = volumeTwoProofDownload(locale);
  const messages = getMessages(locale);
  const pathname = usePathname();
  const target = languageSwitchTarget(pathname ?? localePath(locale), locale, basePath);
  const alternate = recovery ? localePath(zh ? 'en' : 'zh') : target.href;
  const languageName = zh ? 'English' : '中文';
  const opensHome = recovery || target.ariaLabel === messages.switchHomeLabel;
  const root = bookRoot(bookId, locale);
  const { practice } = published.sections;
  const translated = inCatalogue(bookId) ? hasEdition(bookId, zh ? 'en' : 'zh') : shelf?.alternate;
  const groups = [
    { title: zh ? '三本书' : 'Books in English', links: <>
      {booksIn(locale).map(({ title, home }) => <Link key={home} prefetch={false} href={home}>{title}</Link>)}
      <Link prefetch={false} href={bookSelectionPath(locale)}>{zh ? '选书' : 'Bookshelf'}</Link>
    </> },
    { title: zh ? '阅读 · 第一册' : 'Read Volume I', links: <>
      <Link prefetch={false} href={readingRoot('work', locale)}>{messages.contents}</Link>
      <Link prefetch={false} href={bookCatalog.work.editions[locale].home + '#reading-routes'}>{zh ? '阅读路线' : 'Reading routes'}</Link>
      <Link prefetch={false} href={bookMapPath(locale)}>{zh ? '全书地图' : 'A map of the book'}</Link>
    </> },
    { title: zh ? '下载 PDF' : 'PDF downloads', links: <>
      {volumeOneDownloadLinks(locale).map(({ edition, path, name, detail }) =>
        <a key={edition} className="series-download" data-pdf-edition={edition} download href={withBasePath(path, basePath)}>{name}<small>{detail}</small></a>)}
      <a className="series-download" data-volume-two-proof={locale} download href={withBasePath(proof.path, basePath)}>{proof.name}<small>{proof.detail}</small></a>
    </> },
    { title: zh ? '项目与帮助' : 'Project and help', links: <>
      {zh && <Link prefetch={false} href={practice.home.zh}>{practice.name.zh}</Link>}
      {bookId !== 'work' && !shelf && <Link prefetch={false} href={root + 'about/'}>{zh ? '关于这一版' : 'About this edition'}</Link>}
      {!shelf && <Link prefetch={false} href={root + 'updates/'}>{zh ? '更新记录' : 'Updates'}</Link>}
      {!shelf && <Link prefetch={false} href={root + 'known-issues/'}>{zh ? '已知问题' : 'Known issues'}</Link>}
      <a href={site.issues}>{messages.feedback} <span aria-hidden="true">↗</span></a>
      <AppearanceControl locale={locale} footer />
      <a href={site.repository}>GitHub <span aria-hidden="true">↗</span></a>
      {translated && <a href={withBasePath(shelf?.alternate ?? alternate, basePath)}
        hrefLang={zh ? 'en' : 'zh'} lang={zh ? 'en' : 'zh-CN'}
        aria-label={opensHome ? `${languageName} · ${messages.switchHomeLabel}` : undefined}>{languageName}</a>}
    </> },
  ];
  return <footer className={seriesFooter()} data-reader-tone={tone}>
    <nav aria-label={zh ? '页尾链接' : 'Footer links'}>
      {groups.map(({ title, links }) => columns ? <section key={title}><h2>{title}</h2><div>{links}</div></section> : <details key={title}>
        <summary>{title}</summary>
        <div>{links}</div>
      </details>)}
    </nav>
    <Credits bookId={bookId} locale={locale} shelf={shelf} besideShelf={besideShelf} />
  </footer>;
}
