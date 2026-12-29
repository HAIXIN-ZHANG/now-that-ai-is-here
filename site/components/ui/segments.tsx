import { segments } from '../../styled-system/recipes/segments.js';
import { Button } from './button.tsx';

export type SegmentOption = { id: string; name: string };

/** One choice out of a few, side by side, with everything first. */
export function Segments({ label, all = '全部', options, chosen, choose }: {
  label: string; all?: string; options: readonly SegmentOption[]; chosen?: string; choose: (id?: string) => void;
}) {
  // A page may mark the choice in its address before React starts. See UpdatesChoice.
  return <div className={segments()} role="group" aria-label={label} data-options={options.length + 1}>
    {[{ id: undefined, name: all }, ...options].map(({ id, name }) =>
      <Button key={name} visual={null} data-option={id ?? ''} suppressHydrationWarning aria-pressed={id === chosen} onClick={() => { if (id !== chosen) choose(id); }}>{name}</Button>)}
  </div>;
}
