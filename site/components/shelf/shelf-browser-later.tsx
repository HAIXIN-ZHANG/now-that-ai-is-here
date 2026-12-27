'use client';

import dynamic from 'next/dynamic';

// The home page shares its route file with the shelf, so everything named there would load on both.
// This keeps the shelf's own code out of the home page. The server still writes the whole shelf into its HTML.
export const ShelfBrowser = dynamic(() => import('./shelf-browser.tsx').then(module => module.ShelfBrowser));
