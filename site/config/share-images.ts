import { bookCatalog, type CatalogueId } from './books.ts';
import type { Locale } from './i18n.ts';

export type ShareSection = 'home' | 'practice' | CatalogueId;
type SharePicture = { file: string; alt: string };

/** Every landscape picture is this size. Chat apps and search results crop anything else. */
export const shareSize = { width: 1200, height: 630 };

/**
 * One landscape picture for each section and language, in site/public/share/. A book without an entry shares its cover.
 * The English picture shows three covers. Its words must not say that all three can be read in English.
 */
export const sharePictures: Partial<Record<`${ShareSection}-${Locale}`, SharePicture>> = {
  'home-zh': { file: '/share/home-zh.png', alt: '既然 AI 已经来了，标题下并排摆着第一册、第二册和制作指南的中文封面。' },
  'home-en': { file: '/share/home-en.png', alt: 'Now That AI Is Here, with the covers of Volume I, Volume II and the production guide side by side.' },
  'practice-zh': { file: '/share/practice-zh.png', alt: '动手做，下面是网页、数据库和分层应用的三幅示意图。' },
};

export function shareImage(section: ShareSection, locale: Locale, pictures = sharePictures) {
  const picture = pictures[`${section}-${locale}`];
  if (picture) return { file: picture.file, alt: picture.alt, ...shareSize, card: 'summary_large_image' as const };
  const edition = bookCatalog[section === 'home' || section === 'practice' ? 'work' : section].editions[locale];
  return { file: edition.readerCover, alt: edition.title, width: 740, height: 1050, card: 'summary' as const };
}
