import { entryMetadata } from '../../../../components/book-entrance.tsx';
import { CompanionBook } from '../../../../components/companion-book.tsx';

export const metadata = entryMetadata('en', 'life');

export default function VolumeTwo() {
  return <CompanionBook locale="en" />;
}
