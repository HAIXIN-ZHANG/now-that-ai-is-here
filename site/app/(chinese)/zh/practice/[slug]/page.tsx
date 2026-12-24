import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PracticeListPage, PracticePathPage, PracticeProjectPage } from '../../../../../components/practice/practice-pages.tsx';
import { practiceMetadata } from '../../../../../content/practice-metadata.ts';
import { listPath, practiceLists, practicePaths, practiceProject } from '../../../../../content/practice.ts';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return [practiceProject, ...practicePaths, ...practiceLists].map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (slug === practiceProject.slug) {
    return practiceMetadata(listPath(slug), `${practiceProject.name} · 动手做`, '从一个能打开的网页，做到出了错也靠得住。一共五版。');
  }
  const item = [...practicePaths, ...practiceLists].find(entry => entry.slug === slug);
  if (!item) notFound();
  const count = 'topics' in item ? `${item.topics.length} 个主题` : `${item.lists.length} 份清单`;
  return practiceMetadata(listPath(slug), `${item.name} · 动手做`, `${item.name}：${count}，和能直接贴给 AI 的 prompt。`);
}

export default async function PracticeChecklist({ params }: Props) {
  const { slug } = await params;
  if (slug === practiceProject.slug) return <PracticeProjectPage />;
  const path = practicePaths.find(entry => entry.slug === slug);
  if (path) return <PracticePathPage path={path} />;
  const list = practiceLists.find(entry => entry.slug === slug);
  if (!list) notFound();
  return <PracticeListPage list={list} />;
}
