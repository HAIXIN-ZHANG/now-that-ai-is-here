'use client';

import { useState } from 'react';
import { Button, Select, TextArea } from 'paperglass';
import { contextText, passageUrl } from './passage-model.ts';
import type { Bookmark } from './passage-model.ts';
import { changeBookmark, loadBookmarks, sameBookmark } from './bookmark-store.ts';
import { ReportAction } from './report-preview.tsx';
import type { SharingContext } from './sharing.ts';
import { copyText } from '../ui/copy-text.ts';
import { ManualCopy } from '../ui/manual-copy.tsx';
import { passageTools } from '../../styled-system/recipes/passage-tools.js';

type Passage = { id: string; text: string };
type Props = { context: SharingContext; headingId: string; headingTitle: string };
export function PassageTools({ context, headingId, headingTitle }: Props) {
  const scope = { bookId: context.bookId ?? 'work', locale: context.locale ?? 'zh' };
  const zh = context.locale !== 'en';
  const [open, setOpen] = useState(false);
  const [passages, setPassages] = useState<Passage[]>([]);
  const [selected, setSelected] = useState('');
  const [marks, setMarks] = useState<Bookmark[]>([]);
  const [text, setText] = useState<string | null>(null);
  const [manual, setManual] = useState('');
  const [status, setStatus] = useState('');
  const chosen = passages.find(p => p.id === selected);
  const url = open ? passageUrl(location.href, headingId, selected, context.sourceHash) : '';
  const relative = open ? url.slice(location.origin.length) : '';
  const marked = Boolean(relative) && marks.some(mark => sameBookmark(mark, { href: relative }));
  const excerpt = chosen?.text.slice(0, 600) ?? '';

  function clearResults() {
    setStatus(''); setManual(''); setText(null);
  }
  function show() {
    const article = document.getElementById(headingId)?.closest('article');
    const paragraphs = [...article?.querySelectorAll<HTMLElement>('p[data-passage-section]') ?? []]
      .filter(p => p.dataset.passageSection === headingId)
      .map(p => ({ id: p.id, text: p.textContent ?? '' }));
    const currentId = window.getSelection()?.anchorNode?.parentElement?.closest('p[data-passage-section]')?.id;
    setPassages(paragraphs); setSelected(paragraphs.find(p => p.id === currentId)?.id ?? paragraphs[0]?.id ?? '');
    setMarks(loadBookmarks(scope) ?? []); clearResults(); setOpen(true);
  }
  async function copy(value: string) {
    const copied = await copyText(value);
    setManual(copied ? '' : value);
    setStatus(copied ? (zh ? '已复制' : 'Copied') : (zh ? '请选择下方文本，手动复制。' : 'Select the text below to copy it manually.'));
  }
  function changeMark(href: string, add: boolean) {
    const items = changeBookmark(scope, { href, title: context.chapterTitle, label: chosen?.text.slice(0, 52) || headingTitle }, add);
    if (items) {
      setMarks(items);
      setStatus(add ? (zh ? '书签已保存在本浏览器' : 'Bookmark saved in this browser') : (zh ? '已移除书签' : 'Bookmark removed'));
    } else setStatus(zh ? '此浏览器无法保存书签。可以复制链接留存。' : 'Bookmarks cannot be saved here. Copy the link to keep it.');
  }
  return <details className={passageTools()} onToggle={e => {
    if (e.target !== e.currentTarget) return;
    if (e.currentTarget.open) show();
    else { setOpen(false); clearResults(); }
  }}>
    <summary>{zh ? '段落、书签与 AI 上下文' : 'Passages, bookmarks and AI context'}</summary>
    {open && <div>
      {passages.length > 0 && <label>{zh ? '选择段落' : 'Choose a passage'} <Select value={selected} onChange={e => { setSelected(e.target.value); clearResults(); }}>
        {passages.map((p, index) => <option key={p.id} value={p.id}>{index + 1}. {p.text.slice(0, 44)}</option>)}
      </Select></label>}
      <div className="passage-actions">
        <Button variant="plain" onClick={() => copy(url)}>{zh ? '复制定位链接' : 'Copy passage link'}</Button>
        <Button variant="plain" onClick={() => changeMark(relative, !marked)}>{marked
          ? (zh ? '移除此书签' : 'Remove bookmark') : (zh ? '加书签' : 'Bookmark')}</Button>
        <ReportAction context={context} onStart={clearResults} create={() => ({ heading: headingTitle, url, excerpt })}>
          {zh ? '反馈这一处' : 'Report this passage'}
        </ReportAction>
        <Button variant="plain" onClick={() => { clearResults(); setText(contextText(zh, context.chapterTitle, headingTitle, excerpt, url, context.sourceHash)); }}>
          {zh ? '编辑 AI 上下文卡' : 'Edit AI context card'}
        </Button>
      </div>
      {text !== null && <div><label>{zh ? '可编辑的原文、问题与出处' : 'Editable passage, question and source'}
        <TextArea value={text} onChange={e => setText(e.target.value)} rows={7} /></label>
        <Button variant="plain" onClick={() => copy(text)}>{zh ? '复制卡片' : 'Copy card'}</Button></div>}
      {marks.length > 0 && <details><summary>{zh ? '此设备上的书签' : 'Bookmarks on this device'} ({marks.length})</summary>
        <ul>{marks.map(mark => <li key={mark.href}><a href={mark.href} hrefLang={scope.locale}>{mark.title} · {mark.label}</a>{' '}
          <Button variant="plain" onClick={() => changeMark(mark.href, false)}>{zh ? '移除' : 'Remove'}</Button></li>)}</ul>
      </details>}
      <span role="status">{status}</span>
      {manual && <label>{zh ? '手动复制' : 'Copy manually'}<ManualCopy value={manual} /></label>}
    </div>}
  </details>;
}
