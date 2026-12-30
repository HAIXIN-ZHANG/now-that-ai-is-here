import Link from 'next/link';
import { ButtonLink } from 'paperglass';
import type { ReactNode } from 'react';

/** The one strong action on a page, when it leads somewhere. The first one of a section's front page is a little larger. */
export function PrimaryLink({ href, id, label, opening, children }: { href: string; id?: string; label?: string; opening?: boolean; children: ReactNode }) {
  return <ButtonLink as={Link} prefetch={false} id={id} aria-label={label} className="main-action" size={opening ? 'lg' : 'md'} href={href}>{children}</ButtonLink>;
}
