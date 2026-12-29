'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { textAction } from '../../styled-system/recipes/text-action.js';
import { Button } from '../ui/button.tsx';
import { dismissDetails } from '../ui/dismiss-details.ts';
import { CopyPrompt } from './practice-controls.tsx';
import { rememberCopy, useCopied } from './practice-progress.ts';

// What reacts to the reader on a topic's page. Each part also makes sense without JavaScript.
type InLocale = { locale: PracticeLocale };
// The ids of the page's parts come as props: the module that names them reads files.
type Parts = { work: string; help: string };

/** The way past the text. Once the reader has the prompt, it leads to the help instead. */
export function TopicJump({ topic, hasText, parts, locale }: { topic: string; hasText: boolean; parts: Parts } & InLocale) {
  const copied = useCopied(topic, locale), words = practiceWords[locale].topic;
  if (!copied && !hasText) return null;
  return <a className={textAction() + ' topic-jump'} href={'#' + (copied ? parts.help : parts.work)}>
    {copied ? words.toHelp : words.toWork} <span aria-hidden="true">↓</span>
  </a>;
}

/** The first lines of the prompt, or all of it. Without JavaScript the whole text is open. */
export function TopicPrompt({ topic, place, prompt, preview, id, parts, locale }: {
  topic: string; place: string; prompt: string; preview: readonly string[]; id: string; parts: Parts;
} & InLocale) {
  const [open, setOpen] = useState(false);
  const copied = useCopied(topic, locale), words = practiceWords[locale].topic;
  return <div className="topic-prompt" data-open={open || undefined}>
    <p className="topic-prompt-name"><span>{words.prompt}</span> <span>{words.promptLength(prompt)}</span></p>
    <div className="topic-prompt-preview" aria-hidden="true">{preview.map(line => <p key={line}>{line}</p>)}</div>
    <pre id={id} tabIndex={0} aria-label={words.wholePrompt}>{prompt}</pre>
    <div className="topic-prompt-actions">
      <CopyPrompt primary source={{ from: id }} onCopied={() => rememberCopy(topic, place, locale)} locale={locale}>{words.copyPrompt}</CopyPrompt>
      <Button visual={null} className={textAction() + ' topic-prompt-toggle'} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? words.closePrompt : words.openPrompt}
      </Button>
    </div>
    {copied && <a className="topic-stuck" href={'#' + parts.help}>{words.afterCopying}</a>}
  </div>;
}

const wide = () => window.matchMedia('(min-width: 1000px)');
function subscribeWide(update: () => void) {
  const media = wide();
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

/** Brings this topic into view in its list, with the ones before it. The page itself does not move. */
function showCurrent(list: Element | null | undefined) {
  const current = list?.querySelector('[aria-current]');
  if (!list || !current) return;
  const row = current.getBoundingClientRect(), view = list.getBoundingClientRect();
  if (row.top < view.top || row.bottom > view.bottom) list.scrollTop += row.bottom - view.bottom + 8;
}

/** Beside the page on wide screens. Below that it opens under the row at the top, and closes once the reader has chosen. */
export function TopicContents({ position, children, locale }: { position: string; children: ReactNode } & InLocale) {
  const beside = useSyncExternalStore(subscribeWide, () => wide().matches, () => false);
  const menu = useRef<HTMLDetailsElement>(null), column = useRef<HTMLDivElement>(null), words = practiceWords[locale].topic;
  useEffect(() => showCurrent(column.current), [beside]);
  useEffect(() => {
    const details = menu.current;
    if (!details) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !details.open) return;
      details.open = false;
      details.querySelector('summary')?.focus();
    };
    const chosen = (event: MouseEvent) => { if (event.target instanceof Element && event.target.closest('a')) details.open = false; };
    const dismissed = dismissDetails(details);
    details.addEventListener('keydown', close);
    details.addEventListener('click', chosen);
    return () => { dismissed(); details.removeEventListener('keydown', close); details.removeEventListener('click', chosen); };
  }, [beside]);
  if (beside) return <div className="topic-contents" ref={column}><div className="topic-contents-list">{children}</div></div>;
  return <details className="topic-contents" ref={menu} onToggle={event => { if (event.currentTarget.open) showCurrent(event.currentTarget.querySelector('.topic-contents-list')); }}>
    <summary><span className="when-closed">{words.contents}</span><span className="when-open">{words.closeContents}</span> <small className="when-closed">{position}</small></summary>
    <div className="topic-contents-list">{children}</div>
  </details>;
}
