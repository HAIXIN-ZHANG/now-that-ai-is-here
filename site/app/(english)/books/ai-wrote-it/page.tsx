import { BookEntrance } from '../../../../components/book-entrance.tsx';
import { bookCatalog } from '../../../../config/books.ts';
import { readingMetadata } from '../../../../config/page-metadata.ts';

export const metadata = readingMetadata('en', 'work', {
  kind: 'home', route: bookCatalog.work.editions.en.home, alternate: bookCatalog.work.editions.zh.home,
});

export default function VolumeOne() {
  return <BookEntrance locale="en" current="work" />;
}
