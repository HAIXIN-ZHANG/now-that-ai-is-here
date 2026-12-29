import { getReaderEnglishProofs, getRevisedBook } from '../site/content/book.ts';
import { localEnglishPairs } from '../site/content/local-english-pairs.ts';
import { marginNotes } from '../site/content/margin-notes.ts';
import { chapterNumber } from '../site/content/manifest.ts';
import { walkMarkdown } from '../site/content/markdown.ts';
import { volumeTwoSincePrint } from '../site/content/print-differences.ts';
import { volumeOneStudy } from '../site/content/volume-one-study.ts';

/** What an edit left behind, one line each. None of it stops a build. */
export async function contentWarnings() {
  const chinese = await getRevisedBook(), english = (await getReaderEnglishProofs()).map(({ body }) => body);
  const passages = new Set<string>();
  for (const { entry, tree } of [...chinese, ...english]) walkMarkdown(tree, node => {
    if (node.type === 'paragraph' && node.data?.passageId) passages.add([entry.locale, entry.id, node.data.passageId].join());
  });
  const adapted = new Map(localEnglishPairs.map(pair => [pair.id, pair.chineseSha256]));
  const behind = chinese.filter(({ entry }) => adapted.has(entry.id) && adapted.get(entry.id) !== entry.sha256)
    .map(({ entry }) => chapterNumber(entry) ?? entry.id);
  return [
    ...behind.length ? [`Volume I: the Chinese has changed since the English was made from it, in ${behind.join(', ')}`] : [],
    ...([['zh', chinese], ['en', english]] as const).flatMap(([locale, book]) => volumeOneStudy(book, locale).skipped.map(text => `Volume I ${locale}: ${text}`)),
    ...marginNotes.flatMap(({ id, locale, passages: notes }) => Object.entries(notes).filter(([passage]) => !passages.has([locale, id, passage].join()))
      .map(([, text]) => `Volume I ${locale}: the paragraph in ${id} with the margin note "${text}" has changed, so the note is left out`)),
    ...volumeTwoSincePrint().map(locale => `Volume II ${locale}: the website is newer than the PDF`),
  ];
}
