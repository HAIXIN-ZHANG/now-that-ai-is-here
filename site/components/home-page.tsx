import { volumeOneStudy } from '../content/volume-one-study.ts';
import { StudyRoutes } from './reading/study-routes.tsx';
import Link from 'next/link';
import { bookMapPath } from '../config/volume-map-paths.ts';
import { bookCatalog } from '../config/books.ts';
import { getMessages } from '../config/i18n.ts';
import { englishEditionCounts } from '../content/english-edition.ts';
import { getRevisedBook, getReaderEnglishBook } from '../content/book.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { BookShelf } from './book-shelf.tsx';
import { EnglishHomeHero } from './reading/english-home-hero.tsx';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { SeriesPage } from './series-page.tsx';
import { bookData } from '../content/structured-data.ts';
import { StructuredData } from './structured-data.tsx';
import { homePage } from '../styled-system/recipes/home-page.js';

export async function HomePage() {
  const [chinese, english] = await Promise.all([getRevisedBook(), getReaderEnglishBook()]);
  const work = bookCatalog.work.editions.en;
  const availability = englishEditionCounts(chinese.map(chapter => chapter.entry));
  return <SeriesPage locale="en" className={homePage() + ' v4-en-home'}>
    <StructuredData data={bookData('work', 'en')} />
    <ReaderLandingHeader locale="en" language={{ href: bookCatalog.work.editions.zh.home, label: getMessages('en').switchLabel }} />
    <div className="v4-home-body">
      <EnglishHomeHero chinese={chinese.map(readingLocator)} english={english.map(readingLocator)} availability={availability}
        routes={<StudyRoutes study={volumeOneStudy(english, 'en')} locale="en" />}
        actions={<div className="v4-home-secondary">
          <Link prefetch={false} href={work.entry}>Contents · {english.length}</Link>
          <Link prefetch={false} href={bookMapPath('en')}>A map of the book</Link>
        </div>} />
      <BookShelf locale="en" />
    </div>
  </SeriesPage>;
}
