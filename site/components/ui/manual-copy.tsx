import { TextArea } from 'paperglass';
import type { ComponentPropsWithRef } from 'react';

/** The text to copy by hand when the browser refuses. Focusing it selects everything. */
export function ManualCopy({ value, ...props }: Omit<ComponentPropsWithRef<'textarea'>, 'value' | 'readOnly' | 'onFocus' | 'onChange'> & { value: string }) {
  return <TextArea {...props} readOnly value={value} onFocus={event => event.currentTarget.select()} />;
}
