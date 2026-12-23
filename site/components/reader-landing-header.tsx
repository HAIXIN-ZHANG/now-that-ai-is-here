import type { BookId } from '../config/books.ts';
import { AppearanceControl } from './ui/appearance-control.tsx';
import { site } from '../config/site.ts';
import Link from 'next/link';
import { withBasePath } from '../config/deployment.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { SearchControl } from './search/search-control.tsx';
import { landingHeader } from '../styled-system/recipes/landing-header.js';

export function ReaderLandingHeader({ locale, directory = false, language, bookId = 'work', shelf = false }: {
  bookId?: BookId; locale: Locale; shelf?: boolean; directory?: boolean; language?: { href: string; label: string };
}) {
  const messages = getMessages(locale);
  const alternate = locale === 'zh' ? 'en' : 'zh';
  // Avoid speculative HEAD and RSC requests on these navigation-heavy pages.
  // Switching editions crosses root layouts and needs a document navigation anyway.
  const alternatePath = language?.href ?? localePath(alternate, directory ? 'read/' : '');
  const languageLabel = language?.label ?? (directory && locale === 'zh' ? 'English contents' : messages.switchLabel);
  return <header className={landingHeader()}>
    <Link prefetch={false} href={localePath(locale, 'books/')} aria-label={site.name[locale] + ' · ' + messages.books} className="v4-home-brand">
      <span className="v4-home-mark" aria-hidden="true" />{site.name[locale]}
    </Link>
    <div className="v4-home-tools">
      <SearchControl locale={locale} bookId={bookId} series={shelf} landing />
      {bookId !== 'guide' && <a className="v4-home-language" href={withBasePath(alternatePath, process.env.NEXT_PUBLIC_BASE_PATH)}
        hrefLang={alternate} lang={locale === 'zh' ? 'en' : 'zh-CN'}
        aria-label={locale === 'zh' && !languageLabel.startsWith('EN ') ? 'EN · ' + languageLabel : languageLabel}>
        {locale === 'zh' ? 'EN' : '中文'}
      </a>}
      <AppearanceControl locale={locale} landing />
    </div>
  </header>;
}
