import Link from 'next/link';
import { localePath, type Locale } from '../../config/i18n.ts';
import { published } from '../../config/published.ts';
import { shelfIsOpen } from '../../config/shelf-open.ts';
import { shelfName } from '../../config/shelf-section.ts';
import { sectionName } from '../../config/sections.ts';
import { site } from '../../config/site.ts';
import { allPlaces, howToUsePath } from '../../content/practice.ts';
import { listPicture, practiceDirections } from '../../content/practice-directions.ts';
import { homeData } from '../../content/structured-data.ts';
import { landingPage } from '../../styled-system/recipes/landing-page.js';
import { BookChoiceAnchor } from '../book-choice-anchor.tsx';
import { MovedAnchor } from '../moved-anchor.tsx';
import { PracticePicture } from '../practice/practice-picture.tsx';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { shelfItems } from '../shelf-items.ts';
import { StructuredData } from '../structured-data.tsx';
import { ArrivingSections } from './arriving-sections.tsx';
import { ContinueStrip } from './continue-strip.tsx';
import { DirectionLink } from './direction-link.tsx';
import { LandingPanel } from './landing-panel.tsx';
import { LatestUpdates } from './latest-updates.tsx';
import { PracticeNextStep } from './practice-next-step.tsx';
import { ReadingShelf } from './reading-shelf.tsx';
import { ShelfPanel } from './shelf-panel.tsx';

function ChineseOpening() {
  return <h1><span>既然 AI 已经来了，</span><span><a href="#read">慢慢读</a>，<a href="#practice">动手做</a>{shelfIsOpen && <>，<a href="#shelf">{shelfName.zh}</a></>}。</span></h1>;
}
function EnglishOpening() {
  return <><h1>{site.name.en}</h1><p>On software, work, and everyday life.</p></>;
}

function ChinesePractice({ places }: { places: ReturnType<typeof allPlaces> }) {
  return <LandingPanel id="practice" title="动手做" line={<><span>挑一个方向，</span><span>让你的 AI 带着你做。</span></>}>
    <ul className="landing-directions">{practiceDirections().map(direction =>
      <li key={direction.href} data-arrive=""><DirectionLink {...direction} /></li>)}</ul>
    <PracticeNextStep places={places} guide={howToUsePath} />
  </LandingPanel>;
}
function EnglishPractice() {
  return <LandingPanel id="practice" title={sectionName('practice', 'en')} line="No English edition yet">
    <div className="landing-pictures" data-arrive="" aria-hidden="true">{['web-page', 'layers', 'laptop'].map(model => <PracticePicture key={model} model={model} />)}</div>
    <div className="landing-actions">
      <Link prefetch={false} className="landing-more" href={published.sections.practice.home.zh} hrefLang="zh">Open in Chinese <span aria-hidden="true">›</span></Link>
    </div>
  </LandingPanel>;
}

/** The front page in either language: the sections, one place to go on from, and what is new. Accepted Figma frames 1282:662 and 1295:4764. */
export async function LandingPage({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const books = await shelfItems(locale), places = zh ? allPlaces() : [];
  const pictures = Object.fromEntries(places.map(({ list }) => [list, listPicture(list)]));
  return <SeriesPage className={landingPage()} locale={locale}>
    <StructuredData data={homeData(locale)} />
    <MovedAnchor locale={locale} />
    <BookChoiceAnchor />
    <ReaderLandingHeader locale={locale} shelf language={localePath(zh ? 'en' : 'zh')} />
    <div className="landing-body">
      <section className="landing-opening">
        {zh ? <ChineseOpening /> : <EnglishOpening />}
        <ContinueStrip locale={locale} books={books} practice={zh ? { places, pictures } : undefined} />
      </section>
      <ArrivingSections>
        <LandingPanel id="read" title={sectionName('books', locale)} line={zh && <><span>三本书，</span><span>聊软件、工作和下班后的日子。</span></>}>
          <ReadingShelf items={books} locale={locale} />
        </LandingPanel>
        {zh ? <ChinesePractice places={places} /> : <EnglishPractice />}
        {shelfIsOpen && <ShelfPanel locale={locale} />}
        <LandingPanel id="updates" title={zh ? '最近更新' : 'Latest update'} line={zh && '新写的、改过的，都记在这里。'}>
          <LatestUpdates locale={locale} />
        </LandingPanel>
      </ArrivingSections>
    </div>
  </SeriesPage>;
}
