'use client';

import { useLayoutEffect } from 'react';
import { bookCatalog } from '../config/books.ts';
import { withBasePath } from '../config/deployment.ts';
import type { Locale } from '../config/i18n.ts';

const movedAnchors = ['reading-routes', 'reading-routes-heading', 'book-title', 'start-reading', 'v4-books-title'];

/**
 * Volume I's introduction used to be the home page. Saved links to its sections still open the
 * home address, so pass them on. The introduction never sends a reader back, so this cannot loop.
 */
export function MovedAnchor({ locale }: { locale: Locale }) {
  useLayoutEffect(() => {
    const pass = () => {
      const { hash, search } = window.location;
      if (!movedAnchors.includes(hash.slice(1))) return;
      window.location.replace(withBasePath(bookCatalog.work.editions[locale].home, process.env.NEXT_PUBLIC_BASE_PATH) + search + hash);
    };
    pass();
    // An address edited in an open tab changes only the fragment and loads nothing.
    window.addEventListener('hashchange', pass);
    return () => window.removeEventListener('hashchange', pass);
  }, [locale]);
  return null;
}
