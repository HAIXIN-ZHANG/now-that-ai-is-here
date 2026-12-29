import type { ReactNode } from 'react';
import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { localEntries } from '../../content/local-edition.ts';
import { chapterNumber, chapterPath } from '../../content/manifest.ts';
import { checklistChanges, practiceUpdates, type TopicMark as TopicChange } from '../../content/all-updates.ts';
import {
  levelsIn, listPath, listPlaces, overviewPrompt, practiceList, practiceProject, practiceRoot, practiceTopic, ringedTopics, roughTime,
  stagesOf, stageTime, topicPath, writtenTopics, type PracticeList, type PracticePath,
} from '../../content/practice.ts';
import { writtenTopicsOn } from '../../content/practice-directions.ts';
import { pageColumn } from '../../styled-system/recipes/page-column.js';
import { practicePage } from '../../styled-system/recipes/practice-page.js';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { monthAndDay } from '../updates/update-text.tsx';
import { BackLink } from '../ui/back-link.tsx';
import { FoldRow, Row, RowList } from '../ui/row-list.tsx';
import { CopyPrompt, KnownCount, PracticeMark, ProjectAction, StartHere } from './practice-controls.tsx';
import { SignUpPreview } from './sign-up-preview.tsx';
import { TopicMark } from './topic-mark.tsx';

export function PracticeFrame({ children, back }: { children: ReactNode; back: { href: string; label: string } }) {
  return <SeriesPage locale="zh">
    <ReaderLandingHeader locale="zh" section="practice" />
    <div className={pageColumn() + ' ' + practicePage()}>
      <BackLink href={back.href}>{back.label}</BackLink>
      {children}
    </div>
  </SeriesPage>;
}

export function PracticeProjectPage() {
  const project = practiceProject;
  const [first, ...later] = project.versions;
  const count = project.topics.length;
  const written = listPlaces(project);
  const time = roughTime(project, { start: 1, end: count });
  const chapters = project.chapters.map(id => {
    const entry = localEntries.find(item => item.id === id);
    if (!entry) throw new Error('Unknown project chapter: ' + id);
    return entry;
  });
  return <PracticeFrame back={{ href: practiceRoot, label: '动手做' }}>
    <h1>{project.name}</h1>
    <p className="practice-dek">从一个能打开的网页，做到出了错也靠得住。一共五版，停在哪一版都能用。</p>
    <section className="practice-version" aria-labelledby="version-1">
      <div>
        <p>第 1 版</p>
        <h2 id="version-1">{first.name}</h2>
        <p>{first.line}</p>
        <p>{count} 个主题，{time ?? `写好了 ${written.length} 个`}。<br />做完前 {project.stages[0].end} 个，就有一个能发给别人的网址。</p>
      </div>
      <div className="practice-version-look"><SignUpPreview locale="zh" /><small aria-hidden="true">第 1 版大概长这样</small></div>
      <div className="practice-version-action"><ProjectAction places={written.map(({ topic, ...place }) =>
        ({ ...place, position: project.topics.findIndex(item => item.id === topic) + 1 }))} /></div>
    </section>
    <section aria-labelledby="route">
      <h2 id="route">第 1 版怎么走</h2>
      <p className="practice-note"><KnownCount ids={project.topics.map(topic => topic.id)} locale="zh" />会的在右边打勾，跳过就行。</p>
      <RowList>{project.stages.map((stage, index) => {
        const total = stage.end - stage.start + 1;
        const ready = written.filter(({ topic }) => project.topics.slice(stage.start - 1, stage.end).some(item => item.id === topic)).length;
        const estimate = roughTime(project, stage);
        return <FoldRow key={stage.name} rows title={stage.name} note={stage.result + (estimate ? ' · ' + estimate : '')} open={index === 0}
          more={ready === total ? `${total} 个` : ready ? `写好 ${ready} 个` : '还没写'} empty={!ready} less="收起">
          <TopicRows list={project} start={stage.start} end={stage.end} locale="zh" />
        </FoldRow>;
      })}</RowList>
    </section>
    <section aria-labelledby="chapters">
      <h2 id="chapters">书里对应的几章</h2>
      <p className="practice-note">先读后做，先做后读，都行。</p>
      <RowList>{chapters.map(entry => <Row key={entry.id} number={chapterNumber(entry)!} title={entry.title} href={chapterPath(entry)}
        meta={<span aria-hidden="true">›</span>} />)}</RowList>
    </section>
    <section aria-labelledby="later">
      <h2 id="later">后面四版</h2>
      <p className="practice-note">第 1 版有人做完了，再写下一版。</p>
      <ol className="practice-steps practice-versions" start={2}>{later.map(version => <li key={version.name}><div>
        <h3>{version.name}</h3><small>还没写</small>
        <p>{version.line}</p>
        <p>{version.uses}</p>
      </div></li>)}</ol>
    </section>
  </PracticeFrame>;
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
  const { advice, level, paid, notWritten, knowTopic } = practiceWords[locale];
  const marked = list.topics.slice(start - 1, end).some(({ id }) => marks?.has(id)), ringed = tags && ringedTopics(list);
  return <><RowList start={start}>{list.topics.slice(start - 1, end).map((topic, index) => {
    const written = practiceTopic(topic.id), change = marks?.get(topic.id), position = start + index, first = ringed && ringed.has(topic.id);
    const time = written?.time ?? notWritten;
    return <Row key={topic.id} number={first ? <span className="practice-ring">{position}</span> : position} title={topic.title} note={topic.paid && paid[topic.paid]}
      mark={(first || change) && <>{first && <span className="visually-hidden">（{advice.first}）</span>}{change && <TopicMark kind={change.kind} until={markedUntil(change.date)} />}</>}
      meta={tags ? `${level[topic.level]} · ${time}` : time} href={written ? topicPath(list, topic.id) : undefined}
      end={<PracticeMark kind="known" id={topic.id} label={knowTopic(topic.title)} />} />;
  })}</RowList>{marked && <script dangerouslySetInnerHTML={{ __html: showFreshMarks }} />}</>;
}

export function PracticePathPage({ path }: { path: PracticePath }) {
  const lists = path.lists.map(practiceList);
  const ids = lists.flatMap(list => list.topics.map(topic => topic.id));
  const open = writtenTopicsOn(path.slug);
  return <PracticeFrame back={{ href: practiceRoot, label: '动手做' }}>
    <h1>{path.name}</h1>
    <p className="practice-dek">{path.note}。</p>
    <p className="practice-note">{lists.length} 份清单，{ids.length} 个主题{open < ids.length && `，写好了 ${open} 个`}。<KnownCount ids={ids} locale="zh" />会的跳过，不用全做。</p>
    {path.overview && <section aria-labelledby="overview">
      <h2 id="overview">先看全貌</h2>
      <p className="practice-note">贴给 AI，聊 20–30 分钟，先知道这些东西怎么连在一起。</p>
      <div className="practice-links"><CopyPrompt source={{ text: overviewPrompt(path) }} locale="zh">复制全貌 prompt</CopyPrompt></div>
    </section>}
    <StartHere places={lists.flatMap(listPlaces)} />
    {stagesOf(path, '顺序').map(stage => <section key={stage.start} aria-labelledby={'stage-' + stage.start}>
      <h2 id={'stage-' + stage.start}>{stage.name}</h2>
      <RowList start={stage.start}>{lists.slice(stage.start - 1, stage.end).map((list, index) => {
        const written = writtenTopics(list);
        return <Row key={list.slug} number={stage.start + index} title={list.name} href={listPath(list.slug)}
          meta={written === list.topics.length ? <>{written} 个主题<KnownCount inline ids={list.topics.map(topic => topic.id)} locale="zh" /></>
            : written ? `写好 ${written} 个` : '还没写'} />;
      })}</RowList>
    </section>)}
  </PracticeFrame>;
}

export function PracticeListPage({ list, locale }: { list: PracticeList; locale: PracticeLocale }) {
  const { last, marks } = checklistChanges(list), { section, list: words } = practiceWords[locale];
  return <PracticeFrame back={{ href: practiceRoot, label: section }}>
    <h1>{list.name}</h1>
    {list.overview && <>
      <p className="practice-dek">{list.overview.line}</p>
      <div className="practice-links"><CopyPrompt source={{ text: overviewPrompt(list) }} locale={locale}>{words.overview}</CopyPrompt></div>
    </>}
    <p className="practice-note">{words.count(list.topics.length, ringedTopics(list).size > 0)}<KnownCount ids={list.topics.map(topic => topic.id)} locale={locale} />{words.tick}</p>
    <p className="practice-note practice-changed">{words.joinLevels(levelsIn(list).map(level => words.levels[level]))}</p>
    {last && <LastChange day={last} locale={locale} />}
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
