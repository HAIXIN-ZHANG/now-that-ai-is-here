import type { ChapterEntry } from '../../content/manifest.ts';
import { chapterEdition } from '../../styled-system/recipes/chapter-edition.js';

export function ChapterEdition({ revision, sentence = false, id }: { revision: ChapterEntry['revision']; sentence?: boolean; id?: string }) {
  const revised = revision === 'revised';
  const label = revised ? '新修订' : '初版';
  return sentence
    ? <p className="chapter-edition-line" data-revision={revision}>{revised ? '本章为新修订版' : '本章为初版'}</p>
    : <span id={id} className={chapterEdition()} data-revision={revision}>{label}</span>;
}
