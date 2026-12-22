import type { Metadata } from 'next';
import { readingMetadata } from '../../../../../config/page-metadata.ts';
import { bookMapPath } from '../../../../../config/volume-map-paths.ts';
import { getRevisedBook } from '../../../../../content/book.ts';
import { chapterNumber, chapterPath } from '../../../../../content/manifest.ts';
import { loadPartOpeners } from '../../../../../content/part-openers.ts';
import { VolumeBookMap } from '../../../../../components/reading/volume-book-map.tsx';

export const metadata: Metadata = readingMetadata('zh', 'work', {
  kind: 'directory', route: bookMapPath('zh'), alternate: bookMapPath('en'),
  title: '全书地图 | AI 写完了，能跑，然后呢？',
});

export default async function LocalMapPage() {
  const [draft, source] = await Promise.all([getRevisedBook(), loadPartOpeners()]);
  const chapters = draft.map(({ entry }) => ({
    path: chapterPath(entry), title: entry.title, number: chapterNumber(entry), part: entry.part,
  }));
  return <VolumeBookMap source={source} chapters={chapters} />;
}
