import Image from 'next/image';
import { withBasePath } from '../../config/deployment.ts';

/** A model in the pixels of its still and its large sheet. */
export const modelFrame = { width: 560, height: 504 } as const;

/** The still picture of a practice direction. The words beside it say the same. */
export function PracticePicture({ model }: { model: string }) {
  return <Image unoptimized src={withBasePath('/practice-models/' + model + '.webp', process.env.NEXT_PUBLIC_BASE_PATH)} {...modelFrame} alt="" draggable={false} />;
}
