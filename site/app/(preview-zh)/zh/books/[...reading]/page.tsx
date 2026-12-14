import { previewMetadata, previewPaths, PreviewReader } from '../../../../../components/preview-reader.tsx';

type Props = { params: Promise<{ reading: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() { return previewPaths('zh'); }

export async function generateMetadata({ params }: Props) {
  return previewMetadata('zh', (await params).reading);
}

export default async function Page({ params }: Props) {
  return <PreviewReader locale="zh" reading={(await params).reading} />;
}
