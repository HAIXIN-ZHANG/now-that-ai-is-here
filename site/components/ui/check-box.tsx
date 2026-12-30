import { Checkbox } from 'paperglass';
import type { ReactNode } from 'react';
import { checkBox } from '../../styled-system/recipes/check-box.js';

/** With visible text as children, or a label for a tick that stands alone in a row. */
export function CheckBox({ checked, onChange, label, children }: {
  checked: boolean; onChange: (checked: boolean) => void; label?: string; children?: ReactNode;
}) {
  return <Checkbox className={children ? checkBox() : checkBox({ alone: true })} checked={checked} onCheckedChange={onChange} aria-label={label}>{children}</Checkbox>;
}
