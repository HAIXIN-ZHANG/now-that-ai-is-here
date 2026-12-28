'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { SeriesPage } from './series-page.tsx';
import Link from 'next/link';
import { hasEdition, openEdition } from '../config/books.ts';
import { withBasePath } from '../config/deployment.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { chapterRoot } from '../config/reader-scope.ts';
import { bookAt, sectionAt, siteSections } from '../config/site-sections.ts';
import { site } from '../config/site.ts';
import { missingPage } from '../styled-system/recipes/missing-page.js';
import { SectionLinks, type SectionLink } from './section-links.tsx';

const subscribe = () => () => {};
function urlEdition(): Locale {
  const path = window.location.pathname;
  const prefix = process.env.NEXT_PUBLIC_BASE_PATH;
  return ['/read/', '/books/'].some(route => path.startsWith(withBasePath(route, prefix))) ? 'en' : 'zh';
}

/** The contents of the book this address belongs to, then every section, the one the reader was in first. */
function waysOut(locale: Locale, pathname: string | null): SectionLink[] {
  const book = pathname === null ? undefined : bookAt(pathname);
  const contents = book && hasEdition(book, locale) ? [{ id: 'contents', name: locale === 'zh' ? '目录' : 'Contents',
    line: openEdition(book, locale).title, href: chapterRoot({ bookId: book, locale }) }] : [];
  return [...contents, ...siteSections(locale, pathname === null ? undefined : sectionAt(pathname))];
}

function MissingEdition({ locale, pathname = null, auxiliary = false }: { locale: Locale; pathname?: string | null; auxiliary?: boolean }) {
  const zh = locale === 'zh';
  const messages = getMessages(locale);
  const headingId = auxiliary ? 'missing-title-zh' : 'missing-title';
  return <section className={missingPage()} lang={zh ? 'zh-CN' : 'en'} aria-labelledby={headingId} data-auxiliary={auxiliary || undefined}>
    {!auxiliary && <p aria-hidden="true" className="reader-missing-code">404</p>}
    {auxiliary ? <h2 id={headingId}>{messages.missing}</h2> : <h1 id={headingId}>{messages.missing}</h1>}
    <SectionLinks label={zh ? '网站的栏目' : 'Sections of this site'} sections={waysOut(locale, pathname)} />
    <Link className="reader-missing-home" href={localePath(locale)}>{zh ? '回到首页' : 'Back to home'}</Link>
  </section>;
}

export function NotFoundContent({ locale }: { locale?: Locale }) {
  const actual = useSyncExternalStore(subscribe, urlEdition, () => null);
  const resolved = locale ?? actual ?? 'en';
  useEffect(() => {
    if (!locale && actual) document.documentElement.lang = actual === 'zh' ? 'zh-CN' : 'en';
  }, [actual, locale]);
  const pathname = actual && window.location.pathname;
  return <SeriesPage locale={resolved} recovery>
    {!locale && <title>{`${getMessages(resolved).missing} | ${site.name[resolved]}`}</title>}
    <ReaderLandingHeader locale={resolved} section={pathname === null ? null : sectionAt(pathname) ?? null} />
    <MissingEdition locale={resolved} pathname={pathname} />
    {!locale && actual === null && <MissingEdition locale="zh" auxiliary />}
  </SeriesPage>;
}
