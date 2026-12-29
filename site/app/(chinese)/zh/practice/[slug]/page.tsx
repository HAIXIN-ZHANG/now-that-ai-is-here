import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PracticeListPage, PracticePathPage, PracticeProjectPage } from '../../../../../components/practice/practice-pages.tsx';
import { listDescription, pathDescription, projectDescription } from '../../../../../content/page-descriptions.ts';
import { practiceMetadata } from '../../../../../content/practice-metadata.ts';
import { practiceListData } from '../../../../../content/structured-data.ts';
import { StructuredData } from '../../../../../components/structured-data.tsx';
import { listPath, practiceList, practiceLists, practicePaths, practiceProject } from '../../../../../content/practice.ts';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return [practiceProject, ...practicePaths, ...practiceLists].map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (slug === practiceProject.slug) {
    return practiceMetadata(listPath(slug), `${practiceProject.name} · 动手做`, projectDescription());
  }
  const item = [...practicePaths, ...practiceLists].find(entry => entry.slug === slug);
  if (!item) notFound();
  return practiceMetadata(listPath(slug), `${item.name} · 动手做`, 'topics' in item ? listDescription(item) : pathDescription(item));
}

export default async function PracticeChecklist({ params }: Props) {
  const { slug } = await params;
  if (slug === practiceProject.slug) return <><StructuredData data={practiceListData(practiceProject)} /><PracticeProjectPage /></>;
  const path = practicePaths.find(entry => entry.slug === slug);
  if (path) return <><StructuredData data={practiceListData(path, path.lists.map(practiceList))} /><PracticePathPage path={path} /></>;
  const list = practiceLists.find(entry => entry.slug === slug);
  if (!list) notFound();
  return <><StructuredData data={practiceListData(list)} /><PracticeListPage list={list} locale="zh" /></>;
}
