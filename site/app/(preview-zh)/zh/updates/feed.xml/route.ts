import { updatesFeed } from '../../../../../content/updates-feed.ts';

export const dynamic = 'force-static';

export function GET() {
  return new Response(updatesFeed('zh'), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
