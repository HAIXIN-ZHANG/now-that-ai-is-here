import type { ComponentPropsWithRef } from 'react';
import { action } from '../../styled-system/recipes/action.js';

export type ButtonProps = ComponentPropsWithRef<'button'> & { visual?: 'primary' | 'quiet' | 'toolbar' | 'search' | null };

// A null visual leaves the whole appearance to the caller's own recipe.

export function Button({ visual = 'primary', className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={[visual && action({ visual }), className].filter(Boolean).join(' ') || undefined} {...props} />;
}
