import { ReaderLandingHeader } from '../../../components/reader-landing-header.tsx';
import { SeriesPage } from '../../../components/series-page.tsx';
import { bookMapPath } from '../../../config/volume-map-paths.ts';
import { VolumeMapLink } from '../../../components/reading/volume-map-link.tsx';
import { ReadingIndex } from '../../../components/reading-index.tsx';
import { bookCatalog } from '../../../config/books.ts';
import { getMessages } from '../../../config/i18n.ts';
import { StructuredData } from '../../../components/structured-data.tsx';
import { getReaderEnglishBook } from '../../../content/book.ts';
import { localEntries } from '../../../content/local-edition.ts';
import { chapterPath } from '../../../content/manifest.ts';
import { contentsData } from '../../../content/structured-data.ts';
import { directoryPage } from '../../../styled-system/recipes/directory-page.js';
import { readingMetadata } from '../../../config/page-metadata.ts';

const messages = getMessages('en');
const route = bookCatalog.work.editions.en.entry;
export const metadata = readingMetadata('en', 'work', { kind: 'directory', route, alternate: bookCatalog.work.editions.zh.entry,
  title: `${messages.contents} | ${messages.title}`,
  description: `${messages.description}. ${messages.availableNotice(localEntries.length)}` });

export default async function Chapters() {
  const chapters = await getReaderEnglishBook();
  return <SeriesPage locale="en" className={directoryPage()}>
    <StructuredData data={contentsData('work', 'en', { name: messages.directory.title, route }, chapters.map(chapter => ({ ...chapter, route: chapterPath(chapter.entry, 'en') })))} />
    <ReaderLandingHeader locale="en" language={bookCatalog.work.editions.zh.entry} />
    <ReadingIndex locale="en" mapLink={<VolumeMapLink path={bookMapPath('en')}>A map of the book</VolumeMapLink>} />
  </SeriesPage>;
}
