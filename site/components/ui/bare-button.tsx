import type { ComponentPropsWithRef } from 'react';

/** A button that paperglass has no match for, such as a place of the reader's dock. All of its look comes from the recipe around it. */
export function BareButton(props: ComponentPropsWithRef<'button'>) {
  return <button type="button" {...props} />;
}
