import type { ReactNode } from 'react';
import { checkBox } from '../../styled-system/recipes/check-box.js';

/** With visible text as children, or a label for a tick that stands alone in a row. */
export function CheckBox({ checked, onChange, label, children }: {
  checked: boolean; onChange: (checked: boolean) => void; label?: string; children?: ReactNode;
}) {
  return <label className={checkBox()}>
    <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} aria-label={label} />
    {children && <span>{children}</span>}
  </label>;
}
