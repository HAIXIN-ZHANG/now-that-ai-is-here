import type { ReactNode } from 'react';
import { SkipToMain } from '../components/skip-to-main.tsx';
import type { Locale } from '../config/i18n.ts';
import { site } from '../config/site.ts';
import { getMessages } from '../config/i18n.ts';
import { ThemeHead } from './theme-head.tsx';
import '../styles/global.css';

type DocumentLayoutProps = {
  children: ReactNode;
  locale: Locale;
  companion?: boolean;
};

export function DocumentLayout({ children, locale, companion = false }: DocumentLayoutProps) {
  const messages = getMessages(locale);
  return (
    <html lang={messages.lang} suppressHydrationWarning>
      <ThemeHead />
      <body>
        <SkipToMain>{messages.skip}</SkipToMain>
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

export function VolumeOneChapter({ children }: { children: ReactNode }) {
  return <main className="shell main" id="main" tabIndex={-1}>{children}</main>;
}
