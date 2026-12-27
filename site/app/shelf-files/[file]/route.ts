import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { shelfFont } from '../../../content/heading-font.ts';
import { shelfEditions } from '../../../content/shelf-books.ts';

export const dynamic = 'force-static';
export const dynamicParams = false;

const types: Record<string, string> = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
const none = 'none.json';
const covers = () => shelfEditions().flatMap(({ shelf, coverFile }) =>
  coverFile && shelf.cover ? [{ file: path.basename(shelf.cover), source: coverFile }] : []);

// A cover lies in its book's folder. Only the books this site shows get theirs served, and the font of their titles.
export function generateStaticParams() {
  const files = shelfEditions().length ? [...covers(), ...[shelfFont() ?? []].flat()].map(({ file }) => ({ file })) : [];
  // A static export refuses a route without a single file, so an empty shelf says that it is empty.
  return files.length ? files : [{ file: none }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file === none) return Response.json([]);
  const titles = shelfFont();
  if (titles && file === titles.file) return new Response(new Uint8Array(titles.bytes), { headers: { 'content-type': 'font/woff2' } });
  const cover = covers().find(item => item.file === file);
  if (!cover) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(await readFile(cover.source)), { headers: { 'content-type': types[path.extname(file)] } });
}
