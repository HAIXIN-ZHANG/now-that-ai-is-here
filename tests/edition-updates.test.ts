import assert from 'node:assert/strict';
import test from 'node:test';
import { changes, sectionUpdates } from '../scripts/edition-updates.ts';
import { updatesFeed } from '../site/content/updates-feed.ts';
import { seriesUpdates } from '../site/content/published-log.ts';
import { hasEdition } from '../site/config/books.ts';
import { readingMetadata } from '../site/config/page-metadata.ts';
import { practiceMetadata } from '../site/content/practice-metadata.ts';
import { changedSinceVisit, updateDays } from '../site/content/edition-updates.ts';
import { getRevisedBook, getReaderEnglishBook } from '../site/content/book.ts';
import { previewChapters, previewEditions } from '../site/content/preview-books.ts';

function changedSentences(chapter: Parameters<typeof sectionUpdates>[0], before: string, after: string, at: string) {
  return sectionUpdates(chapter, changes(before, after, chapter.entry.locale), at, 'test-revision');
}

const when = '2026-12-14T17:38:53.000Z';
test('RSS identity survives corrected links and copy, even for edits with the same timestamp', async () => {
  const chapter = (await getRevisedBook())[0];
  const event = (revision: string, text: string, anchor: string) => {
    const tree = structuredClone(chapter.tree);
    const heading = tree.children.find(node => node.type === 'heading')!;
    heading.data = { ...heading.data, id: anchor };
    const before = '# ' + chapter.title;
    return sectionUpdates({ ...chapter, tree }, changes(before, before + '\n\n' + text, 'zh'), when, revision)[0];
  };
  const first = event('first', '改了一句。', 'old');
  const correction = event('first', '换个说法。', 'new');
  assert.notEqual(first.href, correction.href);
  assert.equal(first.eventId, correction.eventId);
  assert.notEqual(first.eventId, event('second', '改了一句。', 'old').eventId);
});

test('RSS includes the dated releases and only the public log for that language', () => {
  const base = 'https://haixin-zhang.github.io/now-that-ai-is-here';
  for (const locale of ['zh', 'en'] as const) {
    const prefix = base + (locale === 'zh' ? '/zh' : '');
    const metadata = readingMetadata(locale, 'series', { kind: 'shelf', route: '/' });
    assert.equal(metadata.alternates?.types?.['application/rss+xml'], prefix + '/updates/feed.xml');
    const feed = updatesFeed(locale);
    assert.equal(feed, updatesFeed(locale));
    const rows = seriesUpdates(locale);
    const ids = [...feed.matchAll(/<guid isPermaLink="false">([^<]+)<\/guid>/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, rows.length);
    assert.deepEqual(ids, rows.map(row => 'now-that-ai-is-here-' + locale + '-' + row.eventId));
    const dates = [...feed.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map(match => Date.parse(match[1]));
    assert.deepEqual(dates, rows.map(row => Date.parse(row.changedAt)).sort((a, b) => b - a));
    const links = [...feed.matchAll(/<link>([^<]+)<\/link>/g)].map(match => match[1]);
    assert.deepEqual(links, [prefix + '/', ...rows.map(row => base + row.href)]);
    assert.ok(links.includes(prefix + '/books/everyday-life/about/'));
    if (locale === 'zh') assert.match(feed, /第 18、19 章和尾声.*这三篇都是初稿/);
    else assert.doesNotMatch(feed, hasEdition('guide', 'en') ? /初稿/ : /production-guide|初稿/);
  }
});

test('project pages and 动手做 share their own wide pictures, and a book keeps its cover', () => {
  const shared = ({ openGraph, twitter }: ReturnType<typeof readingMetadata>) => {
    assert.deepEqual(twitter?.images, openGraph?.images);
    const [{ url, width, height }] = openGraph!.images as { url: string; width: number; height: number }[];
    return [url.replace('https://haixin-zhang.github.io/now-that-ai-is-here/', ''), width, height, (twitter as { card: string }).card];
  };
  const wide = [1200, 630, 'summary_large_image'];
  assert.deepEqual(shared(readingMetadata('zh', 'series', { kind: 'home', route: '/zh/' })), ['share/home-zh.png', ...wide]);
  assert.deepEqual(shared(readingMetadata('en', 'series', { kind: 'home', route: '/' })), ['share/home-en.png', ...wide]);
  assert.deepEqual(shared(practiceMetadata('/zh/practice/', '动手做', '清单')), ['share/practice-zh.png', ...wide]);
  assert.deepEqual(shared(readingMetadata('en', 'work', { kind: 'overview', chapterId: 'x', route: '/read/x/' })), ['covers/volume-one-en.webp', 740, 1050, 'summary']);
});

test('edition entries point to a real heading, isolate the sentence, and never publish paths', async () => {
  const chapter = (await getRevisedBook()).find(row => row.entry.id === 'p7-restore')!;
  const heading = chapter.headings[2];
  const before = '## ' + heading.title + '\n\n前句。中句。后句。';
  const [entry] = changedSentences(chapter, before, before.replace('中句', '[修订](private-path.md)'), when);
  assert.match(entry.sentence, /调整了/);
  assert.doesNotMatch(entry.sentence, /修订/);
  const grouped = changedSentences(chapter, before, before + '\n\n新增内容。\n\n```sql\nLIMIT 3;\n```', when);
  assert.equal(grouped.length, 1);
  assert.match(grouped[0].sentence, /补充了.*代码示例/);
  assert.doesNotMatch(grouped[0].sentence, /LIMIT/);
  assert.equal(entry.href, '/zh/read/p7-restore/#' + encodeURIComponent(heading.id));
  assert.equal(entry.number, 40);
  assert.doesNotMatch(JSON.stringify(entry), /sha|private-path|source|reviewer|commit/);
  assert.deepEqual(changedSentences(chapter, before, before, when), []);
  assert.equal(updateDays([entry], 'work', 'zh')[0].date, '2026-12-15');
  assert.deepEqual(updateDays([entry], 'work', 'en'), []);
  assert.deepEqual(updateDays([entry], 'life', 'zh'), []);
  assert.equal(changedSinceVisit(entry), false);
  assert.equal(changedSinceVisit(entry, Date.parse(when) - 1), true);
  assert.equal(changedSinceVisit(entry, Date.parse(when) - 1, Date.parse(when)), false);
});

test('English deletions, empty editions and same-day ordering do not expose previous text', async () => {
  const chapter = (await getReaderEnglishBook())[0];
  const [first] = changedSentences(chapter, '# A\n\nOld. Next.', '# A\n\nNext.', when);
  assert.match(first.sentence, /removed/);
  assert.doesNotMatch(first.sentence, /Old/);
  const [second] = changedSentences(chapter, '# A', '# A\n\nNew.', '2026-12-15T06:00:00.000Z');
  assert.deepEqual(updateDays([first, second], 'work', 'en')[0].updates, [second, first]);
  assert.deepEqual(updateDays([], 'work', 'en'), []);
  for (const edition of previewEditions()) {
    const chapter = previewChapters(edition)[1];
    const [update] = changedSentences(chapter, '# A', '# A\n\nNew.', when);
    assert.equal(update.bookId, edition.bookId);
    assert.equal(update.locale, edition.locale);
    assert.match(update.href, /^\/(zh\/)?books\/(everyday-life|production-guide)\/read\//);
  }
});
