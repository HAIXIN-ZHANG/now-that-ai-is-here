import { volumeOneStudy } from '../content/volume-one-study.ts';
import { StudyRoutes } from './reading/study-routes.tsx';
import Link from 'next/link';
import { bookCatalog } from '../config/books.ts';
import { site } from '../config/site.ts';
import { getBook, getRevisedBook } from '../content/book.ts';
import { englishEditionCounts } from '../content/english-edition.ts';
import { readingLocator } from '../content/reading-locator.ts';
import type { ReadingLocator } from '../reading-progress/model.ts';
import { BookShelf } from './book-shelf.tsx';
import { ChineseHomeHero } from './reading/chinese-home-hero.tsx';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { AppearanceControl } from './ui/appearance-control.tsx';
import { ReaderFooter } from './reader-footer.tsx';
import '../styles/chinese-reader-home.css';
import '../styles/reader-editions.css';

export async function ChineseReaderHome({ revisedChapters }: {
  revisedChapters?: readonly ReadingLocator[];
}) {
  const work = bookCatalog.work.editions.zh;
  const chapters = await getBook();
  const availability = englishEditionCounts(chapters.map(chapter => chapter.entry));
  const reading = revisedChapters?.length ? revisedChapters : chapters.map(readingLocator);
  return <div className="v4-zh-home">
    <ReaderLandingHeader locale="zh" />
    <div className="v4-home-body">
      <ChineseHomeHero title={work.title} description={work.description} chapters={reading}
        routes={<StudyRoutes study={volumeOneStudy(await getRevisedBook(), 'zh')} locale="zh" />}
        actions={<div className="v4-home-secondary">
          <Link prefetch={false} href={work.entry}>目录 · {reading.length} 篇</Link>
          <Link prefetch={false} href="/zh/read/map/">全书地图</Link>
        </div>} />
      <BookShelf locale="zh" chineseCount={reading.length} english={availability} />
      <div className="v4-home-utilities">
        <AppearanceControl locale="zh" />
        <a href={site.repository} lang="en">GitHub ↗</a>
      </div>
    </div>
    <ReaderFooter prefetch={false} locale="zh" roomyCredits showFeedback />
  </div>;
}
