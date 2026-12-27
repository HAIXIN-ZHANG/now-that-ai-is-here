'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { followLight } from './follow-light.ts';

/** The one strong action on a page, when it leads somewhere. */
export function PrimaryLink({ href, id, label, children }: { href: string; id?: string; label?: string; children: ReactNode }) {
  return <Link prefetch={false} id={id} aria-label={label} className={primaryAction()} href={href} onPointerMove={followLight}>{children}</Link>;
}
