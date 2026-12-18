'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { bookSelectionPath, getMessages, type Locale } from '../config/i18n.ts';
import { rememberBookReturn } from './reading/book-return.ts';

export function BooksLink({ locale, children, href, prefetch }: { prefetch?: boolean; locale: Locale; children?: ReactNode; href?: string }) {
  const label = getMessages(locale).books;
  return <Link prefetch={prefetch} className="books-link" href={href ?? bookSelectionPath(locale)} aria-label={label} onNavigate={() => rememberBookReturn()}>
    {children ?? label}
  </Link>;
}
