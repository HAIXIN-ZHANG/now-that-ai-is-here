import { entryMetadata, PreviewEntryPage } from '../../../../components/preview-entry.tsx';

export const metadata = entryMetadata('zh', 'series');

export default function Books() {
  return <PreviewEntryPage locale="zh" />;
}
