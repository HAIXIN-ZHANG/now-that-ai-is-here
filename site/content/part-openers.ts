import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { volumeParts, type VolumePart } from '../config/volume-map-paths.ts';
import { nodeText, parseMarkdown, walkMarkdown } from './markdown.ts';
import { resolveChapterLink, type ChapterLinkTarget } from './links.ts';
import { chapterPath } from './manifest.ts';
import { readingPartTitle } from './reading-parts.ts';

const approvedSource = 'book/revisions/zh/volume-one-r3-depth/part-openers.md';
export const partOpenersSha256 = '44b2fe8e05e55a70527fd5386e282ab19cbd15880691b37c856fd426cc61b56b';
const partsByLayer = [[1, 2], [3], [4], [5], [6], [7], [8]] as const satisfies readonly (readonly VolumePart[])[];

export async function loadPartOpeners(root = process.cwd()) {
  const bytes = await readFile(path.join(root, approvedSource));
  if (createHash('sha256').update(bytes).digest('hex') !== partOpenersSha256) {
    throw new Error(`Part opener bytes differ from the approved source: ${approvedSource}`);
  }
  const { tree } = parseMarkdown(bytes.toString('utf8'));
  const sections = volumeParts.map((part, i) => {
    const title = readingPartTitle(part, 'zh');
    const [heading, paragraph] = tree.children.slice(1 + i * 2, 3 + i * 2);
    if (heading?.type !== 'heading' || heading.depth !== 2 || nodeText(heading) !== title ||
        paragraph?.type !== 'paragraph' || paragraph.children.some(child => child.type !== 'text')) {
      throw new Error(`Part opener does not match the reader's part ${part}`);
    }
    const [label, name] = title.split(' · ');
    return { part, label, name, title, introduction: nodeText(paragraph) };
  });
  const [mapHeading, intro, diagram, extra] = tree.children.slice(17);
  if (mapHeading?.type !== 'heading' || nodeText(mapHeading) !== '全书地图' || intro?.type !== 'paragraph' ||
    diagram?.type !== 'code' || diagram.lang !== 'text' || extra) throw new Error('Missing approved map structure');
  const rows = diagram.value.split('\n').flatMap(line => {
    const row = line.match(/^(\S.*?)\s{2,}(\S.*)$/);
    return row ? [[row[1], row[2]] as const] : [];
  });
  if (rows.length !== partsByLayer.length) throw new Error('Approved map must contain exactly seven layers');
  const layers = rows.map(([name, description], i) => {
    const parts = partsByLayer[i];
    const partLabel = parts.length === 2 ? '第一、二部分' : sections[parts[0] - 1].label;
    if (!description.startsWith(partLabel + '：')) throw new Error(`Map layer does not match ${partLabel}`);
    return { name, parts, description: description.slice(partLabel.length + 1) };
  });
  return { sections, layers, mapIntroduction: nodeText(intro) };
}

export type PartOpeners = Awaited<ReturnType<typeof loadPartOpeners>>;

export type EnglishPartOpeners = PartOpeners & {
  navigation: { label: string; href: string }[];
};

export async function loadEnglishPartOpeners(chapters: readonly ChapterLinkTarget[], root = process.cwd()): Promise<EnglishPartOpeners> {
  const source = 'book/adaptations/en/volume-one-revised-20261207/part-openers.md';
  const expected = 'ac8dcf4d756ae2e92b7b136f249b9ea2d18cf4e0f87b3b306c2f3d6a40ad1605';
  // Validate the exact reviewed Chinese map alongside this adaptation.
  const [bytes] = await Promise.all([readFile(path.join(root, source)), loadPartOpeners(root)]);
  if (createHash('sha256').update(bytes).digest('hex') !== expected) throw new Error('Changed English book map source');
  const { tree } = parseMarkdown(bytes.toString('utf8'));
  const sections = volumeParts.map((part, index) => {
    const title = readingPartTitle(part, 'en');
    const [heading, paragraph] = tree.children.slice(1 + index * 2, 3 + index * 2);
    if (heading?.type !== 'heading' || heading.depth !== 2 || nodeText(heading) !== title ||
        paragraph?.type !== 'paragraph' || paragraph.children.some(child => child.type !== 'text')) {
      throw new Error(`Unmatched English opener for part ${part}`);
    }
    const [label, name] = title.split(' · ');
    return { part, label, name, title, introduction: nodeText(paragraph) };
  });

  const [heading, intro, diagram, bookends, startLinks, extra] = tree.children.slice(17);
  if (heading?.type !== 'heading' || nodeText(heading) !== 'A map of the book' || intro?.type !== 'paragraph' ||
      diagram?.type !== 'code' || diagram.lang !== 'text' || bookends?.type !== 'paragraph' ||
      startLinks?.type !== 'list' || extra) throw new Error('Unmatched English book map structure');
  const rows = [...diagram.value.matchAll(/^(\S[^\n]*)\n {2}(Parts? [IVX–]+) {2,}(\S[^\n]*)$/gm)];
  if (rows.length !== partsByLayer.length) throw new Error('Expected seven approved English map layers');
  const layers = rows.map(([, name, label, description], index) => {
    const parts = partsByLayer[index];
    const expectedLabel = index === 0 ? 'Parts I–II' : sections[parts[0] - 1].label;
    if (label !== expectedLabel) throw new Error(`Unmatched English map layer: ${label}`);
    return { name, parts, description };
  });
  const first = chapters[0]?.entry;
  if (!first || first.locale !== 'en') throw new Error('Missing verified English map link targets');
  const navigation: EnglishPartOpeners['navigation'] = [];
  for (const block of [bookends, startLinks]) walkMarkdown(block, node => {
    if (node.type !== 'link') return;
    navigation.push({ label: nodeText(node), href: resolveChapterLink(node.url, { ...first, source }, chapters) });
  });
  const expectedLinks = [0, 9, ...volumeParts].map(part => {
    const item = chapters.find(chapter => chapter.entry.part === part);
    if (!item) throw new Error(`Missing English opening route for part ${part}`);
    return chapterPath(item.entry);
  });
  if (navigation.length !== expectedLinks.length || navigation.some((link, i) => link.href !== expectedLinks[i])) {
    throw new Error('Unmatched reviewed English map navigation');
  }
  return { sections, layers, mapIntroduction: nodeText(intro), navigation };
}
