import { previewMetadata, previewPaths, PreviewReader } from '../../../../components/preview-reader.tsx';

type Props = { params: Promise<{ reading: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() { return previewPaths('en'); }

export async function generateMetadata({ params }: Props) {
  return previewMetadata('en', (await params).reading);
}

export default async function Page({ params }: Props) {
  return <PreviewReader locale="en" reading={(await params).reading} />;
}
