'use client';

import Link from 'next/link';
import { useSyncExternalStore, type ReactNode } from 'react';
import type { PracticePlace } from '../../content/practice.ts';
import { practicePanel } from '../../styled-system/recipes/practice-panel.js';
import { textAction } from '../../styled-system/recipes/text-action.js';
import { CheckBox } from '../ui/check-box.tsx';
import { CopyButton, type CopyButtonProps } from '../ui/copy-button.tsx';
import { PlaceCard } from '../ui/place-card.tsx';
import { PrimaryLink } from '../ui/primary-link.tsx';
import { useWide } from '../ui/use-wide.ts';
import { PracticePicture } from './practice-picture.tsx';
import { firstUnknown, mark, moveOn, rememberPlace, topicOf, usePractice } from './practice-progress.ts';

const manual = { failed: '没复制成功，在下面手动复制', manual: '手动复制这段文字' };

/** A prompt to paste into the reader's AI. Copying a topic's prompt makes its place the one to resume. */
export function CopyPrompt({ place, ...props }: Pick<CopyButtonProps, 'children' | 'source' | 'primary'> & { place?: string }) {
  return <CopyButton {...props} labels={{ copied: '已复制，去贴给 AI', ...manual }} onCopied={place ? () => rememberPlace(place) : undefined} />;
}
export function CopyLine(props: Pick<CopyButtonProps, 'children' | 'source' | 'label'>) {
  return <CopyButton {...props} labels={{ copied: '已复制', ...manual }} />;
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
export function KnownCount({ ids, inline = false }: { ids: readonly string[]; inline?: boolean }) {
  const count = useKnown(ids);
  return count ? inline ? ` · 会了 ${count}` : `会了 ${count} 个。` : null;
}
export function KnownMark({ id }: { id: string }) {
  return useKnown([id]) ? <span className="practice-known"><span aria-hidden="true">✓</span><span className="visually-hidden">会了</span></span> : null;
}

/** The last place, and the one to go on with: the same topic, or the next unknown one in its list. None once the list is done. */
export function useResume(places: readonly PracticePlace[]) {
  const { last: id, known } = usePractice();
  const last = places.find(place => place.id === id);
  if (!last) return {};
  const list = places.filter(place => place.list === last.list);
  return { last, next: firstUnknown(list, known, list.indexOf(last)) };
}

/** `pictures` names the model beside a place, for each list. */
export function PracticeStrip({ place, pictures }: { place: PracticePlace; pictures: Record<string, string> }) {
  return <PlaceCard action="接着来" place={place.place} title={place.title} href={place.href}
    picture={<span className="resume-model"><PracticePicture model={pictures[place.list]} /></span>} />;
}
export function ResumePractice({ places, pictures }: { places: readonly PracticePlace[]; pictures: Record<string, string> }) {
  const { next } = useResume(places);
  return next ? <PracticeStrip place={next} pictures={pictures} /> : null;
}

// The first written topic the reader has not marked as known.
export function StartHere({ places }: { places: readonly PracticePlace[] }) {
  const next = firstUnknown(places, usePractice().known);
  if (!next) return null;
  return <section aria-labelledby="start-here">
    <h2 id="start-here">从这里开始</h2>
    <PlaceCard place={next.place} title={next.title} href={next.href} />
  </section>;
}

/** One strong action per page: the resume card takes over once there is a place to return to. A finished project needs none. */
export function OpenProject({ list, href, places }: { list: string; href: string; places: readonly PracticePlace[] }) {
  const { next } = useResume(places);
  const topics = places.filter(place => place.list === list).map(place => topicOf(place.id));
  const known = useKnown(topics);
  return next || known === topics.length ? <Link prefetch={false} className={textAction()} href={href}>打开这个项目</Link>
    : <PrimaryLink href={href}>{known ? '打开这个项目' : '从第 1 版开始'}</PrimaryLink>;
}

// Goes on from the last place, even one reached through a checklist, to the first written topic not marked as known.
export function ProjectAction({ places }: { places: readonly (PracticePlace & { position: number })[] }) {
  const { last, known } = usePractice();
  const at = last ? places.findIndex(place => topicOf(place.id) === topicOf(last)) : -1;
  const next = firstUnknown(places, known, Math.max(at, 0));
  if (!next) return null;
  const started = at >= 0 || places.some(place => known.includes(topicOf(place.id)));
  return <PrimaryLink href={next.href}>{started ? `接着做第 ${next.position} 个` : `从第 ${next.position} 个开始`}</PrimaryLink>;
}

/** One field and its lists: open in columns, and folded on phones. */
export function PracticeField({ name, state, open, children }: { name: string; state: string; open: boolean; children: ReactNode }) {
  const heading = <><h3>{name}</h3><small>{state}</small></>;
  return useWide() ? <section><div className="practice-field-name">{heading}</div>{children}</section>
    : <details open={open}><summary className="practice-field-name">{heading}</summary>{children}</details>;
}

const wide = () => window.matchMedia('(min-width: 1000px)');
function subscribeWide(update: () => void) {
  const media = wide();
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}
// Folded on phones, open beside the page on wide screens.
export function TopicContents({ position, children }: { position: string; children: ReactNode }) {
  const open = useSyncExternalStore(subscribeWide, () => wide().matches, () => false);
  return <details className="practice-contents" open={open}>
    <summary><span>目录</span><small>{position}</small></summary>
    {children}
  </details>;
}

export function PracticePanel({ places }: { places: readonly PracticePlace[] }) {
  const { last, next: place } = useResume(places);
  return <section className={practicePanel()} aria-labelledby="practice-title">
    <h2 id="practice-title"><Link prefetch={false} href="/zh/practice/">动手做 <span aria-hidden="true">›</span></Link></h2>
    <div className="practice-panel-card">
      {place ? <>
        <p><small>{place === last ? '上次做到' : '接下来'} · {place.place}</small><strong>{place.title}</strong></p>
        <div><Link prefetch={false} href={place.href} aria-label={'接着来 · ' + place.title}>接着来</Link>
          <Link prefetch={false} href="/zh/practice/">所有清单</Link></div>
      </> : <>
        <p><strong>书里的事，自己做一遍。</strong><small>复制一段 prompt，让你的 AI 陪你做，<span>一次一件小事。</span></small></p>
        <div><Link prefetch={false} href="/zh/practice/">挑一份清单</Link></div>
      </>}
    </div>
  </section>;
}
