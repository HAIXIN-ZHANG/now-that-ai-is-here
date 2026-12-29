import { localePath, type Locale } from './i18n.ts';
import type { SectionId } from './site-sections.ts';

// The table of all updates, and the section a reader chose there. The choice is in the address, so Back, a reload
// and a shared link show the same rows.
export const updatesName = { zh: '全部更新', en: 'All updates' } as const;
export const updatesPath = (locale: Locale, section?: SectionId) => localePath(locale, 'updates/') + (section ? '?section=' + section : '');

/** The chosen section, or nothing for an address that names none of those on offer. */
export function chosenSection(search: string, offered: readonly string[]) {
  const wanted = new URLSearchParams(search).get('section');
  return offered.find(id => id === wanted);
}
