import { bookCatalog, type CatalogueId } from './books.ts';
import type { Locale } from './i18n.ts';

export type ShareSection = 'home' | 'practice' | CatalogueId;
type SharePicture = { file: string; alt: string };

/** Every landscape picture is this size. Chat apps and search results crop anything else. */
export const shareSize = { width: 1200, height: 630 };

/**
 * One landscape picture for each section and language. Put the file in site/public/share/ and name it here:
 *   'home-zh': { file: '/share/home-zh.jpg', alt: '...' },
 * A section without an entry shares its book cover.
 */
export const sharePictures: Partial<Record<`${ShareSection}-${Locale}`, SharePicture>> = {};

export function shareImage(section: ShareSection, locale: Locale, pictures = sharePictures) {
  const picture = pictures[`${section}-${locale}`];
  if (picture) return { file: picture.file, alt: picture.alt, ...shareSize, card: 'summary_large_image' as const };
  const edition = bookCatalog[section === 'home' || section === 'practice' ? 'work' : section].editions[locale];
  return { file: edition.readerCover, alt: edition.title, width: 740, height: 1050, card: 'summary' as const };
}
