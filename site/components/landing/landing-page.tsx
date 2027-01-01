import { localePath, type Locale } from '../../config/i18n.ts';
import { published } from '../../config/published.ts';
import { shelfIsOpen } from '../../config/shelf-open.ts';
import { sectionName } from '../../config/site-sections.ts';
import { site } from '../../config/site.ts';
import { englishPractice } from '../../config/practice-words.ts';
import { practiceEditions } from '../../content/practice.ts';
import { placePictures, practiceDirections } from '../../content/practice-directions.ts';
import { homeData } from '../../content/structured-data.ts';
import { landingPage } from '../../styled-system/recipes/landing-page.js';
import { BookChoiceAnchor } from '../book-choice-anchor.tsx';
import { ChineseHome } from '../home/chinese-home.tsx';
import { MovedAnchor } from '../moved-anchor.tsx';
import { PracticePicture } from '../practice/practice-picture.tsx';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { shelfItems } from '../shelf-items.ts';
import { CoverPassage } from '../reading/cover-passage.tsx';
import { StructuredData } from '../structured-data.tsx';
import { ArrivingSections } from './arriving-sections.tsx';
import { ContinueStrip } from './continue-strip.tsx';
import { DirectionLink } from './direction-link.tsx';
import { LandingPanel } from './landing-panel.tsx';
import { LatestUpdates } from './latest-updates.tsx';
import { PracticeNextStep } from './practice-next-step.tsx';
import { ReadingShelf } from './reading-shelf.tsx';
import { ShelfPanel } from './shelf-panel.tsx';
import { TextLink } from '../ui/text-link.tsx';

function EnglishOpening() {
  return <><h1>{site.name.en}</h1><p>On software, work, and everyday life.</p></>;
}

function EnglishPractice() {
  const edition = practiceEditions.en;
  if (edition.open) {
    const { project, paths } = edition, count = project.topics.length;
    const time = edition.roughTime(project, { start: 1, end: count });
    return <LandingPanel id="practice" title={edition.title} line={paths.length ? englishPractice.homeDirections : englishPractice.homeLine}>
      <ul className="landing-directions">{practiceDirections('en').map(direction =>
        <li key={direction.href} data-arrive=""><DirectionLink {...direction} {...paths.length ? {} : {
          model: 'web-page', name: project.name, note: englishPractice.homeProject, count: time ? englishPractice.homeFacts(count, time) : direction.count,
        }} /></li>)}</ul>
      <PracticeNextStep places={edition.allPlaces()} guide={edition.guide} locale="en" />
    </LandingPanel>;
  }
  return <LandingPanel id="practice" title={sectionName('practice', 'en')} line="No English edition yet">
    <div className="landing-pictures" data-arrive="" aria-hidden="true">{['web-page', 'layers', 'laptop'].map(model => <PracticePicture key={model} model={model} />)}</div>
    <div className="landing-actions">
      <TextLink href={published.sections.practice.home.zh} hrefLang="zh">Open in Chinese <span aria-hidden="true">›</span></TextLink>
    </div>
  </LandingPanel>;
}

/** The front page in English: the sections, one place to go on from, and what is new. Accepted Figma frame 1295:4764. */
async function EnglishHome() {
  const books = await shelfItems('en'), { open, allPlaces } = practiceEditions.en, places = allPlaces();
  return <SeriesPage className={landingPage()} locale="en">
    <CoverPassage locale="en" />
    <StructuredData data={homeData('en')} />
    <MovedAnchor locale="en" />
    <BookChoiceAnchor />
    <ReaderLandingHeader locale="en" section={null} language={localePath('zh')} />
    <div className="landing-body">
      <section className="landing-opening">
        <EnglishOpening />
        <ContinueStrip locale="en" books={books} practice={open ? { places, pictures: placePictures(places, 'en') } : undefined} />
      </section>
      <ArrivingSections>
        <LandingPanel id="read" title={sectionName('books', 'en')}><ReadingShelf items={books} /></LandingPanel>
        <EnglishPractice />
        {shelfIsOpen && <ShelfPanel />}
        <LandingPanel id="updates" title="Latest updates"><LatestUpdates /></LandingPanel>
      </ArrivingSections>
    </div>
  </SeriesPage>;
}

/** The Chinese page has a design of its own since 1 January 2027. */
export const LandingPage = ({ locale }: { locale: Locale }) => locale === 'zh' ? <ChineseHome /> : <EnglishHome />;
