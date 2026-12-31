'use client';

import { useEffect, useRef, useState } from 'react';
import { copyField } from '../../styled-system/recipes/copy-field.js';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { quietAction } from '../../styled-system/recipes/quiet-action.js';
import { textAction } from '../../styled-system/recipes/text-action.js';
import { Button } from './button.tsx';
import { copyText } from './copy-text.ts';
import { ManualCopy } from './manual-copy.tsx';

export type CopyButtonProps = {
  children: string;
  // The text itself, or the id of an element that already shows it.
  source: { text: string } | { from: string };
  labels: { copied: string; failed: string; manual: string };
  primary?: boolean;
  label?: string;
  // Also runs when the reader copies the text by hand.
  onCopied?: () => void;
};

/** Says in the button what happened. If copying is refused, the text appears below, already selected. */
export function CopyButton({ children, source, labels, primary = false, label, onCopied }: CopyButtonProps) {
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { if (manual) { field.current?.focus(); field.current?.select(); } }, [manual]);
  return <>
    <Button visual={null} className={!primary ? textAction() : message === labels.copied ? quietAction() : primaryAction()} aria-label={message ? undefined : label} onClick={async () => {
      const text = 'text' in source ? source.text : document.getElementById(source.from)?.textContent ?? '';
      const copied = await copyText(text);
      if (copied) onCopied?.();
      setManual(copied ? '' : text);
      setMessage(copied ? labels.copied : labels.failed);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setMessage(''), 3500);
    }}>{message === labels.copied && <svg className="copied-tick" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 8.4l2.9 2.9 6-6.8" pathLength="1" /></svg>}{message || children}</Button>
    <span className="visually-hidden" role="status">{message}</span>
    {manual && <ManualCopy ref={field} className={copyField()} value={manual} onCopy={onCopied} aria-label={labels.manual} />}
  </>;
}
