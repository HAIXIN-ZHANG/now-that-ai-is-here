import { entryMetadata, PreviewEntryPage } from '../../../components/preview-entry.tsx';

export const metadata = entryMetadata('en', 'series');

export default function Books() {
  return <PreviewEntryPage locale="en" />;
}
