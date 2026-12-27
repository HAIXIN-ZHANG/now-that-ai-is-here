import { defineRecipe } from '@pandacss/dev';
import { shelfCover } from './foundations.ts';

// The shelf 随便写. Figma page 1239:2, the version 3 frames.
const reading = 'token(fonts.readingChinese)';
const heading = `"Vibe Heading Serif", ${reading}`;

/** A shelf book's front. The width comes from its place. The height is fixed by the shape, so nothing moves while a page loads. */
export const bookCover = defineRecipe({
  className: 'book-cover',
  base: {
    position: 'relative', display: 'block', width: '100%', aspectRatio: '240 / 341', overflow: 'hidden', borderRadius: '2px 5px 5px 2px',
    // Paper grain and the fold beside the spine lie over a drawn cover and over a picture alike.
    '&::after': { content: '""', position: 'absolute', inset: 0, borderRadius: 'inherit', background: `${shelfCover.spine}, ${shelfCover.grain}`, pointerEvents: 'none' },
    '& > :is(svg, img)': { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
    '& .cover-title': { fontFamily: heading, fontWeight: 700, '&[data-reading-font]': { fontFamily: reading } },
    '& .cover-author': { fontFamily: 'token(fonts.ui)', fontWeight: 500 },
  },
});
