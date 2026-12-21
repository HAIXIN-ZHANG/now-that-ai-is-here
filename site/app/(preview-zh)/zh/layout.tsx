import type { ReactNode } from 'react';
import { ThemeHead } from '../../../app/theme-head.tsx';
import '../../../styles/global.css';

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN" suppressHydrationWarning>
    <ThemeHead />
    <body>
      <a className="skip-link" href="#main">跳到正文</a>
      {children}
    </body>
  </html>;
}
