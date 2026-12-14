import { entryMetadata } from '../../../../../components/preview-entry.tsx';
import { CompanionBook } from '../../../../../components/companion-book.tsx';

export const metadata = entryMetadata('zh', 'life');

export default function VolumeTwo() {
  return <CompanionBook locale="zh" />;
}
