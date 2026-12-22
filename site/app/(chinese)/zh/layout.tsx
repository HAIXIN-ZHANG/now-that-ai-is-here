import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DocumentLayout } from '../../../components/document-layout.tsx';
import { getMessages } from '../../../config/i18n.ts';
import { feedAlternates } from '../../../config/page-metadata.ts';

const messages = getMessages('zh');
export const metadata: Metadata = {
  title: { default: messages.title, template: `%s | ${messages.title}` },
  description: messages.description,
  alternates: feedAlternates('zh'),
};

export default function ChineseLayout({ children }: { children: ReactNode }) {
  return <DocumentLayout locale="zh">{children}</DocumentLayout>;
}
