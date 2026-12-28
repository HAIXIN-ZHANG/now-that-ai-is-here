import { BookNextLabel, RouteNext, RoutePrevious } from './reading-route.tsx';
import { UpdateNotice } from './update-notice.tsx';
import { publishedLog } from '../../content/published-log.ts';
import Link from 'next/link';
import { inCatalogue, readingRoot } from '../../config/books.ts';
import { getMessages, type Locale } from '../../config/i18n.ts';
import { chapterNeighbors, chapterNumber, chapterPath, type ChapterEntry } from '../../content/manifest.ts';
import type { LoadedChapter } from '../../content/load-book.ts';
import { firstChapterSentence } from '../../content/chapter-display.ts';
import { englishStatus, revisedEnglish } from '../../content/english-edition.ts';
import { nodeText } from '../../content/markdown.ts';
import { SectionLinkActions } from './section-link-actions.tsx';
import { chapterEnd } from '../../styled-system/recipes/chapter-end.js';
import { chapterEndTools } from '../../styled-system/recipes/chapter-end-tools.js';
import { endMarker } from '../../styled-system/recipes/end-marker.js';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';

type Props = {
  locale: Locale;
  chapter: ChapterEntry;
  chapters: readonly ChapterEntry[];
  bodies: readonly LoadedChapter[];
  source?: LoadedChapter;
  /** Both are set for a shelf book: its name, and whether its last chapter ends it. */
  bookTitle?: string;
  finished?: boolean;
};

export function chapterEndNext(locale: Locale, chapter: ChapterEntry, chapters: readonly ChapterEntry[], bodies: readonly LoadedChapter[]) {
  const { next } = chapterNeighbors(chapters, chapter);
  if (!next) return undefined;
  const body = bodies.find(item => item.entry.id === next.id && item.entry.locale === locale);
  return {
    id: next.id,
    href: chapterPath(next, locale),
    title: body?.title ?? getMessages(locale).chapterLabels[next.id] ?? next.title,
    number: chapterNumber(next),
    overview: locale === 'en' && !body,
    excerpt: body && firstChapterSentence(body.tree, locale),
  };
}

type Next = ReturnType<typeof chapterEndNext>;

function nextLabels(locale: Locale, chapter: ChapterEntry, next: Next, gap: boolean) {
  const zh = locale === 'zh';
  const essay = chapter.bookId === 'life';
  const afterword = chapter.bookId !== 'work' && next?.id === 'closing';
  if (zh) {
    const position = essay ? '下一篇' : getMessages(locale).pagination.next;
    return {
      label: afterword ? '尾声' : next?.number === undefined ? position : `${position} · ${next.number}`,
      action: '继续阅读' + (next?.id === 'closing' ? '尾声' : position),
    };
  }
  if (afterword) return { label: 'Afterword', action: 'Read the afterword' };
  if (!inCatalogue(chapter.bookId)) return { label: next?.number === undefined ? 'Next' : `Next · Chapter ${next.number}`, action: 'Next chapter' };
  if (essay) return { label: next?.number === undefined ? 'Next essay' : `Next essay · ${next.number}`, action: 'Next essay' };
  const position = next?.overview ? 'English overview' : 'Next in English';
  return {
    label: next?.number === undefined ? position : `${position} · Chapter ${next.number}`,
    action: next?.overview ? 'Read overview' : next?.id === 'closing' ? 'Read the closing' : gap ? 'Next in English' : 'Next chapter',
  };
}

function PreviousLink({ locale, chapter, previous }: { locale: Locale; chapter: ChapterEntry; previous: ChapterEntry }) {
  const zh = locale === 'zh';
  const messages = getMessages(locale);
  const number = chapterNumber(previous);
  const acrossGap = !zh && previous.order + 1 < chapter.order && number !== undefined;
  const label = zh ? chapter.bookId === 'life' ? '上一篇' : messages.pagination.previous
    : acrossGap ? `Back to Chapter ${number}` : 'Previous';
  const title = chapter.bookId !== 'work' ? previous.title
    : (zh ? undefined : revisedEnglish(previous.id)?.title) ?? messages.chapterLabels[previous.id] ?? previous.title;
  return <Link href={chapterPath(previous, locale)} data-chapter-link="previous" rel="prev" className="chapter-end-prev">
    <span aria-hidden="true">‹</span>{label}
    <span className="visually-hidden"> · {title}</span>
  </Link>;
}

function NextPreview({ locale, chapter, next, label, finished = chapter.id === 'closing' }: {
  locale: Locale; chapter: ChapterEntry; next: Next; label: string; finished?: boolean;
}) {
  const labels = getMessages(locale).pagination;
  if (!next) return <Link href={readingRoot(chapter.bookId, locale)} className="pagination-index chapter-next">
    <span className="chapter-next-label">{finished ? labels.last : labels.lastAvailable}</span>
    <strong className="chapter-next-title">{labels.directory}</strong>
  </Link>;
  return <Link href={next.href} data-chapter-link="preview" rel="next" className="chapter-next">
    <BookNextLabel locale={locale} number={next.number}>{label}</BookNextLabel>
    <strong className="chapter-next-title">{next.title}</strong>
    {next.excerpt && <span className="chapter-next-excerpt">{next.excerpt}</span>}
    {next.overview && <span className="chapter-next-availability">{englishStatus(next.id)}</span>}
  </Link>;
}

export function ChapterPagination({ locale, chapter, chapters, bodies, source, bookTitle, finished }: Props) {
  const labels = getMessages(locale).pagination;
  const log = inCatalogue(chapter.bookId) ? publishedLog({ bookId: chapter.bookId, locale }) : null;
  const latest = log?.days.flatMap(day => day.updates).find(row => 'chapterId' in row && row.chapterId === chapter.id);
  const { previous, next: following } = chapterNeighbors(chapters, chapter);
  const next = chapterEndNext(locale, chapter, chapters, bodies);
  const gap = locale !== 'zh' && !bookTitle && Boolean(following && following.order > chapter.order + 1);
  const { label, action } = nextLabels(locale, chapter, next, gap);
  const heading = source?.tree.children.findLast(block => block.type === 'heading');
  const headingId = heading?.data?.id;
  const previousLink = <RoutePrevious locale={locale}>{previous && <PreviousLink locale={locale} chapter={chapter} previous={previous} />}</RoutePrevious>;

  return <>
    {next && <div className={endMarker()} data-reader-end-marker aria-hidden="true" />}
    {source && log && <UpdateNotice key={chapter.id} locale={locale} bookId={chapter.bookId} chapterId={chapter.id}
      route={log.route} changedAt={latest?.changedAt} />}
    <nav className={chapterEnd() + ' ' + chapterEndTools() + ' chapter-pagination'} id="reader-chapter-end" tabIndex={-1} aria-label={labels.label}>
      <RouteNext locale={locale}>
        {source && (gap || next?.overview) && <p>The full English text pauses here.</p>}
        <NextPreview locale={locale} chapter={chapter} next={next} label={label} finished={finished} />
        {next && <Link href={next.href} data-chapter-link="next" className={primaryAction() + ' chapter-end-next'}>
          {action}
          <span className="visually-hidden"> · {next.title}</span>
        </Link>}
      </RouteNext>
      {source && heading && headingId
        ? <SectionLinkActions chapterEnd={{ previous: previousLink }} headingId={headingId} headingTitle={nodeText(heading)}
            context={{ chapterId: source.entry.id, chapterTitle: source.title, sourceHash: source.entry.sha256, locale,
              bookId: chapter.bookId, ...(bookTitle ? { bookTitle } : {}), localPreview: chapter.status === 'local-draft', chapterNumber: chapterNumber(chapter), publicPath: chapterPath(chapter, locale) }} />
        : <div className="chapter-work-actions">{previousLink}</div>}
    </nav>
  </>;
}
