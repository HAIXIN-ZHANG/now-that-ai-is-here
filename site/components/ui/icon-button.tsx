import type { ComponentPropsWithRef } from 'react';
import { action } from '../../styled-system/recipes/action.js';

type IconButtonProps = Omit<ComponentPropsWithRef<'button'>, 'aria-label'> & { label: string; visual?: 'quiet' | 'toolbar' | null };

// A null visual leaves the whole appearance to the caller's own recipe.

export function IconButton({ label, className, visual = 'quiet', type = 'button', ...props }: IconButtonProps) {
  return <button type={type} aria-label={label} className={[visual && action({ visual, icon: true }), className].filter(Boolean).join(' ') || undefined} {...props} />;
}
