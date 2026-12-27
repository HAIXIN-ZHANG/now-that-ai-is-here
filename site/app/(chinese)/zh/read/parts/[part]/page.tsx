import type { Metadata } from 'next';
import { readingMetadata } from '../../../../../../config/page-metadata.ts';
import { notFound } from 'next/navigation';
import { getRevisedBook } from '../../../../../../content/book.ts';
import { volumePart, volumePartPath, volumeParts } from '../../../../../../config/volume-map-paths.ts';
import { loadPartOpeners } from '../../../../../../content/part-openers.ts';
import { fittingText } from '../../../../../../content/page-descriptions.ts';
import { pageData } from '../../../../../../content/structured-data.ts';
import { StructuredData } from '../../../../../../components/structured-data.tsx';
import { readingParts } from '../../../../../../content/reading-parts.ts';
import { VolumePartOpener } from '../../../../../../components/reading/volume-part-opener.tsx';

type Props = { params: Promise<{ part: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return volumeParts.map(part => ({ part: String(part) })); }

async function resolvePart(params: Props['params']) {
  const { part } = await params;
  const selected = volumePart(Number(part));
  if (!selected || String(selected) !== part) notFound();
  return selected;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const part = await resolvePart(params);
  const section = (await loadPartOpeners()).sections[part - 1];
  return readingMetadata('zh', 'work', {
    kind: 'directory', route: volumePartPath(part, 'zh'), alternate: volumePartPath(part, 'en'),
    title: section.title, description: fittingText(section.introduction, 'zh'),
  });
}

export default async function LocalPartPage({ params }: Props) {
  const part = await resolvePart(params);
  const [book, source] = await Promise.all([getRevisedBook(), loadPartOpeners()]);
  const group = readingParts(book.map(chapter => chapter.entry), 'zh').find(group => group.id === `part-${part}`);
  if (!group) notFound();
  const section = source.sections[part - 1];
  return <>
    <StructuredData data={pageData('work', 'zh', { name: section.title, route: volumePartPath(part, 'zh') })} />
    <VolumePartOpener source={section} chapters={group.entries} />
  </>;
}
