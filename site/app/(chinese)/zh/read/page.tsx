import Link from 'next/link';
import { getRevisedBook } from '../../../../content/book.ts';
import { ReaderLandingHeader } from '../../../../components/reader-landing-header.tsx';
import { SeriesPage } from '../../../../components/series-page.tsx';
import { ReadingIndex } from '../../../../components/reading-index.tsx';
import { bookCatalog } from '../../../../config/books.ts';
import { getMessages } from '../../../../config/i18n.ts';
import { readingMetadata } from '../../../../config/page-metadata.ts';
import { directoryPage } from '../../../../styled-system/recipes/directory-page.js';

const messages = getMessages('zh');
export const metadata = {
  ...readingMetadata('zh', 'work', { kind: 'directory', route: bookCatalog.work.editions.zh.entry,
    title: `${messages.contents} | ${messages.title}` }),

};

export default async function Chapters() {
  return <SeriesPage locale="zh" className={directoryPage()}>
    <ReaderLandingHeader locale="zh" directory />
    <ReadingIndex locale="zh" localChapters={await getRevisedBook()} mapLink={<Link prefetch={false} href="/zh/read/map/">全书地图</Link>} />
  </SeriesPage>;
}
