import Image from 'next/image';
import { bookCatalog, type ShelfBookId } from '../config/books.ts';
import { withBasePath } from '../config/deployment.ts';
import type { Locale } from '../config/i18n.ts';

export function ReaderBookCover({ book, locale, className, alt = '', eager = false }: {
  book: ShelfBookId;
  locale: Locale;
  className?: string;
  alt?: string;
  eager?: boolean;
}) {
  return <Image unoptimized src={withBasePath(bookCatalog[book].editions[locale].readerCover, process.env.NEXT_PUBLIC_BASE_PATH)}
    width={740} height={1050} className={className} data-book={book} alt={alt}
    aria-hidden={alt === '' ? true : undefined} loading={eager ? 'eager' : undefined} />;
}
