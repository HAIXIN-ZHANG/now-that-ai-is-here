import type { Metadata } from 'next';
import { readingMetadata } from '../../../../config/page-metadata.ts';
import { bookMapPath } from '../../../../config/volume-map-paths.ts';
import { pageData } from '../../../../content/structured-data.ts';
import { StructuredData } from '../../../../components/structured-data.tsx';
import { VolumeBookMap } from '../../../../components/reading/volume-book-map.tsx';
import { getReaderEnglishBook } from '../../../../content/book.ts';
import { chapterNumber, chapterPath } from '../../../../content/manifest.ts';
import { loadEnglishPartOpeners } from '../../../../content/part-openers.ts';

export async function generateMetadata(): Promise<Metadata> {
  const source = await loadEnglishPartOpeners(await getReaderEnglishBook());
  return readingMetadata('en', 'work', {
    kind: 'directory', route: bookMapPath('en'), alternate: bookMapPath('zh'),
    title: 'A map of the book | AI Wrote It. It Runs. Then What?', description: source.mapIntroduction,
  });
}

export default async function EnglishMapPage() {
  const book = await getReaderEnglishBook();
  const source = await loadEnglishPartOpeners(book);
  const chapters = book.map(({ entry }) => ({
    path: chapterPath(entry), title: entry.title, number: chapterNumber(entry), part: entry.part,
  }));
  return <>
    <StructuredData data={pageData('work', 'en', { name: 'A map of the book', route: bookMapPath('en') })} />
    <VolumeBookMap source={source} chapters={chapters} locale="en" />
  </>;
}
