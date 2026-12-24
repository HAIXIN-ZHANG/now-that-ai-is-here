import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PracticeTopicPage } from '../../../../../../components/practice/practice-pages.tsx';
import { practiceMetadata } from '../../../../../../content/practice-metadata.ts';
import { listPlaces, practiceLists, practiceTopic } from '../../../../../../content/practice.ts';

type Props = { params: Promise<{ slug: string; topic: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return practiceLists.flatMap(list => listPlaces(list).map(({ id }) => ({ slug: list.slug, topic: id })));
}

async function resolve(params: Props['params']) {
  const { slug, topic: id } = await params;
  const list = practiceLists.find(entry => entry.slug === slug);
  const place = list && listPlaces(list).find(entry => entry.id === id);
  const topic = place && practiceTopic(id);
  if (!list || !topic) notFound();
  return { list, topic, route: place.href };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic, route } = await resolve(params);
  return practiceMetadata(route, `${topic.name} · 动手做`, topic.line);
}

export default async function PracticeTopic({ params }: Props) {
  const { list, topic } = await resolve(params);
  return <PracticeTopicPage list={list} topic={topic} />;
}
