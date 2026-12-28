import Link from 'next/link';
import type { ReactNode } from 'react';
import { textAction } from '../../styled-system/recipes/text-action.js';

export function TextLink({ href, label, children }: { href: string; label?: string; children: ReactNode }) {
  return <Link prefetch={false} className={textAction()} href={href} aria-label={label}>{children}</Link>;
}
