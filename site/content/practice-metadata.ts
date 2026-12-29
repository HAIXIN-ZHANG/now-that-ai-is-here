import type { Locale } from '../config/i18n.ts';
import { readingMetadata, seriesMetadataName } from '../config/page-metadata.ts';
import { practiceEditions, practicePair } from './practice.ts';

export function practiceMetadata(route: string, title: string, description: string, locale: Locale = 'zh', actualRoute = route) {
  // The switch stays in the project when a reader is following it. Search engines need the canonical checklist address instead.
  const pair = actualRoute === route ? practicePair(locale, route) : undefined;
  const other = practiceEditions[locale === 'zh' ? 'en' : 'zh'];
  const topic = pair?.slice(other.root.length).split('/')[1];
  const alternate = topic ? other.topicAddress(topic) : pair;
  return readingMetadata(locale, 'series', {
    kind: 'shelf', section: locale === 'zh' ? 'practice' : 'home', route, alternate,
    title: `${title} | ${seriesMetadataName(locale)}`, description,
  });
}
