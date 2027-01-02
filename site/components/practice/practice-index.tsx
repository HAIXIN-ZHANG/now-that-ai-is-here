import Link from 'next/link';
import { englishPractice, practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { sectionName } from '../../config/site-sections.ts';
import { updatesName, updatesPath } from '../../config/updates-address.ts';
import { practiceUpdates } from '../../content/all-updates.ts';
import { footerLanguage, practiceEditions, practicePair, type PracticeList, type PracticePlace } from '../../content/practice.ts';
import { projectChapters } from './practice-pages.tsx';
import { directionLinks, placePictures } from '../../content/practice-directions.ts';
import { practiceIndex } from '../../styled-system/recipes/practice-index.js';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { TextLink } from '../ui/text-link.tsx';
import { monthAndDay, UpdateChange } from '../updates/update-text.tsx';
import { FieldTabs } from './field-tabs.tsx';
import { OpenDoorstep, OpenProject, ResumePractice } from './practice-controls.tsx';
import { OpeningPicture } from './opening-picture.tsx';
import { SignUpCard } from './sign-up-card.tsx';
import { SignUpPreview } from './sign-up-preview.tsx';

type InLocale = { locale: PracticeLocale };

/** One small thing to do before choosing anything: a card that goes wrong in front of the reader, and the topic that mends it. */
function Doorstep({ list, places, locale }: { list: PracticeList; places: PracticePlace[] } & InLocale) {
  const { topic: practiceTopic, topicPath } = practiceEditions[locale], { front: { doorstep: words }, topic: { doorstepFacts } } = practiceWords[locale];
  const topic = practiceTopic(list.topics[0]!.id);
  if (!topic) return null;
  return <section className="practice-doorstep" aria-labelledby="doorstep">
    <div>
      <h2 id="doorstep">{topic.name}</h2>
      <p>{topic.line}{words.invitation}</p>
    </div>
    <SignUpCard locale={locale} />
    <div>
      <small>{topic.time} · {doorstepFacts}</small>
      <OpenDoorstep topic={topic.id} href={topicPath(list, topic.id)} places={places}>{words.start}</OpenDoorstep>
    </div>
  </section>;
}

function StartingPoints({ places, locale }: { places: PracticePlace[] } & InLocale) {
  const words = practiceWords[locale].front;
  const { project, lists, paths, listPath, roughTime, doorstep } = practiceEditions[locale];
  const { slug, versions } = project;
  const gaps = ['git-and-github', 'sql-and-postgres', 'debugging'].flatMap(id => lists.filter(list => list.slug === id));
  const jobHunting = paths.find(path => path.slug === 'job-hunting');
  if (locale === 'en' && !lists.length) {
    const time = roughTime(project, { start: 1, end: project.topics.length });
    return <section className="practice-choices practice-single" aria-labelledby="project">
      <div className="practice-start">
        <div>
          <h2 id="project">{englishPractice.build}</h2>
          <p>{englishPractice.buildLine}</p>
          {time && <p>{englishPractice.buildTime(time)}</p>}
          <OpenProject list={slug} first={versions[0]!.number} href={listPath(slug)} places={places} locale={locale} />
        </div>
        <SignUpPreview locale={locale} />
      </div>
    </section>;
  }
  return <section aria-labelledby="where">
    <h2 id="where">{words.where}</h2>
    <div className="practice-choices" data-even={doorstep && true}>
      <div className="practice-start">
        <div>
          <h3>{words.fromZero}</h3>
          <p>{words.fromZeroLine}</p>
          {locale === 'zh' && <ol className="practice-track">{versions.map(({ name, number }, index) =>
            <li key={name} style={number === index + 1 ? undefined : { counterReset: 'version ' + (number - 1) }}>{name}</li>)}</ol>}
          {doorstep ? <TextLink href={listPath(slug)}>{words.openProject}</TextLink>
            : <OpenProject list={slug} first={versions[0]!.number} href={listPath(slug)} places={places} locale={locale} />}
        </div>
        {!doorstep && <SignUpPreview locale={locale} />}
      </div>
      <div className="practice-gap">
        <h3>{words.fillGap}</h3>
        <p>{words.fillGapLine(gaps.some(list => list.slug === 'sql-and-postgres'))}</p>
        {gaps.length > 0 && <ul className="practice-topics">{gaps.map(list =>
          <li key={list.slug}><TextLink href={listPath(list.slug)}>{list.name}</TextLink></li>)}</ul>}
        <TextLink href="#fields">{words.pickOne} <span aria-hidden="true">›</span></TextLink>
      </div>
    </div>
    {jobHunting && <p className="practice-later">{words.jobHunting} <TextLink href={listPath(jobHunting.slug)}>{jobHunting.name} <span aria-hidden="true">›</span></TextLink></p>}
  </section>;
}

/** The lists of a field, each with the line that its own page opens with. */
function FieldLists({ lists, locale }: { lists: PracticeList[] } & InLocale) {
  const { listState, listPath, topicPath, topic: practiceTopic, writtenTopics } = practiceEditions[locale], { notWritten, topics } = practiceWords[locale];
  return <ul className="practice-field-lists">{lists.map(list => {
    const empty = listState(list) === 'empty', door = list.leadsTo ? practiceTopic(list.topics[0]!.id) : null;
    const words = <><strong>{list.name}</strong>{' '}<small>{empty ? notWritten : topics(writtenTopics(list))}</small>{' '}{(list.overview ?? door) && <span>{(list.overview ?? door)!.line}</span>}</>;
    return <li key={list.slug}>{empty ? <div>{words}</div> : <Link prefetch={false} href={door ? topicPath(list, door.id) : listPath(list.slug)}>{words}</Link>}</li>;
  })}</ul>;
}

function NewestUpdates({ locale }: InLocale) {
  const words = practiceWords[locale].front;
  return <section aria-labelledby="updates">
    <h2 id="updates">{words.updates}</h2>
    <ul className="practice-updates">{practiceUpdates().map(row => <li key={row.date + row.href}><Link prefetch={false} href={row.href}>
      <strong>{row.name}</strong>{' '}
      <span className="update-change"><UpdateChange row={row} /></span>{' '}
      <time dateTime={row.date}>{monthAndDay(row.date, locale)}</time>
    </Link></li>)}</ul>
    <TextLink href={updatesPath(locale, 'practice')}>{words.allUpdates(sectionName('practice', locale), updatesName[locale])} <span aria-hidden="true">›</span></TextLink>
  </section>;
}

/** Before the directions open, each stage goes straight to its first topic. */
function ProjectStages() {
  const { project, topicPath } = practiceEditions.en;
  return <section aria-labelledby="stages">
    <h2 id="stages">{englishPractice.stages}</h2>
    <ol className="practice-front-stages">{project.stages.map(({ name, start, end, result }, i) =>
      <li key={name}><Link prefetch={false} href={topicPath(project, project.topics[start - 1].id)}>
        <span aria-hidden="true">{i + 1}</span>
        <strong>{name}</strong>
        <small>{result}</small>
        <span>{practiceWords.en.topics(end - start + 1)} <span aria-hidden="true">›</span></span>
      </Link></li>)}</ol>
  </section>;
}

function RelatedChapters() {
  return <section aria-labelledby="chapters">
    <h2 id="chapters">{practiceWords.en.project.chapters}</h2>
    <ul className="practice-front-chapters">{projectChapters('en').map(({ id, title, href, number }) =>
      <li key={id}><Link prefetch={false} href={href}>
        <small>{englishPractice.chapterPlace(number)}</small>
        <strong>{title}</strong>
        <span><span>{englishPractice.readChapter} </span><span aria-hidden="true">›</span></span>
      </Link></li>)}</ul>
  </section>;
}

/** Accepted Chinese frames 1284:4394, 1284:4746 and 1284:4959, and English A–C on page 25. */
export function PracticeIndex({ locale }: InLocale) {
  const words = practiceWords[locale].front;
  const { root, allPlaces, fields, lists: practiceLists, writtenTopics, guide, doorstep, moreInChinese } = practiceEditions[locale];
  const places = allPlaces(), directions = directionLinks(locale);
  const frontDoor = locale === 'en' && !directions.length;
  return <SeriesPage className={practiceIndex()} locale={locale} language={footerLanguage(locale, root)}>
    <ReaderLandingHeader locale={locale} language={practicePair(locale, root)} section="practice" entrance />
    <div className="practice-body">
      <div className="practice-opening">
        <div>
          <h1>{words.title}</h1>
          <p>{words.lead}</p>
          <TextLink href={guide}>{words.howToUse}</TextLink>
        </div>
        <ResumePractice places={places} pictures={placePictures(places, locale)} locale={locale} />
      </div>
      {doorstep && <Doorstep list={doorstep} places={places} locale={locale} />}
      <StartingPoints places={places} locale={locale} />
      {frontDoor ? <ProjectStages /> : <section aria-labelledby="directions">
        <h2 id="directions">{words.hasDirection}</h2>
        <ul className="practice-directions">{directions.map(({ model, name, links }) => <li key={name}>
          <OpeningPicture model={model} className="opening-picture" />
          <h3>{name}</h3>
          <p>{links.map(({ href, label }) => <TextLink key={href} href={href} label={`${name} · ${label}`}>{label}</TextLink>)}</p>
        </li>)}</ul>
      </section>}
      {fields.length > 0 && <section aria-labelledby="fields">
        <h2 id="fields">{words.onlyOne}</h2>
        <FieldTabs label={words.onlyOne} fields={fields.map(name => {
          const lists = practiceLists.filter(list => list.field === name);
          return { name, lists: lists.length, facts: words.fieldFacts(lists.length, lists.reduce((sum, list) => sum + writtenTopics(list), 0)), content: <FieldLists lists={lists} locale={locale} /> };
        })} />
      </section>}
      {frontDoor && <RelatedChapters />}
      {locale === 'zh' && <NewestUpdates locale={locale} />}
      <p className="practice-notes">{words.costs}</p>
      {moreInChinese && <TextLink href={practiceEditions.zh.root + '#fields'} hrefLang="zh-CN">{englishPractice.inChinese} <span aria-hidden="true">›</span></TextLink>}
    </div>
  </SeriesPage>;
}
