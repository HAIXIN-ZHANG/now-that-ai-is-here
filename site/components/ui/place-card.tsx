import Link from 'next/link';
import { placeCard } from '../../styled-system/recipes/place-card.js';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';

/** One place to go next: where it is, what it is called and a single action. */
export function PlaceCard({ caption, title, note, href, action }: {
  caption: string; title: string; note?: string; href: string; action: string;
}) {
  return <div className={placeCard()}>
    <div><small>{caption}</small><strong>{title}</strong>{note && <span>{note}</span>}</div>
    <Link prefetch={false} className={primaryAction()} href={href} aria-label={action + ' · ' + title}>{action}</Link>
  </div>;
}
