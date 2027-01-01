'use client';

import { Badge } from 'paperglass';
import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import { useFresh } from '../ui/use-fresh.ts';

/** Says that a topic is new or changed, until a moment that the reader's own clock decides. */
export function TopicMark({ kind, until, locale }: { kind: '新增' | '改过'; until: number; locale: PracticeLocale }) {
  const fresh = useFresh(until);
  const mark = kind === '改过' ? 'changed' : 'added';
  return <Badge tone={mark === 'changed' ? 'info' : 'neutral'} className="row-mark" data-until={until} hidden={!fresh} suppressHydrationWarning>{practiceWords[locale].change[mark]}</Badge>;
}
