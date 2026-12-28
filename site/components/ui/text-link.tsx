import Link from 'next/link';
import type { ReactNode } from 'react';
import { textAction } from '../../styled-system/recipes/text-action.js';

export function TextLink({ href, label, hrefLang, children }: { href: string; label?: string; /** Only for a page in the other language. */ hrefLang?: string; children: ReactNode }) {
  return <Link prefetch={false} className={textAction()} href={href} hrefLang={hrefLang} aria-label={label}>{children}</Link>;
}
