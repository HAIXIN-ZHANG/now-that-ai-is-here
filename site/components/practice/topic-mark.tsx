'use client';

import { useSyncExternalStore } from 'react';
import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { changeMark } from '../../styled-system/recipes/change-mark.js';

const never = () => () => {};

/**
 * Says that a topic is new or changed, until a moment that the reader's own clock decides. The page is built long before,
 * so the mark is sent hidden and a small script next to the list shows it before it is drawn.
 */
export function TopicMark({ kind, until, locale }: { kind: '新增' | '改过'; until: number; locale: PracticeLocale }) {
  const fresh = useSyncExternalStore(never, () => Date.now() < until, () => false);
  const mark = kind === '改过' ? 'changed' : 'added';
  return <span className={'row-mark ' + changeMark({ kind: mark })} data-until={until} hidden={!fresh} suppressHydrationWarning>{practiceWords[locale].change[mark]}</span>;
}
