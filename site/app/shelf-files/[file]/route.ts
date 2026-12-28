import path from 'node:path';
import { shelfFiles } from '../../../content/shelf-files.ts';

export const dynamic = 'force-static';
export const dynamicParams = false;

const types: Record<string, string> = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };

export const generateStaticParams = () => shelfFiles().map(({ file }) => ({ file }));

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const found = shelfFiles().find(item => item.file === file);
  if (!found) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(found.read()), { headers: { 'content-type': types[path.extname(file)] } });
}
