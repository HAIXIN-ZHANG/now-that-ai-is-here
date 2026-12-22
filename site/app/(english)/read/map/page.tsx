import type { Metadata } from 'next';
import { readingMetadata } from '../../../../config/page-metadata.ts';
import { bookMapPath } from '../../../../config/volume-map-paths.ts';
import { VolumeBookMap } from '../../../../components/reading/volume-book-map.tsx';
import { getReaderEnglishBook } from '../../../../content/book.ts';
import { chapterNumber, chapterPath } from '../../../../content/manifest.ts';
import { loadEnglishPartOpeners } from '../../../../content/part-openers.ts';

export const metadata: Metadata = readingMetadata('en', 'work', {
  kind: 'directory', route: bookMapPath('en'), alternate: bookMapPath('zh'),
  title: 'A map of the book | AI Wrote It. It Runs. Then What?',
});

export default async function EnglishMapPage() {
  const book = await getReaderEnglishBook();
  const source = await loadEnglishPartOpeners(book);
  const chapters = book.map(({ entry }) => ({
    path: chapterPath(entry), title: entry.title, number: chapterNumber(entry), part: entry.part,
  }));
  return <VolumeBookMap source={source} chapters={chapters} locale="en" navigation={source.navigation} />;
}
