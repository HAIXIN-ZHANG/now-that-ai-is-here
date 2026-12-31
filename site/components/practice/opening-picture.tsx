'use client';

import { useRef } from 'react';
import { withBasePath } from '../../config/deployment.ts';
import { modelFrame, PracticePicture } from './practice-picture.tsx';
import { useOpeningModel } from './use-opening-model.ts';

/** A model that opens under the reader's hand. It answers for the whole link or list item around it. */
export function OpeningPicture({ model, className }: { model: string; className: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useOpeningModel(canvas, withBasePath(`/practice-models/${model}-frames.webp`, process.env.NEXT_PUBLIC_BASE_PATH));
  return <span className={className} aria-hidden="true">
    <PracticePicture model={model} />
    <canvas ref={canvas} {...modelFrame} />
  </span>;
}
