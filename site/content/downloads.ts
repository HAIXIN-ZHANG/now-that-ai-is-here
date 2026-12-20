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

export const volumeTwoProofs = {
  zh: {
    path: '/downloads/volume-two-zh-a5-r3.pdf', pages: 258, bytes: 2286642,
    sha256: '23d6656dab29667a708bf902bb55dd5dc47e9d63cdc3001186d456d7dbc56f94',
    sourceChaptersSha256: 'cdf6effaa9f93db769c2b82d11f9a254571a15b6794c6968383dfa9a7af13394',
  },
  en: {
    path: '/downloads/volume-two-en-a5-r3.pdf', pages: 351, bytes: 1946520,
    sha256: '14ab34395f55e721f90de581c59ca8371808b6eb3c5a93ec72728d2a86967698',
    sourceChaptersSha256: '65ccec8c6f1846e1d0689c653af5a38a9dc99025858545fbce972dad6344f62c',
  },
} as const;

export function volumeTwoProofLabel(locale: Locale) {
  const { pages } = volumeTwoProofs[locale];
  return locale === 'zh' ? `下载第二册 PDF（A5 · 校样版 · ${pages} 页）` : `Volume II PDF (A5 · Proof · ${pages} pages)`;
}
