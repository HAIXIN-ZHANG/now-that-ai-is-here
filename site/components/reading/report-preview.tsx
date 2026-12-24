'use client';

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { revisedPdfReference } from '../../content/downloads.ts';
import { Button } from '../ui/button.tsx';
import { copyText } from '../ui/copy-text.ts';
import { followLight } from '../ui/follow-light.ts';
import { canOpenCorrection, correctionUrl, reportBook, reportLocation, type SharingContext } from './sharing.ts';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { readerReport } from '../../styled-system/recipes/reader-report.js';
import { reportTrigger } from '../../styled-system/recipes/report-trigger.js';

export type ReportDraft = { heading: string; url: string; excerpt?: string };

export function ReportPreview({ context, draft, dismiss, returnFocus }: {
  context: SharingContext; draft: ReportDraft; dismiss: () => void; returnFocus: () => void;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const [include, setInclude] = useState(false);
  const [copy, setCopy] = useState<'idle' | 'copied' | 'manual'>('idle');
  const zh = context.locale !== 'en';
  const title = zh ? '报告问题' : 'Report a problem';
  const url = reportLocation(context, draft.url);
  const issue = !canOpenCorrection(context, window.location.href) ? null
    : correctionUrl(context, draft.heading, url, include ? draft.excerpt : undefined);
  const print = zh && issue && (context.bookId ?? 'work') === 'work' ? revisedPdfReference : null;
  const location = [reportBook(context), context.chapterTitle, draft.heading, url,
    ...(print ? ['本站中文修订版印本编号：' + print] : [])].join('\n');
  useLayoutEffect(() => {
    dialog.current?.showModal();
    cancel.current?.focus({ preventScroll: true });
  }, []);

  return <dialog ref={dialog} className={readerReport()} aria-labelledby={id}
    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
    onClose={() => { dismiss(); returnFocus(); }}>
    <div className="correction-preview">
      <header>
        <h2 id={id}>{title}</h2>
        <Button visual={null} ref={cancel} className="reader-report-cancel" onClick={() => dialog.current?.close()}>{zh ? '取消' : 'Cancel'}</Button>
      </header>
      <p>{!issue
        ? (zh ? '反馈预览。以下内容不会发送。' : 'This feedback preview stays on this device.')
        : (zh ? '会打开 GitHub 并填入下面的内容。你可以编辑草稿，再自行提交。' : 'GitHub opens a draft with the details below. You can edit it before submitting.')}</p>
      <dl>
        <div><dt>{zh ? '书' : 'Book'}</dt><dd>{reportBook(context)}</dd></div>
        <div><dt>{context.bookId === 'life' ? (zh ? '篇目' : 'Essay') : zh ? '章节' : 'Chapter'}</dt><dd>{context.chapterNumber !== undefined &&
          (context.bookId === 'life' ? (zh ? `第 ${context.chapterNumber} 篇 · ` : `Essay ${context.chapterNumber} · `) : zh ? `第 ${context.chapterNumber} 章 · ` : `Chapter ${context.chapterNumber} · `)}{context.chapterTitle}</dd></div>
        <div><dt>{zh ? '小节' : 'Section'}</dt><dd>{draft.heading}</dd></div>
        {draft.excerpt && <div><dt>{zh ? '选中的文字' : 'Selected text'}</dt><dd><blockquote>{draft.excerpt}</blockquote></dd></div>}
      </dl>
      <details className="report-location-details">
        <summary>{zh ? '出处与原稿版本' : 'Source location and version'}</summary>
        <dl>
          <div><dt>{zh ? '链接' : 'Link'}</dt><dd>{url}</dd></div>
          {print && <div><dt>本站中文修订版印本编号</dt><dd>{print}</dd></div>}
          <div><dt>{zh ? '原稿版本 SHA-256' : 'Source SHA-256'}</dt><dd><code>{context.sourceHash}</code></dd></div>
        </dl>
      </details>
      {issue && draft.excerpt && <label className="report-include-excerpt">
        <input type="checkbox" checked={include} onChange={event => setInclude(event.target.checked)} />
        {zh ? '将选文附在 GitHub 草稿中' : 'Include the selected text in the GitHub draft'}
      </label>}
      {issue && <>
        <a className={primaryAction()} onPointerMove={followLight} href={issue} target="_blank" rel="noopener noreferrer">
          {zh ? '前往 GitHub 提交公开反馈' : 'Post public feedback on GitHub'} ↗
        </a>
        <p className="report-sign-in">{zh ? '需要 GitHub 账号，提交后公开。' : 'Requires a GitHub account. Submissions are public.'}</p>
        <Button visual={null} className="reader-copy-location" onClick={async () => setCopy(await copyText(location) ? 'copied' : 'manual')}>{zh ? '不方便公开？复制本章和小节信息' : 'Prefer not to post? Copy chapter and section details'}</Button>
        {copy === 'copied' && <p role="status">{zh ? '已复制出处' : 'Details copied'}</p>}
        {copy === 'manual' && <textarea readOnly rows={4} aria-label={zh ? '手动复制出处' : 'Copy details manually'}
          value={location} onFocus={event => event.currentTarget.select()} />}
      </>}
    </div>
  </dialog>;
}

export function ReportAction({ context, create, children, onStart }: {
  context: SharingContext; create: () => ReportDraft; children: ReactNode; onStart?: () => void;
}) {
  const [draft, setDraft] = useState<ReportDraft | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  return <>
    <Button visual={null} ref={trigger} className={reportTrigger()} aria-haspopup="dialog" onClick={event => {
      // WebKit can leave pointer focus on <main>. Give the native dialog its real return target.
      event.currentTarget.focus({ preventScroll: true });
      onStart?.();
      setDraft(create());
    }}>{children}</Button>
    {draft && <ReportPreview context={context} draft={draft} dismiss={() => setDraft(null)}
      returnFocus={() => {
        // Native close restores focus before it queues the close event.
        // Do not take it back if the reader has already moved to another link.
        if (document.activeElement === document.body) trigger.current?.focus({ preventScroll: true });
      }} />}
  </>;
}
