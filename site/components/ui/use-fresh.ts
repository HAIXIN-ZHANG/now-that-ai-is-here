import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * Whether a mark still holds, by the reader's own clock. The page is built long before, so the mark is sent hidden:
 * give it `hidden={!fresh}`, `data-until` and `suppressHydrationWarning`, and put RevealFresh right after what holds it.
 */
export const useFresh = (until: number) => useSyncExternalStore(never, () => Date.now() < until, () => false);
