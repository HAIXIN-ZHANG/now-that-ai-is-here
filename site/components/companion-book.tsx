import type { Locale } from '../config/i18n.ts';
import { BookEntrance } from './book-entrance.tsx';

export function CompanionBook({ locale }: { locale: Locale }) {
  return <BookEntrance locale={locale} current="life" />;
}
