import Link from 'next/link';
import { bookCatalog } from '../config/books.ts';
import { englishEditionCounts } from '../content/english-edition.ts';
import { getRevisedBook, getReaderEnglishBook } from '../content/book.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { BookShelf } from './book-shelf.tsx';
import { EnglishHomeHero } from './reading/english-home-hero.tsx';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { VolumeOneDownload } from './volume-one-download.tsx';
import { ReaderFooter } from './reader-footer.tsx';
import '../styles/chinese-reader-home.css';
import '../styles/reader-editions.css';

export async function HomePage() {
  const [chinese, english] = await Promise.all([getRevisedBook(), getReaderEnglishBook()]);
  const work = bookCatalog.work.editions.en;
  const availability = englishEditionCounts(chinese.map(chapter => chapter.entry));
  return <div className="v4-en-home">
    <ReaderLandingHeader locale="en" />
    <div className="v4-home-body">
      <EnglishHomeHero chinese={chinese.map(readingLocator)} english={english.map(readingLocator)} availability={availability}
        actions={<div className="v4-home-secondary">
          <Link href={work.entry}>Contents</Link>
          <VolumeOneDownload locale="en" />
        </div>} />
      <BookShelf locale="en" chineseCount={chinese.length} english={availability} />
    </div>
    <ReaderFooter locale="en" roomyCredits showFeedback />
  </div>;
}
