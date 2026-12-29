import { notFound } from 'next/navigation';
import { PracticeHowToUse } from '../../../../components/practice/practice-how-to-use.tsx';
import { PracticeIndex } from '../../../../components/practice/practice-index.tsx';
import { PracticeListPage, PracticePathPage, PracticeProjectPage } from '../../../../components/practice/practice-pages.tsx';
import { PracticeTopicPage } from '../../../../components/practice/practice-topic-page.tsx';
import { StructuredData } from '../../../../components/structured-data.tsx';
import { practiceWords } from '../../../../config/practice-words.ts';
import { practiceEditions } from '../../../../content/practice.ts';
import { practiceMetadata } from '../../../../content/practice-metadata.ts';
import { practiceIndexData, practiceListData, practicePageData, practiceTopicData } from '../../../../content/structured-data.ts';

type Props = { params: Promise<{ parts?: string[] }> };
const edition = practiceEditions.en;
const words = practiceWords.en;
const routes = new Map(edition.routes().map(page => [page.route, page]));

export const dynamicParams = false;
export function generateStaticParams() {
  return [...routes.keys()].map(route => ({ parts: route.slice(edition.root.length).split('/').filter(Boolean) }));
}

function resolve(parts: string[] = []) {
  const page = routes.get(edition.root + parts.map(part => part + '/').join(''));
  if (!page) notFound();
  const [slug, id] = parts;
  if (!slug) return { page, description: words.front.lead, data: practiceIndexData('en'), body: <PracticeIndex locale="en" /> };
  if (page.route === edition.guide) return {
    page, description: words.howTo.description, data: practicePageData({ name: words.howTo.title, route: page.route }, 'en'),
    body: <PracticeHowToUse locale="en" />,
  };
  const path = edition.paths.find(path => path.slug === slug);
  if (path) return {
    page, description: words.path.dek(path.note), data: practiceListData(path, path.lists.map(edition.list), 'en'),
    body: <PracticePathPage path={path} locale="en" />,
  };
  const list = slug === edition.project.slug ? edition.project : edition.list(slug);
  if (id) {
    const topic = edition.topic(id);
    if (!topic) notFound();
    return {
      page, description: topic.line.replaceAll('`', ''), data: practiceTopicData(list, topic, 'en'),
      body: <PracticeTopicPage list={list} topic={topic} locale="en" />,
    };
  }
  const project = list === edition.project;
  return {
    page, description: project ? words.project.dek : list.overview?.line ?? list.topics.map(entry => entry.title).join('; '),
    data: practiceListData(list, [], 'en'),
    body: project ? <PracticeProjectPage locale="en" /> : <PracticeListPage list={list} locale="en" />,
  };
}

export async function generateMetadata({ params }: Props) {
  const { page, description } = resolve((await params).parts);
  return practiceMetadata(page.canonical, page.title, description, 'en', page.route);
}

export default async function Practice({ params }: Props) {
  const { data, body } = resolve((await params).parts);
  return <><StructuredData data={data} />{body}</>;
}
