import type { Code, List, PhrasingContent, RootContent, Table } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmTableFromMarkdown } from 'mdast-util-gfm-table';
import { gfmTable } from 'micromark-extension-gfm-table';
import { headingId, nodeText, walkMarkdown } from './markdown.ts';

// The text a topic's page shows before the prompt. It is stored in the topic's own file, between
// ## 讲解 and ## 主题, and never becomes part of the prompt. docs/engineering.md says how to write one.
export type TopicPicture =
  | { kind: 'chat'; parts: { label: string; lines: { speaker: string; text: string }[] }[] }
  | { kind: 'pieces'; pieces: string[]; caption: string[] };
export type TopicBlock =
  | { kind: 'heading'; id: string; content: PhrasingContent[] }
  | { kind: 'paragraph'; content: PhrasingContent[] }
  | { kind: 'list'; list: List }
  | { kind: 'table'; table: Table }
  // `output` is what the code prints. `then` says how a JavaScript example is run by the unit tests.
  | { kind: 'example'; lang: string; code: string; output?: string; then?: 'continues' | 'not run' }
  | { kind: 'picture'; picture: TopicPicture };
export type TopicText = { blocks: TopicBlock[]; headings: { id: string; title: string }[]; minutes: number };

/** The line between an example and what it prints. The page shows it as a label inside the same box. */
const printed = '打印出来：';
const allowed = new Set(['paragraph', 'text', 'strong', 'emphasis', 'inlineCode', 'break', 'link', 'list', 'listItem', 'table', 'tableRow', 'tableCell']);

/** The text and the prompt of one topic file. The text is null until it is written. */
export function splitTopicText(body: string): { text: string | null; prompt: string } {
  if (!/^## 讲解$/m.test(body)) return { text: null, prompt: body };
  const start = body.search(/^## 主题/m);
  if (!body.startsWith('## 讲解\n') || start < 0) throw new Error('## 讲解 must be the first heading, with ## 主题 after it');
  return { text: body.slice('## 讲解\n'.length, start).trim(), prompt: body.slice(start) };
}

function readPicture(value: string): TopicPicture {
  const lines = value.split('\n');
  if (lines[0].includes('｜')) return { kind: 'pieces', pieces: lines[0].split('｜'), caption: lines.slice(1) };
  const parts: Extract<TopicPicture, { kind: 'chat' }>['parts'] = [{ label: lines[0], lines: [] }];
  for (const line of lines.slice(1)) {
    const label = /^—+ (.+) —+$/.exec(line)?.[1];
    if (label) { parts.push({ label, lines: [] }); continue; }
    const said = /^([^：]{1,6})：(.+)$/.exec(line);
    if (!said) throw new Error('This line of a picture is neither “name：words” nor “—— label ——”: ' + line);
    parts.at(-1)!.lines.push({ speaker: said[1], text: said[2] });
  }
  if (parts.some(part => !part.lines.length)) throw new Error('A part of a picture has no lines');
  return { kind: 'chat', parts };
}

function readExample({ lang, meta, value }: Code): Extract<TopicBlock, { kind: 'example' }> {
  if (!lang) throw new Error('A code block does not name its language');
  if (meta && !(lang === 'js' && (meta === 'continues' || meta === 'not-run'))) throw new Error('Unknown words after ```' + lang + ': ' + meta);
  return { kind: 'example', lang, code: value, then: meta === 'continues' ? 'continues' : meta === 'not-run' ? 'not run' : undefined };
}

// Chinese is read at about 300 characters a minute and code at twice that.
function minutes(blocks: TopicBlock[], prose: string): number {
  const read = prose.match(/\p{Script=Han}/gu)?.length ?? 0;
  const code = blocks.map(block => block.kind === 'example' ? block.code + (block.output ?? '') : '').join('').replace(/\s/g, '').length;
  return Math.ceil(read / 300 + code / 600);
}

/** `reserved` are the ids that the page around the text already uses. */
export function parseTopicText(source: string, reserved: readonly string[] = []): TopicText {
  const { children } = fromMarkdown(source, { extensions: [gfmTable()], mdastExtensions: [gfmTableFromMarkdown()] });
  const blocks: TopicBlock[] = [], headings: TopicText['headings'] = [];
  const used = new Set(reserved);
  let prose = '';
  for (const [index, node] of children.entries()) {
    if (node.type === 'code') {
      if (node.lang === 'picture') { blocks.push({ kind: 'picture', picture: readPicture(node.value) }); continue; }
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
    prose += nodeText(node);
    blocks.push(readProse(node, title => {
      const id = headingId(title, used);
      headings.push({ id, title });
      return id;
    }));
  }
  if (!headings.length) throw new Error('A text needs headings of its own, written as ###');
  return { blocks, headings, minutes: minutes(blocks, prose) };
}

function readProse(node: RootContent, name: (title: string) => string): TopicBlock {
  if (node.type === 'heading') {
    if (node.depth !== 3) throw new Error('A heading inside ## 讲解 is written as ###: ' + nodeText(node));
    return { kind: 'heading', id: name(nodeText(node)), content: node.children };
  }
  walkMarkdown(node, child => { if (!allowed.has(child.type)) throw new Error('A topic’s page cannot show this Markdown yet: ' + child.type); });
  if (node.type === 'paragraph') return { kind: 'paragraph', content: node.children };
  if (node.type === 'list') return { kind: 'list', list: node };
  if (node.type === 'table') return { kind: 'table', table: node };
  throw new Error('A topic’s page cannot show this Markdown yet: ' + node.type);
}
