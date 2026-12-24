import type { ComponentPropsWithRef } from 'react';
import Link from 'next/link';

type BackLinkProps = Omit<ComponentPropsWithRef<'a'>, 'href'> & {
  href: string;
  // Off by default, so a page does not load its parent before the reader asks.
  prefetch?: 'auto' | false;
  // A plain anchor loads the page afresh. The book map needs this for its Back handling.
  native?: boolean;
};

/** The link above a page title that goes up one level. The page column's recipe draws it. */
export function BackLink({ href, prefetch = false, native = false, children, ...props }: BackLinkProps) {
  const content = <><span aria-hidden="true">‹</span> {children}</>;
  return native
    ? <a className="page-back" href={href} {...props}>{content}</a>
    : <Link className="page-back" prefetch={prefetch} href={href} {...props}>{content}</Link>;
}
