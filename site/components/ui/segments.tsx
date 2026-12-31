import { SegmentedControl } from 'paperglass';
import { segments } from '../../styled-system/recipes/segments.js';

export type SegmentOption = { id: string; name: string };

/** One choice out of a few, side by side, with everything first. */
export function Segments({ label, all = '全部', options, chosen, choose }: {
  label: string; all?: string; options: readonly SegmentOption[]; chosen?: string; choose: (id?: string) => void;
}) {
  return <SegmentedControl label={label} className={segments()} data-options={options.length + 1} value={chosen ?? ''}
    options={[{ value: '', label: all }, ...options.map(({ id, name }) => ({ value: id, label: name }))]}
    onValueChange={value => choose(value || undefined)} />;
}
