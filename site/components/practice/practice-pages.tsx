import type { ReactNode } from 'react';
import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { revisedEnglish } from '../../content/english-edition.ts';
import { localEntries } from '../../content/local-edition.ts';
import { chapterNumber, chapterPath } from '../../content/manifest.ts';
import { checklistChanges, practiceUpdates, type TopicMark as TopicChange } from '../../content/all-updates.ts';
import {
  footerLanguage, levelsIn, overviewPrompt as chineseOverview, practiceEditions, practicePair, ringedTopics, stagesOf, type PracticeList, type PracticePath,
  type PracticeProject, type ProjectVersion as Version,
} from '../../content/practice.ts';
import { writtenTopicsOn } from '../../content/practice-directions.ts';
import { pageColumn } from '../../styled-system/recipes/page-column.js';
import { practicePage } from '../../styled-system/recipes/practice-page.js';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { monthAndDay } from '../updates/update-text.tsx';
import { BackLink } from '../ui/back-link.tsx';
import { FoldRow, Row, RowList } from '../ui/row-list.tsx';
import { CopyPrompt, KnownCount, KnownProgress, PracticeMark, ProjectAction, StartHere } from './practice-controls.tsx';
import { SignUpPreview } from './sign-up-preview.tsx';
import { TopicMark } from './topic-mark.tsx';

export function PracticeFrame({ children, back, locale = 'zh', route }: { children: ReactNode; locale?: PracticeLocale; route: string; back: { href: string; label: string } }) {
  return <SeriesPage locale={locale} language={footerLanguage(locale, route)}>
    <ReaderLandingHeader locale={locale} language={practicePair(locale, route)} section="practice" />
    <div className={pageColumn() + ' ' + practicePage()}>
      <BackLink href={back.href}>{back.label}</BackLink>
      {children}
    </div>
  </SeriesPage>;
}

export function projectChapters(locale: PracticeLocale) {
  return practiceEditions[locale].project.chapters.map(id => {
    const entry = localEntries.find(item => item.id === id);
    if (!entry) throw new Error('Unknown project chapter: ' + id);
    const edition = locale === 'en' ? revisedEnglish(id) : entry;
    if (!edition) throw new Error('Missing English project chapter: ' + id);
    return { id, number: chapterNumber(entry)!, title: edition.title, href: chapterPath({ ...entry, slug: edition.slug }, locale) };
  });
}

export function PracticeProjectPage({ locale = 'zh' }: { locale?: PracticeLocale } = {}) {
  const { project, root, listPath } = practiceEditions[locale];
  const { project: words, whereAndCost, section } = practiceWords[locale];
  const started = project.versions.filter(({ stages }) => stages), later = project.versions.filter(({ stages }) => !stages);
  return <PracticeFrame locale={locale} route={listPath(project.slug)} back={{ href: root, label: section }}>
    <h1>{project.name}</h1>
    <p className="practice-dek">{words.dek}</p>
    {whereAndCost && <p className="practice-note">{whereAndCost}</p>}
    {started.map(version => <ProjectVersion key={version.name} version={version} stages={version.stages!} locale={locale} />)}
    <section aria-labelledby="chapters">
      <h2 id="chapters">{words.chapters}</h2>
      <p className="practice-note">{words.chaptersLine}</p>
      <RowList>{projectChapters(locale).map(({ id, number, title, href }) => <Row key={id} number={number} title={title} href={href}
        meta={<span aria-hidden="true">›</span>} />)}</RowList>
    </section>
    {later.length > 0 && <section aria-labelledby="later">
      <h2 id="later">后面{'零一两三四'[later.length]}版</h2>
      <ol className="practice-steps practice-versions" start={later[0]!.number} style={{ counterReset: 'step ' + (later[0]!.number - 1) }}>{later.map(version => <li key={version.name}><div>
        <h3>{version.name}</h3><small>还没写</small>
        <p>{version.line}</p>
        <p>{version.uses}</p>
      </div></li>)}</ol>
    </section>}
  </PracticeFrame>;
}

/** One written version: what it makes, where to go on, and its stages. Version 1 also has a picture of its page. */
function ProjectVersion({ version, stages, locale }: { version: Version; stages: PracticeProject['stages']; locale: PracticeLocale }) {
  const { project, places, roughTime } = practiceEditions[locale];
  const { project: words, notWritten, someWritten, topics } = practiceWords[locale];
  const { number } = version, start = stages[0]!.start, end = stages.at(-1)!.end, count = end - start + 1, ids = project.topics.slice(start - 1, end).map(({ id }) => id);
  const written = places(project).filter(({ topic }) => ids.includes(topic));
  const time = roughTime(project, { start, end }), heading = 'version-' + number, route = number === 1 ? 'route' : 'route-' + number;
  return <>
    <section className="practice-version" aria-labelledby={heading}>
      <div>
        <p>{words.version(number)}</p>
        <h2 id={heading}>{version.name}</h2>
        <p>{version.line}</p>
        <p>{words.facts(count, time ?? someWritten(written.length), version.uses)}<br />{version.note ?? words.firstAddress(stages[0]!.end)}</p>
      </div>
      {number === 1 && <div className="practice-version-look"><SignUpPreview locale={locale} /><small aria-hidden="true">{words.look}</small></div>}
      <div className="practice-version-action"><ProjectAction locale={locale} places={written.map(({ topic, ...place }) =>
        ({ ...place, position: start + ids.indexOf(topic) }))} /></div>
    </section>
    <section aria-labelledby={route}>
      <h2 id={route}>{words.route(number)}</h2>
      <p className="practice-note"><KnownCount project ids={ids} locale={locale} /></p>
      <RowList>{stages.map((stage, index) => {
        const total = stage.end - stage.start + 1;
        const ready = written.filter(({ topic }) => project.topics.slice(stage.start - 1, stage.end).some(item => item.id === topic)).length;
        const estimate = roughTime(project, stage);
        return <FoldRow key={stage.name} rows title={stage.name} note={stage.result + (estimate ? ' · ' + estimate : '')} open={index === 0}
          more={ready === total ? topics(total) : ready ? someWritten(ready) : notWritten} empty={!ready} less={words.less}>
          <TopicRows list={project} start={stage.start} end={stage.end} locale={locale} />
        </FoldRow>;
      })}</RowList>
    </section>
  </>;
}

// A mark lasts two weeks from the start of the release day. Every log uses Perth's days, UTC+8 all year.
const markedUntil = (day: string) => Date.parse(day + 'T00:00:00+08:00') + 14 * 24 * 60 * 60 * 1000;
// Before the rows are drawn. TopicMark does the same for a reader who comes from another page of the site.
const showFreshMarks = 'for(const mark of document.currentScript.previousElementSibling.querySelectorAll("[data-until]"))if(Date.now()<Number(mark.dataset.until))mark.hidden=false';

/** The day of the last change. The year appears once it is not the year of the newest change anywhere. */
function LastChange({ day, locale }: { day: string; locale: PracticeLocale }) {
  const [{ date: newest }] = practiceUpdates(), year = day.slice(0, 4), words = practiceWords[locale].list;
  return <p className="practice-note practice-changed">{words.lastChange}<time dateTime={day}>{newest.startsWith(year) ? '' : words.year(year)}{monthAndDay(day, locale)}</time>{words.lastChangeEnd}</p>;
}

/** One row for each topic, with its tick. A topic without a prompt yet still shows its name. A checklist adds its two tags: a ring for what to do first, and the level. */
function TopicRows({ list, start, end, marks, tags, locale }: {
  list: PracticeList; start: number; end: number; marks?: ReadonlyMap<string, TopicChange>; tags?: boolean; locale: PracticeLocale;
}) {
  const { topic: practiceTopic, topicPath } = practiceEditions[locale];
  const { ringMark, level, paid, notWritten, knowTopic } = practiceWords[locale];
  const marked = list.topics.slice(start - 1, end).some(({ id }) => marks?.has(id)), ringed = tags && ringedTopics(list);
  return <><RowList start={start}>{list.topics.slice(start - 1, end).map((topic, index) => {
    const written = practiceTopic(topic.id), change = marks?.get(topic.id), position = start + index, first = ringed && ringed.has(topic.id);
    const time = written?.time ?? notWritten;
    return <Row key={topic.id} number={first ? <span className="practice-ring">{position}</span> : position} title={topic.title} note={topic.paid && paid[topic.paid]}
      mark={(first || change) && <>{first && <span className="visually-hidden">{ringMark}</span>}{change && <TopicMark locale={locale} kind={change.kind} until={markedUntil(change.date)} />}</>}
      meta={tags ? `${level[topic.level]} · ${time}` : time} href={written ? topicPath(list, topic.id) : undefined}
      end={<PracticeMark kind="known" id={topic.id} label={knowTopic(topic.title)} />} />;
  })}</RowList>{marked && <script dangerouslySetInnerHTML={{ __html: showFreshMarks }} />}</>;
}

export function PracticePathPage({ path, locale = 'zh' }: { path: PracticePath; locale?: PracticeLocale }) {
  const { root, listPath, list: practiceList, overviewPrompt, places, writtenTopics } = practiceEditions[locale];
  const { path: words, section, notWritten, someWritten } = practiceWords[locale];
  const prompt = locale === 'zh' && path.overview ? chineseOverview(path) : overviewPrompt(path);
  const lists = path.lists.map(practiceList);
  const ids = lists.flatMap(list => list.topics.map(topic => topic.id));
  const open = writtenTopicsOn(path.slug, locale);
  return <PracticeFrame locale={locale} route={listPath(path.slug)} back={{ href: root, label: section }}>
    <h1>{path.name}</h1>
    <p className="practice-dek">{words.dek(path.note)}</p>
    <p className="practice-note">{words.count(lists.length, ids.length, open)}<KnownCount ids={ids} locale={locale} />{words.skip}</p>
    {prompt && <section aria-labelledby="overview">
      <h2 id="overview">{words.overview}</h2>
      <p className="practice-note">{words.overviewLine}</p>
      <div className="practice-links"><CopyPrompt source={{ text: prompt }} locale={locale}>{words.copyOverview}</CopyPrompt></div>
    </section>}
    <StartHere locale={locale} places={lists.flatMap(places)} />
    {stagesOf(path, words.order).map(stage => <section key={stage.start} aria-labelledby={'stage-' + stage.start}>
      <h2 id={'stage-' + stage.start}>{stage.name}</h2>
      <RowList start={stage.start}>{lists.slice(stage.start - 1, stage.end).map((list, index) => {
        const written = writtenTopics(list);
        return <Row key={list.slug} number={stage.start + index} title={list.name} href={listPath(list.slug)}
          meta={written === list.topics.length ? <>{words.listTopics(written)}<KnownCount inline ids={list.topics.map(topic => topic.id)} locale={locale} /></>
            : written ? someWritten(written) : notWritten} />;
      })}</RowList>
    </section>)}
  </PracticeFrame>;
}

export function PracticeListPage({ list, locale }: { list: PracticeList; locale: PracticeLocale }) {
  const { root, listPath, stageTime, overviewPrompt } = practiceEditions[locale];
  const { section, list: words, whereAndCost } = practiceWords[locale];
  const { last, marks } = locale === 'zh' ? checklistChanges(list) : { last: undefined, marks: undefined };
  const prompt = locale === 'zh' && list.overview ? chineseOverview(list) : overviewPrompt(list);
  return <PracticeFrame locale={locale} route={listPath(list.slug)} back={{ href: root, label: section }}>
    <h1>{list.name}</h1>
    {list.overview && <p className="practice-dek">{list.overview.line}</p>}
    {whereAndCost && <p className="practice-note">{whereAndCost}</p>}
    {prompt && <div className="practice-links"><CopyPrompt source={{ text: prompt }} locale={locale}>{words.overview}</CopyPrompt></div>}
    <p className="practice-note">{words.count(list.topics.length, ringedTopics(list).size > 0)}{words.tick}</p>
    <p className="practice-note practice-changed">{words.joinLevels(levelsIn(list).map(level => words.levels[level]))}</p>
    {last && <LastChange day={last} locale={locale} />}
    <KnownProgress ids={list.topics.map(topic => topic.id)} locale={locale} />
    {stagesOf(list).map(stage => {
      const rows = <TopicRows list={list} start={stage.start} end={stage.end} marks={marks} tags locale={locale} />;
      if (!stage.name) return <div key={stage.start} className="practice-stage">{rows}</div>;
      return <section key={stage.start} aria-labelledby={'stage-' + stage.start}>
        <div className="practice-stage-heading">
          <h2 id={'stage-' + stage.start}>{stage.name}</h2>
          <small>{words.stage(stage.end - stage.start + 1, stageTime(list, stage))}</small>
        </div>
        {rows}
      </section>;
    })}
  </PracticeFrame>;
}
