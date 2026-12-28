// Turns one manuscript file into a private book: npm run shelf import <file> "书名" [address] [level=2].
// The file is only read. The result goes to the private folder after the author has seen the split.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Locale } from '../site/config/i18n.ts';
import { penName } from '../site/config/rights.ts';
import { isSceneBreak, readShelf } from '../site/content/shelf-books.ts';
import { newBook } from './shelf.ts';
import { stop } from './shelf-state.ts';

/** A heading has a level from 1. Everything else is body text, level 0: a paragraph, or a line of Markdown as it stands. */
type Piece = { level: number; text: string; title?: boolean };
type Manuscript = { pieces: Piece[]; markdown: boolean; warnings: string[] };
type Chapter = { file: string; title: string; content: string; characters: number };
export type Import = { drafts: string; shelf: string; title: string; address?: string; chapters: Chapter[]; warnings: string[] };

const number = '[0-9０-９零〇○一二三四五六七八九十百千两]+';
const numbered = new RegExp(`^(?:第\\s*(${number})\\s*[章回节]|chapter\\s+(\\d+|[ivxlc]+)\\b)[\\s:：、.．·—-]*`, 'i');
const opening = /^(?:序[章言]?|前言|楔子|引子|prologue|preface|foreword)(?![\p{L}\p{N}])/iu;
const named = /^(?:序[章言]?|前言|楔子|引子|尾声|终章|后记|番外[^\s，。,.]{0,6}|prologue|epilogue|preface|foreword|afterword)(?=$|[\s:：、·—-])/i;

/** A line of plain text that can only be a heading: short, and it starts with a chapter number or one of a few names. */
const isHeading = (line: string) => line.length <= 60 && (numbered.test(line) || named.test(line)) && !/[。！？!?，,；;]$/.test(line);

function decode(bytes: Buffer, warnings: string[]) {
  const bom = bytes.toString('latin1', 0, 2);
  const encodings = bom === '\xff\xfe' ? ['utf-16le'] : bom === '\xfe\xff' ? ['utf-16be'] : ['utf-8', 'gb18030'];
  for (const encoding of encodings) {
    try {
      const text = new TextDecoder(encoding, { fatal: true }).decode(bytes);
      if (encoding !== 'utf-8') warnings.push(`It was read as ${encoding}. Look for odd characters in the split`);
      return text;
    } catch { /* The next encoding may fit. */ }
  }
  return stop('Save the file as UTF-8 text first');
}

function readText(bytes: Buffer): Manuscript {
  const warnings: string[] = [];
  const lines = decode(bytes, warnings).split(/\r\n|\r|\n/).map(line => line.trim()).filter(Boolean);
  return { markdown: false, warnings, pieces: lines.map(text => ({ level: isHeading(text) ? 1 : 0, text })) };
}

function readMarkdown(bytes: Buffer): Manuscript {
  const warnings: string[] = [], pieces: Piece[] = [];
  let fence = '';
  decode(bytes, warnings).split(/\r\n|\r|\n/).forEach((line, index) => {
    const [, mark] = line.match(/^ {0,3}(`{3,}|~{3,})/) ?? [];
    const [, hashes, text] = line.match(/^ {0,3}(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/) ?? [];
    if (!fence && mark) fence = mark;
    else if (fence) { if (mark?.startsWith(fence) && line.trim() === mark) fence = ''; }
    else if (hashes) return void pieces.push({ level: hashes.length, text });
    else {
      const [, picture] = line.match(/!\[[^\]]*\]\s*[([]([^)\]]*)/) ?? [];
      if (/^ {0,3}(?:=+|-+)\s*$/.test(line) && pieces.at(-1)?.level === 0 && pieces.at(-1)!.text.trim()) {
        stop(`Line ${index + 1} underlines the line above it, which Markdown reads as a heading. Write that heading with #, or put an empty line between them for a break`);
      }
      if (picture !== undefined) stop(`Line ${index + 1} shows the picture ${picture}. A chapter cannot hold pictures, whether beside the file or on another site. Take it out first`);
    }
    pieces.push({ level: 0, text: line });
  });
  if (fence) stop('A code block is opened with ' + fence + ' and never closed, so the headings after it cannot be told apart');
  return { markdown: true, warnings, pieces };
}

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const plain = (xml: string) => xml.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, code, name) =>
  hex ? String.fromCodePoint(Number.parseInt(hex, 16)) : code ? String.fromCodePoint(Number(code)) : entities[name] ?? all);
const attribute = (xml: string, tag: string) => xml.match(new RegExp(`<w:${tag}\\s[^>]*?w:val="([^"]*)"`))?.[1];
const isOn = (xml: string, tag: string) => new RegExp(`<w:${tag}(?:\\s*/|\\s+w:val="(?!0|false|none)[^"]*"\\s*/)>`).test(xml);

// macOS textutil turns every Word heading into an ordinary paragraph, so the levels are read from the file itself.
function readWord(file: string): Manuscript {
  const part = (name: string) => {
    try { return execFileSync('unzip', ['-p', file, name], { encoding: 'utf8', maxBuffer: 200_000_000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; }
  };
  const document = part('word/document.xml');
  // Text that was dragged elsewhere is there twice while changes are tracked.
  const current = document.replace(/<w:moveFrom(?:\s[^>]*)?(?<!\/)>[\s\S]*?<\/w:moveFrom>/g, '');
  if (!document) stop('This is not a Word .docx file. In Word, choose Save As and .docx');
  if (/<w:(?:drawing|pict|object)\b/.test(document)) stop('The document holds pictures or text boxes. A chapter cannot hold them. Take them out first');
  const styles = new Map([...part('word/styles.xml').matchAll(/<w:style\s[^>]*?w:styleId="([^"]*)"[^>]*>([\s\S]*?)<\/w:style>/g)].map(([, id, xml]) => [id, xml]));
  function styleLevel(id: string | undefined, depth = 0): number {
    const xml = id === undefined ? undefined : styles.get(id);
    if (!xml || depth > 10) return 0;
    const outline = attribute(xml, 'outlineLvl'), byName = attribute(xml, 'name')?.match(/^heading (\d)$/i)?.[1];
    return outline !== undefined ? (Number(outline) + 1) % 10 : byName ? Number(byName) : styleLevel(attribute(xml, 'basedOn'), depth + 1);
  }
  // Word calls these two styles by their English names in every language. One that is used again and again is no book title.
  const titleStyle = [...styles].filter(([id, xml]) => /^(?:sub)?title$/i.test(attribute(xml, 'name') ?? '') && document.split(`<w:pStyle w:val="${id}"`).length === 2).map(([id]) => id);
  let styled = 0, hidden = 0;
  const pieces = [...current.matchAll(/<w:p(?:\s[^>]*)?(?<!\/)>([\s\S]*?)<\/w:p>/g)].flatMap(([, xml]): Piece[] => {
    const properties = xml.match(/<w:pPr>[\s\S]*?<\/w:pPr>/)?.[0] ?? '', own = attribute(properties, 'outlineLvl');
    const style = attribute(properties, 'pStyle'), title = style !== undefined && titleStyle.includes(style);
    const level = title ? 0 : own !== undefined ? (Number(own) + 1) % 10 : styleLevel(style);
    const text = [...xml.matchAll(/<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g)].map(([, run]) => {
      const look = run.match(/<w:rPr>[\s\S]*?<\/w:rPr>/)?.[0] ?? '';
      if (isOn(look, 'vanish')) { hidden++; return ''; }
      const words = [...run.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:(tab|br|cr|noBreakHyphen)\b[^>]*\/>/g)]
        .map(([, letters, mark]) => letters !== undefined ? plain(letters) : mark === 'tab' ? ' ' : mark === 'noBreakHyphen' ? '-' : '\n').join('');
      if (!level && !title && words.trim() && (isOn(look, 'b') || isOn(look, 'i') || isOn(look, 'u'))) styled++;
      return words;
    }).join('');
    return text.split('\n').map(line => line.trim()).filter(Boolean).map(line => ({ level, text: line, title }));
  });
  const count = (tag: string) => document.match(new RegExp(`<w:${tag}[\\s/>]`, 'g'))?.length ?? 0;
  const left: [number, string][] = [
    [styled, 'passages in bold, italic or underline, now plain'], [hidden, 'pieces of hidden text'], [count('footnoteReference') + count('endnoteReference'), 'footnotes or endnotes'],
    [count('commentReference'), 'comments'], [count('del'), 'deletions that were still marked'], [count('tbl'), 'tables, now one paragraph per cell'],
  ];
  const warnings = left.filter(([times]) => times).map(([times, what]) => `Not taken over: ${times} ${what}`);
  if (count('ins')) warnings.push('Marked insertions were taken as accepted');
  if (!pieces.some(piece => piece.level)) {
    warnings.push('The document has no heading styles. It was split at lines such as 第一章 or Chapter 1');
    for (const piece of pieces) if (isHeading(piece.text)) piece.level = 1;
  }
  return { markdown: false, warnings, pieces };
}

const digits = '零一二三四五六七八九';
function chapterNumber(title: string) {
  const [, chinese, other] = title.match(numbered) ?? [];
  const text = (chinese ?? other)?.normalize('NFKC').replace(/[〇○]/g, '零').replace(/两/g, '二');
  if (!text || /^\d+$/.test(text)) return text ? Number(text) : null;
  if (!/^[零一二三四五六七八九十百千]+$/.test(text)) return null;
  if (!/[十百千]/.test(text)) return Number([...text].map(sign => digits.indexOf(sign)).join(''));
  let sum = 0, digit = 0;
  for (const sign of text) {
    const unit = { 十: 10, 百: 100, 千: 1000 }[sign];
    if (unit) { sum += (digit || 1) * unit; digit = 0; } else digit = digits.indexOf(sign);
  }
  return sum + digit;
}

/** The chapters are at the highest level that has more than one heading. A single one above them is the book's own title. */
function chapterLevel(pieces: readonly Piece[], wanted?: number) {
  const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(level => ({ level, times: pieces.filter(piece => piece.level === level).length })).filter(({ times }) => times);
  if (wanted) return levels.some(({ level }) => level === wanted) ? wanted : stop(`No heading has level ${wanted}. There are: ${levels.map(({ level, times }) => `${times} of level ${level}`).join(', ')}`);
  return (levels.find(({ times }) => times > 1) ?? levels[0] ?? stop('No heading was found. In Word use the heading styles, in Markdown # lines, and in plain text lines such as 第一章, 第1章, 序, 番外, 尾声 or Chapter 1')).level;
}

// Markdown marks in a story are letters like any other, but for a break between scenes. Only the ones that could change the text need a backslash.
const literal = (line: string) => isSceneBreak(line) ? '***' : line.replace(/[\\`*_[\]<>&|~]/g, '\\$&').replace(/^([#+=-]|\d+(?=[.)]))/, (mark, start) => /\d/.test(start) ? start + '\\' : '\\' + mark);

const bare = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** The line names the author: a pen name of this site, 作者：某某, 文/某某, 某某 著, or By Some One. */
function isByline(line: string) {
  if (Object.values(penName).some(name => bare(line).replace(/^(?:作者|文|著|by|author)/, '').replace(/著$/, '') === bare(name))) return true;
  return line.length <= 40 && !/[。！？!?，,；;]/.test(line) && (/^(?:作者|author)\s*[:：]\s*\S|^文\s*[/／:：]\s*\S|^\S{1,12}\s+著$/i.test(line) || /^by(?:\s+\p{Lu}[\p{L}.'’-]*){1,4}$/iu.test(line) && !line.endsWith('.'));
}

/** Takes the book's title and author off the top. The site shows both by itself, so they are no preface. */
function withoutTitleLines(pieces: readonly Piece[], title: string, warnings: string[]) {
  const filled = pieces.filter(piece => piece.text.trim()), names: string[] = [];
  for (const [index, piece] of filled.entries()) {
    const line = piece.text.replace(/^[\s*_]+|[\s*_]+$/g, ''), next = filled[index + 1];
    // A story can start with its own title as a heading. It only names the book when another heading of its kind follows at once.
    const isName: boolean | undefined = piece.title || (bare(line) === bare(title) || isByline(line)) && (!piece.level || next?.level === piece.level);
    if (!isName) break;
    names.push(line);
  }
  if (!names.length) return pieces;
  warnings.push(`Left out: ${names.join(' / ')}, which only names the book or its author`);
  return pieces.slice(pieces.indexOf(filled[names.length - 1]) + 1);
}

export function readManuscript(file: string, bookTitle: string, level?: number) {
  const { pieces: all, markdown, warnings } = file.endsWith('.docx') ? readWord(file)
    : /\.(?:md|markdown)$/.test(file) ? readMarkdown(readFileSync(file)) : file.endsWith('.txt') ? readText(readFileSync(file)) : stop('Give a .docx, .md or .txt file');
  const pieces = withoutTitleLines(all, bookTitle, warnings), top = chapterLevel(pieces, level);
  const parts: { heading: string | null; body: Piece[] }[] = [{ heading: null, body: [] }];
  let above: string | null = null;
  for (const piece of pieces) {
    if (piece.level === top) { parts.push({ heading: piece.text, body: [] }); above = null; }
    else if (piece.level && piece.level < top) {
      warnings.push(`Left out: the heading ${piece.text}, which stands above the chapters`);
      above = parts.length > 1 ? piece.text : null;
    } else if (above && piece.text.trim()) stop(`The text right below ${above} belongs to no chapter. Give it a heading of its own`);
    else parts.at(-1)!.body.push(piece);
  }
  const [front, ...rest] = parts;
  const hasFront = front.body.some(piece => piece.text.trim());
  const [first] = rest, preface = !hasFront && opening.test(first.heading!) && rest.length > 1;
  if (hasFront && opening.test(first.heading!)) stop(`There is text before ${first.heading}. Give it a heading of its own or take it out`);
  if (hasFront) warnings.push('The text before the first heading becomes the preface, 00');

  const chapters = (hasFront ? parts : rest).map(({ heading, body }, index): Chapter => {
    const place = hasFront || preface ? index : index + 1;
    const text = body.map(piece => piece.text).join('\n').trim();
    if (!text) stop(`${heading} has no text below it`);
    const says = heading && chapterNumber(heading);
    if (says && says !== place) warnings.push(`${heading} becomes chapter ${place}`);
    const zh = /\p{Script=Han}/u.test(text);
    const title = heading === null ? zh ? '序' : 'Preface' : heading.replace(numbered, '').trim() || heading;
    const useMarkdown = markdown || body.some(piece => piece.level);
    const lines = body.map(piece => piece.level ? '#'.repeat(piece.level - top + 1) + ' ' + (markdown ? piece.text : literal(piece.text)) : markdown ? piece.text : useMarkdown ? literal(piece.text) : piece.text);
    return {
      file: String(place).padStart(2, '0') + (useMarkdown ? '.md' : '.txt'), title, characters: text.replace(/\s/g, '').length,
      content: useMarkdown ? `# ${markdown ? title : literal(title)}\n\n${lines.join(markdown ? '\n' : '\n\n').trim()}\n` : [title, ...lines].join('\n') + '\n',
    };
  });
  const twice = chapters.find(({ title }, index) => chapters.findIndex(other => other.title === title) !== index);
  if (twice) stop(`Two chapters have the title ${twice.title}. Give each its own`);
  return { chapters, warnings };
}

export function describeImport({ chapters, warnings, title }: Import) {
  const start = (content: string) => content.split('\n').slice(1).join(' ').trim().slice(0, 24);
  return [`${title}: ${chapters.length} texts`,
    ...chapters.map(({ file, title: name, characters, content }) => `  ${file}  ${name}  ${characters} characters  ${start(content)}…`),
    ...warnings.map(text => '  ! ' + text)].join('\n');
}

/** Writes the private book in one step. The same checks as for any other book run first. */
export function writeImport({ drafts, shelf, title, address, chapters }: Import) {
  const work = path.join(drafts, '.import-' + process.pid);
  try {
    const { id, original } = newBook(work, shelf, title, address, drafts);
    const folder = path.join(work, id), locale: Locale = original;
    rmSync(path.join(folder, locale), { recursive: true });
    mkdirSync(path.join(folder, locale));
    for (const { file, content } of chapters) writeFileSync(path.join(folder, locale, file), content);
    readShelf(work, { open: false, names: readShelf(shelf), only: id });
    const target = path.join(drafts, id);
    if (existsSync(target)) stop(`${id} already exists`);
    renameSync(folder, target);
    return { id, folder: target, original };
  } finally { rmSync(work, { recursive: true, force: true }); }
}
