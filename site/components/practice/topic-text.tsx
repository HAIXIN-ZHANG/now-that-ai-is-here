import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import type { BlockContent, DefinitionContent, PhrasingContent } from 'mdast';
import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { nodeText } from '../../content/markdown.ts';
import { CopyLine } from './practice-controls.tsx';
import { SignUpCard } from './sign-up-card.tsx';
import type { TopicBlock, TopicPicture, TopicText as Text } from '../../content/topic-text.ts';

// Draws the text before the prompt. It is plainer than a chapter: no captions or passage links, and a copy button only where the text asks for one.
const paragraphs = (nodes: readonly (BlockContent | DefinitionContent)[]) => nodes.flatMap(node => node.type === 'paragraph' ? node.children : []);

/** A short piece of code stays on one line. A long one may break between its words, and only then inside one. */
function InlineCode({ children }: { children: string }) {
  return <code>{children.split(/( +)/).map((part, index) =>
    part.trim() && part.length <= 18 ? <span key={index} className="code-word">{part}</span> : part)}</code>;
}

/** A line from a topic's file, where only `code` is marked. */
export const withCode = (text: string) => text.split('`').map((part, index) => index % 2 ? <InlineCode key={index}>{part}</InlineCode> : part);

function Inline({ nodes }: { nodes: readonly PhrasingContent[] }): ReactNode {
  return nodes.map((node, index) => {
    switch (node.type) {
      case 'text': return node.value;
      case 'inlineCode': return <InlineCode key={index}>{node.value}</InlineCode>;
      case 'strong': return <strong key={index}><Inline nodes={node.children} /></strong>;
      case 'emphasis': return <em key={index}><Inline nodes={node.children} /></em>;
      case 'break': return <br key={index} />;
      case 'link': return node.url.startsWith('/') ? <Link key={index} prefetch={false} href={node.url}><Inline nodes={node.children} /></Link>
        : <a key={index} href={node.url}><Inline nodes={node.children} /></a>;
      default: throw new Error('Unexpected Markdown in a topic’s text: ' + node.type);
    }
  });
}

/** What a line of an example is: a typed command, or in a diff one that was added, taken out or only says where. */
function lineKind(line: string, diff: boolean, inside: boolean) {
  if (line.startsWith('$ ')) return 'command';
  if (!diff) return undefined;
  if (!inside || line.startsWith('@@')) return 'where';
  return line.startsWith('+') ? 'added' : line.startsWith('-') ? 'removed' : undefined;
}
function Lines({ code, lang }: { code: string; lang: string }) {
  if (lang !== 'diff' && !/^\$ /m.test(code)) return code;
  let inside = false;
  return code.split('\n').map((line, index, all) => {
    if (line.startsWith('$ ') || line.startsWith('diff ')) inside = false;
    const kind = lineKind(line, lang === 'diff', inside);
    if (line.startsWith('@@')) inside = true;
    return <span key={index} data-line={kind}>{line}{index < all.length - 1 && '\n'}</span>;
  });
}

/** A long line of code to copy may break before a dot, and not inside a word. */
const breakAtDots = (code: string) => code.split(/(?=\.\w)/).map((part, index) => <Fragment key={index}>{index > 0 && <wbr />}{part}</Fragment>);

function Picture({ picture }: { picture: TopicPicture }) {
  if (picture.kind === 'pieces') return <figure className="topic-pieces">
    <p>{picture.pieces.map((piece, index) => <span key={index}>{piece}</span>)}</p>
    {picture.caption.length > 0 && <figcaption>{picture.caption.join('')}</figcaption>}
  </figure>;
  return <figure className="topic-chat">{picture.parts.map(({ label, lines }) => <div key={label}>
    <p>{label}</p>
    <dl>{lines.map(({ speaker, text }) => <div key={speaker + text}><dt>{speaker}</dt><dd>{text}</dd></div>)}</dl>
  </div>)}</figure>;
}

function Block({ block, locale }: { block: TopicBlock; locale: PracticeLocale }) {
  switch (block.kind) {
    case 'heading': return <h2 id={block.id}><Inline nodes={block.content} /></h2>;
    case 'paragraph': return <p><Inline nodes={block.content} /></p>;
    case 'list': {
      const items = block.list.children.map((item, index) => <li key={index}><Inline nodes={paragraphs(item.children)} /></li>);
      return block.list.ordered ? <ol start={block.list.start ?? 1}>{items}</ol> : <ul>{items}</ul>;
    }
    case 'table': {
      const [head, ...rows] = block.table.children;
      return <table>
        <thead><tr>{head!.children.map(cell => <th key={nodeText(cell)} scope="col"><Inline nodes={cell.children} /></th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={nodeText(row)}>{row.children.map((cell, index) => <td key={index}><Inline nodes={cell.children} /></td>)}</tr>)}</tbody>
      </table>;
    }
    case 'live': return <SignUpCard locale={locale} />;
    case 'example': return <><div className="topic-example">
      <pre><code>{block.copy ? breakAtDots(block.code) : <Lines code={block.code} lang={block.lang} />}</code></pre>
      {block.output !== undefined && <><p>{practiceWords[locale].topic.printed}</p><pre><samp>{block.output}</samp></pre></>}
    </div>{block.copy && <div className="topic-example-copy"><CopyLine source={{ text: block.code }} locale={locale}>{practiceWords[locale].topic.copyCode}</CopyLine></div>}</>;
    case 'picture': return <Picture picture={block.picture} />;
  }
}

export function TopicText({ text, id, locale }: { text: Text; id: string; locale: PracticeLocale }) {
  return <div id={id} className="topic-text">{text.blocks.map((block, index) => <Block key={index} block={block} locale={locale} />)}</div>;
}
