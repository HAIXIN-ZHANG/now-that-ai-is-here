import Link from 'next/link';
import { getRevisedBook } from '../../../../content/book.ts';
import { ReaderLandingHeader } from '../../../../components/reader-landing-header.tsx';
import { SeriesPage } from '../../../../components/series-page.tsx';
import { ReadingIndex } from '../../../../components/reading-index.tsx';
import { bookCatalog } from '../../../../config/books.ts';
import { getMessages } from '../../../../config/i18n.ts';
import { readingMetadata } from '../../../../config/page-metadata.ts';
import { StructuredData } from '../../../../components/structured-data.tsx';
import { localEntries } from '../../../../content/local-edition.ts';
import { chapterPath } from '../../../../content/manifest.ts';
import { contentsData } from '../../../../content/structured-data.ts';
import { directoryPage } from '../../../../styled-system/recipes/directory-page.js';

const messages = getMessages('zh');
const route = bookCatalog.work.editions.zh.entry;
export const metadata = readingMetadata('zh', 'work', { kind: 'directory', route, alternate: bookCatalog.work.editions.en.entry,
  title: `${messages.contents} | ${messages.title}`,
  description: `${messages.description}。${messages.availableNotice(localEntries.length)}` });

export default async function Chapters() {
  const chapters = await getRevisedBook();
  return <SeriesPage locale="zh" className={directoryPage()}>
    <StructuredData data={contentsData('work', 'zh', { name: '目录', route }, chapters.map(chapter => ({ ...chapter, route: chapterPath(chapter.entry) })))} />
    <ReaderLandingHeader locale="zh" language={bookCatalog.work.editions.en.entry} />
    <ReadingIndex locale="zh" localChapters={chapters} mapLink={<Link prefetch={false} href="/zh/read/map/">全书地图</Link>} />
  </SeriesPage>;
}
