import type { MetadataRoute } from 'next';
import { site } from '../config/site.ts';
import { bookCatalog } from '../config/books.ts';
import { withBasePath } from '../config/deployment.ts';
import { volumeParts, volumePartPath, bookMapPath } from '../config/volume-map-paths.ts';
import { chapterPath } from '../content/manifest.ts';
import { localEntries } from '../content/local-edition.ts';
import { hasEnglishEdition } from '../content/english-edition.ts';
import { practiceRoutes } from '../content/practice.ts';
import { previewRoutes } from '../content/preview-routes.ts';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const proofs = previewRoutes();
  const paths = (['zh', 'en'] as const).flatMap(locale => {
    const volume = bookCatalog.work.editions[locale];
    return [
      volume.home, volume.entry,
      bookMapPath(locale), ...volumeParts.map(part => volumePartPath(part, locale)),
      ...localEntries.filter(entry => locale === 'zh' || hasEnglishEdition(entry.id))
        .map(entry => chapterPath(entry, locale)),
    ];
  });
  paths.push(...proofs.map(page => page.route), ...practiceRoutes().filter(page => page.route === page.canonical).map(page => page.route));
  return paths.map(route => ({ url: new URL(withBasePath(route, site.publicBasePath), site.publicOrigin).href }));
}
