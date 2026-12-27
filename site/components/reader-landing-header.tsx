import { hasEdition, inCatalogue, type BookId } from '../config/books.ts';
import { published } from '../config/published.ts';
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

const practiceSection = published.sections.practice;

export function ReaderLandingHeader({ locale, directory = false, language, bookId = 'work', shelf = false, practice }: {
  bookId?: BookId; locale: Locale; shelf?: boolean; directory?: boolean; language?: { href: string; label: string };
  practice?: 'page' | 'section';
}) {
  const messages = getMessages(locale);
  const alternate = locale === 'zh' ? 'en' : 'zh';
  // Avoid speculative HEAD and RSC requests on these navigation-heavy pages.
  // Switching editions crosses root layouts and needs a document navigation anyway.
  const alternatePath = language?.href ?? localePath(alternate, directory ? 'read/' : '');
  // Without a counterpart or a directory, as in practice and on a missing page, the link opens the other home page.
  const languageLabel = language?.label ?? (!directory ? (locale === 'zh' ? '' : '中文 · ') + messages.switchHomeLabel
    : locale === 'zh' ? 'English contents' : messages.switchLabel);
  return <header className={landingHeader()}>
    <Link prefetch={false} href={localePath(locale)} aria-label={site.name[locale] + ' · ' + messages.home} className="v4-home-brand">
      <SiteMark />{site.name[locale]}
    </Link>
    <div className="v4-home-tools">
      {/* Chinese only until English checklists exist. */}
      {locale === 'zh' && <Link prefetch={false} href={practiceSection.home.zh} className="v4-home-practice"
        aria-current={practice === 'page' ? 'page' : practice ? 'true' : undefined}>{practiceSection.name.zh}</Link>}
      <SearchControl locale={locale} bookId={bookId} series={shelf} landing />
      {(inCatalogue(bookId) ? hasEdition(bookId, alternate) : language) && <a className="v4-home-language" href={withBasePath(alternatePath, process.env.NEXT_PUBLIC_BASE_PATH)}
        hrefLang={alternate} lang={locale === 'zh' ? 'en' : 'zh-CN'}
        aria-label={locale === 'zh' && !languageLabel.startsWith('EN ') ? 'EN · ' + languageLabel : languageLabel}>
        {locale === 'zh' ? 'EN' : '中文'}
      </a>}
      <AppearanceControl locale={locale} landing />
    </div>
  </header>;
}
