'use client';

import { useReaderTone } from '../theme/use-reader-tone.ts';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { bookCatalog, bookRoot, bookShortName, hasEdition, inCatalogue, openEdition, readingRoot, type BookId, type ShelfFacts } from '../config/books.ts';
import { getMessages, languageSwitchTarget, localePath, type Locale } from '../config/i18n.ts';
import { englishPractice } from '../config/practice-words.ts';
import { englishPracticeOpen, published } from '../config/published.ts';
import { shelfKinds, siteSections, type SectionId } from '../config/site-sections.ts';
import { site } from '../config/site.ts';
import { updatesName, updatesPath } from '../config/updates-address.ts';
import { bookMapPath } from '../config/volume-map-paths.ts';
import { AppearanceControl } from './appearance-control.tsx';
import { useWide } from './ui/use-wide.ts';
import { volumeOneDownloadLinks, volumeTwoProofDownload, volumeTwoProofs, volumeTwoProofLabel } from '../content/downloads.ts';
import { withBasePath } from '../config/deployment.ts';
import { usePathname } from 'next/navigation';
import { seriesFooter } from '../styled-system/recipes/series-footer.js';

export function VolumeTwoDownload({ locale }: { locale: Locale }) {
  return <a data-volume-two-proof={locale} download
    href={withBasePath(volumeTwoProofs[locale].path, process.env.NEXT_PUBLIC_BASE_PATH)}>
    {volumeTwoProofLabel(locale)}
  </a>;
}

const external = (path: string) => withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH);
const missingEdition = 'No English edition yet';

function Download({ path, name, detail, ...edition }: { path: string; name: string; detail: string } & Record<`data-${string}`, string>) {
  return <a className="series-download" {...edition} download href={external(path)}>{name}<small>{detail}</small></a>;
}

/** Each book with its own contents, updates and PDFs. */
function Books({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  return Object.values(bookCatalog).filter(({ section }) => section === 'books').map(({ id }) => {
    const { title } = bookCatalog[id].editions[locale];
    if (!hasEdition(id, locale)) return <div key={id} className="series-book"><strong>{title}</strong><span className="series-note">{missingEdition}</span></div>;
    return <div key={id} className="series-book">
      <Link prefetch={false} href={openEdition(id, locale).home}><strong>{title}</strong></Link>
      <div className="series-book-links">
        <Link prefetch={false} href={readingRoot(id, locale)}>{zh ? '目录' : 'Contents'}</Link>
        {id === 'work' && <>
          <Link prefetch={false} href={bookCatalog.work.editions[locale].home + '#reading-routes'}>{zh ? '阅读路线' : 'Reading routes'}</Link>
          <Link prefetch={false} href={bookMapPath(locale)}>{zh ? '全书地图' : 'A map of the book'}</Link>
        </>}
        <Link prefetch={false} href={bookRoot(id, locale) + 'updates/'}>{bookShortName(id, locale)}{zh ? '更新' : ' updates'}</Link>
      </div>
      {id === 'work' && volumeOneDownloadLinks(locale).map(({ edition, path, name, detail }) =>
        <Download key={edition} data-pdf-edition={edition} path={path} name={name} detail={detail} />)}
      {id === 'life' && <Download data-volume-two-proof={locale} {...volumeTwoProofDownload(locale)} />}
    </div>;
  });
}

function Practice({ locale }: { locale: Locale }) {
  if (locale === 'en') return englishPracticeOpen ? <>
    <Link prefetch={false} href="/practice/how-to-use/">{englishPractice.footer.guide}</Link>
    <Link prefetch={false} href="/practice/course-signup/">{englishPractice.footer.project}</Link>
    <Link prefetch={false} href="/practice/">{englishPractice.footer.all}</Link>
  </> : <span className="series-note">{missingEdition}</span>;
  const home = published.sections.practice.home.zh;
  return <>
    <Link prefetch={false} href={home + 'how-to-use/'}>先看怎么用</Link>
    <Link prefetch={false} href={home + 'course-signup/'}>课程报名系统</Link>
    <Link prefetch={false} href={home}>所有清单</Link>
  </>;
}

/** Who wrote the books and how they may be used. A shelf book states its own terms, which can differ. */
function Credits({ locale, shelf }: { locale: Locale; shelf?: ShelfFacts }) {
  const { author, licence } = shelf ?? { author: bookCatalog.work.rights.author[locale], licence: bookCatalog.work.rights.licence };
  return <div className="series-credits">
    <span>© {author}</span>
    <span>{!shelf && (locale === 'zh' ? '三本书：' : 'Three books: ')}{licence.url ? <a href={licence.url} rel="license">{licence.name}</a> : licence.name}</span>
  </div>;
}

export function SeriesFooter({ locale, bookId = 'work', recovery = false, shelf, language }: {
  locale: Locale; bookId?: BookId; recovery?: boolean; shelf?: ShelfFacts & { alternate?: string };
  /** Where the language link goes and what it says, on a page whose address in the other language only the server knows. */
  language?: { href: string; name: string };
}) {
  const { tone } = useReaderTone();
  const columns = useWide();
  const zh = locale === 'zh';
  const messages = getMessages(locale);
  const pathname = usePathname();
  const other = zh ? 'en' : 'zh';
  // This page in the other language, or that language's home page, which the label then names.
  const translated = !recovery && (inCatalogue(bookId) ? hasEdition(bookId, other) : shelf?.alternate);
  const target = language?.href ?? (translated ? shelf?.alternate ?? languageSwitchTarget(pathname ?? localePath(locale), locale, process.env.NEXT_PUBLIC_BASE_PATH).href : localePath(other));
  const languageName = language?.name ?? (zh ? target === localePath('en') ? '英文首页' : 'English' : translated ? '中文' : '中文首页');
  const sections = siteSections(locale), shelfPath = sections.find(({ id }) => id === 'shelf')?.href;
  const contents: Record<SectionId, ReactNode> = {
    books: <Books locale={locale} />,
    practice: <Practice locale={locale} />,
    shelf: !zh && !shelfKinds.en.length ? <span className="series-note">{missingEdition}</span> : shelfKinds[locale].map(({ id, name }) =>
      <Link key={id} prefetch={false} href={shelfPath + '?category=' + id} hrefLang={zh ? undefined : 'zh'}>{name}</Link>),
  };
  const updates = <Link prefetch={false} className="series-updates" href={updatesPath(locale)}>{updatesName[locale]}</Link>;
  const groups: { id: string; name: string; links: ReactNode }[] = [
    ...sections.map(({ id, name }) => ({ id, name, links: contents[id] })),
    { id: 'help', name: zh ? '项目与帮助' : 'Project and help', links: <>
      {updates}
      <Link prefetch={false} href={bookRoot(inCatalogue(bookId) ? bookId : 'work', locale) + 'known-issues/'}>{zh ? '已知问题' : 'Known issues'}</Link>
      <a href={site.issues}>{messages.feedback} <span aria-hidden="true">↗</span></a>
      <AppearanceControl locale={locale} footer />
      <a href={site.repository}>GitHub <span aria-hidden="true">↗</span></a>
      <a href={external(target)} hrefLang={other} lang={zh && languageName !== 'English' ? undefined : zh ? 'en' : 'zh-CN'}>{languageName}</a>
    </> },
  ];
  return <footer className={seriesFooter()} data-reader-tone={tone}>
    <nav aria-label={zh ? '页尾链接' : 'Footer links'} data-groups={groups.length}>
      {groups.map(({ id, name, links }) => columns ? <section key={id} data-group={id}><h2>{name}</h2><div>{links}</div></section>
        : <details key={id} data-group={id}><summary>{name}</summary><div>{links}</div></details>)}
      {/* On a phone nobody has to open a group to find it. The styles show one of the two. */}
      {updates}
    </nav>
    <Credits locale={locale} shelf={shelf} />
  </footer>;
}
