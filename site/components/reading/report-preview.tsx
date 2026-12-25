'use client';

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { revisedPdfReference } from '../../content/downloads.ts';
import { Button } from '../ui/button.tsx';
import { copyText } from '../ui/copy-text.ts';
import { Dialog } from '../ui/dialog.tsx';
import { followLight } from '../ui/follow-light.ts';
import { ManualCopy } from '../ui/manual-copy.tsx';
import { canOpenCorrection, correctionUrl, reportBook, reportLocation, type SharingContext } from './sharing.ts';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { readerReport } from '../../styled-system/recipes/reader-report.js';
import { reportTrigger } from '../../styled-system/recipes/report-trigger.js';

export type ReportDraft = { heading: string; url: string; excerpt?: string };

const chinese = {
  title: '报告问题', cancel: '取消',
  previewOnly: '反馈预览。以下内容不会发送。',
  opensGitHub: '会打开 GitHub 并填入下面的内容。你可以编辑草稿，再自行提交。',
  book: '书', essay: '篇目', chapter: '章节', section: '小节', excerpt: '选中的文字',
  essayNumber: (number: number) => `第 ${number} 篇 · `, chapterNumber: (number: number) => `第 ${number} 章 · `,
  source: '出处与原稿版本', link: '链接', sourceHash: '原稿版本 SHA-256',
  include: '将选文附在 GitHub 草稿中', post: '前往 GitHub 提交公开反馈',
  signIn: '需要 GitHub 账号，提交后公开。', copy: '不方便公开？复制本章和小节信息',
  copied: '已复制出处', copyManually: '手动复制出处',
};
const english: typeof chinese = {
  title: 'Report a problem', cancel: 'Cancel',
  previewOnly: 'This feedback preview stays on this device.',
  opensGitHub: 'GitHub opens a draft with the details below. You can edit it before submitting.',
  book: 'Book', essay: 'Essay', chapter: 'Chapter', section: 'Section', excerpt: 'Selected text',
  essayNumber: number => `Essay ${number} · `, chapterNumber: number => `Chapter ${number} · `,
  source: 'Source location and version', link: 'Link', sourceHash: 'Source SHA-256',
  include: 'Include the selected text in the GitHub draft', post: 'Post public feedback on GitHub',
  signIn: 'Requires a GitHub account. Submissions are public.', copy: 'Prefer not to post? Copy chapter and section details',
  copied: 'Details copied', copyManually: 'Copy details manually',
};

export function ReportPreview({ context, draft, dismiss, returnFocus }: {
  context: SharingContext; draft: ReportDraft; dismiss: () => void; returnFocus: () => void;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const [include, setInclude] = useState(false);
  const [copy, setCopy] = useState<'idle' | 'copied' | 'manual'>('idle');
  const zh = context.locale !== 'en';
  const m = zh ? chinese : english;
  const essay = context.bookId === 'life';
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

  return <Dialog ref={dialog} className={readerReport()} aria-labelledby={id}
    onClose={() => { dismiss(); returnFocus(); }}>
    <div className="correction-preview">
      <header>
        <h2 id={id}>{m.title}</h2>
        <Button visual={null} ref={cancel} className="reader-report-cancel" onClick={() => dialog.current?.close()}>{m.cancel}</Button>
      </header>
      <p>{issue ? m.opensGitHub : m.previewOnly}</p>
      <dl>
        <div><dt>{m.book}</dt><dd>{reportBook(context)}</dd></div>
        <div><dt>{essay ? m.essay : m.chapter}</dt><dd>{context.chapterNumber !== undefined &&
          (essay ? m.essayNumber : m.chapterNumber)(context.chapterNumber)}{context.chapterTitle}</dd></div>
        <div><dt>{m.section}</dt><dd>{draft.heading}</dd></div>
        {draft.excerpt && <div><dt>{m.excerpt}</dt><dd><blockquote>{draft.excerpt}</blockquote></dd></div>}
      </dl>
      <details className="report-location-details">
        <summary>{m.source}</summary>
        <dl>
          <div><dt>{m.link}</dt><dd>{url}</dd></div>
          {print && <div><dt>本站中文修订版印本编号</dt><dd>{print}</dd></div>}
          <div><dt>{m.sourceHash}</dt><dd><code>{context.sourceHash}</code></dd></div>
        </dl>
      </details>
      {issue && draft.excerpt && <label className="report-include-excerpt">
        <input type="checkbox" checked={include} onChange={event => setInclude(event.target.checked)} />
        {m.include}
      </label>}
      {issue && <>
        <a className={primaryAction()} onPointerMove={followLight} href={issue} target="_blank" rel="noopener noreferrer">
          {m.post} ↗
        </a>
        <p className="report-sign-in">{m.signIn}</p>
        <Button visual={null} className="reader-copy-location" onClick={async () => setCopy(await copyText(location) ? 'copied' : 'manual')}>{m.copy}</Button>
        {copy === 'copied' && <p role="status">{m.copied}</p>}
        {copy === 'manual' && <ManualCopy rows={4} aria-label={m.copyManually}
          value={location} />}
      </>}
    </div>
  </Dialog>;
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
