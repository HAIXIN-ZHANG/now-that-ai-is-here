'use client';

import { useEffect, useRef, useState } from 'react';
import { Button, Select } from 'paperglass';
import type { ChapterRecording } from '../../content/chapter-recordings.ts';
import { formatDuration } from '../../content/chapter-recordings.ts';
import { returningToChapter } from './book-return.ts';
import { withBasePath } from '../../config/deployment.ts';
import { passageStatus } from '../../styled-system/recipes/passage-status.js';
import { chapterAudio } from '../../styled-system/recipes/chapter-audio.js';

export function PassageLanding() {
  const notice = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let clear: (() => void) | undefined;
    function recover() {
      clear?.();
      const { hash, search } = window.location;
      if (!/^#passage-[a-f0-9]{24}(?:-\d+)?$/.test(hash)) return;
      const article = document.querySelector('.chapter-prose');
      if (!article) return;
      const passage = document.getElementById(hash.slice(1));
      if (passage && article.contains(passage)) {
        passage.focus({ preventScroll: true });
        passage.scrollIntoView({ block: 'start', behavior: 'instant' });
        passage.dataset.passageArrival = '';
        const timer = window.setTimeout(() => delete passage.dataset.passageArrival, 2000);
        clear = () => { window.clearTimeout(timer); delete passage.dataset.passageArrival; };
        return;
      }
      const section = document.getElementById(new URLSearchParams(search).get('section') ?? '');
      const target = section && article.contains(section) ? section : article.querySelector('h1');
      if (target instanceof HTMLElement && notice.current) {
        const banner = notice.current;
        const en = document.documentElement.lang === 'en';
        banner.textContent = target === section
          ? en ? 'This passage has changed. You’re at the start of its section.' : '这一段后来改过，已带你到所在小节'
          : en ? 'This passage and section are unavailable. You’re at the chapter opening.' : '这一段和原小节都已找不到，已带你到章首';
        const timer = window.setTimeout(() => { banner.textContent = ''; }, 6000);
        const align = () => {
          if (document.activeElement !== target || location.hash !== hash) return;
          target.scrollIntoView({ block: 'start', behavior: 'instant' });
          const overlap = banner.getBoundingClientRect().bottom + 14 - target.getBoundingClientRect().top;
          if (overlap > 0) window.scrollBy({ top: -overlap, behavior: 'instant' });
        };
        target.focus({ preventScroll: true });
        align();
        // During reload, native scroll restoration can follow the initial fallback.
        let frame = 0;
        const shown = () => { frame = window.requestAnimationFrame(align); };
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        if (navigation?.type === 'reload' && document.readyState !== 'complete') {
          window.addEventListener('pageshow', shown, { once: true });
        }
        clear = () => {
          window.clearTimeout(timer); banner.textContent = '';
          window.removeEventListener('pageshow', shown);
          window.cancelAnimationFrame(frame);
        };
      }
    }
    if (!returningToChapter()) recover();
    window.addEventListener('hashchange', recover);
    return () => { clear?.(); window.removeEventListener('hashchange', recover); };
  }, []);
  return <div className={passageStatus() + ' passage-recovery'} ref={notice} role="status" />;
}

export function ChapterAudio({ recording }: { recording: ChapterRecording }) {
  const zh = recording.locale === 'zh';
  const ref = useRef<HTMLAudioElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [rate, setRate] = useState(1);
  const url = withBasePath(recording.audio, process.env.NEXT_PUBLIC_BASE_PATH);
  async function start() {
    const audio = ref.current;
    if (!audio) return;
    setStarted(true); setFailed(false);
    if (!audio.src) audio.src = url;
    if (audio.error) audio.load();
    try { await audio.play(); } catch { setFailed(true); }
  }
  return <div className={chapterAudio()}>
    {(!started || failed) && <Button variant="secondary" onClick={start}>{failed ? (zh ? '重新播放录音' : 'Retry recording') : (zh ? '听本章' : 'Listen to this chapter')} · {formatDuration(recording.durationSeconds)}</Button>}
    <audio ref={ref} controls preload="none" hidden={!started} aria-label={zh ? '本章中文录音' : 'Chapter recording'} onError={() => setFailed(true)} />
    {started && <label>{zh ? '播放速度' : 'Playback speed'} <Select value={rate} onChange={event => {
      const value = Number(event.target.value);
      if (ref.current) ref.current.playbackRate = value;
      setRate(value);
    }}>{[.75, 1, 1.25, 1.5, 2].map(value => <option value={value} key={value}>{value}×</option>)}</Select></label>}
    {failed && <p role="status">{zh ? '录音未能播放。可以重试，或继续阅读下方正文。' : 'The recording could not play. Retry or continue reading below.'}</p>}
  </div>;
}
