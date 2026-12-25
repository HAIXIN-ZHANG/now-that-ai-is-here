import { createElement } from 'react';
import type { ReactNode } from 'react';
import type { Code, Heading, Nodes, Paragraph, Table, TableCell, Text } from 'mdast';
import Link from 'next/link';
import { marginNote } from '../../content/margin-notes.ts';
import { nodeText } from '../../content/markdown.ts';
import type { Glossary } from '../../content/volume-one-study.ts';
import { GlossaryWord } from './glossary-word.tsx';
import type { AuthoredCaption } from './authored-caption.ts';
import { CodeBlock } from './code-block.tsx';
import { ComparisonTable } from './comparison-table.tsx';
import type { SharingContext } from './sharing.ts';
import { SectionActions } from './section-actions.tsx';

const chineseWords = new Intl.Segmenter('zh-CN', { granularity: 'word' });

// Keep short words together without introducing characters into the title or its anchor.
function titleWords(text: string) {
  const parts: ReactNode[] = [];
  let start = 0;
  const words = chineseWords.segment(text);
  for (const { segment, index } of words) {
    if (!/^\p{Script=Han}{2,4}$/u.test(segment)) continue;
    // ICU may split a device suffix from its stem, as in 浏览 + 器.
    const suffix = words.containing(index + segment.length)?.segment;
    const word = suffix === '器' && [...segment].length < 4 ? segment + suffix : segment;
    if (index > start) parts.push(text.slice(start, index));
    parts.push(<span key={index} className="title-word">{word}</span>);
    start = index + word.length;
  }
  if (start < text.length) parts.push(text.slice(start));
  return parts;
}

type BlockContext = { sharing: SharingContext; locale: 'en' | 'zh'; caption?: AuthoredCaption };

function GlossedText({ node, glossary, locale }: { node: Text; glossary?: Glossary; locale: 'en' | 'zh' }): ReactNode {
  const marks = glossary?.get(node);
  if (!marks) return node.value;
  const parts: ReactNode[] = [];
  let start = 0;
  for (const { offset, ...term } of marks) {
    parts.push(node.value.slice(start, offset), <GlossaryWord key={offset} locale={locale} {...term} />);
    start = offset + term.word.length;
  }
  parts.push(node.value.slice(start));
  return parts;
}

function ParagraphBlock({ node, sharing, locale, noteLead, children }: BlockContext & { node: Paragraph; noteLead?: string; children: ReactNode }) {
  const first = node.children[0];
  if (noteLead && node.children.length === 1 && first?.type === 'text' && first.value.startsWith(noteLead)) {
    return <p id={node.data?.passageId} data-passage-section={node.data?.sectionId} tabIndex={-1}>
      <span className="chapter-margin-note" role="note" aria-label="注">{noteLead}</span>{first.value.slice(noteLead.length)}
    </p>;
  }
  const paragraph = <p id={node.data?.passageId} data-passage-section={node.data?.sectionId} tabIndex={-1}>{children}</p>;
  const note = sharing.bookId === 'work' && node.data?.passageId &&
    marginNote(sharing.chapterId, locale, sharing.sourceHash, node.data.passageId);
  if (!note) return paragraph;
  const label = locale === 'zh' ? '注' : 'Note';
  return <div className="chapter-note-pair">
    {paragraph}
    <aside className="chapter-margin-note" role="note" aria-label={label}>{note}</aside>
    <details className="chapter-note-fold">
      <summary>{label}</summary>
      <span className="chapter-margin-note" role="note">{note}</span>
    </details>
  </div>;
}

function HeadingBlock({ node, sharing, balanceTitle, children }: { node: Heading; sharing: SharingContext; balanceTitle?: boolean; children: ReactNode }) {
  const id = node.data?.id;
  if (!id) throw new Error('Heading IDs must be assigned before rendering');
  const label = balanceTitle && node.depth === 1 && node.children.length === 1 && node.children[0].type === 'text'
    ? titleWords(node.children[0].value) : children;
  const heading = <div className="section-heading">{createElement(`h${node.depth}`, { id, tabIndex: -1 },
    <a className="heading-link" href={`#${encodeURIComponent(id)}`}>{label}</a>)}
    <SectionActions context={sharing} headingId={id} headingTitle={nodeText(node)} /></div>;
  return (node.data?.legacyIds ?? []).reduce<ReactNode>((content, alias) =>
    <div id={alias} className="legacy-heading-target" role="group" aria-labelledby={id} tabIndex={-1}>{content}</div>, heading);
}

function CodeExample({ node, locale, caption }: { node: Code; locale: 'en' | 'zh'; caption?: AuthoredCaption }) {
  const zh = locale === 'zh';
  const kind = node.lang === 'text' ? (zh ? '原文文本图与示例' : 'Text example') : node.lang || (zh ? '代码' : 'Code');
  return <CodeBlock code={node.value} caption={caption}
    language={caption ? node.lang || (zh ? '纯文本' : 'Plain text') : `${kind} · ${String(node.data?.sectionTitle || '')}`}
    labels={zh ? { copy: '复制文本', copied: '已复制', manualCopy: '请选择文本并手动复制' } : { copy: 'Copy text', copied: 'Copied', manualCopy: 'Select and copy the text' }} />;
}

function TableBlock({ node, sharing, locale, caption }: BlockContext & { node: Table }) {
  const zh = locale === 'zh';
  const [header, ...rows] = node.children;
  const section = String(node.data?.sectionTitle || (zh ? '本节' : 'Section'));
  const cellContent = (cell: TableCell) => <>{cell.children.map((child, key) => <MarkdownContent key={key} node={child} sharing={sharing} />)}</>;
  return <ComparisonTable caption={caption?.text ?? (zh ? `对照表 · ${section}` : `${section} — Comparison`)} captionAnchor={caption?.id}
    columns={header.children.map((cell, index) => ({ id: `column-${index}`, title: cellContent(cell) }))}
    rows={rows.map((row, index) => ({ id: `row-${index}`, cells: row.children.map(cellContent) }))} />;
}

export function MarkdownContent({ node, sharing: source, locale = source.locale ?? 'zh', noteLead, caption, glossary, balanceTitle }: {
  node: Nodes; sharing: SharingContext; locale?: 'en' | 'zh'; noteLead?: string; caption?: AuthoredCaption;
  glossary?: Glossary; balanceTitle?: boolean;
}): ReactNode {
  const sharing = source.locale === locale ? source : { ...source, locale };
  const children = 'children' in node ? node.children.map((child, index) =>
    <MarkdownContent key={index} node={child} sharing={sharing} glossary={glossary} />) : null;
  switch (node.type) {
    case 'root': return children;
    case 'text': return <GlossedText node={node} glossary={glossary} locale={locale} />;
    case 'paragraph': return <ParagraphBlock node={node} sharing={sharing} locale={locale} noteLead={noteLead}>{children}</ParagraphBlock>;
    case 'strong': return <strong>{children}</strong>;
    case 'emphasis': return <em>{children}</em>;
    case 'inlineCode': return <code>{node.value}</code>;
    case 'break': return <br />;
    case 'thematicBreak': return <hr />;
    case 'heading': return <HeadingBlock node={node} sharing={sharing} balanceTitle={balanceTitle}>{children}</HeadingBlock>;
    case 'link': return node.url.startsWith('/')
      ? <Link href={node.url} title={node.title ?? undefined}>{children}</Link>
      : <a href={node.url} title={node.title ?? undefined}>{children}</a>;
    case 'list': return node.ordered ? <ol start={node.start ?? undefined}>{children}</ol> : <ul>{children}</ul>;
    case 'listItem': return <li>{children}</li>;
    case 'blockquote': return <blockquote>{children}</blockquote>;
    case 'code': return <CodeExample node={node} locale={locale} caption={caption} />;
    case 'table': return <TableBlock node={node} sharing={sharing} locale={locale} caption={caption} />;
    default: throw new Error(`Unsupported Markdown rendering node: ${node.type} (${nodeText(node)})`);
  }
}
