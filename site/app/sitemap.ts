import type { MetadataRoute } from 'next';
import { bookCatalog } from '../config/books.ts';
import { publicUrl } from '../config/page-metadata.ts';
import { volumeParts, volumePartPath, bookMapPath } from '../config/volume-map-paths.ts';
import { chapterPath } from '../content/manifest.ts';
import { localEntries } from '../content/local-edition.ts';
import { hasEnglishEdition } from '../content/english-edition.ts';
import { practiceEditions } from '../content/practice.ts';
import { listedRoutes } from '../content/preview-routes.ts';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = (['zh', 'en'] as const).flatMap(locale => {
    const volume = bookCatalog.work.editions[locale];
    return [
      volume.entry,
      bookMapPath(locale), ...volumeParts.map(part => volumePartPath(part, locale)),
      ...localEntries.filter(entry => locale === 'zh' || hasEnglishEdition(entry.id))
        .map(entry => chapterPath(entry, locale)),
    ];
  });
  paths.push(...[...listedRoutes(), ...Object.values(practiceEditions).flatMap(edition => edition.routes()).filter(({ route, canonical }) => canonical === route)].map(page => page.route));
  return paths.map(route => ({ url: publicUrl(route) }));
}
