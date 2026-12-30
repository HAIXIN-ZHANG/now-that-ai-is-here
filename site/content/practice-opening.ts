// Which parts of the English 动手做 a reader can open. The topic files alone decide it.
export type Contents = {
  /** The topics of the starter project's first version, which is the front door. */
  project: readonly string[];
  lists: readonly { slug: string; topics: readonly string[] }[];
  /** `waitsFor` names a checklist that the direction makes no sense without. */
  paths: readonly { slug: string; lists: readonly string[]; waitsFor?: string }[];
};
/** The topics that have a text, in each language. */
export type Written = { zh: ReadonlySet<string>; en: ReadonlySet<string> };

/**
 * The front door opens once version 1 of the project is in English, and nothing opens before it.
 * A checklist opens once everything a Chinese reader can do in it is in English.
 * A direction opens once every checklist that a Chinese reader can start in it is open.
 */
export function openInEnglish({ project, lists, paths }: Contents, { zh, en }: Written) {
  if (!project.every(id => en.has(id))) return { project: false, lists: [], paths: [], moreInChinese: true };
  const started = lists.filter(({ topics }) => topics.some(id => zh.has(id) || en.has(id)));
  const open = new Set(started.filter(({ topics }) => topics.some(id => en.has(id)) && topics.every(id => en.has(id) || !zh.has(id))).map(({ slug }) => slug));
  const waiting = new Set(started.map(({ slug }) => slug).filter(slug => !open.has(slug)));
  return {
    project: true, lists: [...open],
    paths: paths.filter(path => path.lists.some(slug => open.has(slug)) && !path.lists.some(slug => waiting.has(slug)) && (!path.waitsFor || open.has(path.waitsFor)))
      .map(({ slug }) => slug),
    moreInChinese: waiting.size > 0,
  };
}
