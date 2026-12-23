import { BookNextLabel, RouteNext, RoutePrevious } from './reading-route.tsx';
import { UpdateNotice } from './update-notice.tsx';
import { publishedLog } from '../../content/published-log.ts';
import Link from 'next/link';
import { readingRoot } from '../../config/books.ts';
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

type Props = {
  locale: Locale;
  chapter: ChapterEntry;
  chapters: readonly ChapterEntry[];
  bodies: readonly LoadedChapter[];
  source?: LoadedChapter;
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

export function ChapterPagination({ locale, chapter, chapters, bodies, source }: Props) {
  const messages = getMessages(locale);
  const zh = locale === 'zh';
  const log = publishedLog({ bookId: chapter.bookId, locale });
  const latest = log.days.flatMap(day => day.updates).find(row => 'chapterId' in row && row.chapterId === chapter.id);
  const labels = messages.pagination;
  const { previous, next: following } = chapterNeighbors(chapters, chapter);
  const next = chapterEndNext(locale, chapter, chapters, bodies);
  const gap = !zh && following && following.order > chapter.order + 1;
  const previousNumber = previous && chapterNumber(previous);
  const backAcrossGap = !zh && previous && previous.order + 1 < chapter.order && previousNumber !== undefined;
  const readingVolumeOne = chapter.bookId === 'work' && !!source;
  const essay = chapter.bookId === 'life';
  const position = essay ? (zh ? '下一篇' : 'Next essay') : zh ? labels.next : next?.overview ? 'English overview' : 'Next in English';
  const afterword = chapter.bookId !== 'work' && next?.id === 'closing';
  const nextLabel = afterword ? zh ? '尾声' : 'Afterword'
    : next?.number === undefined ? position : `${position} · ${zh || essay ? next.number : `Chapter ${next.number}`}`;
  const heading = source?.tree.children.findLast(block => block.type === 'heading');
  const headingId = heading?.data?.id;

  const previousLink = <RoutePrevious locale={locale}>{previous && <Link href={chapterPath(previous, locale)} data-chapter-link="previous" rel="prev" className="chapter-end-prev">
    <span aria-hidden="true">‹</span>{zh ? essay ? '上一篇' : labels.previous : backAcrossGap ? `Back to Chapter ${previousNumber}` : 'Previous'}
    <span className="visually-hidden"> · {chapter.bookId !== 'work' ? previous.title : (zh ? undefined : revisedEnglish(previous.id)?.title) ?? messages.chapterLabels[previous.id] ?? previous.title}</span>
  </Link>}</RoutePrevious>;
  const nextAction = afterword ? zh ? '读尾声' : 'Read the afterword'
    : readingVolumeOne && zh
    ? next?.id === 'closing' ? '继续阅读尾声' : '继续阅读下一章'
    : essay ? position : zh ? labels.next : next?.overview ? 'Read overview'
      : next?.id === 'closing' ? 'Read the closing' : gap ? 'Next in English' : 'Next chapter';
  const nextLink = next && <Link href={next.href} data-chapter-link="next" className="chapter-end-next">
    {nextAction}{!readingVolumeOne && <span aria-hidden="true">›</span>}
    <span className="visually-hidden"> · {next.title}</span>
  </Link>;

  return <>
    {next && <div className={endMarker()} data-reader-end-marker aria-hidden="true" />}
    {source && <UpdateNotice key={chapter.id} locale={locale} bookId={chapter.bookId} chapterId={chapter.id}
      route={log.route} changedAt={latest?.changedAt} />}
    <nav className={chapterEnd() + ' ' + chapterEndTools() + ' chapter-pagination'} id="reader-chapter-end" data-volume-one={readingVolumeOne || undefined} tabIndex={-1} aria-label={labels.label}>
      <RouteNext locale={locale}>
        {source && (gap || next?.overview) && <p>The full English text pauses here.</p>}
        {next ? <Link href={next.href} data-chapter-link="preview" rel="next" className="chapter-next">
          <BookNextLabel locale={locale} number={next.number}>{nextLabel}</BookNextLabel>
          <strong className="chapter-next-title">{next.title}</strong>
          {next.excerpt && <span className="chapter-next-excerpt">{next.excerpt}</span>}
          {next.overview && <span className="chapter-next-availability">{englishStatus(next.id)}</span>}
        </Link> : <Link href={readingRoot(chapter.bookId, locale)} className="pagination-index chapter-next">
          <span className="chapter-next-label">{chapter.id === 'closing' ? labels.last : labels.lastAvailable}</span>
          <strong className="chapter-next-title">{labels.directory}</strong>
        </Link>}
        {readingVolumeOne && nextLink}
      </RouteNext>
      {source && heading && headingId
        ? <SectionLinkActions chapterEnd={{ previous: previousLink, next: readingVolumeOne ? undefined : nextLink }} headingId={headingId} headingTitle={nodeText(heading)}
            context={{ chapterId: source.entry.id, chapterTitle: source.title, sourceHash: source.entry.sha256, locale,
              bookId: chapter.bookId, localPreview: chapter.status === 'local-draft', chapterNumber: chapterNumber(chapter), publicPath: chapterPath(chapter, locale) }} />
        : <><div className="chapter-end-actions">{previousLink}{!readingVolumeOne && nextLink}</div></>}
    </nav>
  </>;
}
