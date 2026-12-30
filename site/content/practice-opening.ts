// Which parts of the English 动手做 a reader can open. An English name opens a part, and the topic files decide what is in it.
export type Contents = {
  /** The topics of the starter project's first version, which is the front door. */
  project: readonly string[];
  /** `named` says that practice-names-en.json has its English name. */
  lists: readonly { slug: string; named: boolean; topics: readonly string[] }[];
  /** `waitsFor` names a checklist that the direction makes no sense without. */
  paths: readonly { slug: string; named: boolean; lists: readonly string[]; waitsFor?: string }[];
};
/** The topics that have a text, in each language. */
export type Written = { zh: ReadonlySet<string>; en: ReadonlySet<string> };

/**
 * The front door opens once version 1 of the project is in English, and nothing opens before it.
 * A checklist opens once it has an English name and a topic in English. Topics that are only in Chinese do not close it.
 * A direction opens once it has an English name and an open checklist. Checklists that are not open do not close it.
 */
export function openInEnglish({ project, lists, paths }: Contents, { zh, en }: Written) {
  if (!project.every(id => en.has(id))) return { project: false, lists: [], paths: [], moreInChinese: true };
  const open = new Set(lists.filter(({ named, topics }) => named && topics.some(id => en.has(id))).map(({ slug }) => slug));
  return {
    project: true, lists: [...open],
    paths: paths.filter(path => path.named && path.lists.some(slug => open.has(slug)) && (!path.waitsFor || open.has(path.waitsFor))).map(({ slug }) => slug),
    moreInChinese: [...zh].some(id => !en.has(id)),
  };
}
