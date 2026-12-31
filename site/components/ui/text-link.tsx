import Link from 'next/link';
import { TextLink as LibraryLink } from 'paperglass';
import type { ReactNode } from 'react';

type Props = { href: string; label?: string; className?: string; /** Only for a page in the other language. */ hrefLang?: string; children: ReactNode };

/** A second way to go. It loads its page only when the reader asks, and stays a plain link within this page or to another site. */
export function TextLink({ label, className, ...props }: Props) {
  const own = { ...props, 'aria-label': label, className: className ? 'side-link ' + className : 'side-link' };
  return props.href.startsWith('/') ? <LibraryLink as={Link} prefetch={false} {...own} /> : <LibraryLink {...own} />;
}
