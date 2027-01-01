import type { Locale } from './i18n.ts';

export type Rights = {
  /** `url` is null when a work keeps all rights and has no licence page to link to. */
  licence: { name: string; url: string | null };
  author: Record<Locale, string>;
  /** The year of first publication. */
  year: number;
};

export const penName = { en: 'Jar & Prince and Their Blue Marble', zh: '缸子太子与它们的球' } as const;

/** The books' licence. Another kind of work names its own and never falls back to this one. */
export const ccBySa = { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' } as const;

/** The licences a shelf book can name in its book.json. It has to name one: there is no default. */
export const licences: Readonly<Record<string, Rights['licence']>> = {
  'cc-by-sa-4.0': ccBySa,
  'all-rights-reserved': { name: 'All rights reserved', url: null },
};
/** A licence keeps its own name. Reserved rights are only a sentence, so a Chinese page says it in Chinese. */
export const licenceIn = (id: string, locale: Locale): Rights['licence'] =>
  id === 'all-rights-reserved' && locale === 'zh' ? { ...licences[id], name: '保留所有权利' } : licences[id];
