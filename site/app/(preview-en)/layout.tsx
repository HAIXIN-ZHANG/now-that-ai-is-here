import type { ReactNode } from 'react';
import { SkipToMain } from '../../components/skip-to-main.tsx';
import { ThemeHead } from '../../app/theme-head.tsx';
import '../../styles/global.css';

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <ThemeHead />
    <body>
      <SkipToMain>Skip to content</SkipToMain>
      {children}
    </body>
  </html>;
}
