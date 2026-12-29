import { inCatalogue, type BookId } from '../config/books.ts';
import { siteSections, type SectionId } from '../config/site-sections.ts';
import { AppearanceControl } from './appearance-control.tsx';
import { site } from '../config/site.ts';
import Link from 'next/link';
import { withBasePath } from '../config/deployment.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { SearchControl } from './search/search-control.tsx';
import { landingHeader } from '../styled-system/recipes/landing-header.js';

// An open book on an accent tile. Keep the same drawing in app/icon.svg.
function SiteMark() {
  return <svg className="v4-home-mark" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="7" />
    <path d="M6 8.2c3.6-.6 6.8.2 9.1 2.3v14.6c-2.3-2-5.5-2.7-9.1-2.1Z" />
    <path d="M26 8.2c-3.6-.6-6.8.2-9.1 2.3v14.6c2.3-2 5.5-2.7 9.1-2.1Z" />
  </svg>;
}

/**
 * The header of every page except a chapter: the site's name, its sections and the reader's tools.
 * `language` is this page in the other language. Without it the link opens the other home page and says so.
 */
export function ReaderLandingHeader({ locale, language, bookId = 'work', section = inCatalogue(bookId) ? 'books' : 'shelf', entrance = false }: {
  locale: Locale; language?: string; bookId?: BookId;
  /** The section to mark: the book's own, or none on a page that belongs to no section. */
  section?: SectionId | null;
  /** This is the section's own first page. */
  entrance?: boolean;
}) {
  const messages = getMessages(locale);
  const zh = locale === 'zh', alternate = zh ? 'en' : 'zh';
  return <header className={landingHeader()}><div className="v4-home-row">
    <Link prefetch={false} href={localePath(locale)} aria-label={site.name[locale] + ' · ' + messages.home} className="v4-home-brand">
      <SiteMark />{site.name[locale]}
    </Link>
    <nav className="v4-home-sections" aria-label={zh ? '栏目' : 'Sections'}>
      {siteSections(locale).map(({ id, name, href, panel }) => <Link key={id} prefetch={false} href={id === 'books' || !zh ? panel : href}
        aria-current={id !== section ? undefined : entrance ? 'page' : 'true'}><span>{name}</span></Link>)}
    </nav>
    <div className="v4-home-tools">
      <SearchControl locale={locale} bookId={bookId} />
      {/* Changing language crosses root layouts, so it needs a document navigation. */}
      {language ? <a className="v4-home-language" href={withBasePath(language, process.env.NEXT_PUBLIC_BASE_PATH)}
        hrefLang={alternate} lang={zh ? 'en' : 'zh-CN'} aria-label={messages.switchLabel}>{zh ? 'EN' : '中文'}</a>
        : <a className="v4-home-language" aria-label={section === 'practice' ? zh ? '英文首页，English home' : '中文首页, Chinese home' : undefined}
          title={section === 'practice' ? zh ? '这一页还没有英文版，会去英文首页。' : 'This page isn’t in Chinese yet. This link goes to the Chinese home page.' : undefined}
          href={withBasePath(localePath(alternate) + (section === 'practice' ? '#practice' : ''), process.env.NEXT_PUBLIC_BASE_PATH)}
          hrefLang={alternate} lang={zh ? undefined : 'zh-CN'}>{zh ? '英文首页' : '中文首页'}</a>}
      <AppearanceControl locale={locale} landing />
    </div>
  </div></header>;
}
