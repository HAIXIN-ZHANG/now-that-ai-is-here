'use client';

import { useEffect } from 'react';
import { watchPassages } from './passages.ts';

/** For a reader who comes from another page of the site without a new load. The script in the page does not run then. */
export function WatchPassages({ ends }: { ends: string[] }) {
  useEffect(() => { watchPassages(ends); }, [ends]);
  return null;
}
