'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { followLight } from './follow-light.ts';

/** The one strong action on a page, when it leads somewhere. */
export function PrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link prefetch={false} className={primaryAction()} href={href} onPointerMove={followLight}>{children}</Link>;
}
