import type { Root } from 'mdast';
import { getMessages, type Locale } from '../config/i18n.ts';
import { wholeSentences } from './chapter-display.ts';
import type { LoadedChapter } from './load-book.ts';
import { chapterNumber } from './manifest.ts';
import { nodeText } from './markdown.ts';
import { listState, practiceHome, practiceList, practiceProject, writtenTopics, type PracticeList, type PracticePath, type PracticeTopic } from './practice.ts';
import { readingPartTitle } from './reading-parts.ts';

// What a search result or a shared link says about a page. Everything here comes from
// text the site already shows, so a changed manuscript or checklist changes it too.

const ended = (text: string, stop = '。') => /[。？！：.?!:…”』」）)]$/.test(text) ? text : text + stop;

/** Enough whole sentences to say something, and few enough to be shown in full. */
const room = { zh: { least: 40, most: 110 }, en: { least: 90, most: 200 } };

function sentencesThatFit(sentences: Iterable<string>, locale: Locale, used = 0) {
  const { least, most } = room[locale];
  let text = '';
  for (const sentence of sentences) {
    const next = text ? text + (locale === 'en' ? ' ' : '') + sentence : sentence;
    if (text && used + next.length > most) break;
    text = next;
    if (used + text.length >= least) break;
  }
  return text;
}

/** The first lines of a piece. A byline is not one of them. */
export function openingText(tree: Root, locale: Locale, used = 0): string | undefined {
  const paragraphs: string[] = [];
  for (const block of tree.children) {
    if (block.type !== 'paragraph') {
      if (paragraphs.length) break;
      continue;
    }
    const text = nodeText(block).replace(/\s+/g, ' ').trim();
    if (text && !/^(?:作者：|By )/.test(text)) paragraphs.push(ended(text, locale === 'zh' ? '。' : '.'));
  }
  return sentencesThatFit(paragraphs.flatMap(text => wholeSentences(text, locale)), locale, used) || undefined;
}

export const fittingText = (text: string, locale: Locale) => sentencesThatFit(wholeSentences(text, locale), locale);

/** Volume I has a written summary for four pieces. The others name their part, then open as the chapter does. */
export function volumeOneDescription(chapter: LoadedChapter, locale: Locale): string {
  const written = getMessages(locale).chapterBenefits[chapter.entry.id];
  if (written) return written;
  const number = chapterNumber(chapter.entry);
  const part = readingPartTitle(chapter.entry.part, locale).split(' · ').at(-1)!;
  const place = number === undefined ? part : locale === 'zh' ? `第 ${number} 章，${part}` : `Chapter ${number}. ${part}`;
  const lead = place + (locale === 'zh' ? '。' : '. ');
  return lead + (openingText(chapter.tree, locale, lead.length) ?? '');
}

const plain = (text: string) => text.replaceAll('`', '').trim();

function named(titles: readonly string[], most: number) {
  let text = '';
  for (const [index, title] of titles.entries()) {
    const next = text ? text + '；' + plain(title) : plain(title);
    if (text && next.length > most) return { text, all: false };
    text = next;
    if (index === titles.length - 1) return { text, all: true };
  }
  return { text, all: true };
}
// Topic titles have commas of their own, so a semicolon separates them.
const listed = (titles: readonly string[], most: number) => {
  const { text, all } = named(titles, most);
  return text + (all ? '。' : /[a-z\d]$/i.test(text) ? ' 等。' : '等。');
};

/** The topic's own line, then its checklist, how long it takes and what the reader ends up with. */
export function topicDescription(from: PracticeList, topic: PracticeTopic): string {
  const { name } = practiceHome(from, topic.id);
  const line = ended(plain(topic.line)), out = plain(topic.out);
  const facts = [topic.name, line, out].some(text => text.toLowerCase().includes(name.toLowerCase())) ? topic.time : `${name}，${topic.time}`;
  return line + ended(facts) + (line.includes(out) ? '' : '做完有' + ended(out));
}

/** What a checklist covers, and honestly how much of it is written. */
export function listDescription(list: PracticeList): string {
  const { length } = list.topics;
  const state = listState(list);
  const line = list.overview ? ended(list.overview.line) : '';
  const count = state === 'written' ? `${length} 个主题` : state === 'empty' ? `还没写，一共 ${length} 个主题` : `写好 ${writtenTopics(list)} 个，一共 ${length} 个主题`;
  return line + `${list.name}，${count}：` + listed(list.topics.map(topic => topic.title), 70);
}

const writtenVersions = practiceProject.versions.filter(({ stages }) => stages);
/** The versions that are written, and none of the others. They are the first ones unless the backend hides one of them. */
export const projectDescription = () =>
  `从一个能打开的网页，做到出了错也靠得住。写好了${writtenVersions.at(-1)?.number === writtenVersions.length ? '前' : ''} ${writtenVersions.length} 版，${practiceProject.topics.length} 个主题：` + listed(practiceProject.topics.map(topic => topic.title), 70);

export function pathDescription(path: PracticePath): string {
  const lists = path.lists.map(practiceList);
  const topics = lists.reduce((sum, list) => sum + list.topics.length, 0);
  const empty = lists.filter(list => listState(list) === 'empty').length;
  return (path.overview ? ended(path.overview.line) : '') + ended(path.note) +
    `${lists.length} 份清单，${topics} 个主题：` + listed(lists.map(list => list.name), 60) + (empty ? `有 ${empty} 份还没写。` : '');
}
