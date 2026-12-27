'use client';

import { useRef, type ReactNode } from 'react';
import { useSectionArrival } from './use-section-arrival.ts';

export function ArrivingSections({ children }: { children: ReactNode }) {
  const sections = useRef<HTMLDivElement>(null);
  useSectionArrival(sections);
  return <div ref={sections} className="landing-sections">{children}</div>;
}
