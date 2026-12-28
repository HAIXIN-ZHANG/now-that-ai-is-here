import type { Locale } from '../../config/i18n.ts';
import type { UpdateRow } from '../../content/all-updates.ts';
import { changeMark } from '../../styled-system/recipes/change-mark.js';

const parts = (date: string) => date.split('-').map(Number);
const english = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(Date.parse(date));

/** The day of a year that the reader can see or guess, such as 12 月 27 日. */
export const monthAndDay = (date: string, locale: Locale) => locale === 'en' ? english(date, { day: 'numeric', month: 'long' })
  : `${parts(date)[1]} 月 ${parts(date)[2]} 日`;
export const shortMonth = (date: string, locale: Locale) => locale === 'en' ? english(date, { month: 'short' }) : `${parts(date)[1]} 月`;
export const monthAndYear = (date: string, locale: Locale) => locale === 'en' ? english(date, { month: 'long', year: 'numeric' })
  : `${parts(date)[0]} 年 ${parts(date)[1]} 月`;

/** What happened, then the words that show it. */
export function UpdateChange({ row: { kind, detail, mark } }: { row: Pick<UpdateRow, 'kind' | 'detail' | 'mark'> }) {
  return <>
    {kind && <span className={mark === 'changed' ? 'update-kind ' + changeMark({ kind: 'changed' }) : 'update-kind'}>{kind}</span>}{' '}
    {detail && <span className="update-detail">{detail}</span>}
  </>;
}
