'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { SeriesPage } from './series-page.tsx';
import Link from 'next/link';
import { withBasePath } from '../config/deployment.ts';
import { getMessages, localePath, type Locale } from '../config/i18n.ts';
import { site } from '../config/site.ts';
import { missingPage } from '../styled-system/recipes/missing-page.js';
import { primaryAction } from '../styled-system/recipes/primary-action.js';
import { followLight } from './ui/follow-light.ts';

const subscribe = () => () => {};
function urlEdition(): Locale {
  const path = window.location.pathname;
  const prefix = process.env.NEXT_PUBLIC_BASE_PATH;
  return ['/read/', '/books/'].some(route => path.startsWith(withBasePath(route, prefix))) ? 'en' : 'zh';
}

function MissingEdition({ locale, auxiliary = false }: { locale: Locale; auxiliary?: boolean }) {
  const zh = locale === 'zh';
  const messages = getMessages(locale);
  const headingId = auxiliary ? 'missing-title-zh' : 'missing-title';
  return <section className={missingPage()} lang={zh ? 'zh-CN' : 'en'} aria-labelledby={headingId} data-auxiliary={auxiliary || undefined}>
    {!auxiliary && <p aria-hidden="true" className="reader-missing-code">404</p>}
    {auxiliary ? <h2 id={headingId}>{messages.missing}</h2> : <h1 id={headingId}>{messages.missing}</h1>}
    <p>{messages.missingDescription}</p>
    <Link className={primaryAction()} onPointerMove={followLight} href={localePath(locale, 'read/')}>{zh ? '打开目录' : 'Open contents'}</Link>
    <Link className="reader-missing-home" href={localePath(locale)}>{zh ? '回到首页' : 'Back to home'}</Link>
  </section>;
}

export function NotFoundContent({ locale }: { locale?: Locale }) {
  const actual = useSyncExternalStore(subscribe, urlEdition, () => null);
  const resolved = locale ?? actual ?? 'en';
  useEffect(() => {
    if (!locale && actual) document.documentElement.lang = actual === 'zh' ? 'zh-CN' : 'en';
  }, [actual, locale]);
  return <SeriesPage locale={resolved} recovery>
    {!locale && <title>{`${getMessages(resolved).missing} | ${site.name[resolved]}`}</title>}
    <ReaderLandingHeader locale={resolved} shelf />
    <MissingEdition locale={resolved} />
    {!locale && actual === null && <MissingEdition locale="zh" auxiliary />}
  </SeriesPage>;
}
