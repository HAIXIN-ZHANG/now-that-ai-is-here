import type { ReactNode } from 'react';
import { ThemeHead } from '../../app/theme-head.tsx';
import '../../styles/global.css';

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <ThemeHead />
    <body>
      <a className="skip-link" href="#main">Skip to content</a>
      <main className="shell main" id="main" tabIndex={-1}>{children}</main>
    </body>
  </html>;
}
