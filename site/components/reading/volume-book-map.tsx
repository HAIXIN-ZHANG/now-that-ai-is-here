'use client';

import { bookMapPath } from '../../config/volume-map-paths.ts';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import Link from 'next/link';
import { useEffect, useRef, useSyncExternalStore, type PointerEvent, type ReactNode } from 'react';
import { withBasePath } from '../../config/deployment.ts';
import { volumePart, volumePartPath, type VolumePart } from '../../config/volume-map-paths.ts';
import { useReaderTone } from '../../theme/use-reader-tone.ts';
import { localePath, type Locale } from '../../config/i18n.ts';
import type { EnglishPartOpeners, PartOpeners } from '../../content/part-openers.ts';
import '../../styles/reader-sheets.css';
import { volumeMapLink } from '../../styled-system/recipes/volume-map-link.js';
import { volumePage } from '../../styled-system/recipes/volume-page.js';

type ChapterContext = { path: string; title: string; number?: number; part: number };
const questions: Record<VolumePart, [string, string]> = {
  1: ['报名成功，名字怎么没进名单？', '浏览器 · 数据库'],
  2: ['换个窗口，为什么还没报上名？', '布局 · 页面状态'],
  3: ['没找到课，还是没查成？', '接口 · 状态码'],
  4: ['最后一个名额，两个人都拿到了？', '事务 · 并发'],
  5: ['转到第九十九份停电了，怎么办？', '队列 · 重试'],
  6: ['网站更新了，旧页面还能用吗？', '部署 · 版本兼容'],
  7: ['备份成功，名单就能找回来吗？', '日志 · 恢复'],
  8: ['AI 凭什么说我能报名？', '检索 · 权限'],
};
const questionsEn: Record<VolumePart, [string, string]> = {
  1: ['The page says you’re in. Why are you missing from the roll?', 'Browser · Database'],
  2: ['Why does a second tab show a different result?', 'Layout · Page state'],
  3: ['No classes, or a failed search?', 'APIs · Status codes'],
  4: ['One seat left. How did two people get it?', 'Transactions · Concurrency'],
  5: ['The power goes out on file 99. Where do we pick up?', 'Queues · Retries'],
  6: ['Will an open tab still work after an update?', 'Deployment · Compatibility'],
  7: ['The backup worked. Can we get the roll back?', 'Logs · Recovery'],
  8: ['How does AI know I’m allowed to enrol?', 'Retrieval · Permissions'],
};
function PartQuestion({ part, locale }: { part: VolumePart; locale: Locale }) {
  const [question, terms] = (locale === 'en' ? questionsEn : questions)[part];
  return <span className="volume-map-question">{question}<small>{terms}</small></span>;
}

const subscribe = () => () => {};
const locationHref = () => window.location.href;
const noLocation = () => '';

function mapContext(href: string, chapters: readonly ChapterContext[], locale: Locale) {
  if (!href) return {};
  const url = new URL(href);
  const fromChapter = chapters.find(chapter => chapter.path === url.searchParams.get('chapter'));
  const fromPart = volumePart(Number(url.searchParams.get('part')));
  const fragmentPart = /^#part-([1-8])$/.exec(url.hash);
  const active = fromChapter ? volumePart(fromChapter.part) : fromPart ?? volumePart(Number(fragmentPart?.[1]));
  const returnPath = fromChapter?.path ?? (fromPart && volumePartPath(fromPart, locale));
  return { fromChapter, fromPart, active, returnPath };
}

export function VolumePartSurface({ children }: { children: ReactNode }) {
  const { tone } = useReaderTone();
  return <div className="volume-part-shell" data-reader-tone={tone}>{children}</div>;
}

const labels = {
  zh: { chapter: '返回阅读', part: '返回该部分', contents: '返回目录', title: '全书地图', layers: '七层地图' },
  en: { chapter: 'Back to reading', part: 'Back to this part', contents: 'Back to contents', title: 'A map of the book', layers: 'Seven layers' },
};

export function VolumeBookMap({ source, chapters, locale = 'zh', navigation }: {
  source: PartOpeners; chapters: readonly ChapterContext[]; locale?: Locale; navigation?: EnglishPartOpeners['navigation'];
}) {
  const { tone } = useReaderTone();
  const href = useSyncExternalStore(subscribe, locationHref, noLocation);
  const { fromChapter, fromPart, active, returnPath } = mapContext(href, chapters, locale);
  const copy = labels[locale];
  const label = fromChapter ? copy.chapter : fromPart ? copy.part : copy.contents;
  const contents = localePath(locale, 'read/');
  const back = withBasePath(returnPath || contents, process.env.NEXT_PUBLIC_BASE_PATH);
  const visibleDescriptions = locale === 'en';
  const section = active && source.sections.find(item => item.part === active);
  const releasePress = useRef<(() => void) | null>(null);
  useEffect(() => () => releasePress.current?.(), []);
  function chooseLayer(target: EventTarget) {
    if (!(target instanceof Element) || !target.closest('a')) return;
    const row = target.closest<HTMLElement>('.volume-map-layer');
    const layers = row?.parentElement;
    if (!row || !layers) return;
    const previous = layers.querySelector<HTMLElement>('[data-chosen]') ??
      layers.querySelector<HTMLElement>('[data-current]');
    if (previous === row) return;
    previous?.removeAttribute('data-chosen');
    row.dataset.chosen = 'true';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !row.animate) return;
    // Move the tint only. Links stay at their hit positions throughout.
    const marker = row.querySelector<HTMLElement>('.volume-layer-tint');
    marker?.animate([
      { transform: 'translateY(' + ((previous?.offsetTop ?? row.offsetTop) - row.offsetTop) + 'px)', opacity: .4 },
      { transform: 'none', opacity: 1 },
    ], { duration: 380, easing: 'cubic-bezier(.18,.86,.24,1.08)' });
  }

  function preserveTapTarget(event: PointerEvent<HTMLOListElement>) {
    if (!event.isPrimary || event.button || !(event.target instanceof Element) || !event.target.closest('a')) return;
    const layers = event.currentTarget;
    chooseLayer(event.target);
    if (!layers.getAnimations({ subtree: true }).some(animation => animation.playState === 'running')) return;
    releasePress.current?.();
    const press = new AbortController();
    let fallback = 0;
    function release() {
      press.abort();
      window.clearTimeout(fallback);
      delete layers.dataset.pressing;
      if (releasePress.current === release) releasePress.current = null;
    }
    layers.dataset.pressing = 'true';
    releasePress.current = release;
    const options = { once: true, capture: true, signal: press.signal };
    // Keep the hit area in place through click synthesis. A canceled or outside
    // gesture also releases the pause, even when the layer receives no click.
    window.addEventListener('click', () => requestAnimationFrame(release), options);
    window.addEventListener('pointerup', () => { fallback = window.setTimeout(release, 360); }, options);
    window.addEventListener('pointercancel', release, options);
    window.addEventListener('blur', release, options);
  }
  function labelFor(part: VolumePart) { return source.sections[part - 1].label; }

  return <SeriesPage locale={locale} className={volumePage()}><ReaderLandingHeader locale={locale} language={{ href: bookMapPath(locale === 'zh' ? 'en' : 'zh'), label: locale === 'zh' ? 'English' : '中文' }} />
  <div className="volume-map-shell" data-map-locale={locale} data-reader-tone={tone}>
    <header className="volume-map-header">
      <a className="volume-pane-close" href={back} aria-label={label} title={label}
        onClick={event => {
          if (event.button || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
          const previous = document.referrer && new URL(document.referrer);
          if (!previous || previous.origin !== window.location.origin || window.history.length < 2) return;
          const prefix = process.env.NEXT_PUBLIC_BASE_PATH;
          const allowed = returnPath ? [back] : [localePath(locale), contents].map(path => withBasePath(path, prefix));
          if (allowed.includes(previous.pathname)) {
            event.preventDefault();
            window.history.back();
          }
        }}>
        <span aria-hidden="true">×</span>
      </a>
      <h1>{copy.title}</h1>
    </header>
    <section className="volume-map-body" aria-label={copy.layers}>
      <p className="volume-map-intro">{source.mapIntroduction}</p>
      <ol className="volume-map-layers" onPointerDownCapture={preserveTapTarget} onFocus={event => chooseLayer(event.target)}>
        {source.layers.map((layer, index) => <li className="volume-map-layer" data-layer={index + 1}
          data-current={layer.parts.some(part => part === active) || undefined} key={layer.name}>
          <span className="volume-layer-tint" aria-hidden="true" />
          {layer.parts.length === 1 ? <Link id={`part-${layer.parts[0]}`} href={volumePartPath(layer.parts[0], locale)}
            aria-current={active === layer.parts[0] ? 'location' : undefined}>
            <span className="volume-layer-label">{layer.name}<PartQuestion locale={locale} part={layer.parts[0]} /></span>
            <span className="volume-layer-part">{labelFor(layer.parts[0])}</span>
            <span className={visibleDescriptions ? "volume-layer-description" : "volume-sr-only"}>{layer.description}</span>
          </Link> : <>
            <span className="volume-layer-label">{layer.name}</span>
            <div className="volume-layer-options" role="group" aria-label={layer.name}>
              {layer.parts.map(part => <Link key={part} id={`part-${part}`} href={volumePartPath(part, locale)}
                aria-describedby="volume-browser-layer-description"
                aria-current={active === part ? 'location' : undefined}>
                <PartQuestion locale={locale} part={part} /><span className="volume-layer-part">{labelFor(part)}</span>
              </Link>)}
            </div>
            <span id="volume-browser-layer-description" className={visibleDescriptions ? "volume-layer-description" : "volume-sr-only"}>{layer.description}</span>
          </>}
        </li>)}
      </ol>
      {fromChapter || section ? <p className="volume-map-location">
        {locale === 'en' ? 'You are here: ' : '你在这里：'}{section?.label ?? fromChapter?.title}
        {fromChapter?.number !== undefined && (locale === 'en' ? ` · Chapter ${fromChapter.number}` : ` · 第 ${fromChapter.number} 章`)}
      </p> : null}
      {navigation && <nav aria-label="Start reading" className="volume-map-destinations">
        <ul>{navigation.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>
        <Link className={volumeMapLink()} href="/zh/read/map/" hrefLang="zh">中文地图</Link>
      </nav>}
    </section>
  </div></SeriesPage>;
}
