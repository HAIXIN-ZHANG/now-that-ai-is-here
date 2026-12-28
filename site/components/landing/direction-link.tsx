'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { withBasePath } from '../../config/deployment.ts';
import { modelFrame, PracticePicture } from '../practice/practice-picture.tsx';
import { useOpeningModel } from './use-opening-model.ts';

type Direction = { model: string; name: string; note: string; count: string; href: string };

/** One way into the practice section. The whole block is the link, and its model opens under the reader's hand. */
export function DirectionLink({ model, name, note, count, href }: Direction) {
  const link = useRef<HTMLAnchorElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useOpeningModel(link, canvas, withBasePath(`/practice-models/${model}-frames.webp`, process.env.NEXT_PUBLIC_BASE_PATH));
  return <Link ref={link} prefetch={false} href={href} draggable={false}>
    <span className="landing-model" aria-hidden="true">
      <PracticePicture model={model} />
      <canvas ref={canvas} {...modelFrame} />
    </span>
    <h3>{name}</h3>
    <span>{note}</span>
    <b>{count}</b>
  </Link>;
}
