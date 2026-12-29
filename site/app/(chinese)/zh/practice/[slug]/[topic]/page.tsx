import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PracticeTopicPage } from '../../../../../../components/practice/practice-topic-page.tsx';
import { topicDescription } from '../../../../../../content/page-descriptions.ts';
import { practiceMetadata } from '../../../../../../content/practice-metadata.ts';
import { practiceTopicData } from '../../../../../../content/structured-data.ts';
import { StructuredData } from '../../../../../../components/structured-data.tsx';
import { topicPath, canonicalTopicPath, listPlaces, practiceLists, practiceProject, practiceTopic } from '../../../../../../content/practice.ts';

type Props = { params: Promise<{ slug: string; topic: string }> };
const lists = [practiceProject, ...practiceLists];
export const dynamicParams = false;
export function generateStaticParams() {
  return lists.flatMap(list => listPlaces(list).map(({ topic }) => ({ slug: list.slug, topic })));
}

async function resolve(params: Props['params']) {
  const { slug, topic: id } = await params;
  const list = lists.find(entry => entry.slug === slug);
  const place = list && listPlaces(list).find(entry => entry.topic === id);
  const topic = place && practiceTopic(id);
  if (!list || !topic) notFound();
  return { list, topic, route: canonicalTopicPath(list, id) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { list, topic, route } = await resolve(params);
  return practiceMetadata(route, `${topic.name} · 动手做`, topicDescription(list, topic), 'zh', topicPath(list, topic.id));
}

export default async function PracticeTopic({ params }: Props) {
  const { list, topic } = await resolve(params);
  return <><StructuredData data={practiceTopicData(list, topic)} /><PracticeTopicPage list={list} topic={topic} locale="zh" /></>;
}
