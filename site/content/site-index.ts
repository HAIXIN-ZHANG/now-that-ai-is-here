import type { Locale } from '../config/i18n.ts';

/** What search finds outside the books: a checklist, a path, one of their topics, or a book on the shelf. */
export type SiteEntry = {
  section: 'practice' | 'shelf'; kind: 'project' | 'path' | 'list' | 'topic' | 'book';
  title: string; line: string;
  /** Where it belongs, such as "HTML · 第 3 个". */
  place: string;
  /** Other words that find it: the steps of a topic, the checklists of a path, the tags of a book. */
  words: string[];
  href: string;
};
/** Everything outside the books in one language. */
export type SiteIndex = { version: 1; locale: Locale; entries: SiteEntry[] };

const addresses = { practice: /^\/(?:zh\/)?practice\/(?:[a-z0-9-]+\/){1,2}$/, shelf: /^\/(?:zh\/)?books\/[a-z0-9-]+\/$/ };

export function readSiteIndex(value: unknown, locale: Locale): SiteIndex {
  const index = value as SiteIndex | null;
  if (!index || typeof index !== 'object' || index.version !== 1 || index.locale !== locale || !Array.isArray(index.entries)) throw new Error('Invalid site index');
  for (const entry of index.entries as Partial<SiteEntry>[]) {
    if (!entry || typeof entry !== 'object' || ![entry.title, entry.line, entry.place, entry.href].every(text => typeof text === 'string') ||
      !Array.isArray(entry.words) || !entry.words.every(word => typeof word === 'string') ||
      (entry.section === 'practice' && entry.href?.startsWith('/zh/') !== (locale === 'zh')) ||
      !entry.section || !Object.hasOwn(addresses, entry.section) || !addresses[entry.section].test(entry.href!)) throw new Error('Invalid site entry');
  }
  return index;
}
