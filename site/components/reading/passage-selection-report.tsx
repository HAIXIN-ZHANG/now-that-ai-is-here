'use client';

import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { passageUrl } from './passage-model.ts';
import { ReportPreview, type ReportDraft } from './report-preview.tsx';
import type { SharingContext } from './sharing.ts';
import { Button } from '../ui/button.tsx';
import { IconButton } from '../ui/icon-button.tsx';
import { copyText } from '../ui/copy-text.ts';
import { Dialog } from '../ui/dialog.tsx';
import { ManualCopy } from '../ui/manual-copy.tsx';
import { passageCopy } from '../../styled-system/recipes/passage-copy.js';
import { passageMenu } from '../../styled-system/recipes/passage-menu.js';
import { passageStatus } from '../../styled-system/recipes/passage-status.js';
import { readerReport } from '../../styled-system/recipes/reader-report.js';

type SelectedPassage = { draft: ReportDraft; x: number; y: number; passage: HTMLElement };

export function PassageSelectionReport({ context }: { context: SharingContext }) {
  const root = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<SelectedPassage | null>(null);
  const zh = context.locale !== 'en';
  const copyLabel = zh ? '复制这一段的链接' : 'Copy link to this passage';
  const [paragraphs, setParagraphs] = useState<HTMLElement[]>([]);
  const [manualUrl, setManualUrl] = useState<string | null>(null);
  const manual = useRef<HTMLDialogElement>(null);
  const copied = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);
  const [active, setActive] = useState<SelectedPassage | null>(null);
  useEffect(() => {
    const article = root.current?.closest('article');
    if (!article) return;
    // Add controls only to real rendered passages. Keep their text out of
    // paragraph textContent, which supplies excerpts, bookmarks and progress.
    const frame = requestAnimationFrame(() => setParagraphs(
      [...article.querySelectorAll<HTMLElement>('p[id][data-passage-section]')]));
    function readSelection() {
      const selection = window.getSelection();
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
      const excerpt = selection?.toString().trim().slice(0, 600);
      const parent = (node: Node) => node instanceof Element ? node : node.parentElement;
      const start = range && parent(range.startContainer)?.closest<HTMLElement>('p[data-passage-section]');
      const end = range && parent(range.endContainer)?.closest<HTMLElement>('p[data-passage-section]');
      const section = start?.dataset.passageSection;
      const heading = section ? document.getElementById(section) : null;
      if (!range || !excerpt || !start || !end || !article?.contains(start) || !article.contains(end) ||
          !section || end.dataset.passageSection !== section || !heading?.textContent) {
        setSelected(null);
        return;
      }
      const box = range.getBoundingClientRect();
      if (box.bottom < 56 || box.top >= window.innerHeight || !box.height) {
        setSelected(null);
        return;
      }
      setSelected({
        draft: { heading: heading.textContent, url: passageUrl(location.href, section, start.id, context.sourceHash), excerpt },
        passage: start, x: window.innerWidth < 360 ? window.innerWidth / 2 : Math.min(window.innerWidth - 175, Math.max(175, box.left + box.width / 2)),
        y: box.top >= 154 ? box.top - 72 : Math.min(window.innerHeight - 96, box.bottom + 4),
      });
    }
    document.addEventListener('selectionchange', readSelection);
    window.addEventListener('scroll', readSelection, { passive: true });
    window.addEventListener('resize', readSelection);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer.current);
      document.removeEventListener('selectionchange', readSelection);
      window.removeEventListener('scroll', readSelection);
      window.removeEventListener('resize', readSelection);
    };
  }, [context.sourceHash]);
  useEffect(() => {
    if (!manualUrl || !manual.current) return;
    manual.current.showModal();
    manual.current.querySelector('textarea')?.focus({ preventScroll: true });
  }, [manualUrl]);

  async function copy(paragraph: HTMLElement) {
    const url = passageUrl(location.href, paragraph.dataset.passageSection!, paragraph.id, context.sourceHash);
    if (!await copyText(url)) { setManualUrl(url); return; }
    if (!copied.current) return;
    copied.current.textContent = zh ? '已复制' : 'Copied';
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { if (copied.current) copied.current.textContent = ''; }, 2000);
  }

  return <div ref={root} className="reader-selection-report">
    {paragraphs.map(paragraph => createPortal(
      <IconButton visual={null} label={copyLabel} className={passageCopy()}
        onClick={() => void copy(paragraph)} />, paragraph, paragraph.id))}
    <span className={passageStatus() + ' passage-copied'} role="status" ref={copied} />
    {manualUrl && <Dialog outsideCloses={false} className={readerReport() + ' passage-manual'} ref={manual} aria-label={copyLabel}
      onClose={() => setManualUrl(null)}>
      <label>{zh ? '手动复制' : 'Copy manually'}<ManualCopy value={manualUrl} /></label>
      <Button visual={null} onClick={() => manual.current?.close()}>{zh ? '关闭' : 'Close'}</Button>
    </Dialog>}
    {selected && !active && <div className={passageMenu()}
      style={{ left: selected.x, top: selected.y }} onPointerDown={event => event.preventDefault()}>
      <Button visual={null} onClick={() => void copy(selected.passage)}>{copyLabel}</Button>
      <Button visual={null} aria-haspopup="dialog" onClick={() => setActive(selected)}>
        {zh ? '反馈选中文字' : 'Report selected text'}
      </Button>
    </div>}
    {active && <ReportPreview context={context} draft={active.draft} dismiss={() => setActive(null)} returnFocus={() => {
      active.passage.focus({ preventScroll: true });
    }} />}
  </div>;
}
