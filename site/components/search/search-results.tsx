import Link from 'next/link';
import type { MouseEvent, RefObject } from 'react';
import type { BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { numberedChapters } from '../../content/search-chapters.ts';
import { highlightSearch, normalizeSearch, type SearchEntry, type SearchResult } from '../../content/search.ts';
import { searchMessages } from './messages.ts';

type Edition = { locale: Locale; bookId: BookId; trial: boolean };

function chapterLabel({ locale, bookId }: Edition, chapterId: string) {
  const zh = locale === 'zh';
  // A shelf chapter is addressed by its number alone.
  if (/^\d+$/.test(chapterId) && Number(chapterId)) return zh ? `第 ${Number(chapterId)} 章` : `Chapter ${Number(chapterId)}`;
  if (bookId === 'work') {
    const number = numberedChapters.find(chapter => chapter.id === chapterId)?.number;
    if (number) return zh ? `第 ${number} 章` : `Chapter ${number}`;
  } else {
    const number = chapterId.match(/^(?:essay|chapter)-(\d+)$/)?.[1];
    if (number) return zh ? '第 ' + Number(number) + (bookId === 'life' ? ' 篇' : ' 章') : 'Essay ' + Number(number);
    if (chapterId === 'opening') return zh ? '序' : 'Preface';
    if (chapterId === 'closing') return zh ? '尾声' : 'Afterword';
  }
  return searchMessages(locale, bookId).chapterResult;
}

function Highlighted({ value, query }: { value: string; query: string }) {
  return highlightSearch(value, query).map((part, index) => part.matched
    ? <mark key={index}>{part.text}</mark> : part.text);
}

function ResultLabel({ edition, result, query, sectionCount }: {
  edition: Edition; result: SearchResult; query: string; sectionCount: number;
}) {
  const { locale, bookId, trial } = edition;
  const { entry, kind, href } = result;
  const zh = locale === 'zh';
  const opening = normalizeSearch(entry.headingTitle) === normalizeSearch(entry.chapterTitle);
  const section = !opening ? searchMessages(locale, bookId).sectionResult
    : !zh ? 'Opening' : bookId === 'life' ? '篇首' : '章首';
  return <><span>{trial && href.startsWith('/zh/read/preview-') && '修订版 · '}{chapterLabel(edition, entry.chapterId)}
    {kind === 'section' && <> · {section}{!opening && <> · <Highlighted value={entry.chapterTitle} query={query} /></>}</>}
    {sectionCount > 1 && (zh ? ` · ${sectionCount} 处匹配` : ` · ${sectionCount} matches`)}</span>
    <strong><Highlighted value={kind === 'chapter' ? entry.chapterTitle : entry.headingTitle} query={query} /></strong></>;
}

export function SearchResults({ list, edition, results, sectionCounts, query, onChapter, onSection }: {
  list: RefObject<HTMLOListElement | null>; edition: Edition; results: readonly SearchResult[];
  // How many sections of the same chapter match, while only the best one is shown.
  sectionCounts?: readonly number[]; query: string;
  onChapter: (event: MouseEvent<HTMLAnchorElement>, entry: SearchEntry) => void; onSection: () => void;
}) {
  return <ol ref={list} className="search-results">{results.map((result, i) => {
    const { entry, kind, href, excerpt } = result;
    const label = <ResultLabel edition={edition} result={result} query={query} sectionCount={sectionCounts?.[i] ?? 0} />;
    return <li key={href} data-search-kind={kind}>
      {kind === 'chapter' ? <Link href={href} onClick={event => onChapter(event, entry)}>{label}</Link>
        : <a href={withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH)} onClick={onSection}>{label}</a>}
      {excerpt ? <p><Highlighted value={excerpt} query={query} /></p> : null}
    </li>;
  })}</ol>;
}
