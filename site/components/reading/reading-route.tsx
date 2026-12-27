'use client';

import { createContext, useContext, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { withBasePath } from '../../config/deployment.ts';
import { bookCatalog } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import type { chapterStops } from './study-routes.tsx';
import { Button } from '../ui/button.tsx';
import { routeStatus } from '../../styled-system/recipes/route-status.js';

type Stops = ReturnType<typeof chapterStops>;
type Route = { stop: Stops[number]; left: boolean; leave: () => void };
const RouteContext = createContext<Route | null>(null);
export const useReadingRoute = () => useContext(RouteContext);

function subscribe(callback: () => void) {
  window.addEventListener('popstate', callback);
  return () => window.removeEventListener('popstate', callback);
}

function selectedRoute() {
  const keys = new URLSearchParams(window.location.search).getAll('route');
  return keys.length === 1 ? keys[0] : null;
}

// The static HTML keeps ordinary pagination. Only a URL that explicitly selects
// a route containing this chapter can replace it after hydration.
export function ReadingRoute({ stops, children }: { stops: Stops; children: ReactNode }) {
  const key = useSyncExternalStore(subscribe, selectedRoute, () => null);
  const [exited, setExited] = useState<Stops[number]>();
  const current = stops.find(stop => stop.key === key);
  const stop = current ?? exited;
  function leave() {
    const url = new URL(location.href);
    url.searchParams.delete('route');
    try {
      window.history.replaceState(window.history.state, '', url);
      setExited(current);
    } catch {
      location.replace(url);
    }
  }
  return <RouteContext.Provider value={stop ? { stop, left: !current, leave } : null}>{children}</RouteContext.Provider>;
}

export function RouteStatus({ locale }: { locale: Locale }) {
  const route = useReadingRoute();
  const zh = locale === 'zh';
  const status = useRef<HTMLDivElement>(null);
  if (!route) return null;
  return <div className={routeStatus()} ref={status} tabIndex={-1}>
    <span>{zh ? `第 ${route.stop.number} 章` : `Chapter ${route.stop.number}`}</span>
    <span role="status">{route.left && (zh ? '已退出路线，按全书顺序阅读' : 'You’ve left the route. Reading in book order.')}</span>
    {!route.left && <Button visual={null} onClick={() => {
      status.current?.focus({ preventScroll: true });
      route.leave();
    }}>{zh ? '退出路线' : 'Leave route'}</Button>}
  </div>;
}

export function RoutePrevious({ locale, children }: { locale: Locale; children: ReactNode }) {
  const route = useReadingRoute();
  if (!route || route.left) return children;
  const { previous } = route.stop;
  if (!previous) return null;
  return <a className="chapter-end-prev" rel="prev" data-chapter-link="previous"
    href={withBasePath(previous.href, process.env.NEXT_PUBLIC_BASE_PATH)}>
    <span aria-hidden="true">‹</span>{locale === 'zh' ? '路线上一站' : 'Previous stop'}
    <span className="visually-hidden"> · {previous.title}</span>
  </a>;
}

export function BookNextLabel({ locale, number, children }: { locale: Locale; number?: number; children: ReactNode }) {
  const left = useReadingRoute()?.left && number !== undefined;
  return <span className={left ? 'chapter-next-label study-rejoined-label' : 'chapter-next-label'}>
    {left ? locale === 'zh' ? `下一章 · 第 ${number} 章` : `Next · Chapter ${number}` : children}
  </span>;
}

export function RouteNext({ locale, children }: { locale: Locale; children: ReactNode }) {
  const route = useReadingRoute();
  if (!route || route.left) return children;
  const { next } = route.stop;
  const zh = locale === 'zh';
  if (!next) return <a className="chapter-next study-route-next"
    href={withBasePath(bookCatalog.work.editions[locale].home + '#reading-routes', process.env.NEXT_PUBLIC_BASE_PATH)}>
    <span className="chapter-next-label">{zh ? '已到路线终点' : 'End of this route'}</span>
    <strong className="chapter-next-title">{zh ? '返回阅读路线' : 'Back to reading routes'}</strong>
  </a>;
  return <a className="chapter-next study-route-next" data-chapter-link="preview" rel="next"
    href={withBasePath(next.href, process.env.NEXT_PUBLIC_BASE_PATH)}>
    <span className="chapter-next-label">{zh ? `路线下一站 · 第 ${next.number} 章` : `Next stop · Chapter ${next.number}`}</span>
    <strong className="chapter-next-title">{next.title}</strong>
  </a>;
}
