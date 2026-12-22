import type { Metadata } from 'next';
import { bookCatalog, type BookId } from './books.ts';
import { withBasePath } from './deployment.ts';
import { getMessages, localePath, type Locale } from './i18n.ts';
import { site } from './site.ts';

type ReadingSurface = { kind: 'home' | 'directory' | 'companion' | 'shelf' }
  | { kind: 'chapter' | 'overview'; chapterId: string };
type PageIdentity = ReadingSurface & { route: string; title?: string; description?: string; alternate?: string };

export function seriesMetadataName(locale: Locale): string {
  return site.name[locale];
}

// A local mount and a rehearsal prefix do not claim a different public canonical URL.
const url = (route: string) => new URL(withBasePath(route, site.publicBasePath), site.publicOrigin);

export function shareCover(locale: Locale, bookId: BookId = 'work') {
  const edition = bookCatalog[bookId].editions[locale];
  return { url: url(edition.readerCover), alt: edition.title, width: 740, height: 1050 };
}

export function readingMetadata(locale: Locale, bookId: BookId | 'series', page: PageIdentity): Metadata {
  const edition = bookId === 'series' ? { title: seriesMetadataName(locale) } : bookCatalog[bookId].editions[locale];
  const title = page.title ?? edition.title;
  const description = page.description ?? ('description' in edition ? edition.description : edition.title);
  const cover = shareCover(locale, bookId === 'series' ? 'work' : bookId);
  return {
    title: { absolute: title }, description,
    alternates: { canonical: url(page.route).href,
      ...feedAlternates(locale),
      ...(page.alternate ? { languages: { en: url(locale === 'en' ? page.route : page.alternate).href,
        'zh-CN': url(locale === 'zh' ? page.route : page.alternate).href } } : {}),
    },
    openGraph: {
      type: page.kind === 'chapter' ? 'article' : 'website',
      siteName: seriesMetadataName(locale), locale: locale === 'zh' ? 'zh_CN' : 'en_AU',
      title, description, url: url(page.route), images: [cover],
    },
    twitter: { card: 'summary', title, description, images: [cover] },
    other: {
      'vctw:series': site.id, 'vctw:book': bookId, 'vctw:edition': locale, 'vctw:surface': page.kind,
      ...('chapterId' in page ? { 'vctw:chapter': page.chapterId } : {}),
    },
  };
}

export function missingMetadata(): Metadata {
  const english = getMessages('en');
  const seriesName = seriesMetadataName('en');
  const title = `${english.missing} | ${seriesName}`;
  return {
    // The global 404 renders its own title once the URL edition is known.
    description: english.missingDescription,
    openGraph: { type: 'website', siteName: seriesName, locale: 'en_AU', title, description: english.missingDescription },
    other: { 'vctw:series': site.id, 'vctw:edition': 'en', 'vctw:surface': 'not-found' },
  };
}

export function feedAlternates(locale: Locale) {
  const route = localePath(locale, 'updates/feed.xml');
  const href = new URL(withBasePath(route, site.publicBasePath), site.publicOrigin).href;
  return { types: { 'application/rss+xml': href } };
}
