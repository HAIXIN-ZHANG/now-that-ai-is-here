'use client';

import { useEffect, useRef, useState } from 'react';
import { copyField } from '../../styled-system/recipes/copy-field.js';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { textAction } from '../../styled-system/recipes/text-action.js';
import { Button } from './button.tsx';

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* Try the older way below. */ }
  // Some in-app browsers block the Clipboard API but still allow this.
  const field = document.createElement('textarea');
  field.value = text;
  field.style.position = 'fixed';
  document.body.append(field);
  field.select();
  try { return document.execCommand('copy'); } catch { return false; } finally { field.remove(); }
}

export type CopyButtonProps = {
  children: string;
  // The text itself, or the id of an element that already shows it.
  source: { text: string } | { from: string };
  labels: { copied: string; failed: string; manual: string };
  primary?: boolean;
  label?: string;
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
    <Button visual={null} className={primary ? primaryAction() : textAction()} aria-label={message ? undefined : label} onClick={async () => {
      const text = 'text' in source ? source.text : document.getElementById(source.from)?.textContent ?? '';
      const copied = await copy(text);
      if (copied) onCopied?.();
      setManual(copied ? '' : text);
      setMessage(copied ? labels.copied : labels.failed);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setMessage(''), 3500);
    }}>{message || children}</Button>
    <span className="visually-hidden" role="status">{message}</span>
    {manual && <textarea ref={field} className={copyField()} readOnly value={manual} aria-label={labels.manual} />}
  </>;
}
