import { LandingPage } from '../../../../components/landing/landing-page.tsx';
import { homeMetadata } from '../../../../components/book-entrance.tsx';
import { ShelfPage, shelfMetadata } from '../../../../components/shelf/shelf-page.tsx';
import { shelfIsOpen } from '../../../../config/shelf-open.ts';

type Props = { params: Promise<{ section?: string[] }> };
export const dynamicParams = false;

// The home page and the shelf share this file. A static export refuses a page file without a single page,
// so the shelf cannot have one of its own while it is empty. With its first book it is here by itself.
export function generateStaticParams() {
  return [{ section: [] }, ...(shelfIsOpen ? [{ section: ['shelf'] }] : [])];
}

export async function generateMetadata({ params }: Props) {
  return (await params).section ? shelfMetadata() : homeMetadata('zh');
}

export default async function Page({ params }: Props) {
  return (await params).section ? <ShelfPage /> : <LandingPage locale="zh" />;
}
