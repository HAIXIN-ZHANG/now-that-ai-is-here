'use client';

import { Checkbox } from 'paperglass';
import { useState, type ReactNode } from 'react';
import { checkBox } from '../../styled-system/recipes/check-box.js';

/** With visible text as children, or a label for a tick that stands alone in a row. A tick the reader makes now is drawn; one from before is just there. */
export function CheckBox({ checked, onChange, label, children }: {
  checked: boolean; onChange: (checked: boolean) => void; label?: string; children?: ReactNode;
}) {
  const [now, setNow] = useState<'on' | 'off'>();
  return <Checkbox className={children ? checkBox() : checkBox({ alone: true })} checked={checked} data-now={now} aria-label={label} onCheckedChange={next => {
    setNow(next ? 'on' : 'off');
    onChange(next);
  }}>{children}</Checkbox>;
}
