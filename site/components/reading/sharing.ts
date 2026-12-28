import { bookCatalog, inCatalogue, type BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { revisedPdfReference } from '../../content/downloads.ts';
import { site } from '../../config/site.ts';

export type SharingContext = {
  chapterId: string; chapterTitle: string; sourceHash: string;
  locale?: 'zh' | 'en'; bookId?: BookId; bookTitle?: string; chapterNumber?: number;
  publicPath?: string; localPreview?: boolean;
};

export function reportBook(context: SharingContext) {
  const { bookId = 'work', locale = 'zh', bookTitle } = context;
  return inCatalogue(bookId) ? bookCatalog[bookId].editions[locale].title : bookTitle;
}

// New editions may generate a public correction draft only on the exact published page.
// Existing Volume I chapter previews keep their established canonical-link behaviour.
export function canOpenCorrection(context: SharingContext, current: string) {
  if (context.localPreview) return false;
  if (!context.publicPath?.match(/^\/(?:zh\/)?books\//)) return (context.bookId ?? 'work') === 'work';
  const url = new URL(current);
  return url.origin === site.publicOrigin && url.pathname === withBasePath(context.publicPath, site.publicBasePath);
}

export function reportLocation(context: SharingContext, localUrl: string): string {
  if (!context.publicPath || context.localPreview) return localUrl;
  const source = new URL(localUrl);
  const publicUrl = new URL(withBasePath(context.publicPath, site.publicBasePath), site.publicOrigin);
  publicUrl.hash = source.hash;
  for (const name of ['section', 'v']) {
    const value = source.searchParams.get(name);
    if (value) publicUrl.searchParams.set(name, value);
  }
  return publicUrl.href;
}

export function sectionUrl(currentUrl: string, headingId: string): string {
  const url = new URL(currentUrl);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Sharing requires an actual web location');
  url.search = ''; url.hash = encodeURIComponent(headingId);
  return url.href;
}

export function correctionUrl(context: SharingContext, heading: string, url: string, excerpt?: string): string {
  if (context.localPreview) throw new Error('Trial reports are local only');
  const issue = new URL(site.issues + '/new');
  const en = context.locale === 'en';
  issue.searchParams.set('title', en ? `Correction: ${context.chapterTitle} · ${heading}` : `纠错：${context.chapterTitle} · ${heading}`);
  const label = context.bookId === 'life' ? (en ? 'Essay' : '篇目') : (en ? 'Chapter' : '章节');
  const fields = en
    ? [`Book: ${reportBook(context)}`, `${label}: ${context.chapterTitle} (${context.chapterId})`, `Section: ${heading}`, `Link: ${url}`, `Source SHA-256: ${context.sourceHash}`]
    : [`书：${reportBook(context)}`, `${label}：${context.chapterTitle} (${context.chapterId})`, `小节：${heading}`, `链接：${url}`, `原稿版本 SHA-256：${context.sourceHash}`];
  if (!en && (context.bookId ?? 'work') === 'work') fields.push('本站中文修订版印本编号：' + revisedPdfReference);
  if (excerpt) fields.push(excerpt);
  fields.push('', en ? 'Suggested correction:' : '建议修改：', '');
  issue.searchParams.set('body', fields.join('\n'));
  return issue.href;
}
