import type { BookId } from '../config/books.ts';
import Link from 'next/link';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { SearchControl } from './search/search-control.tsx';
import '../styles/chinese-reader-home.css';

export function ReaderLandingHeader({ locale, directory = false, language, bookId = 'work', shelf = false, brandHref, bookTitle }: {
  bookTitle?: string; bookId?: BookId; locale: Locale; shelf?: boolean; brandHref?: string; directory?: boolean; language?: { href: string; label: string };
}) {
  const messages = getMessages(locale);
  const alternate = locale === 'zh' ? 'en' : 'zh';
  return <header className="v4-home-bar">
    <Link href={brandHref ?? localePath(locale)} aria-label={bookTitle ?? (brandHref ? `${messages.authorName} · ${messages.books}` : undefined)} className="v4-home-brand">
      <span className="v4-home-mark" aria-hidden="true" />{bookTitle ?? messages.authorName}
    </Link>
    <div className="v4-home-tools">
      {!shelf && <SearchControl locale={locale} bookId={bookId} />}
      {bookId !== 'guide' && <Link className="v4-home-language" href={language?.href ?? localePath(alternate, directory ? 'read/' : '')}
        hrefLang={alternate} lang={locale === 'zh' ? 'en' : 'zh-CN'}
        aria-label={language?.label ?? (directory && locale === 'zh' ? 'English contents' : messages.switchLabel)}>
        {locale === 'zh' ? directory ? 'English' : 'EN' : '中文'}
      </Link>}
    </div>
  </header>;
}
