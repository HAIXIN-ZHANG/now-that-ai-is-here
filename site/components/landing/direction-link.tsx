'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { withBasePath } from '../../config/deployment.ts';
import { modelFrame, useOpeningModel } from './use-opening-model.ts';

type Direction = { model: string; name: string; note: string; count: string; href: string };

/** One way into the practice section. The whole block is the link, and its model opens under the reader's hand. */
export function DirectionLink({ model, name, note, count, href }: Direction) {
  const link = useRef<HTMLAnchorElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const file = withBasePath('/practice-models/' + model, process.env.NEXT_PUBLIC_BASE_PATH);
  useOpeningModel(link, canvas, file + '-frames.webp');
  return <Link ref={link} prefetch={false} href={href} draggable={false}>
    <span className="landing-model" aria-hidden="true">
      <Image unoptimized src={file + '.webp'} {...modelFrame} alt="" draggable={false} />
      <canvas ref={canvas} {...modelFrame} />
    </span>
    <h3>{name}</h3>
    <span>{note}</span>
    <b>{count}</b>
  </Link>;
}
