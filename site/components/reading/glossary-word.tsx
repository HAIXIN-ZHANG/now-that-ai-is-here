'use client';

import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Button, ButtonLink } from 'paperglass';
import { mobileQuery, useSheetDrag } from './reader-sheet.tsx';
import { Dialog } from '../ui/dialog.tsx';
import { glossaryCard } from '../../styled-system/recipes/glossary-card.js';
import { glossaryWord } from '../../styled-system/recipes/glossary-word.js';
import { readerSheet } from '../../styled-system/recipes/reader-sheet.js';

type Term = {
  locale: 'zh' | 'en'; word: string; definition: string; label: string; href?: string;
};

const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function GlossaryWord({ locale, word, definition, label, href }: Term) {
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);
  const id = useId();
  const trigger = useRef<HTMLSpanElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const [panel, setPanel] = useState<{ mode: 'sheet' | 'popover'; host: Element } | null>(null);
  const mode = panel?.mode;
  const { handle, resetDrag } = useSheetDrag(open => {
    if (!open) sheet.current?.close();
    else if (sheet.current) sheet.current.style.transform = '';
  });

  function open() {
    // Stay under the reader's tone and accent tokens but outside the passage
    // used to build bookmarks, excerpts and selection reports.
    const host = trigger.current?.closest('.chapter-layout') ?? document.body;
    setPanel({ host, mode: window.matchMedia(mobileQuery).matches || !HTMLElement.prototype.showPopover ? 'sheet' : 'popover' });
  }

  function close() {
    sheet.current?.close();
    popover.current?.hidePopover();
  }

  function dismissed() {
    resetDrag();
    // Restore focus before unmounting so the focus event cannot open a second card.
    if (document.activeElement === document.body || popover.current?.contains(document.activeElement)) {
      trigger.current?.focus({ preventScroll: true });
    }
    setPanel(null);
  }

  useLayoutEffect(() => {
    if (!mode) return;
    const query = window.matchMedia(mobileQuery);
    const source = trigger.current!;
    const card = popover.current;
    function position() {
      if (!card) return;
      const bounds = source.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) {
        card.hidePopover();
        return;
      }
      const below = bounds.bottom + 16;
      const above = bounds.top - 16 - card.offsetHeight;
      const bottomLimit = window.innerHeight - card.offsetHeight - 12;
      const top = below <= bottomLimit ? below : above >= 12 ? above : bottomLimit;
      card.style.top = Math.max(12, top) + 'px';
      card.style.left = Math.max(12, Math.min(bounds.left, window.innerWidth - card.offsetWidth - 12)) + 'px';
    }
    sheet.current?.showModal();
    card?.showPopover({ source });
    // WebKit fires focus before it scrolls an off-screen term into view.
    const firstFrame = card ? requestAnimationFrame(position) : null;
    query.addEventListener('change', close);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position);
    return () => {
      if (firstFrame !== null) cancelAnimationFrame(firstFrame);
      query.removeEventListener('change', close);
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position);
    };
  }, [mode]);

  const content = <>
    <p id={id + '-definition'}>{definition}</p>
    {href ? <ButtonLink variant="plain" className="glossary-destination" href={href} onClick={close}>{label}</ButtonLink>
      : <Button variant="plain" className="glossary-destination" onClick={close}>{label}</Button>}
    <Button variant="plain" className="glossary-close" onClick={close}>{locale === 'zh' ? '关闭' : 'Close'}</Button>
  </>;
  return <>
    <span ref={trigger} className={glossaryWord()} tabIndex={ready ? 0 : undefined} role={ready ? 'button' : undefined}
      aria-haspopup={ready ? 'dialog' : undefined} aria-expanded={ready ? !!mode : undefined} aria-controls={mode ? id : undefined}
      onMouseDown={event => {
        if (event.button !== 0) return;
        // Chromium suppresses selection starting inside a focusable inline.
        // Let mousedown start a range, then restore the keyboard stop.
        const term = event.currentTarget;
        term.removeAttribute('tabindex');
        requestAnimationFrame(() => { term.tabIndex = 0; });
      }}
      onFocus={() => { if (!mode) open(); }}
      onBlur={event => {
        if (mode === 'popover' && event.relatedTarget && !popover.current?.contains(event.relatedTarget)) close();
      }}
      onClick={event => {
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed && selection.containsNode(trigger.current!, true)) return;
        if (mode) { close(); return; }
        event.currentTarget.tabIndex = 0;
        if (document.activeElement === event.currentTarget) open();
        else event.currentTarget.focus({ preventScroll: true });
      }}
      onKeyDown={event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        if (!mode) open();
        else popover.current?.querySelector<HTMLElement>('.glossary-destination')?.focus({ preventScroll: true });
      }}>{word}</span>
    {panel && createPortal(mode === 'sheet'
      ? <Dialog ref={sheet} id={id} className={readerSheet() + ' ' + glossaryCard()} data-sheet="glossary"
          aria-label={word} aria-describedby={id + '-definition'} onClose={dismissed}>
          <div className="reader-v4-sheet-inner">
            {handle}
            <div className="reader-sheet-body">{content}</div>
          </div>
        </Dialog>
      : <div ref={popover} id={id} className={'glossary-popover ' + glossaryCard()} role="dialog" popover="auto"
          aria-label={word} aria-describedby={id + '-definition'}
          onMouseDown={event => {
            // On WebKit a mouse or tap can blur the term to <main> and dismiss
            // the popover before the destination receives its click.
            if (event.button === 0 && (event.target as Element).closest('a, button')) event.preventDefault();
          }}
          onToggle={event => { if (event.newState === 'closed') dismissed(); }}
          onBlur={event => {
            if (event.relatedTarget && event.relatedTarget !== trigger.current &&
                !event.currentTarget.contains(event.relatedTarget)) close();
          }}>{content}</div>, panel.host)}
  </>;
}
