import type { ReactNode } from 'react';
import { SkipToMain } from '../../../components/skip-to-main.tsx';
import { ThemeHead } from '../../../app/theme-head.tsx';
import '../../../styles/global.css';

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN" suppressHydrationWarning>
    <ThemeHead />
    <body>
      <SkipToMain>跳到正文</SkipToMain>
      {children}
    </body>
  </html>;
}
