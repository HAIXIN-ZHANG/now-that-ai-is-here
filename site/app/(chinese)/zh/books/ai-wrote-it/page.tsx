import { BookEntrance } from '../../../../../components/book-entrance.tsx';
import { bookCatalog } from '../../../../../config/books.ts';
import { readingMetadata } from '../../../../../config/page-metadata.ts';

export const metadata = readingMetadata('zh', 'work', {
  kind: 'home', route: bookCatalog.work.editions.zh.home, alternate: bookCatalog.work.editions.en.home,
});

export default function VolumeOne() {
  return <BookEntrance locale="zh" current="work" />;
}
