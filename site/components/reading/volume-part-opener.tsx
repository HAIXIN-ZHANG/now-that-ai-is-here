import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import Link from 'next/link';
import { BackLink } from '../ui/back-link.tsx';
import { localePath, type Locale } from '../../config/i18n.ts';
import { mapFromPart, volumePartPath } from '../../config/volume-map-paths.ts';
import { chapterNumber, chapterPath, type ChapterEntry } from '../../content/manifest.ts';
import type { PartOpeners } from '../../content/part-openers.ts';
import { volumePage } from '../../styled-system/recipes/volume-page.js';
import { VolumePartSurface } from './volume-book-map.tsx';
import { chapterRows } from '../../styled-system/recipes/chapter-rows.js';
import { openingTitles } from '../../styled-system/recipes/opening-titles.js';

const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export function VolumePartOpener({ source, chapters, locale = 'zh' }: {
  source: PartOpeners['sections'][number];
  chapters: readonly ChapterEntry[]; locale?: Locale;
}) {
  const en = locale === 'en';
  const contents = en ? 'Back to contents' : '返回目录';
  return <SeriesPage locale={locale} className={volumePage()}><ReaderLandingHeader locale={locale} language={{ href: volumePartPath(source.part, locale === 'zh' ? 'en' : 'zh'), label: locale === 'zh' ? 'English' : '中文' }} />
  <VolumePartSurface>
    <BackLink prefetch="auto" href={localePath(locale, 'read/')} aria-label={contents}>{en ? 'Contents' : '目录'}</BackLink>
    <article className="volume-part-body" data-map-locale={locale} aria-labelledby="volume-part-title">
      <header className={'volume-part-start ' + openingTitles()}>
        <p className="volume-part-number" aria-label={source.label}>{roman[source.part - 1]}</p>
        <h1 id="volume-part-title">{source.name}</h1>
      </header>
      <p className="volume-part-intro">{source.introduction}</p>
      <nav aria-label={en ? `${source.label} chapters` : `${source.label}章节`}>
        <ol className={chapterRows()}>
          {chapters.map(chapter => <li key={chapter.id}>
            <span className="directory-chapter-number" aria-hidden="true">{chapterNumber(chapter)}</span>
            <Link href={chapterPath(chapter, locale)}>
              <span className="directory-chapter-title"><span className="volume-sr-only">{en ? 'Chapter ' + chapterNumber(chapter) : '第 ' + chapterNumber(chapter) + ' 章'} · </span>{chapter.title}</span>
            </Link>
          </li>)}
        </ol>
      </nav>
      <Link className="volume-part-map-link" href={mapFromPart(source.part, locale)}>{en ? 'A map of the book' : '看全书地图'} <span aria-hidden="true">›</span></Link>
    </article>
  </VolumePartSurface></SeriesPage>;
}
