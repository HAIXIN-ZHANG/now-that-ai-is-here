import { inCatalogue } from '../../config/books.ts';
import type { LoadedChapter } from '../../content/load-book.ts';
import { getMessages } from '../../config/i18n.ts';
import { chapterNumber } from '../../content/manifest.ts';
import type { chapterOpening } from '../../content/chapter-display.ts';
import { readingPartTitle } from '../../content/reading-parts.ts';
import { readingTimeMinutes } from '../../content/reading-time.ts';
import { MarkdownContent } from './markdown-content.tsx';
import type { SharingContext } from './sharing.ts';
import { chapterOpener } from '../../styled-system/recipes/chapter-opener.js';
import { openingTitles } from '../../styled-system/recipes/opening-titles.js';

export function ChapterOpener({ chapter, opening, sharing, partTitle }: {
  partTitle?: string | null;
  chapter: LoadedChapter; opening: ReturnType<typeof chapterOpening>; sharing: SharingContext;
}) {
  const { lead, title } = opening;
  const { locale, part } = chapter.entry;
  const work = chapter.entry.bookId === 'work';
  const partLabel = work ? readingPartTitle(part, locale) : partTitle;
  const number = chapterNumber(chapter.entry);
  const minuteCount = readingTimeMinutes(chapter.tree);
  const minutes = <p className="chapter-reading-time"><time dateTime={`PT${minuteCount}M`}>
    {locale === 'zh' ? `约 ${minuteCount} 分钟` : `${minuteCount} min read`}
  </time></p>;
  const existingLead = work && getMessages(locale).chapterBenefits[chapter.entry.id];
  // The heading font holds only the characters of the current books' titles. The first edition and
  // the shelf, where any title can appear, use the full reading font instead.
  const original = work && !chapter.entry.localPreview || !inCatalogue(chapter.entry.bookId);
  return <header className={chapterOpener() + ' ' + openingTitles()} data-original={original || undefined}>
    {partLabel && <p className="chapter-part-label">{partLabel}</p>}
    {number !== undefined && <p className="chapter-number" aria-label={chapter.entry.bookId === 'life'
      ? locale === 'zh' ? `第 ${number} 篇` : `Essay ${number}` : locale === 'zh' ? `第 ${number} 章` : `Chapter ${number}`}>{number}</p>}
    <MarkdownContent node={title} sharing={sharing} balanceTitle={locale === 'zh' && !original} />
    {lead ? <div className="chapter-opening-grid">
      <p className="chapter-opening-passage" id={lead.paragraph.data?.passageId}
        data-passage-section={lead.paragraph.data?.sectionId} tabIndex={-1}>
        <span className="chapter-lead">{lead.introduction}</span>
        {lead.remainder && <span className="chapter-opening-rest">{lead.remainder}</span>}
      </p>
      {minutes}
    </div> : <>
      {existingLead && <p className="chapter-lead">{existingLead}</p>}
      {minutes}
    </>}
  </header>;
}
