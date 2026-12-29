'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';

/** The one strong action on a page, when it leads somewhere. The first one of a section's front page is a little larger. */
export function PrimaryLink({ href, id, label, opening, children }: { href: string; id?: string; label?: string; opening?: boolean; children: ReactNode }) {
  return <Link prefetch={false} id={id} aria-label={label} className={primaryAction({ size: opening ? 'opening' : 'page' })} href={href}>{children}</Link>;
}
