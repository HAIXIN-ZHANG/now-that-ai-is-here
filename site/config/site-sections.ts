import { bookCatalog, hasEdition, inCatalogue, openEdition, type BookId, type CatalogueId } from './books.ts';
import { withBasePath } from './deployment.ts';
import { bookSelectionPath, localePath, type Locale } from './i18n.ts';
import { englishPracticeOpen, published, publishedShelf } from './published.ts';

export type SectionId = 'books' | 'practice' | 'shelf';
export type SiteSection = {
  id: SectionId; name: string; line?: string; href: string;
  /** Its panel on the home page in this language. The English one says what is in Chinese. */
  panel: string;
  /** The page is in Chinese although the reader is on an English one. */
  chinese?: boolean;
};

// Every page loads this file, so it must not import the shelf's words: a build with a closed shelf would publish them.
// The private preview passes them in.
const previewed = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_SHELF_SECTION;
const shelf: typeof publishedShelf = publishedShelf ?? (previewed ? JSON.parse(previewed) : null);

/** The kinds of text that have a book, for the footer in each language. */
export const shelfKinds = shelf?.kinds ?? { zh: [], en: [] };

const { name: practiceName, home: practiceHome } = published.sections.practice;

/** The sections a reader can open, the one they are in first. The shelf is one of them once it has a book. */
export function siteSections(locale: Locale, first?: SectionId): SiteSection[] {
  const zh = locale === 'zh', chinese = !zh, home = localePath(locale);
  const sections: SiteSection[] = [
    { id: 'books', name: zh ? '慢慢读' : published.sections.books.name.en, href: bookSelectionPath(locale), panel: home + '#read',
      line: zh ? '三本书，聊软件、工作和下班后的日子。' : 'On software, work, and everyday life.' },
    { id: 'practice', name: practiceName[locale], href: !zh && englishPracticeOpen ? '/practice/' : practiceHome.zh, panel: home + '#practice', chinese: chinese && !englishPracticeOpen,
      line: zh ? '挑一个方向，让你的 AI 带着你做。' : englishPracticeOpen ? 'Small jobs, done by you, with your own AI to talk you through them.' : 'No English edition yet' },
    ...shelf ? [{ id: 'shelf' as const, name: shelf.name[locale], href: shelf.path, panel: home + '#shelf', chinese,
      line: zh ? shelf.line.slice(0, shelf.line.indexOf('。') + 1) : undefined }] : [],
  ];
  return sections.sort((a, b) => Number(b.id === first) - Number(a.id === first));
}

export const sectionName = (id: 'books' | 'practice', locale: Locale) => siteSections(locale).find(section => section.id === id)!.name;

const local = (pathname: string) => {
  const base = withBasePath('/', process.env.NEXT_PUBLIC_BASE_PATH);
  return pathname.startsWith(base) ? pathname.slice(base.length - 1) : pathname;
};

/** Which of the three books an address belongs to, whether or not it leads to a page. */
export function bookAt(pathname: string): CatalogueId | undefined {
  const path = local(pathname);
  return (Object.keys(bookCatalog) as BookId[]).filter(inCatalogue).find(id => (['zh', 'en'] as const).some(locale => {
    const own = (locale === 'zh' ? '/zh/' : '/') + bookCatalog[id].path;
    const { home, entry } = hasEdition(id, locale) ? openEdition(id, locale) : { home: own, entry: own };
    return [own, home, entry].some(root => path.startsWith(root));
  }));
}

export function sectionAt(pathname: string): SectionId | undefined {
  const path = local(pathname);
  if (path.startsWith(practiceHome.zh) || path.startsWith('/practice/')) return 'practice';
  if (bookAt(pathname)) return 'books';
  return path.startsWith('/zh/shelf/') || /^\/(?:zh\/)?books\/[^/]+\//.test(path) ? 'shelf' : undefined;
}
