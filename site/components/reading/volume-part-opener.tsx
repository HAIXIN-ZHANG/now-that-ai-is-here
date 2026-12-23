import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import Link from 'next/link';
import { bookCatalog } from '../../config/books.ts';
import { localePath, type Locale } from '../../config/i18n.ts';
import { mapFromPart, volumePartPath } from '../../config/volume-map-paths.ts';
import { chapterNumber, chapterPath, type ChapterEntry } from '../../content/manifest.ts';
import type { PartOpeners } from '../../content/part-openers.ts';
import { volumePage } from '../../styled-system/recipes/volume-page.js';
import { VolumePartSurface } from './volume-book-map.tsx';
import { openingTitles } from '../../styled-system/recipes/opening-titles.js';

const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export function VolumePartOpener({ source, chapters, locale = 'zh' }: {
  source: PartOpeners['sections'][number];
  chapters: readonly ChapterEntry[]; locale?: Locale;
}) {
  const en = locale === 'en';
  const map = en ? 'A map of the book' : '全书地图';
  const contents = en ? 'Back to contents' : '返回目录';
  const edition = bookCatalog.work.editions[locale];
  return <SeriesPage locale={locale} className={volumePage()}><ReaderLandingHeader locale={locale} language={{ href: volumePartPath(source.part, locale === 'zh' ? 'en' : 'zh'), label: locale === 'zh' ? 'English' : '中文' }} />
  <VolumePartSurface>
    <header className="volume-map-header">
      <Link className="volume-pane-close" href={localePath(locale, 'read/')} aria-label={contents} title={contents}><span aria-hidden="true">‹</span></Link>
      <Link className="volume-part-book" href={edition.home}>{edition.title}</Link>
      <Link className="volume-part-map-icon" href={mapFromPart(source.part, locale)} aria-label={map} title={map}>
        <span aria-hidden="true">☰</span>
      </Link>
    </header>
    <article className="volume-part-body" data-map-locale={locale} aria-labelledby="volume-part-title">
      <header className={'volume-part-start ' + openingTitles()}>
        <p className="volume-part-number" aria-label={source.label}>{roman[source.part - 1]}</p>
        <h1 id="volume-part-title">{source.name}</h1>
      </header>
      <p className="volume-part-intro">{source.introduction}</p>
      <nav aria-label={en ? `${source.label} chapters` : `${source.label}章节`}>
        <ol className="volume-part-chapters">
          {chapters.map(chapter => <li key={chapter.id}>
            <Link href={chapterPath(chapter, locale)}>
              <span className="volume-part-chapter-number" aria-hidden="true">{chapterNumber(chapter)}</span>
              <span><span className="volume-sr-only">{en ? 'Chapter ' + chapterNumber(chapter) : '第 ' + chapterNumber(chapter) + ' 章'} · </span>{chapter.title}</span>
            </Link>
          </li>)}
        </ol>
      </nav>
      <Link className="volume-part-map-link" href={mapFromPart(source.part, locale)}>{en ? map : '看全书地图'} <span aria-hidden="true">→</span></Link>
      <p><Link className="text-link" href={volumePartPath(source.part, en ? 'zh' : 'en')}
        hrefLang={en ? 'zh' : 'en'}>{en ? '中文' : 'English'}</Link></p>
    </article>
  </VolumePartSurface></SeriesPage>;
}
