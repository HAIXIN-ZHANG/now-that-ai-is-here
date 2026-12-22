import type { Metadata } from 'next';
import { readingMetadata } from '../../../../../config/page-metadata.ts';
import { notFound } from 'next/navigation';
import { VolumePartOpener } from '../../../../../components/reading/volume-part-opener.tsx';
import { volumePart, volumePartPath, volumeParts } from '../../../../../config/volume-map-paths.ts';
import { getReaderEnglishBook } from '../../../../../content/book.ts';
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
    title: section.title,
  });
}

export default async function EnglishPartPage({ params }: Props) {
  const { section, chapters } = await resolvePart(params);
  return <VolumePartOpener source={section} chapters={chapters.map(({ entry }) => entry)} locale="en" />;
}
