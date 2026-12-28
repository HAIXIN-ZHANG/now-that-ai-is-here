import { entryMetadata } from '../../../../../components/book-entrance.tsx';
import { CompanionBook } from '../../../../../components/companion-book.tsx';

export const metadata = entryMetadata('zh', 'life');

export default function VolumeTwo() {
  return <CompanionBook locale="zh" />;
}
