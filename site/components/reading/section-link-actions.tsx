'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import type { SharingContext } from './sharing.ts';
import { sectionUrl } from './sharing.ts';
import { ReportAction } from './report-preview.tsx';
import { Button } from '../ui/button.tsx';

type Props = {
  context: SharingContext;
  headingId: string;
  headingTitle: string;
  /** `note` is a standalone page, such as Known issues: share and report sit side by side. */
  chapterEnd?: { note?: boolean; previous?: ReactNode; next?: ReactNode; edition?: ReactNode };
};

export function SectionLinkActions({ context, headingId, headingTitle, chapterEnd }: Props) {
  const zh = context.locale !== 'en';
  const [copy, setCopy] = useState<{ url: string; result: 'copied' | 'manual' } | null>(null);

  const inlineReport = chapterEnd && (chapterEnd.note || context.bookId === 'work');
  const report = <ReportAction context={context} create={() => ({ heading: headingTitle, url: sectionUrl(window.location.href, headingId) })}>
    {chapterEnd ? (zh ? '报告问题' : 'Report a problem') : (zh ? '查看纠错信息' : 'Preview correction')}
  </ReportAction>;

  return <>
    <div className={chapterEnd?.note ? 'note-actions' : inlineReport ? 'chapter-work-actions' : chapterEnd ? 'chapter-end-actions' : 'section-action-controls'}>
      {chapterEnd?.previous}
      <Button visual={chapterEnd ? null : 'quiet'} className={chapterEnd ? 'chapter-end-share' : undefined} onClick={async () => {
        const url = sectionUrl(window.location.href, headingId);
        try {
          if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText(url); setCopy({ url, result: 'copied' });
        } catch { setCopy({ url, result: 'manual' }); }
      }}>{chapterEnd ? (zh ? '分享本节' : 'Share this section') : (zh ? '复制本节链接' : 'Copy section link')}</Button>
      {inlineReport ? <div className="chapter-end-meta">{report}</div> : chapterEnd ? chapterEnd.next : report}
    </div>
    <p className="section-copy-status" role="status">{copy?.result === 'copied' ? (zh ? '本节链接已复制' : 'Section link copied') : copy?.result === 'manual' ? (zh ? '无法自动复制，请选择下方链接并手动复制。' : 'Select and copy the link below.') : ''}</p>
    {copy?.result === 'manual' ? <label className="manual-section-link">{zh ? '本节链接' : 'Section link'}<textarea readOnly value={copy.url} onFocus={event => event.currentTarget.select()} /></label> : null}
    {chapterEnd && !inlineReport && <div className="chapter-end-meta">
      {chapterEnd.edition}
      {chapterEnd.edition && <span className="chapter-end-meta-dot" aria-hidden="true">·</span>}
      {report}
    </div>}
  </>;
}
