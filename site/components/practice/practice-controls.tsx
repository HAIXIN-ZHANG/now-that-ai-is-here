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
import { mark, moveOn, rememberPlace, topicOf, usePractice } from './practice-progress.ts';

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

const useLast = (places: readonly PracticePlace[]) => {
  const { last } = usePractice();
  return places.find(place => place.id === last);
};

export function ResumePractice({ places }: { places: readonly PracticePlace[] }) {
  const place = useLast(places);
  if (!place) return null;
  return <PlaceCard action="接着来" place={place.place} title={place.title} note="只保存在这台设备上" href={place.href} />;
}

// The first written topic the reader has not marked as known.
export function StartHere({ places }: { places: readonly (PracticePlace & { covers: string[] })[] }) {
  const { known } = usePractice();
  const next = places.find(place => place.covers.some(id => !known.includes(id)));
  if (!next) return null;
  return <section aria-labelledby="start-here">
    <h2 id="start-here">从这里开始</h2>
    <PlaceCard place={next.place} title={next.title} href={next.href} />
  </section>;
}

/** One strong action per page: the resume card takes over once there is a place to return to. */
export function OpenProject({ href, places }: { href: string; places: readonly PracticePlace[] }) {
  return useLast(places) ? <Link prefetch={false} className={textAction()} href={href}>打开这个项目</Link>
    : <PrimaryLink href={href}>从第 1 版开始</PrimaryLink>;
}

type ProjectPlace = Pick<PracticePlace, 'href'> & { topic: string; position: number };
// Goes on from the last place, even one reached through a checklist, to the first written topic not marked as known.
export function ProjectAction({ places }: { places: readonly ProjectPlace[] }) {
  const { last, known } = usePractice();
  const at = last ? places.findIndex(place => place.topic === topicOf(last)) : -1;
  const next = [...places.slice(Math.max(at, 0)), ...places].find(place => !known.includes(place.topic));
  if (!next) return null;
  const started = at >= 0 || places.some(place => known.includes(place.topic));
  return <PrimaryLink href={next.href}>{started ? `接着做第 ${next.position} 个` : `从第 ${next.position} 个开始`}</PrimaryLink>;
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
  const place = useLast(places);
  return <section className={practicePanel()} aria-labelledby="practice-title">
    <h2 id="practice-title"><Link prefetch={false} href="/zh/practice/">动手做 <span aria-hidden="true">›</span></Link></h2>
    <div className="practice-panel-card">
      {place ? <>
        <p><small>上次做到 · {place.place}</small><strong>{place.title}</strong></p>
        <div><Link prefetch={false} href={place.href} aria-label={'接着来 · ' + place.title}>接着来</Link>
          <Link prefetch={false} href="/zh/practice/">所有清单</Link></div>
      </> : <>
        <p><strong>书里的事，自己做一遍。</strong><small>复制一段 prompt，让你的 AI 陪你做，一次一件小事。</small></p>
        <div><Link prefetch={false} href="/zh/practice/">挑一份清单</Link></div>
      </>}
    </div>
  </section>;
}
