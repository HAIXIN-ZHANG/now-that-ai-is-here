import { volumeOneStudy } from '../content/volume-one-study.ts';
import { StudyRoutes } from './reading/study-routes.tsx';
import Link from 'next/link';
import { bookCatalog } from '../config/books.ts';
import { getMessages } from '../config/i18n.ts';
import { getBook, getRevisedBook } from '../content/book.ts';
import { readingLocator } from '../content/reading-locator.ts';
import type { ReadingLocator } from '../reading-progress/model.ts';
import { allPlaces } from '../content/practice.ts';
import { PracticePanel } from './practice/practice-controls.tsx';
import { BookShelf } from './book-shelf.tsx';
import { ChineseHomeHero } from './reading/chinese-home-hero.tsx';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { SeriesPage } from './series-page.tsx';
import { bookData } from '../content/structured-data.ts';
import { StructuredData } from './structured-data.tsx';
import { homePage } from '../styled-system/recipes/home-page.js';

export async function ChineseReaderHome({ revisedChapters }: {
  revisedChapters?: readonly ReadingLocator[];
}) {
  const work = bookCatalog.work.editions.zh;
  const chapters = await getBook();
  const reading = revisedChapters?.length ? revisedChapters : chapters.map(readingLocator);
  return <SeriesPage locale="zh" className={homePage() + ' v4-zh-home'}>
    <StructuredData data={bookData('work', 'zh')} />
    <ReaderLandingHeader locale="zh" language={{ href: bookCatalog.work.editions.en.home, label: getMessages('zh').switchLabel }} />
    <div className="v4-home-body">
      <ChineseHomeHero title={work.title} description={work.description} chapters={reading}
        routes={<StudyRoutes study={volumeOneStudy(await getRevisedBook(), 'zh')} locale="zh" />}
        actions={<div className="v4-home-secondary">
          <Link prefetch={false} href={work.entry}>目录 · {reading.length} 篇</Link>
          <Link prefetch={false} href="/zh/read/map/">全书地图</Link>
        </div>} />
      <PracticePanel places={allPlaces()} />
      <BookShelf locale="zh" />
    </div>
  </SeriesPage>;
}
