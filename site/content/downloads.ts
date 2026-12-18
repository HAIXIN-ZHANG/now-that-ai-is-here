import revisedVolumeOneA5 from './volume-one-revised-a5.json' with { type: 'json' };
import type { Locale } from '../config/i18n.ts';

export const volumeOnePdf = {
  path: '/downloads/volume-one-zh-a5.pdf',
  pages: 209,
} as const;

export const revisedVolumeOnePdf = {
  path: '/downloads/volume-one-zh-revised-a5.pdf',
  ...revisedVolumeOneA5,
} as const;

export const revisedPdfPrint = {
  zh: '第 40 章勘误',
  en: 'Chapter 40 correction',
} as const;

export const revisedPdfReference =
  `${revisedVolumeOnePdf.editionCode} · ${revisedPdfPrint.zh} · SHA-256 ${revisedVolumeOnePdf.sha256.slice(0, 12)}…`;

export function volumeOneDownloadLinks(locale: Locale) {
  return [
    {
      edition: 'revised',
      path: revisedVolumeOnePdf.path,
      label: locale === 'zh' ? `下载修订版 PDF（${revisedVolumeOnePdf.editionCode} · ${revisedVolumeOnePdf.pages} 页 · ${revisedPdfPrint.zh}）`
        : `A5 PDF · Chinese revised edition (${revisedVolumeOnePdf.editionCode} · ${revisedVolumeOnePdf.pages} pages · ${revisedPdfPrint.en})`,
    },
    {
      edition: 'first',
      path: volumeOnePdf.path,
      label: locale === 'zh' ? `下载初版 A5 PDF（${volumeOnePdf.pages} 页，与网页修订版不同）`
        : `A5 PDF · Chinese first edition (${volumeOnePdf.pages} pages)`,
    },
  ] as const;
}
