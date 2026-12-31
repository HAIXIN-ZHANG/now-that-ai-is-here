'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { englishPractice, practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import type { PracticePlace } from '../../content/practice.ts';
import { practicePanel } from '../../styled-system/recipes/practice-panel.js';
import { CheckBox } from '../ui/check-box.tsx';
import { CopyButton, type CopyButtonProps } from '../ui/copy-button.tsx';
import { PlaceCard } from '../ui/place-card.tsx';
import { PrimaryLink } from '../ui/primary-link.tsx';
import { TextLink } from '../ui/text-link.tsx';
import { useWide } from '../ui/use-wide.ts';
import { PracticePicture } from './practice-picture.tsx';
import { firstUnknown, mark, moveOn, rememberPlace, topicOf, usePractice } from './practice-progress.ts';

/** A prompt to paste into the reader's AI. */
export function CopyPrompt({ locale, ...props }: Pick<CopyButtonProps, 'children' | 'source' | 'primary' | 'onCopied'> & { locale: PracticeLocale }) {
  const { copied, copyFailed, copyByHand } = practiceWords[locale];
  return <CopyButton {...props} labels={{ copied, failed: copyFailed, manual: copyByHand }} />;
}
export function CopyLine({ locale, ...props }: Pick<CopyButtonProps, 'children' | 'source' | 'label'> & { locale: PracticeLocale }) {
  const { copiedLine, copyFailed, copyByHand } = practiceWords[locale];
  return <CopyButton {...props} labels={{ copied: copiedLine, failed: copyFailed, manual: copyByHand }} />;
}

/** Marks a topic as known, or one goal of a topic as checked. On a topic's own page a tick also makes its place the one to resume. */
export function PracticeMark({ kind, id, label, place, children }: {
  kind: 'known' | 'checked'; id: string; label?: string; place?: string; children?: ReactNode;
}) {
  return <CheckBox checked={usePractice()[kind].includes(id)} label={label} onChange={on => {
    mark(kind, id, on);
    if (on && place) rememberPlace(place);
  }}>{children}</CheckBox>;
}

export function NextTopic({ from, to, href, children }: { from: string; to: string; href: string; children: ReactNode }) {
  return <Link prefetch={false} rel="next" href={href} onClick={() => moveOn(from, to)}>{children}</Link>;
}

function useKnown(ids: readonly string[]) {
  const { known } = usePractice();
  return ids.filter(id => known.includes(id)).length;
}
export function KnownCount({ ids, locale, inline = false, project = false }: { ids: readonly string[]; locale: PracticeLocale; inline?: boolean; project?: boolean }) {
  const count = useKnown(ids), words = practiceWords[locale];
  if (project) return words.project.skip(count);
  return count ? inline ? words.knownInRow(count) : words.knownCount(count) : null;
}
/** How far the reader is in a list, in words and as a line. */
export function KnownProgress({ ids, locale }: { ids: readonly string[]; locale: PracticeLocale }) {
  const count = useKnown(ids), { ticked, outOf } = practiceWords[locale].progress;
  return <p className="practice-progress">
    <strong>{ticked(count)}</strong><span>{outOf(ids.length)}</span>
    <span aria-hidden="true"><span style={{ width: `${100 * count / ids.length}%` }} /></span>
  </p>;
}
export function KnownMark({ id, locale }: { id: string; locale: PracticeLocale }) {
  return useKnown([id]) ? <span className="practice-known"><span aria-hidden="true">✓</span><span className="visually-hidden">{practiceWords[locale].known}</span></span> : null;
}

/** The last place, and the one to go on with: the same topic, or the next unknown one in its list. None once the list is done. */
export function useResume(places: readonly PracticePlace[]) {
  const { last: id, known } = usePractice();
  // The other language may offer the same topic in the project before its whole checklist opens.
  const last = id && (places.find(place => place.id === id) ?? places.find(place => topicOf(place.id) === topicOf(id)));
  if (!last) return {};
  const list = places.filter(place => place.list === last.list);
  return { last, next: firstUnknown(list, known, list.indexOf(last)) };
}

/** `pictures` names the model beside a place, for each list. */
export function PracticeStrip({ place, pictures, locale }: { place: PracticePlace; pictures: Record<string, string>; locale: PracticeLocale }) {
  return <PlaceCard action={practiceWords[locale].front.resume} place={place.place} title={place.title} href={place.href}
    picture={<span className="resume-model"><PracticePicture model={pictures[place.list]} /></span>} />;
}
export function ResumePractice({ places, pictures, locale }: { places: readonly PracticePlace[]; pictures: Record<string, string>; locale: PracticeLocale }) {
  const { next } = useResume(places);
  return next ? <PracticeStrip place={next} pictures={pictures} locale={locale} /> : null;
}

// The first written topic the reader has not marked as known.
export function StartHere({ places, locale }: { places: readonly PracticePlace[]; locale: PracticeLocale }) {
  const next = firstUnknown(places, usePractice().known);
  if (!next) return null;
  return <section aria-labelledby="start-here">
    <h2 id="start-here">{practiceWords[locale].path.startHere}</h2>
    <PlaceCard place={next.place} title={next.title} href={next.href} />
  </section>;
}

/** One strong action per page: the resume card takes over once there is a place to return to. A finished project needs none. */
/** `first` is the number of the first version that is open. */
export function OpenProject({ list, first, href, places, locale }: { list: string; first: number; href: string; places: readonly PracticePlace[]; locale: PracticeLocale }) {
  const { openProject, startProject } = practiceWords[locale].front;
  const { next } = useResume(places);
  const topics = places.filter(place => place.list === list).map(place => topicOf(place.id));
  const known = useKnown(topics);
  return next || known === topics.length ? <TextLink href={href}>{openProject}</TextLink>
    : <PrimaryLink opening href={href}>{known ? openProject : startProject(first)}</PrimaryLink>;
}

// Goes on from the last place, even one reached through a checklist, to the first written topic not marked as known.
export function ProjectAction({ places, locale }: { places: readonly (PracticePlace & { position: number })[]; locale: PracticeLocale }) {
  const { last, known } = usePractice();
  const at = last ? places.findIndex(place => topicOf(place.id) === topicOf(last)) : -1;
  const next = firstUnknown(places, known, Math.max(at, 0));
  if (!next) return null;
  const started = at >= 0 || places.some(place => known.includes(topicOf(place.id)));
  const { goOn, start } = practiceWords[locale].project;
  return <PrimaryLink href={next.href}>{(started ? goOn : start)(next.position)}</PrimaryLink>;
}

/** One field and its lists: open in columns, and folded on phones. */
export function PracticeField({ name, state, open, children }: { name: string; state: string; open: boolean; children: ReactNode }) {
  const heading = <><h3>{name}</h3><small>{state}</small></>;
  return useWide() ? <section><div className="practice-field-name">{heading}</div>{children}</section>
    : <details open={open}><summary className="practice-field-name">{heading}</summary>{children}</details>;
}

export function PracticePanel({ places, locale }: { places: readonly PracticePlace[]; locale: PracticeLocale }) {
  const { section, home, front } = practiceWords[locale];
  const root = locale === 'zh' ? '/zh/practice/' : '/practice/';
  const { last, next: place } = useResume(places);
  return <section className={practicePanel()} aria-labelledby="practice-title">
    <h2 id="practice-title"><Link prefetch={false} href={root}>{section} <span aria-hidden="true">›</span></Link></h2>
    <div className="practice-panel-card">
      {place ? <>
        <p><small>{(place === last ? home.last : home.next)(place.place)}</small><strong>{place.title}</strong></p>
        <div><Link prefetch={false} href={place.href} aria-label={home.resumeTopic(place.title)}>{front.resume}</Link>
          <Link prefetch={false} href={root}>{home.all}</Link></div>
      </> : locale === 'en' ? <>
        <p><strong>{home.project}</strong><small>{englishPractice.homeProject}</small></p>
        <div><Link prefetch={false} href={root}>{home.all}</Link></div>
      </> : <>
        <p><strong>书里的事，自己做一遍。</strong><small>复制一段 prompt，让你的 AI 陪你做，<span>一次一件小事。</span></small></p>
        <div><Link prefetch={false} href={root}>挑一份清单</Link></div>
      </>}
    </div>
  </section>;
}
