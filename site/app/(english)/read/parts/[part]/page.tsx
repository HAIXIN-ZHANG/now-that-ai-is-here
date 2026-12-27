import type { Metadata } from 'next';
import { readingMetadata } from '../../../../../config/page-metadata.ts';
import { notFound } from 'next/navigation';
import { VolumePartOpener } from '../../../../../components/reading/volume-part-opener.tsx';
import { volumePart, volumePartPath, volumeParts } from '../../../../../config/volume-map-paths.ts';
import { getReaderEnglishBook } from '../../../../../content/book.ts';
import { fittingText } from '../../../../../content/page-descriptions.ts';
import { pageData } from '../../../../../content/structured-data.ts';
import { StructuredData } from '../../../../../components/structured-data.tsx';
import { loadEnglishPartOpeners } from '../../../../../content/part-openers.ts';

type Props = { params: Promise<{ part: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return volumeParts.map(part => ({ part: String(part) })); }

async function resolvePart(params: Props['params']) {
  const { part } = await params;
  const selected = volumePart(Number(part));
  if (!selected || String(selected) !== part) notFound();
  const chapters = await getReaderEnglishBook();
  const source = await loadEnglishPartOpeners(chapters);
  return { part: selected, section: source.sections[selected - 1], chapters: chapters.filter(({ entry }) => entry.part === selected) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { part, section } = await resolvePart(params);
  return readingMetadata('en', 'work', {
    kind: 'directory', route: volumePartPath(part, 'en'), alternate: volumePartPath(part, 'zh'),
    title: section.title, description: fittingText(section.introduction, 'en'),
  });
}

export default async function EnglishPartPage({ params }: Props) {
  const { part, section, chapters } = await resolvePart(params);
  return <>
    <StructuredData data={pageData('work', 'en', { name: section.title, route: volumePartPath(part, 'en') })} />
    <VolumePartOpener source={section} chapters={chapters.map(({ entry }) => entry)} locale="en" />
  </>;
}
