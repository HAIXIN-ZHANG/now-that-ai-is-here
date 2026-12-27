import { defineRecipe } from '@pandacss/dev';
import { capsule } from './control-recipes.ts';
import { bookOutline, outlineButton } from './entrance-recipes.ts';
import { easing, elevation, hairline, layer, radius, standingBook, touch } from './foundations.ts';

// The Chinese landing page. Figma section 1224:1016. Its ground and panel colours are landingPalette.
const serif = 'token(fonts.readingChinese)';
// The bundled bold subset, first loaded for chapter titles. verify:export checks that it has every heading here.
const heading = `"Vibe Heading Serif", ${serif}`;
const muted = 'token(colors.fg.muted)';
const link = 'token(colors.fg.link)';
const cover = 'min(var(--cover), 100%)';
const phrase = { display: 'inline-block' } as const;
const phone = '@media (max-width: 767px)';
const tablet = '@media (min-width: 768px) and (max-width: 1100px)';
const narrow = '@media (max-width: 1100px)';
const motion = '@media (prefers-reduced-motion: no-preference)';
const pointer = '@media (hover: hover)';

const opening = {
  '& .landing-body': {
    maxWidth: '1240px', width: '100%', marginInline: 'auto', padding: '0 20px 32px', overflowWrap: 'anywhere', lineBreak: 'strict',
    [phone]: { padding: '0 10px 21px' },
    '& :where(h1, h2, h3, p, ul, ol)': { margin: 0, padding: 0 },
    '& :where(ul, ol)': { listStyle: 'none' },
    '& small': { display: 'block', color: muted, font: '400 1rem/1.7 token(fonts.ui)' },
  },
  '& .landing-opening': {
    padding: '104px 0 80px', textAlign: 'center', [phone]: { padding: '64px 0 52px' },
    '& h1': {
      font: `700 clamp(2rem, 5.6vw, 4.25rem)/1.32 ${heading}`, letterSpacing: '-.015em',
      [phone]: { fontSize: 'clamp(1.5rem, 7.6vw, 2rem)' },
    },
    '& h1 > span': { display: 'block' },
    '& h1 a': {
      // The padding makes the target at least 44px high without moving the line. The letters' own box is about 1.4em.
      paddingBlock: 'max(.12em, (44px - 1.35em) / 2)', color: 'inherit', textDecoration: 'underline', textDecorationColor: 'token(colors.accent.soft)',
      textDecorationThickness: '3px', textUnderlineOffset: '.32em', borderRadius: 'token(radii.sm)',
      [pointer]: { '&:hover': { color: link, textDecorationColor: 'currentColor' } },
      [motion]: { transition: 'color 200ms, text-decoration-color 200ms' },
    },
    '& .resume-card': { maxWidth: '600px', marginInline: 'auto', marginTop: '56px', [phone]: { marginTop: '32px' } },
    // The saved place takes part of the space below the title, so the books move down less.
    '&:has(.resume-card)': { paddingBottom: '56px', [phone]: { paddingBottom: '28px' } },
  },
} as const;

const panel = {
  // The page already keeps 70px free for the header. On phones that show the site's name, large text makes the header
  // several lines tall, so a section needs more room there. At ordinary sizes this is zero.
  '@media (min-width: 375px) and (max-width: 599px)': {
    '& .landing-panel': { scrollMarginTop: 'max(0px, (1rem - 22px) * 10)' },
  },
  '& .landing-panel': {
    marginBottom: '24px', padding: '96px 64px 88px', overflow: 'clip', borderRadius: radius.panel, background: 'token(colors.bg.surface)',
    boxShadow: elevation.panel,
    [tablet]: { padding: '80px 36px 72px' },
    [phone]: { marginBottom: '14px', padding: '60px 20px 56px', borderRadius: radius.panelCompact },
    '@media (forced-colors: active)': { border: '1px solid CanvasText' },
  },
  '& .landing-panel-opening': {
    marginBottom: '64px', textAlign: 'center', [phone]: { marginBottom: '40px' },
    '& h2': { font: `700 3.25rem/1.25 ${heading}`, letterSpacing: '-.01em', [phone]: { fontSize: '2.5rem' } },
    '& p': {
      marginTop: '14px', color: muted, font: '400 1.25rem/1.6 token(fonts.ui)', textWrap: 'balance', [phone]: { fontSize: '1.125rem' },
    },
    '& p span': phrase,
  },
  '& .landing-actions': {
    display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '8px 28px', marginTop: '28px',
  },
  '& :is(.landing-primary, .primary-action)': {
    ...capsule, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: '52px', padding: '10px 28px',
    borderRadius: 'token(radii.full)', font: '600 1.0625rem/1.4 token(fonts.ui)', textAlign: 'center',
  },
  '& :is(.landing-more, .landing-actions noscript a)': {
    display: 'inline-flex', alignItems: 'center', gap: '.25em', minHeight: touch, color: link, textDecoration: 'none',
    font: '500 1.0625rem/1.4 token(fonts.ui)', '&:hover': { textDecoration: 'underline' },
  },
} as const;

const books = {
  '& .landing-books > ul': {
    display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', columnGap: '40px', [tablet]: { columnGap: '24px' },
    [phone]: { gridTemplateColumns: 'minmax(0, 1fr)', rowGap: '68px' },
  },
  // On wide screens an open outline takes the row below all three books. On phones it follows its own book.
  '& .landing-books li': { '@media (min-width: 768px)': { display: 'contents' } },
  '& .landing-book': {
    '--cover': '264px', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
    [phone]: { '--cover': '226px' },
    '@media (min-width: 768px)': { gridRow: 1 },
    '& > small': { marginTop: '40px' },
    '& h3': {
      marginTop: '6px', font: `700 1.5rem/1.45 ${heading}`, textWrap: 'balance', [tablet]: { fontSize: 'clamp(1.0625rem, 2.3vw, 1.375rem)' },
    },
    '& h3 span': phrase,
    '& h3 a': {
      color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' },
      // One link per book: the title, with its target stretched over the cover.
      '&::after': {
        content: '""', position: 'absolute', zIndex: layer.raised, top: 0, insetInlineStart: `calc(50% - ${cover} / 2)`,
        width: cover, aspectRatio: '740 / 1050',
      },
    },
    '& p': {
      marginTop: '10px', font: `400 1.125rem/1.75 ${serif}`, textWrap: 'balance', '& span': { display: 'block' },
      // The longest line has 14 characters and stays whole in its column.
      [tablet]: { fontSize: 'clamp(.875rem, 1.8vw, 1rem)' },
    },
    '& .landing-actions': { marginTop: 'auto', paddingTop: '28px', [narrow]: { columnGap: '14px' } },
    // A changed or nearby place is said on its own line above the buttons.
    '& .landing-actions > :is(small, .v4-home-restart)': { flexBasis: '100%' },
    '& .landing-actions > small': { font: '400 token(fontSizes.ui.label)/1.5 token(fonts.ui)' },
    '& .landing-primary': { [narrow]: { paddingInline: '20px' } },
    '& .landing-actions button': { ...outlineButton, minWidth: 0, gap: '.25em', font: '500 1.0625rem/1.4 token(fonts.ui)' },
    '& .landing-actions button:hover': { textDecoration: 'underline' },
    '@media (scripting: none)': { '& .landing-actions button': { display: 'none' } },
  },
  ...bookOutline,
  '& .shelf-outline small': { font: '400 token(fontSizes.ui.label)/1.5 token(fonts.ui)' },
  '& .shelf-outline button': outlineButton,
  '& .shelf-outline button:hover': { textDecoration: 'underline' },
  '& .shelf-outline > div:last-child': {
    ...bookOutline['& .shelf-outline > div:last-child'],
    // About four and a half rows on phones and eight and a half on wide screens. The outline then measures its own rows.
    '--limit': 'max(200px, 12.5rem)', maxHeight: 'var(--outline-height, var(--limit))', '@media (min-width: 768px)': { '--limit': '23.5rem' },
  },
  '& .shelf-outline': { gridColumn: '1 / -1', marginTop: '24px', '@media (min-width: 768px)': { gridRow: 2, marginTop: '40px' } },

  // The cover turns on its spine towards the reader who is about to open it.
  '& .landing-cover': {
    position: 'relative', display: 'block', width: cover, transformStyle: 'preserve-3d',
    transform: 'perspective(1300px) rotateY(var(--turn, 0deg)) translateY(var(--lift, 0px))',
    '&::before': {
      content: '""', position: 'absolute', inset: 'auto 2% -7% 4%', height: '12%', background: standingBook.shade, filter: 'blur(7px)',
      transform: 'translateZ(-30px)',
    },
    '&::after': {
      content: '""', position: 'absolute', insetBlock: '1%', insetInlineStart: 'calc(100% - 16px)', width: '26px',
      background: standingBook.pages, transform: 'rotateY(90deg)', backfaceVisibility: 'hidden',
    },
    '& > span': {
      position: 'relative', display: 'block', overflow: 'hidden', borderRadius: '3px 5px 5px 3px', boxShadow: elevation.standingBook,
      transform: 'translateZ(13px)',
      '&::after': {
        content: '""', position: 'absolute', inset: 0, backgroundImage: standingBook.light, backgroundRepeat: 'no-repeat',
        backgroundSize: '100% 100%, 250% 100%', backgroundPosition: '0 0, calc(var(--sheen, 0) * 1%) 0',
      },
    },
    '& img': { display: 'block', width: '100%', height: 'auto' },
    [motion]: {
      transition: `transform 700ms ${easing.settle}`,
      '& > span::after': { transition: `background-position 700ms ${easing.settle}` },
    },
  },
  '@media (prefers-reduced-motion: no-preference) and (hover: hover)': {
    '& .landing-book:has(:is(h3 a, .landing-primary):hover) .landing-cover': { '--turn': '-24deg', '--lift': '-8px', '--sheen': 70 },
  },
  '& .landing-book:has(h3 a:focus-visible) .landing-cover': { [motion]: { '--turn': '-24deg', '--lift': '-8px', '--sheen': 70 } },
} as const;

const directions = {
  '& .landing-directions': {
    display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '56px 24px', maxWidth: '1080px', marginInline: 'auto',
    marginTop: '-12px', textAlign: 'center',
    [tablet]: { gap: '44px 12px' },
    [phone]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '36px 8px', marginTop: '-16px' },
    '& a': {
      display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', color: 'token(colors.fg.default)', textDecoration: 'none',
      borderRadius: radius.panelCompact, touchAction: 'manipulation', '&:focus-visible': { outlineOffset: 0 },
    },
    '& h3': {
      marginTop: '4px', font: `700 2rem/1.3 ${heading}`, textWrap: 'balance',
      [tablet]: { fontSize: '1.625rem' }, [phone]: { marginTop: 0, fontSize: '1.4375rem' },
    },
    '& a > span:not(.landing-model)': {
      marginTop: '6px', color: muted, font: '400 1.125rem/1.6 token(fonts.ui)', textWrap: 'balance',
      [tablet]: { fontSize: '1.0625rem' }, [phone]: { fontSize: 'token(fontSizes.ui.subhead)', lineHeight: 1.5 },
    },
    '& b': {
      marginTop: '8px', color: link, font: '500 1rem/1.7 token(fonts.ui)',
      [phone]: { marginTop: '4px', fontSize: 'token(fontSizes.ui.subhead)' },
    },
    [pointer]: { '& a:hover h3': { color: link } },
    [motion]: { '& h3': { transition: 'color 250ms' } },
    '& + .landing-actions, & + .landing-place': { marginTop: '64px' },
  },
  '& .landing-model': {
    position: 'relative', display: 'block', width: 'min(320px, 100%)', aspectRatio: '560 / 504',
    [phone]: { width: 'calc(100% + 12px)', marginInline: '-6px' },
    '& :is(img, canvas)': { position: 'absolute', inset: 0, width: '100%', height: '100%' },
    '& canvas, &[data-playing] img': { opacity: 0 },
    '&[data-playing] canvas': { opacity: 1 },
    [motion]: { transition: 'transform 160ms ease-out', 'a:active > &': { transform: 'scale(.97)' } },
  },
  '& .landing-place': {
    textAlign: 'center', '& strong': { display: 'block', font: `700 1.25rem/1.45 ${serif}`, textWrap: 'balance' },
    '& + .landing-actions': { marginTop: '20px' },
  },
} as const;

const updates = {
  '& .landing-updates': {
    maxWidth: '980px', marginInline: 'auto',
    '& li + li': { borderTop: '1px solid token(colors.border.default)' },
    '& a': {
      display: 'grid', gridTemplateColumns: 'minmax(112px, max-content) 60px minmax(0, 1fr) 32px', columnGap: '36px', alignItems: 'center', padding: '30px 24px',
      borderRadius: radius.large, color: 'token(colors.fg.default)', textDecoration: 'none',
      [tablet]: { gridTemplateColumns: 'minmax(88px, max-content) 60px minmax(0, 1fr) 24px', columnGap: '24px', padding: '26px 8px' },
      [phone]: { gridTemplateColumns: 'minmax(64px, max-content) minmax(0, 1fr)', columnGap: '18px', alignItems: 'start', padding: '24px 0' },
    },
    '& time': {
      display: 'flex', flexDirection: 'column-reverse', gap: '6px', color: muted, font: '400 1rem/1.4 token(fonts.ui)', textAlign: 'center',
      // Two digits stay on one line, and one digit takes the same room, so the titles line up.
      '& span': { whiteSpace: 'nowrap' },
      '& b': {
        minWidth: '2ch', whiteSpace: 'nowrap', color: 'token(colors.fg.default)', font: `700 3.75rem/1 ${heading}`, letterSpacing: '-.02em', [phone]: { fontSize: '2.75rem' },
      },
    },
    '& img': { display: 'block', width: '60px', height: 'auto', borderRadius: '3px', boxShadow: elevation.updateCover },
    '& :is(img, .landing-arrow)': { [phone]: { display: 'none' } },
    '& h3': { font: `700 1.625rem/1.45 ${heading}`, [phone]: { fontSize: '1.3125rem', textWrap: 'balance' } },
    '& p': {
      marginTop: '4px', color: muted, font: '400 1.0625rem/1.7 token(fonts.ui)', textWrap: 'pretty',
      '@media (min-width: 768px)': { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden' },
    },
    '& .landing-arrow': { color: link, fontSize: '1.5rem' },
    [pointer]: {
      '& a:hover': { background: 'color-mix(in srgb, token(colors.accent.default) 6%, transparent)' },
      '@media (prefers-reduced-motion: no-preference)': {
        '& a:hover .landing-arrow': { transform: 'translateX(6px)' }, '& a:hover img': { transform: 'translateY(-3px) rotate(-2deg)' },
      },
    },
    [motion]: {
      '& a': { transition: 'background 300ms' }, '& :is(img, .landing-arrow)': { transition: `transform 500ms ${easing.settle}` },
    },
  },
  '& [data-links="logs"]': { columnGap: '20px' },
} as const;

export const landingPage = defineRecipe({
  className: 'landing-page',
  base: {
    '--page-line': '1200px', '--face': serif, '--hair': hairline, background: 'token(colors.bg.canvas)', color: 'token(colors.fg.default)',
    ...opening, ...panel, ...books, ...directions, ...updates,
    // Parts below the window wait a little lower and rise once. See useSectionArrival.
    '@media screen and (prefers-reduced-motion: no-preference)': {
      '& [data-arrive="waiting"]': { opacity: 0, transform: 'translateY(18px)' },
      '& [data-arrive="arrived"]': { transition: `opacity 700ms ${easing.settle} var(--wait, 0s), transform 700ms ${easing.settle} var(--wait, 0s)` },
      '& li:nth-child(3n + 2)': { '--wait': '80ms' },
      '& li:nth-child(3n)': { '--wait': '160ms' },
    },
  },
});
