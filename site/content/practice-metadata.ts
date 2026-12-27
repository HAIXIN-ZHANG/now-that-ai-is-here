import { readingMetadata, seriesMetadataName } from '../config/page-metadata.ts';

// Chinese only for now, so these pages name no English alternate.
export function practiceMetadata(route: string, title: string, description: string) {
  return readingMetadata('zh', 'series', { kind: 'shelf', section: 'practice', route, title: `${title} | ${seriesMetadataName('zh')}`, description });
}
