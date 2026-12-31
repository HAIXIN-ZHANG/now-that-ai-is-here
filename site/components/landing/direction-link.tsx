import Link from 'next/link';
import { OpeningPicture } from '../practice/opening-picture.tsx';

type Direction = { model: string; name: string; note: string; count: string; href: string };

/** One way into the practice section. The whole block is the link, and its model opens under the reader's hand. */
export function DirectionLink({ model, name, note, count, href }: Direction) {
  return <Link prefetch={false} href={href} draggable={false}>
    <OpeningPicture model={model} className="landing-model" />
    <h3>{name}</h3>
    <span>{note}</span>
    <b>{count}</b>
  </Link>;
}
