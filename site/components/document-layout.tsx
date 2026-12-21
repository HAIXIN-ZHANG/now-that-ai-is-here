import type { ReactNode } from 'react';
import { SkipToMain } from './skip-to-main.tsx';
import type { Locale } from '../config/i18n.ts';
import { SiteHeader } from './site-header.tsx';
import { site } from '../config/site.ts';
import { getMessages } from '../config/i18n.ts';
import { ThemeHead } from '../app/theme-head.tsx';
import '../styles/global.css';

type DocumentLayoutProps = {
  children: ReactNode;
  locale: Locale;
  languageHome?: boolean;
  companion?: boolean;
};

export function DocumentLayout({ children, locale, languageHome = false, companion = false }: DocumentLayoutProps) {
  const messages = getMessages(locale);
  return (
    <html lang={messages.lang} suppressHydrationWarning>
      <ThemeHead />
      <body>
        <SkipToMain>{messages.skip}</SkipToMain>
        {languageHome && <SiteHeader locale={locale} languageHome />}
        {children}
        {!companion && <footer className="site-footer shell">
          <div className="footer-identity">
            <p>{messages.title}</p>
            <p className="footer-byline">{messages.authorLabel}{messages.authorName}</p>
            <p>{messages.editionLabel}</p>
          </div>
          <a href={site.issues}>{messages.feedback} <span aria-hidden="true">↗</span></a>
        </footer>}
      </body>
    </html>
  );
}

export function VolumeOneChapter({ children, locale }: { children: ReactNode; locale: Locale }) {
  return <>
    <SiteHeader locale={locale} />
    <main className="shell main" id="main" tabIndex={-1}>{children}</main>
  </>;
}
