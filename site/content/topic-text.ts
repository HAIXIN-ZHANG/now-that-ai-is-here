import type { Code, List, PhrasingContent, RootContent, Table } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmTableFromMarkdown } from 'mdast-util-gfm-table';
import { gfmTable } from 'micromark-extension-gfm-table';
import { headingId, nodeText, walkMarkdown } from './markdown.ts';
import { practiceFormats, type PracticeFormat } from './practice-format.ts';

// The text a topic's page shows before the prompt. It is stored in the topic's own file, between
// ## 讲解 and ## 主题, or their English names, and never becomes part of the prompt. docs/engineering.md says how to write one.
export type TopicPicture =
  | { kind: 'chat'; parts: { label: string; lines: { speaker: string; text: string }[] }[] }
  | { kind: 'pieces'; pieces: string[]; caption: string[] };
/** What can stand in a text and work there. */
const liveParts = ['sign-up'] as const;
export type LivePart = typeof liveParts[number];
export type TopicBlock =
  | { kind: 'heading'; id: string; content: PhrasingContent[] }
  | { kind: 'paragraph'; content: PhrasingContent[] }
  | { kind: 'list'; list: List }
  | { kind: 'table'; table: Table }
  // `output` is what the code prints. `then` says how a JavaScript example is run by the unit tests.
  // `copy` gives it a button, for code that the reader takes somewhere else.
  | { kind: 'example'; lang: string; code: string; output?: string; then?: 'continues' | 'not run'; copy?: boolean }
  // Something to press in the text itself. topic-text.tsx draws it.
  | { kind: 'live'; name: LivePart }
  | { kind: 'picture'; picture: TopicPicture };
export type TopicText = { blocks: TopicBlock[]; headings: { id: string; title: string }[]; minutes: number };

const allowed = new Set(['paragraph', 'text', 'strong', 'emphasis', 'inlineCode', 'break', 'link', 'list', 'listItem', 'table', 'tableRow', 'tableCell']);

/** The text and the prompt of one topic file. The text is null until it is written. */
export function splitTopicText(body: string, { text, topic }: PracticeFormat = practiceFormats.zh): { text: string | null; prompt: string } {
  const heading = `## ${text}\n`;
  if (!('\n' + body).includes('\n' + heading)) return { text: null, prompt: body };
  const start = ('\n' + body).indexOf('\n## ' + topic);
  if (!body.startsWith(heading) || start < 0) throw new Error(`## ${text} must be the first heading, with ## ${topic} after it`);
  return { text: body.slice(heading.length, start).trim(), prompt: body.slice(start) };
}

function readPicture(value: string, { pieces, said }: PracticeFormat): TopicPicture {
  const lines = value.split('\n');
  if (lines[0].includes(pieces)) return { kind: 'pieces', pieces: lines[0].split(pieces), caption: lines.slice(1) };
  const parts: Extract<TopicPicture, { kind: 'chat' }>['parts'] = [{ label: lines[0], lines: [] }];
  for (const line of lines.slice(1)) {
    const label = /^—+ (.+) —+$/.exec(line)?.[1];
    if (label) { parts.push({ label, lines: [] }); continue; }
    const words = said.exec(line);
    if (!words) throw new Error('This line of a picture is neither “name：words” nor “—— label ——”: ' + line);
    parts.at(-1)!.lines.push({ speaker: words[1], text: words[2] });
  }
  if (parts.some(part => !part.lines.length)) throw new Error('A part of a picture has no lines');
  return { kind: 'chat', parts };
}

function readExample({ lang, meta, value }: Code): Extract<TopicBlock, { kind: 'example' }> {
  if (!lang) throw new Error('A code block does not name its language');
  if (meta === 'copy') return { kind: 'example', lang, code: value, copy: true };
  if (meta && !(lang === 'js' && (meta === 'continues' || meta === 'not-run'))) throw new Error('Unknown words after ```' + lang + ': ' + meta);
  return { kind: 'example', lang, code: value, then: meta === 'continues' ? 'continues' : meta === 'not-run' ? 'not run' : undefined };
}

function readLive(value: string): TopicBlock {
  const name = liveParts.find(part => part === value);
  if (!name) throw new Error('No live part has this name: ' + value);
  return { kind: 'live', name };
}

// Code is read at about 600 characters a minute, in any language.
function minutes(blocks: TopicBlock[], prose: string, { reading }: PracticeFormat): number {
  const code = blocks.map(block => block.kind === 'example' ? block.code + (block.output ?? '') : '').join('').replace(/\s/g, '').length;
  return Math.ceil(reading(prose) + code / 600);
}

/** `reserved` are the ids that the page around the text already uses. */
export function parseTopicText(source: string, reserved: readonly string[] = [], format: PracticeFormat = practiceFormats.zh): TopicText {
  const { printed } = format;
  const { children } = fromMarkdown(source, { extensions: [gfmTable()], mdastExtensions: [gfmTableFromMarkdown()] });
  const blocks: TopicBlock[] = [], headings: TopicText['headings'] = [];
  const used = new Set(reserved);
  let prose = '';
  for (const [index, node] of children.entries()) {
    if (node.type === 'code') {
      if (node.lang === 'picture') { blocks.push({ kind: 'picture', picture: readPicture(node.value, format) }); continue; }
      if (node.lang === 'live') { blocks.push(readLive(node.value)); continue; }
      const before = children[index - 1], example = blocks.at(-1);
      if (before?.type === 'paragraph' && nodeText(before) === printed) {
        if (example?.kind !== 'example' || example.output !== undefined || node.lang !== 'text') throw new Error(printed + ' must stand between an example and a ```text block');
        example.output = node.value;
      } else blocks.push(readExample(node));
      continue;
    }
    if (node.type === 'paragraph' && nodeText(node) === printed) {
      if (children[index + 1]?.type !== 'code') throw new Error('Nothing is printed after ' + printed);
      continue;
    }
    prose += nodeText(node) + '\n';
    blocks.push(readProse(node, title => {
      const id = headingId(title, used);
      headings.push({ id, title });
      return id;
    }));
  }
  if (!headings.length) throw new Error('A text needs headings of its own, written as ###');
  return { blocks, headings, minutes: minutes(blocks, prose, format) };
}

function readProse(node: RootContent, name: (title: string) => string): TopicBlock {
  if (node.type === 'heading') {
    if (node.depth !== 3) throw new Error('A heading inside a text is written as ###: ' + nodeText(node));
    return { kind: 'heading', id: name(nodeText(node)), content: node.children };
  }
  walkMarkdown(node, child => { if (!allowed.has(child.type)) throw new Error('A topic’s page cannot show this Markdown yet: ' + child.type); });
  if (node.type === 'paragraph') return { kind: 'paragraph', content: node.children };
  if (node.type === 'list') return { kind: 'list', list: node };
  if (node.type === 'table') return { kind: 'table', table: node };
  throw new Error('A topic’s page cannot show this Markdown yet: ' + node.type);
}
