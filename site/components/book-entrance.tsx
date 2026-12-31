import { SeriesPage } from './series-page.tsx';
import Link from 'next/link';
import { bookCatalog, bookRoot, bookScope, bookShortName, hasEdition, openEdition, readingRoot, type CatalogueId } from '../config/books.ts';
import { withBasePath } from '../config/deployment.ts';
import { bookSelectionPath, localePath, type Locale } from '../config/i18n.ts';
import { homeText, readingMetadata } from '../config/page-metadata.ts';
import { sectionName } from '../config/site-sections.ts';
import { bookMapPath } from '../config/volume-map-paths.ts';
import { getReaderEnglishBook, getRevisedBook } from '../content/book.ts';
import { englishEditionCounts, englishIsComplete, englishOverviewLabel, englishReadingRange } from '../content/english-edition.ts';
import { nodeText } from '../content/markdown.ts';
import { practiceEditions } from '../content/practice.ts';
import { previewChapters, previewEditions, previewRoot } from '../content/preview-books.ts';
import { openingText } from '../content/page-descriptions.ts';
import { bookData } from '../content/structured-data.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { volumeOneStudy } from '../content/volume-one-study.ts';
import { bookLanguages, BookPage, BookRows } from './book-page.tsx';
import { OtherBooks } from './other-books.tsx';
import { PracticePanel } from './practice/practice-controls.tsx';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { StartBook } from './reading/start-book.tsx';
import { StudyRoutes } from './reading/study-routes.tsx';
import { CoverPassage } from './reading/cover-passage.tsx';
import { TiltingCover } from './reading/tilting-cover.tsx';
import { StructuredData } from './structured-data.tsx';
import { BackLink } from './ui/back-link.tsx';
import { bookPage } from '../styled-system/recipes/book-page.js';

/** The project's home page. Its old address, /books/, shows the same page and points here. */
export function homeMetadata(locale: Locale, oldAddress = false) {
  return readingMetadata(locale, 'series', { kind: 'shelf', route: localePath(locale), ...homeText[locale],
    alternate: oldAddress ? undefined : localePath(locale === 'zh' ? 'en' : 'zh') });
}

export function entryMetadata(locale: Locale, id: Exclude<CatalogueId, 'work'>) {
  // A book without a description of its own lets its first text speak for it.
  const book = 'description' in openEdition(id, locale) ? undefined
    : previewEditions().find(edition => edition.bookId === id && edition.locale === locale);
  const description = book && bookScope(id, locale) + (locale === 'zh' ? '。' : '. ') + openingText(previewChapters(book)[0].tree, locale);
  const other = locale === 'zh' ? 'en' : 'zh';
  return readingMetadata(locale, id, { kind: 'home', route: previewRoot(id, locale), description,
    alternate: hasEdition(id, other) ? previewRoot(id, other) : undefined });
}

const firstQuestion = {
  zh: '页面说报名成功，为什么名单里没有你？',
  en: 'The page says you’re enrolled. Why isn’t your name on the list?',
};

async function volumeOne(locale: Locale) {
  const chinese = await getRevisedBook(), texts = locale === 'zh' ? chinese : await getReaderEnglishBook();
  const counts = englishEditionCounts(chinese.map(chapter => chapter.entry));
  const scope = bookCatalog.work.editions[locale].availability(texts.length);
  const overviews = counts.overview > 0 ? ` Also available: ${englishOverviewLabel(counts.overview)}.` : '';
  return { texts, line: firstQuestion[locale],
    scope: locale === 'zh' || englishIsComplete(counts) ? scope : `${scope} Available in English: ${englishReadingRange(counts)}.${overviews}` };
}

function companion(id: Exclude<CatalogueId, 'work'>, locale: Locale) {
  const book = previewEditions().find(edition => edition.locale === locale && edition.bookId === id);
  if (!book) throw new Error(`No ${locale} edition of ${id}`);
  const texts = previewChapters(book), edition = openEdition(id, locale);
  // The guide's first paragraph leads into a line of speech, which is the second.
  const line = texts[0].tree.children.filter(node => node.type === 'paragraph').slice(0, id === 'guide' ? 2 : 1).map(nodeText).join(locale === 'zh' ? '' : ' ');
  return { texts, line, scope: 'status' in edition ? edition.status : bookScope(id, locale) };
}

/** The entrance of one of the three books: its cover, one way in and the other two. */
export async function BookEntrance({ locale, current }: { locale: Locale; current: CatalogueId }) {
  const zh = locale === 'zh', other = zh ? 'en' : 'zh', work = current === 'work';
  const { texts, line, scope } = work ? await volumeOne(locale) : companion(current, locale);
  const { title } = bookCatalog[current].editions[locale];
  const translated = hasEdition(current, other), root = bookRoot(current, locale), name = bookShortName(current, locale);
  const aboutTitle = zh ? '关于这一版' : 'About this edition';
  return <SeriesPage className={bookPage()} locale={locale} bookId={current}>
    <CoverPassage locale={locale} />
    <StructuredData data={bookData(current, locale)} />
    <ReaderLandingHeader locale={locale} bookId={current} language={translated ? openEdition(current, other).home : undefined} />
    <BookPage locale={locale} title={title} line={line}
      back={<BackLink native href={withBasePath(bookSelectionPath(locale), process.env.NEXT_PUBLIC_BASE_PATH)}>{sectionName('books', locale)}</BackLink>}
      cover={<TiltingCover book={current} locale={locale} />}
      facts={name + ' · ' + bookLanguages(locale, translated)}
      start={<StartBook item={{ id: current, chapters: texts.map(readingLocator) }} locale={locale} contents={readingRoot(current, locale)} />}
      about={<section aria-labelledby="edition-title">
        <h2 id="edition-title">{work ? aboutTitle : <Link prefetch={false} href={root + 'about/'}>{aboutTitle} <span aria-hidden="true">›</span></Link>}</h2>
        <p className="book-note">{scope}</p>
        <BookRows rows={[
          ...(work ? [{ href: bookMapPath(locale), name: zh ? '全书地图' : 'A map of the book' }] : []),
          { href: root + 'updates/', name: name + (zh ? '更新' : ' updates') },
          { href: root + 'known-issues/', name: zh ? '已知问题' : 'Known issues' },
        ]} />
      </section>}>
      {work && <StudyRoutes study={volumeOneStudy(texts, locale)} locale={locale} />}
      {work && practiceEditions[locale].open && <PracticePanel locale={locale} places={practiceEditions[locale].allPlaces()} />}
      <OtherBooks locale={locale} current={current} />
    </BookPage>
  </SeriesPage>;
}
