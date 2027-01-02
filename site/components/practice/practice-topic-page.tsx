import Link from 'next/link';
import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { site } from '../../config/site.ts';
import {
  footerLanguage, practiceEditions, practicePair, promptPreview, ringedTopics, stagesOf, topicParts,
  type PracticeList, type PracticeTopic,
} from '../../content/practice.ts';
import { pageColumn } from '../../styled-system/recipes/page-column.js';
import { practiceTopic as topicRecipe } from '../../styled-system/recipes/practice-topic.js';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { BackLink } from '../ui/back-link.tsx';
import { TextLink } from '../ui/text-link.tsx';
import { CopyLine, KnownMark, NextTopic, PracticeMark } from './practice-controls.tsx';
import { TopicContents, TopicJump, TopicPrompt } from './topic-controls.tsx';
import { TopicText, withCode } from './topic-text.tsx';

type InLocale = { locale: PracticeLocale };
type Props = { list: PracticeList; topic: PracticeTopic } & InLocale;

/** A line that breaks after its punctuation before it breaks inside a phrase. */
const Phrases = ({ children, after }: { children: string; after: RegExp }) => children.split(after).map(part => <span key={part}>{part}</span>);

/** The headings of the text, then the three parts that every topic has. */
function OnThisPage({ topic, className, locale }: { topic: PracticeTopic; className: string } & InLocale) {
  const words = practiceWords[locale].topic;
  const parts = [[topicParts.work, words.work], [topicParts.help, words.help], [topicParts.finished, words.finished]];
  return <nav className={className} aria-label={words.onThisPage}>
    <p className="topic-list-head">{words.onThisPage}</p>
    {topic.text && <ul>{topic.text.headings.map(({ id, title }) => <li key={id}><a href={'#' + encodeURIComponent(id)}>{title}</a></li>)}</ul>}
    <ul className="topic-list-parts">{parts.map(([id, name]) => <li key={id}><a href={'#' + id}>{name}</a></li>)}</ul>
  </nav>;
}

/** The ring, the current row and the tick at the end each stand alone, by sight and when they are read out. */
function Contents({ list, current, locale }: { list: PracticeList; current: number } & InLocale) {
  const { topic: practiceTopic, topicPath } = practiceEditions[locale];
  const { ringMark, topic: words } = practiceWords[locale], ringed = ringedTopics(list);
  return <nav aria-label={words.contentsOf(list.name)}>
    <p className="topic-list-head"><span>{list.name}</span> <small>{current + 1} / {list.topics.length}</small></p>
    {ringed.size > 0 && <p className="topic-ring-note"><span className="practice-ring" aria-hidden="true" />{words.ringed}</p>}
    {stagesOf(list).map(stage => <div key={stage.start}>
      {stage.name && <p className="topic-stage">{stage.name}</p>}
      <ol start={stage.start}>{list.topics.slice(stage.start - 1, stage.end).map(({ id, title }, index) => {
        const position = stage.start - 1 + index, first = ringed.has(id);
        const row = <><span className={first ? 'practice-ring' : 'topic-number'} aria-hidden="true">{position + 1}</span>
          <span>{title}{first && <span className="visually-hidden">{ringMark}</span>}</span><KnownMark id={id} locale={locale} /></>;
        return <li key={id}>{practiceTopic(id)
          ? <Link prefetch={false} href={topicPath(list, id)} aria-current={position === current ? 'page' : undefined}>{row}</Link>
          : <div>{row}</div>}</li>;
      })}</ol>
    </div>)}
  </nav>;
}

/** The dark panel: what the topic needs, what it costs, the steps and the prompt, in this order. */
function Work({ list, topic, locale }: Props) {
  const { folderLine, placeId } = practiceEditions[locale];
  const words = practiceWords[locale].topic;
  return <section id={topicParts.work} className="topic-work" aria-labelledby="work-title">
    <h2 id="work-title">{words.work}</h2>
    <p className="topic-line">{locale === 'zh' ? <Phrases after={/(?<=。)/}>{words.workLine}</Phrases> : words.workLine}</p>
    <dl className="topic-facts">
      <div><dt>{words.need}</dt><dd>{withCode(words.needed(topic.need))}</dd></div>
      <div><dt>{words.out}</dt><dd>{withCode(topic.out)}</dd></div>
      {topic.where && <div><dt>{words.folder}</dt><dd>{withCode(folderLine(topic.where))}</dd></div>}
      <div><dt>{words.cost}</dt><dd>{words.costLine}</dd></div>
    </dl>
    {topic.paid && <section className="practice-cost" aria-labelledby="cost">
      <h3 id="cost"><span aria-hidden="true">!</span>{words.paidHeading}</h3>
      <ul>{words.paidLines[topic.paid].map(line => <li key={line}>{line}</li>)}</ul>
    </section>}
    <div className="topic-steps">
      <h3>{words.steps(topic.steps.length, topic.noCode)}</h3>
      <ol>{topic.steps.map(step => <li key={step}>{withCode(step)}</li>)}</ol>
    </div>
    <TopicPrompt topic={topic.id} place={placeId(list, topic.id)} prompt={topic.prompt} preview={promptPreview(topic)} id={topicParts.prompt} parts={topicParts} locale={locale} />
    <p className="topic-paste">{words.paste}</p>
    <p className="topic-settings">{words.settings}</p>
    {topic.text && <TextLink className="topic-back" href={'#' + topicParts.text}>{words.toText} <span aria-hidden="true">↑</span></TextLink>}
  </section>;
}

function Help({ locale }: InLocale) {
  const words = practiceWords[locale].topic;
  return <section id={topicParts.help} aria-labelledby="help-title">
    <h2 id="help-title">{words.help}</h2>
    <p className="topic-line">{words.helpLine}</p>
    <ul className="topic-rescue">{words.rescue.map(([when, line]) => <li key={when}>
      <small>{when}</small>
      <div><p>{line}</p><CopyLine source={{ text: line! }} label={words.copyThisLine(when!)} locale={locale}>{words.copyLine}</CopyLine></div>
    </li>)}</ul>
    <p className="topic-line">{words.lostChat}</p>
  </section>;
}

function Finished({ list, topic, listed, locale }: Props & { listed: boolean }) {
  const words = practiceWords[locale].topic, place = practiceEditions[locale].placeId(list, topic.id);
  return <section id={topicParts.finished} aria-labelledby="finished-title">
    <h2 id="finished-title">{words.finished}</h2>
    <p className="topic-line">{words.finishedLine}</p>
    <ul className="practice-goal-list">
      {topic.goals.map(goal => <li key={goal.id}><PracticeMark kind="checked" id={topic.id + ':' + goal.id} place={place}>{withCode(goal.text)}</PracticeMark></li>)}
      {listed && <li className="topic-known"><PracticeMark kind="known" id={topic.id} place={place}>{words.knowThis}</PracticeMark></li>}
    </ul>
  </section>;
}

export function PracticeTopicPage({ list, topic, locale }: Props) {
  const { topic: practiceTopic, root, lists, project, listPath, topicPath, placeId } = practiceEditions[locale];
  const position = list.topics.findIndex(item => item.id === topic.id), entry = list.topics[position];
  // The topic at the door has no contents and no neighbours. It leads to the first topic of a list or the project.
  const onward = list.leadsTo ? [project, ...lists].find(({ slug }) => slug === list.leadsTo) : undefined;
  // The next one that can be opened. Topics still being written are passed over.
  const from = onward ?? list, next = entry && from.topics.find((item, index) => (onward || index > position) && practiceTopic(item.id));
  const { section, level, advice, paid, topic: words } = practiceWords[locale], place = placeId(list, topic.id);
  const facts = onward ? [topic.time, words.doorstepFacts] : [...entry ? [advice[entry.advice], level[entry.level]] : [], ...topic.text ? [words.reading(topic.text.minutes)] : [], words.doing(topic.time)];
  const route = topicPath(list, topic.id);
  return <SeriesPage locale={locale} language={footerLanguage(locale, route)}>
    <ReaderLandingHeader locale={locale} section="practice" language={practicePair(locale, route)} />
    <div className={pageColumn() + ' ' + topicRecipe()} data-topic="">
      <div className="topic-body"><div className="topic-bar">
        {onward ? <BackLink href={root}>{section}</BackLink> : <BackLink href={listPath(list.slug)}>{list.name}</BackLink>}
        {entry && !onward && <TopicContents position={`${position + 1} / ${list.topics.length}`} locale={locale}>
          <OnThisPage topic={topic} className="topic-list" locale={locale} />
          <Contents list={list} current={position} locale={locale} />
        </TopicContents>}
      </div>
      <article>
        <header>
          <h1>{locale === 'zh' ? <Phrases after={/(?<=[，：、])/}>{topic.name}</Phrases> : topic.name}</h1>
          <p className="topic-dek">{withCode(topic.line)}</p>
          <div className="topic-meta">
            <p>{facts.join(' · ')}</p>
            {topic.paid && <p>{paid[topic.paid]}</p>}
            <TopicJump topic={topic.id} hasText={topic.text !== null} parts={topicParts} locale={locale} />
          </div>
        </header>
        {topic.text && <TopicText text={topic.text} id={topicParts.text} locale={locale} />}
        <Work list={list} topic={topic} locale={locale} />
      </article>
      <OnThisPage topic={topic} className="topic-list topic-outline" locale={locale} /></div>
      <div className="topic-after">
        <Help locale={locale} />
        <Finished list={list} topic={topic} listed={Boolean(entry)} locale={locale} />
        {next ? <NextTopic from={place} to={placeId(from, next.id)} href={topicPath(from, next.id)}>
          <span><small>{words.next}</small><strong>{next.title}</strong></span><span aria-hidden="true">›</span>
        </NextTopic> : entry && <Link prefetch={false} href={listPath(list.slug)}>
          <span><small>{position === list.topics.length - 1 ? words.last : words.restNotWritten}</small><strong>{(list === project ? words.backToProject : words.backToList)(list.name)}</strong></span><span aria-hidden="true">›</span>
        </Link>}
        <footer>
          <p>{words.tellMe}</p>
          <CopyLine source={{ text: words.feedback(topic.name, topic.version) }} locale={locale}>{words.copyFeedback}</CopyLine>
          <TextLink href={site.issues}>{words.ask} <span aria-hidden="true">↗</span></TextLink>
        </footer>
      </div>
    </div>
  </SeriesPage>;
}
