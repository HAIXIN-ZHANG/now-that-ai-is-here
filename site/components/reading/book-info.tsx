import Link from 'next/link';
import type { Locale } from '../../config/i18n.ts';
import { getMessages } from '../../config/i18n.ts';
import { site } from '../../config/site.ts';
import { MaskIcon } from '../ui/mask-icon.tsx';

// Server-rendered secondary information, independent of chapter navigation and its scroller.
export function BookInfo({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  return <section className="book-info" aria-label={messages.bookInformation}>
    <p className="book-info-author"><span className="book-info-label">{messages.authorCaption}</span><span className="book-info-name">{messages.authorName}</span></p>
    <a href={site.issues}><MaskIcon name="message" className="book-info-icon" /><span>{messages.feedback}</span></a>
    <Link href={(locale === 'zh' ? '/zh' : '') + '/books/volume-one/known-issues/'}>
      {locale === 'zh' ? '已知问题' : 'Known issues'}
    </Link>
  </section>;
}
