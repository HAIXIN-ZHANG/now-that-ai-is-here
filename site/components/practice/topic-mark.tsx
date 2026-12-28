'use client';

import { useSyncExternalStore } from 'react';
import { changeMark } from '../../styled-system/recipes/change-mark.js';

const never = () => () => {};

/**
 * Says that a topic is new or changed, until a moment that the reader's own clock decides. The page is built long before,
 * so the mark is sent hidden and a small script next to the list shows it before it is drawn.
 */
export function TopicMark({ kind, until }: { kind: '新增' | '改过'; until: number }) {
  const fresh = useSyncExternalStore(never, () => Date.now() < until, () => false);
  return <span className={'row-mark ' + changeMark({ kind: kind === '改过' ? 'changed' : 'added' })} data-until={until} hidden={!fresh} suppressHydrationWarning>{kind}</span>;
}
