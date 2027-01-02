import Link from 'next/link';
import { ButtonLink } from 'paperglass';
import type { ReactNode } from 'react';
import { bookCatalog, type CatalogueId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { localePath } from '../../config/i18n.ts';
import { shelfIsOpen } from '../../config/shelf-open.ts';
import { shelfName, shelfPath } from '../../config/shelf-section.ts';
import { sectionName } from '../../config/site-sections.ts';
import { updatesName, updatesPath } from '../../config/updates-address.ts';
import { byDay, homeUpdates, type UpdateRow } from '../../content/all-updates.ts';
import { dailyLineSources, homeShelf, inBrush, makeBanners, readBanners, shelfBookFacts, writeBanners, type Banner } from '../../content/home-page.ts';
import { allPlaces, howToUsePath } from '../../content/practice.ts';
import { placePictures, practiceDirections, updatePicture } from '../../content/practice-directions.ts';
import { inHeadingFont } from '../../content/heading-font.ts';
import { rowEdition, type ShelfRow } from '../../content/shelf-list.ts';
import { homeData } from '../../content/structured-data.ts';
import { homePage } from '../../styled-system/recipes/home-page.js';
import { BookChoiceAnchor } from '../book-choice-anchor.tsx';
import { ArrivingSections } from '../landing/arriving-sections.tsx';
import { ContinueStrip } from '../landing/continue-strip.tsx';
import { PracticeNextStep } from '../landing/practice-next-step.tsx';
import { MovedAnchor } from '../moved-anchor.tsx';
import { OpeningPicture } from '../practice/opening-picture.tsx';
import { PracticePicture } from '../practice/practice-picture.tsx';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { CoverPassage } from '../reading/cover-passage.tsx';
import { SeriesPage } from '../series-page.tsx';
import { shelfItems } from '../shelf-items.ts';
import { BookCover } from '../shelf/book-cover.tsx';
import { coverTitles } from '../shelf/cover-titles.ts';
import type { CoverTitles } from '../shelf/shelf-book.tsx';
import { ShelfTitleFont } from '../shelf/shelf-title-font.tsx';
import { StructuredData } from '../structured-data.tsx';
import { TextLink } from '../ui/text-link.tsx';
import { HomeBooks } from './home-books.tsx';
import { HomeOpening, type BannerGroup } from './home-opening.tsx';
import { LineOfTheDay } from './line-of-the-day.tsx';

/** The brush of 随便写, only on this page. The file holds the characters of brushLines() and no digits. */
function BrushFont() {
  const source = withBasePath('/fonts/MaShanZheng-Home.woff2', process.env.NEXT_PUBLIC_BASE_PATH);
  return <style href="home-brush" precedence="default">{`@font-face {
    font-family: "Home Brush";
    src: url("${source}") format("woff2");
    font-weight: 400 700;
    font-display: swap;
  }`}</style>;
}

/** One part of the page. Its name has its own letters: serif, sans or brush. */
function Part({ id, title, line, aside, className, children }: { id: string; title: string; line?: string; aside?: ReactNode; className: string; children: ReactNode }) {
  return <section className={'landing-panel ' + className} id={id} aria-labelledby={id + '-title'}>
    <div className="home-part-head"><div><h2 id={id + '-title'}>{title}</h2>{line && <p>{line}</p>}</div>{aside}</div>
    {children}
  </section>;
}

function Practice({ places }: { places: ReturnType<typeof allPlaces> }) {
  return <Part id="practice" className="home-make" title={sectionName('practice', 'zh')} line="挑一个方向，让你的 AI 带着你做。">
    <div className="home-models" aria-hidden="true">{['chip', 'database', 'laptop'].map(model => <PracticePicture key={model} model={model} />)}</div>
    <ul className="landing-directions">{practiceDirections().map(({ name, note, count, href }) => {
      const [, number, unit] = /^(\d+)(.*)$/.exec(count)!;
      return <li key={href}><Link prefetch={false} href={href}><h3 data-reading-font="true">{name}</h3> <span>{note}</span> <b>{number}<span className="visually-hidden">{unit}</span></b></Link></li>;
    })}</ul>
    <PracticeNextStep places={places} guide={howToUsePath} />
  </Part>;
}

function ShelfCover({ row, titles, eager }: { row: ShelfRow; titles: CoverTitles; eager?: boolean }) {
  const edition = rowEdition(row, 'zh');
  return <BookCover book={{ id: row.id, author: edition.author, cover: edition.cover }} title={titles[row.id]?.[edition.language] ?? null} eager={eager} />;
}

/** The way to the shelf: its books side by side on one ledge. */
function Shelf({ books, titles }: { books: readonly ShelfRow[]; titles: CoverTitles }) {
  return <Part id="shelf" className="home-write" title={shelfName.zh} line="省下来的时间，有一些拿去写这些了。"
    aside={<ButtonLink as={Link} prefetch={false} size="lg" href={shelfPath}>去书架看看</ButtonLink>}>
    <ul className="home-ledge">{books.map(row => {
      const edition = rowEdition(row, 'zh');
      return <li key={row.id}><Link prefetch={false} href={edition.home} hrefLang={edition.language}>
        <span className="home-standing"><ShelfCover row={row} titles={titles} /></span>
        <h3 data-reading-font={!inHeadingFont(edition.title) || undefined}>{edition.title}</h3> <small>{shelfBookFacts(row)}</small>
      </Link></li>;
    })}</ul>
  </Part>;
}

function Updates({ books, titles }: { books: readonly ShelfRow[]; titles: CoverTitles }) {
  const picture = ({ section, href }: UpdateRow) => {
    if (section === 'practice') return <PracticePicture model={updatePicture(href.split('/')[3] ?? '')} />;
    const book = Object.values(bookCatalog).find(({ editions }) => href.startsWith(editions.zh.home)), row = books.find(({ editions }) => Object.values(editions).some(({ home }) => href.startsWith(home)));
    return book ? <ReaderBookCover book={book.id as CatalogueId} locale="zh" /> : row ? <ShelfCover row={row} titles={titles} /> : section === 'books' ? <ReaderBookCover book="work" locale="zh" /> : null;
  };
  const facts = ({ section, place, kind, detail }: UpdateRow) => [section === 'shelf' ? shelfName.zh : sectionName(section, 'zh'), ...section === 'practice' ? [] : place, kind ?? detail?.replace(/。$/, '')].filter(Boolean).join('，');
  return <Part id="updates" className="home-news" title="刚写好的" aside={<div className="landing-actions"><TextLink href={updatesPath('zh')}>{updatesName.zh} <span aria-hidden="true">›</span></TextLink></div>}>
    <ol className="landing-updates">{byDay(homeUpdates('zh')).map(({ date, rows }) => <li key={date}>
      <time dateTime={date}><b>{Number(date.slice(5, 7))}</b>月<b>{Number(date.slice(8))}</b>日</time>
      <ul>{rows.map(row => <li key={row.href}><Link prefetch={false} href={row.href}>
        <span className="home-update-picture" aria-hidden="true">{picture(row)}</span>
        <div><h3 data-reading-font="true">{row.name}</h3><small>{facts(row)}</small></div>
      </Link></li>)}</ul>
    </li>)}</ol>
  </Part>;
}

/** The Chinese front page. Accepted Figma page 1381:2, 1 January 2027. The English one keeps its earlier design in landing-page.tsx. */
export async function ChineseHome() {
  const books = await shelfItems('zh'), places = allPlaces(), shelf = homeShelf(), everyBook = homeShelf(Infinity), titles = coverTitles(everyBook);
  const group = (id: BannerGroup['id'], name: string, banners: Banner[], picture: (banner: Banner, first: boolean) => ReactNode): BannerGroup =>
    ({ id, name, banners: banners.map((banner, i) => ({ ...banner, picture: picture(banner, !i) })) });
  const groups = [
    group('read', sectionName('books', 'zh'), readBanners(), ({ id }, first) => <span className="home-banner-cover"><ReaderBookCover book={id as CatalogueId} locale="zh" eager={first} /></span>),
    group('practice', sectionName('practice', 'zh'), makeBanners(), ({ id }) => <OpeningPicture model={id} className="home-banner-model" />),
    ...shelfIsOpen ? [group('shelf', shelfName.zh, writeBanners(), ({ id }) => <span className="home-banner-cover"><ShelfCover row={shelf.find(row => row.id === id)!} titles={titles} /></span>)] : [],
  ].map(entry => entry.id === 'shelf' ? { ...entry, banners: entry.banners.map(banner => ({ ...banner, brush: inBrush(banner.id) })) } : entry);
  return <SeriesPage className={homePage()} locale="zh">
    <CoverPassage locale="zh" />
    <StructuredData data={homeData('zh')} />
    <MovedAnchor locale="zh" />
    <BookChoiceAnchor />
    <BrushFont />
    {shelfIsOpen && <ShelfTitleFont />}
    <ReaderLandingHeader locale="zh" section={null} language={localePath('en')} />
    <div className="landing-body">
      <HomeOpening groups={groups}><ContinueStrip locale="zh" books={books} practice={{ places, pictures: placePictures(places) }} /></HomeOpening>
      <LineOfTheDay lines={await dailyLineSources()} />
      <ArrivingSections>
        <Part id="read" className="home-read" title={sectionName('books', 'zh')} line="三本书，聊软件、工作和下班后的日子。"><HomeBooks items={books} /></Part>
        <Practice places={places} />
        {shelfIsOpen && <Shelf books={shelf} titles={titles} />}
        <Updates books={everyBook} titles={titles} />
      </ArrivingSections>
    </div>
  </SeriesPage>;
}
