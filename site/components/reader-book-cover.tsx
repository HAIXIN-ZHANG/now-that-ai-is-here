import Image from 'next/image';
import { bookCatalog, type CatalogueId } from '../config/books.ts';
import { withBasePath } from '../config/deployment.ts';
import type { Locale } from '../config/i18n.ts';

type Cover = { book: CatalogueId; locale: Locale; src?: never } | { src: string; book?: never; locale?: never };

/** The cover of a catalogue book, or the picture at `src` that a shelf book brings. */
export function ReaderBookCover({ book, locale, src, className, alt = '', eager = false }: Cover & {
  className?: string;
  alt?: string;
  eager?: boolean;
}) {
  return <Image unoptimized src={withBasePath(src ?? bookCatalog[book].editions[locale].readerCover, process.env.NEXT_PUBLIC_BASE_PATH)}
    width={740} height={1050} className={className} data-book={book ?? ''} alt={alt}
    aria-hidden={alt === '' ? true : undefined} loading={eager ? 'eager' : undefined} />;
}
