'use client';

import type { Locale } from '../config/i18n.ts';
import Link from 'next/link';
import { withBasePath } from '../config/deployment.ts';
import { usePathname } from 'next/navigation';
import { languageSwitchTarget } from '../config/i18n.ts';

export function LanguageSwitch({ locale, native = false }: { locale: Locale; native?: boolean }) {
  const pathname = usePathname();
  const targetLocale = locale === 'en' ? 'zh' : 'en';
  const { href, text, ariaLabel } = languageSwitchTarget(pathname, locale, process.env.NEXT_PUBLIC_BASE_PATH || '');

  if (native) return <a href={withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH)} hrefLang={targetLocale} aria-label={ariaLabel}>
    {text}
  </a>;
  return (
    <Link href={href} hrefLang={targetLocale} aria-label={ariaLabel}>
      {text}
    </Link>
  );
}
