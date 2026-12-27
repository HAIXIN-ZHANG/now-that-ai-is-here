import { getMessages, localePath } from '../../config/i18n.ts';
import { shelfIsOpen } from '../../config/shelf-open.ts';
import { shelfName } from '../../config/shelf-section.ts';
import { allPlaces, howToUsePath } from '../../content/practice.ts';
import { practiceDirections } from '../../content/practice-directions.ts';
import { homeData } from '../../content/structured-data.ts';
import { landingPage } from '../../styled-system/recipes/landing-page.js';
import { BookChoiceAnchor } from '../book-choice-anchor.tsx';
import { MovedAnchor } from '../moved-anchor.tsx';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { LatestReading } from '../reading/shelf-cards.tsx';
import { SeriesPage } from '../series-page.tsx';
import { shelfItems } from '../shelf-items.ts';
import { StructuredData } from '../structured-data.tsx';
import { ArrivingSections } from './arriving-sections.tsx';
import { DirectionLink } from './direction-link.tsx';
import { LandingPanel } from './landing-panel.tsx';
import { LatestUpdates } from './latest-updates.tsx';
import { PracticeNextStep } from './practice-next-step.tsx';
import { ReadingShelf } from './reading-shelf.tsx';
import { ShelfPanel } from './shelf-panel.tsx';

/** The Chinese front page: read slowly, or make something. Accepted Figma section 1224:1016, launch state N5-03. */
export async function LandingPage() {
  const books = await shelfItems('zh');
  return <SeriesPage className={landingPage()} locale="zh" besideShelf={shelfIsOpen}>
    <StructuredData data={homeData('zh')} />
    <MovedAnchor locale="zh" />
    <BookChoiceAnchor />
    <ReaderLandingHeader locale="zh" shelf language={{ href: localePath('en'), label: getMessages('zh').switchLabel }} />
    <div className="landing-body">
      <section className="landing-opening">
        <h1><span>既然 AI 已经来了，</span><span><a href="#read">慢慢读</a>，<a href="#practice">动手做</a>{shelfIsOpen && <>，<a href="#shelf">{shelfName.zh}</a></>}。</span></h1>
        <LatestReading items={books} locale="zh" />
      </section>
      <ArrivingSections>
        <LandingPanel id="read" title="慢慢读" line={<><span>三本书，</span><span>聊软件、工作和下班后的日子。</span></>}>
          <ReadingShelf items={books} />
        </LandingPanel>
        <LandingPanel id="practice" title="动手做" line={<><span>挑一个方向，</span><span>让你的 AI 带着你做。</span></>}>
          <ul className="landing-directions">{practiceDirections().map(direction =>
            <li key={direction.href} data-arrive=""><DirectionLink {...direction} /></li>)}</ul>
          <PracticeNextStep places={allPlaces()} guide={howToUsePath} />
        </LandingPanel>
        {shelfIsOpen && <ShelfPanel />}
        <LandingPanel id="updates" title="最近更新" line="书还在改。改了哪一句，都记在这里。">
          <LatestUpdates />
        </LandingPanel>
      </ArrivingSections>
    </div>
  </SeriesPage>;
}
