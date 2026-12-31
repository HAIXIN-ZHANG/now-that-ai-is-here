'use client';

import { useState } from 'react';
import { Dialog, Drawer, type DialogProps } from 'paperglass';

/** A window over the page: in the middle of a wide screen, and from the lower edge of a phone. */
export function Window(props: DialogProps) {
  return props.open ? <OpenWindow {...props} /> : null;
}

/** It stays the one that it opened as. The other one would start anew and lose the focus and what is unfolded. */
function OpenWindow(props: DialogProps) {
  const [low] = useState(() => window.matchMedia('(max-width: 599px)').matches);
  return low ? <Drawer side="bottom" {...props} /> : <Dialog {...props} />;
}
