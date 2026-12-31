import index from '../../book/editions/index.json' with { type: 'json' };
import type { Locale } from './i18n.ts';
import { ccBySa, penName, type Rights } from './rights.ts';

// Every section and work, drafts included. The site must never import this file: whatever it
// imports can end up in a script that every browser downloads. `npm run codegen` writes the
// published part to published.ts, and the site reads that.

type Visibility = 'draft' | 'published';

export type Section = {
  name: Record<Locale, string>;
  visibility: Visibility;
  /** Its works open in the shared reader, with contents, search and an update log. */
  reader: boolean;
  /** The section's own page, in each language that has one. */
  home?: Partial<Record<Locale, string>>;
};

/** How a list names a work. */
type Name = { title: string; shortName: string; scope: string; readerCover: string };
type Edition = Name & {
  /** The line under the start button on the work's own page. */
  status: string;
  /** Set while the text is still a trial. */
  stage?: string;
};

export type Work = {
  section: string;
  /** The address below the language. Never change it: links, places and bookmarks depend on it. */
  path: string;
  visibility: Visibility;
  /** The date of the current text. A translation can name the revision it was made from. */
  revision: string;
  rights: Rights;
  original: Locale;
  /** The slugs of texts that still open with a draft notice, in every language. */
  drafts?: readonly string[];
  editions: Partial<Record<Locale, Edition>>;
  /** In a language without an edition, lists name the work and offer no link. */
  named: Partial<Record<Locale, Name>>;
};

export type Register = { sections: Record<string, Section>; works: Record<string, Work> };

const guideChapters = index.entries.filter(row => row.bookId === 'guide' && row.locale === 'zh' && row.kind === 'chapter').length;

// The key is the stable ID. Reading places and bookmarks are stored under it.
export const register: Register = {
  sections: {
    books: { name: { en: 'Books', zh: '书' }, visibility: 'published', reader: true },
    // The shelf is not here. Each of its books is a folder in book/shelf/, and it opens by itself with the first one.
    practice: { name: { en: 'Practice', zh: '动手做' }, visibility: 'published', reader: false, home: { zh: '/zh/practice/' } },
  },
  works: {
    guide: {
      section: 'books',
      path: 'books/production-guide/',
      visibility: 'published',
      revision: '2026-12-21',
      rights: { licence: ccBySa, author: penName, year: 2026 },
      original: 'zh',
      drafts: ['incident', 'fishing', 'closing'],
      editions: {
        zh: {
          title: '活交给 AI，我去钓会儿鱼',
          shortName: '制作指南',
          scope: `制作指南 · 序、${guideChapters} 章与尾声`,
          status: `中文 beta · 序、${guideChapters} 章与尾声`,
          stage: '中文 beta',
          readerCover: '/covers/production-guide-zh.webp',
        },
        en: {
          title: 'Leave It to the Agents. I’m Going Fishing.',
          shortName: 'Guide',
          scope: `Guide · ${guideChapters} chapters · Beta`,
          status: `Preface, ${guideChapters} chapters and afterword · Beta`,
          stage: 'Beta',
          readerCover: '/covers/production-guide-en.webp',
        },
      },
      named: {},
    },
  },
};

const locales = ['zh', 'en'] as const;

// Volumes I and II are still described in books.ts, and "series" stands for the whole project.
const takenIds = ['work', 'life', 'series'];
const takenPaths = ['books/volume-one/', 'books/ai-wrote-it/', 'books/everyday-life/'];

// These also hold for a draft, so that publishing it later changes one word.
// The messages name the ID only: a build log is public.
function checkWork(id: string, work: Work, sections: Register['sections']) {
  const fail = (problem: string): never => { throw new Error(`Work "${id}": ${problem}`); };
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id)) fail('the ID must be lower-case words joined by hyphens');
  if (takenIds.includes(id) || takenPaths.includes(work.path)) fail('this ID or path belongs to a book');
  if (work.visibility !== 'draft' && work.visibility !== 'published') fail('visibility must be draft or published');
  const { licence, author, year } = work.rights ?? {};
  if (!licence?.name || licence.url === undefined || !author?.zh || !author.en || !Number.isInteger(year)) {
    fail('declare its own licence, author and year');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(work.revision)) fail('revision must be a date');
  if (!work.editions[work.original]) fail('the original edition is missing');
  for (const locale of locales) {
    if (Boolean(work.editions[locale]) === Boolean(work.named[locale])) fail(`give ${locale} either an edition or a name`);
  }
  // The only addresses with a page today are below /books/ and /zh/books/.
  if (!/^books\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(work.path)) fail('no page opens this path');
  const section = Object.hasOwn(sections, work.section) ? sections[work.section] : undefined;
  if (!section?.reader) fail('its section does not hold works');
  if (work.visibility === 'published' && section?.visibility !== 'published') fail('its section is not published');
}

/** The one view of what readers may see. Everything on the site that lists works starts here. */
export function publishedView({ sections, works }: Register) {
  const paths = new Set<string>();
  for (const [id, work] of Object.entries(works)) {
    checkWork(id, work, sections);
    if (paths.has(work.path)) throw new Error(`Work "${id}": another work has this path`);
    paths.add(work.path);
  }
  const published = <T extends { visibility: Visibility }>(items: Record<string, T>) =>
    Object.entries(items).filter(([, item]) => item.visibility === 'published');
  return {
    sections: Object.fromEntries(published(sections).map(([id, { name, home }]) => [id, { id, name, ...(home ? { home } : {}) }])),
    works: Object.fromEntries(published(works).map(([id, { section, path, revision, rights, original, drafts, editions, named }]) => [id, {
      id, section, path, revision, rights, original, ...(drafts ? { drafts } : {}),
      editions: Object.fromEntries(locales.map(locale => {
        const home = (locale === 'zh' ? '/zh/' : '/') + path;
        return [locale, editions[locale] ? { ...editions[locale], home, entry: home + 'read/' } : named[locale]];
      })),
    }])),
  };
}
