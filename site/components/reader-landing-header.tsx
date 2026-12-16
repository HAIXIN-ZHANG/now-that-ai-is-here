import type { BookId } from '../config/books.ts';
import Link from 'next/link';
import { withBasePath } from '../config/deployment.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { SearchControl } from './search/search-control.tsx';
import '../styles/chinese-reader-home.css';

export function ReaderLandingHeader({ locale, directory = false, language, bookId = 'work', shelf = false, brandHref, bookTitle }: {
  bookTitle?: string; bookId?: BookId; locale: Locale; shelf?: boolean; brandHref?: string; directory?: boolean; language?: { href: string; label: string };
}) {
  const messages = getMessages(locale);
  const alternate = locale === 'zh' ? 'en' : 'zh';
  // Avoid speculative HEAD and RSC requests on these navigation-heavy pages.
  // Switching editions crosses root layouts and needs a document navigation anyway.
  const alternatePath = language?.href ?? localePath(alternate, directory ? 'read/' : '');
  return <header className="v4-home-bar">
    <Link prefetch={false} href={brandHref ?? localePath(locale)} aria-label={bookTitle ?? (brandHref ? `${messages.authorName} · ${messages.books}` : undefined)} className="v4-home-brand">
      <span className="v4-home-mark" aria-hidden="true" />{bookTitle ?? messages.authorName}
    </Link>
    <div className="v4-home-tools">
      {!shelf && <SearchControl locale={locale} bookId={bookId} />}
      {bookId !== 'guide' && <a className="v4-home-language" href={withBasePath(alternatePath, process.env.NEXT_PUBLIC_BASE_PATH)}
        hrefLang={alternate} lang={locale === 'zh' ? 'en' : 'zh-CN'}
        aria-label={language?.label ?? (directory && locale === 'zh' ? 'English contents' : messages.switchLabel)}>
        {locale === 'zh' ? directory ? 'English' : 'EN' : '中文'}
      </a>}
    </div>
  </header>;
}
