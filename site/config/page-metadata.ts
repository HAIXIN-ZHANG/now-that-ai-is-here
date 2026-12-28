import type { Metadata } from 'next';
import { bookCatalog, booksIn, inCatalogue, type BookId } from './books.ts';
import { withBasePath } from './deployment.ts';
import { getMessages, localePath, type Locale } from './i18n.ts';
import { shareImage, type ShareSection } from './share-images.ts';
import { siteSections } from './site-sections.ts';
import { site } from './site.ts';
import { updatesName } from './updates-address.ts';

type ReadingSurface = { kind: 'home' | 'directory' | 'companion' | 'shelf' | 'bookshelf' | 'updates' | 'notice' }
  | { kind: 'chapter' | 'overview'; chapterId: string };
type PageIdentity = ReadingSurface & { route: string; title?: string; description?: string; alternate?: string; section?: ShareSection;
  /** A shelf book's own cover. Without one its pages share no picture, never another book's. */
  cover?: string | null };

export function seriesMetadataName(locale: Locale): string {
  return site.name[locale];
}

// A local mount and a rehearsal prefix do not claim a different public canonical URL.
export const publicUrl = (route: string) => new URL(withBasePath(route, site.publicBasePath), site.publicOrigin).href;

/** The Chinese edition is written in Simplified Chinese, for readers in any country. */
export const searchLanguage = { en: 'en', zh: 'zh-Hans' } as const;

// Only pages with a real counterpart name each other. Readers of any other language get the English one.
function languageLinks(locale: Locale, route: string, alternate: string) {
  const en = publicUrl(locale === 'en' ? route : alternate);
  return { en, [searchLanguage.zh]: publicUrl(locale === 'zh' ? route : alternate), 'x-default': en };
}

/** What a book's update log and the feed hold. */
export const updatesText = { zh: '书稿修订与出版公告', en: 'Book revisions and publication notes' };

const sectionNames = (locale: Locale) => siteSections(locale).map(({ name }) => name).join(locale === 'zh' ? '，' : ', ');
const shelfName = (locale: Locale) => siteSections(locale).find(({ id }) => id === 'shelf')?.name;

const englishBooks = booksIn('en').length;

/** Both take in the shelf by themselves once it has a book. The English description names only what can be read in English. */
export const homeText = {
  zh: {
    title: `${site.name.zh}：${sectionNames('zh')}`,
    description: `三本写 AI 和日子的书，一套从零开始的动手清单${shelfName('zh') ? `，还有一个叫${shelfName('zh')}的书架` : ''}。慢慢读，或者挑个方向，让你的 AI 带着你做。网站免费，不用注册。`,
  },
  en: {
    title: `${site.name.en}: ${shelfName('en') ? sectionNames('en') : 'books on software, work and everyday life'}`,
    description: `What happens after AI writes the code, and where does the saved time go? ${englishBooks === 2 ? 'Two' : 'Three'} books to read in English, free and without an account.`,
  },
};

/** The table of all updates, whose name is also its heading and its link everywhere. */
export const updatesPageText = {
  zh: { name: updatesName.zh, title: `${updatesName.zh} | ${site.name.zh}`,
    description: `新写的、改过的，都记在这里。${siteSections('zh').map(({ name }) => name).join('、')}，按日期从新到旧，点一行就能打开。` },
  en: { name: updatesName.en, title: `${updatesName.en} | ${site.name.en}`,
    description: 'What is new or changed in the books you can read in English, the latest first. Each line opens the page that changed.' },
};

export function readingMetadata(locale: Locale, bookId: BookId | 'series', page: PageIdentity): Metadata {
  const listed = bookId !== 'series' && inCatalogue(bookId) ? bookId : null;
  const edition = listed ? bookCatalog[listed].editions[locale] : { title: seriesMetadataName(locale) };
  const title = page.title ?? edition.title;
  const description = page.description ?? ('description' in edition ? edition.description : edition.title);
  const { file, card, ...picture } = listed || bookId === 'series' ? shareImage(page.section ?? listed ?? 'home', locale)
    : { file: page.cover, card: 'summary' as const, alt: title };
  const images = file ? [{ ...picture, url: publicUrl(file) }] : undefined;
  return {
    title: { absolute: title }, description,
    alternates: { canonical: publicUrl(page.route),
      ...feedAlternates(locale),
      ...(page.alternate ? { languages: languageLinks(locale, page.route, page.alternate) } : {}),
    },
    openGraph: {
      type: page.kind === 'chapter' ? 'article' : 'website',
      siteName: seriesMetadataName(locale), locale: locale === 'zh' ? 'zh_CN' : 'en_AU',
      title, description, url: publicUrl(page.route), images,
    },
    twitter: { card, title, description, images },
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
  return { types: { 'application/rss+xml': publicUrl(localePath(locale, 'updates/feed.xml')) } };
}
