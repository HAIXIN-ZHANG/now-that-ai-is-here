import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { practiceEditions } from '../../content/practice.ts';
import { PrimaryLink } from '../ui/primary-link.tsx';
import { PracticeFrame } from './practice-pages.tsx';
import { withCode } from './topic-text.tsx';

function InfoRows({ rows }: { rows: string[][] }) {
  return <dl className="practice-info">{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}

export function PracticeHowToUse({ locale = 'zh' }: { locale?: PracticeLocale } = {}) {
  const { root, guide, project, places, lists, topic } = practiceEditions[locale];
  const { section, howTo: words } = practiceWords[locale];
  const extraCosts = [project, ...lists].some(list => list.topics.some(item => item.paid && topic(item.id)));
  return <PracticeFrame locale={locale} route={guide} back={{ href: root, label: section }}>
    <h1>{words.title}</h1>
    <p className="practice-dek">{words.dek}</p>
    <h2>{words.steps}</h2>
    <ol className="practice-steps">{words.stepLines.map(text => <li key={text}><span>{text}</span></li>)}</ol>
    <h2>{words.chat}</h2>
    <p className="practice-note">{words.chatLine}</p>
    <ol className="practice-chat">{words.chatLines.map(([from, ...lines], index) => <li key={index} data-from={from}>
      <span className="visually-hidden">{from === 'ai' ? words.speaker.ai : words.speaker.reader}</span>
      {from === 'ai' && <p>{words.chatStep}</p>}
      {lines.map(line => <p key={line}>{withCode(line)}</p>)}
    </li>)}</ol>
    <p className="practice-note">{words.rules}</p>
    <h2>{words.which}</h2>
    <InfoRows rows={words.assistants} />
    <h2>{words.halfway}</h2>
    <p className="practice-text">{words.halfwayLine}</p>
    <h2>{words.costs}</h2>
    {words.costsLine && !extraCosts ? <p className="practice-text">{words.costsLine}</p> : <>
      <InfoRows rows={words.costRows} />
      <p className="practice-note">{words.costsMarked}</p>
    </>}
    <h2>{words.never}</h2>
    <p className="practice-text">{words.neverLine}</p>
    <h2>{words.known}</h2>
    <p className="practice-text">{words.knownLine}</p>
    <h2>{words.wrong}</h2>
    <p className="practice-text">{words.wrongLine}</p>
    <div className="practice-copy"><PrimaryLink href={places(project)[0].href}>{words.first}</PrimaryLink></div>
  </PracticeFrame>;
}
