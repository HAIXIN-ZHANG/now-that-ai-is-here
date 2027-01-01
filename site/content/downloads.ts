import revisedVolumeOneA5 from './volume-one-revised-a5.json' with { type: 'json' };
import type { Locale } from '../config/i18n.ts';
import { revisedSincePrint } from '../config/published.ts';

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

const listed = (items: readonly unknown[]) => [items.slice(0, -1).join(', '), items.at(-1)].filter(Boolean).join(' and ');

/** Names the chapters that are newer on the website: "5、43–46、48" or "5, 43–46 and 48". */
export function printDifferences(locale: Locale, changed: readonly (number | 'opening' | 'closing')[] = revisedSincePrint) {
  if (!changed.length) return '';
  const zh = locale === 'zh', numbers = changed.filter(item => typeof item === 'number');
  const runs = numbers.filter(n => !numbers.includes(n - 1)).map(first => {
    let last = first;
    while (numbers.includes(last + 1)) last++;
    return first === last ? `${first}` : `${first}–${last}`;
  });
  const chapters = zh ? `第 ${runs.join('、')} 章`
    : `Chapter${numbers.length > 1 ? 's' : ''} ${listed(runs)}`;
  const named = [changed.includes('opening') && (zh ? '序言' : 'the preface'), numbers.length && chapters, changed.includes('closing') && (zh ? '尾声' : 'the closing')]
    .filter(Boolean);
  return zh ? `，不含网页版${named.join('、')}的新修订` : ` Excludes web revisions to ${listed(named)}.`;
}

// The label stands alone in a sentence or a directory. The footer splits it into a name and a detail line.
export function volumeOneDownloadLinks(locale: Locale) {
  const zh = locale === 'zh', differences = printDifferences(locale);
  return [
    {
      edition: 'revised',
      path: revisedVolumeOnePdf.path,
      label: zh ? `下载修订版 PDF（${revisedVolumeOnePdf.editionCode} · ${revisedVolumeOnePdf.pages} 页 · ${revisedPdfPrint.zh}${differences}）`
        : `A5 PDF · Chinese revised edition (${revisedVolumeOnePdf.editionCode} · ${revisedVolumeOnePdf.pages} pages · ${revisedPdfPrint.en}).${differences}`,
      name: zh ? 'PDF · 第一册 · 修订版' : 'PDF · Volume I · Chinese revised edition',
      detail: zh ? `${revisedVolumeOnePdf.editionCode} · ${revisedVolumeOnePdf.pages} 页 · 含${revisedPdfPrint.zh}${differences}`
        : `${revisedVolumeOnePdf.editionCode} · ${revisedVolumeOnePdf.pages} pages · ${revisedPdfPrint.en}.${differences}`,
    },
    {
      edition: 'first',
      path: volumeOnePdf.path,
      label: zh ? `下载初版 A5 PDF（${volumeOnePdf.pages} 页，与网页修订版不同）`
        : `A5 PDF · Chinese first edition (${volumeOnePdf.pages} pages)`,
      name: zh ? 'PDF · 第一册 · 初版' : 'PDF · Volume I · Chinese first edition',
      detail: zh ? `A5 · ${volumeOnePdf.pages} 页 · 与网页修订版不同` : `A5 · ${volumeOnePdf.pages} pages`,
    },
  ] as const;
}

// Both files are the R4 printing. Their addresses stay, so that earlier links keep working.
export const volumeTwoProofs = {
  zh: {
    path: '/downloads/volume-two-zh-a5-r3.pdf', pages: 258, bytes: 2301982,
    sha256: '5fdf00c3691febd6ca2c0b069923b9a44abe699eb93056fb18ddf93182fcaeb9',
    sourceChaptersSha256: 'cdf6effaa9f93db769c2b82d11f9a254571a15b6794c6968383dfa9a7af13394',
  },
  en: {
    path: '/downloads/volume-two-en-a5-r3.pdf', pages: 351, bytes: 1948054,
    sha256: '16458f08ce3d60970cdfb91c0d4e855f978573e7de118e0a4502a776e18e8b4c',
    sourceChaptersSha256: '65ccec8c6f1846e1d0689c653af5a38a9dc99025858545fbce972dad6344f62c',
  },
} as const;

export function volumeTwoProofLabel(locale: Locale) {
  const { pages } = volumeTwoProofs[locale];
  return locale === 'zh' ? `下载第二册 PDF（A5 · 校样版 · ${pages} 页）` : `Volume II PDF (A5 · Proof · ${pages} pages)`;
}

export function volumeTwoProofDownload(locale: Locale) {
  const { path, pages } = volumeTwoProofs[locale];
  return locale === 'zh' ? { path, name: 'PDF · 第二册 · 校样版', detail: `A5 · ${pages} 页` }
    : { path, name: 'PDF · Volume II · Proof', detail: `A5 · ${pages} pages` };
}
