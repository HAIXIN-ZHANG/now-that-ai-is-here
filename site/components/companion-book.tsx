import type { Locale } from '../config/i18n.ts';
import { PreviewEntryPage } from './preview-entry.tsx';

export function CompanionBook({ locale }: { locale: Locale }) {
  return <PreviewEntryPage locale={locale} current="life" />;
}
