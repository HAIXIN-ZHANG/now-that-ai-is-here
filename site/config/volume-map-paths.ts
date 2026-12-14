import type { Locale } from './i18n.ts';

export const volumeParts = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export type VolumePart = typeof volumeParts[number];
export const volumeMapPath = '/zh/read/map/';
export const bookMapPath = (locale: Locale) => locale === 'en' ? '/read/map/' : volumeMapPath;
export const volumePartPath = (part: VolumePart, locale: Locale = 'zh') => `${locale === 'zh' ? '/zh' : ''}/read/parts/${part}/`;

export function volumePart(value: number): VolumePart | undefined {
  return volumeParts.find(part => part === value);
}

export function mapFromChapter(chapterPath: string, part: number, locale: Locale = 'zh') {
  const context = encodeURIComponent(chapterPath);
  return `${bookMapPath(locale)}?chapter=${context}${volumePart(part) ? `#part-${part}` : ''}`;
}

export function mapFromPart(part: VolumePart, locale: Locale = 'zh') {
  return `${bookMapPath(locale)}?part=${part}#part-${part}`;
}
