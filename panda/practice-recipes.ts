import { defineRecipe } from '@pandacss/dev';
import { colourChange, currentTint, easing, elevation, focusRing, frameSides, hairline, lyingShade, motion, openingPicture, openingRow, openingRowPlace, phone, pointer, radius, ringInside, size, tablet, textLink, tinted, touch, uiFont, wide } from './foundations.ts';

// Practice: the index, how-to-use, project, direction and list pages in the shared page column. A topic's page is in practice-topic-recipe.ts.
const heading = 'token(fonts.heading)';
const muted = { color: 'token(colors.fg.muted)', font: uiFont('subhead', 1.6) } as const;
const card = { borderRadius: 'token(radii.shape.panel)', background: 'token(colors.bg.subtle)' } as const;

/** Short code keeps to one line. site/components/practice/topic-text.tsx marks its words. */
export const inlineCode = { font: '.94em token(fonts.mono)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', '& .code-word': { whiteSpace: 'nowrap' } } as const;
/** Round the number of a topic to do first. The page says what it means, and each row has the words for screen readers. */
export const ring = {
  display: 'inline-grid', placeItems: 'center', border: '1.2px solid', borderColor: 'token(colors.fg.muted)', borderRadius: '50%', color: 'token(colors.fg.default)', fontVariantNumeric: 'tabular-nums',
} as const;

const marker = {
  display: 'grid', placeItems: 'center', width: '28px', height: '28px', border: '1px solid token(colors.border.control)', borderRadius: '50%',
  color: 'token(colors.fg.link)', font: uiFont('footnote', 1, 600),
} as const;

// A picture of the first version, in the paper of its page. It lies at the angle of the models and nothing in it answers the pointer.
const accent = 'token(colors.accent.default)';
const edge = `color-mix(in srgb, ${accent} 18%, token(colors.bg.canvas))`;
const dot = 'radial-gradient(circle, color-mix(in srgb, token(colors.onAccent) 75%, transparent) 3px, transparent 3.5px)';
const thickness = Array.from({ length: 8 }, (_, i) => `${-0.8 * (i + 1)}px ${i + 1}px 0 ${edge}`).join(', ');
const preview = {
  display: 'grid', placeItems: 'center', width: '276px', maxWidth: '100%', height: '252px', color: 'token(colors.fg.default)', cursor: 'default', userSelect: 'none',
  '& > div': {
    display: 'grid', justifyItems: 'start', gap: '2px', width: '178px', padding: '0 16px 14px', borderRadius: '14px', background: 'token(colors.bg.canvas)',
    transform: 'translate(2px, -6px) rotateX(48deg) rotateZ(-32deg)', transformStyle: 'preserve-3d', boxShadow: `${thickness}, -22px 30px 36px ${lyingShade}`,
  },
  // The bar of a browser window, with its three dots.
  '& i': {
    justifySelf: 'stretch', height: '24px', margin: '0 -16px 12px', borderRadius: '14px 14px 0 0', backgroundColor: accent,
    backgroundImage: `${dot}, ${dot}, ${dot}`, backgroundSize: '11px 24px', backgroundRepeat: 'no-repeat',
    backgroundPosition: '10px 0, 21px 0, 32px 0',
  },
  '& strong': { font: `700 1.3125rem/1.35 ${heading}` },
  '& span': { color: 'token(colors.fg.muted)', font: '400 .875rem/1.5 token(fonts.ui)' },
  '& em': {
    justifySelf: 'stretch', marginTop: '12px', paddingBottom: '4px', borderBottom: `2px solid color-mix(in srgb, ${accent} 30%, transparent)`, font: '400 1rem/1.5 token(fonts.ui)',
  },
  '& b': {
    marginTop: '16px', padding: '4px 18px', borderRadius: '8px', background: accent, color: 'token(colors.onAccent)', font: '600 .875rem/1.5 token(fonts.ui)',
    transform: 'translateZ(14px)', boxShadow: `-5px 8px 10px ${lyingShade}`,
  },
  '@media (forced-colors: active)': { '& > div': { border: '1px solid CanvasText' } },
} as const;

export const practicePage = defineRecipe({
  className: 'practice-page',
  base: {
    color: 'token(colors.fg.default)',
    '@media (min-width: 768px)': { paddingBlockEnd: '72px' },
    // Low specificity: shared components inside the page keep their own type.
    '& :where(h2, h3, p, ul, ol, dl, dd)': { margin: 0 },
    '& :where(ul, ol)': { padding: 0, listStyle: 'none' },
    '& :where(small)': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.5) },
    '& h2': { margin: '36px 0 12px', font: '700 1.0625rem/1.53 token(fonts.ui)', letterSpacing: 0, scrollMarginBlockStart: '5rem' },
    '& code': inlineCode,
    '& .practice-dek': { marginTop: '8px', color: 'token(colors.fg.muted)', font: '400 1rem/1.625 token(fonts.ui)' },
    '& .practice-note': { ...muted, marginTop: '4px' },
    '& h2 + .practice-note': { marginTop: '-4px' },
    '& .practice-note + .practice-changed': { marginTop: 0 },
    // How many are ticked, in words and as a line. It always keeps its place, so that the first tick moves nothing.
    '& .practice-progress': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '8px 12px', marginTop: '20px', color: 'token(colors.fg.muted)', font: uiFont('label', 1.5),
      '& strong': { color: 'token(colors.fg.default)', fontWeight: 500 },
      '& > span:last-child': {
        gridColumn: '1 / -1', overflow: 'hidden', height: '6px', borderRadius: '3px', background: 'token(colors.border.default)', '@media (forced-colors: active)': { border: '1px solid CanvasText' },
        '& > span': { display: 'block', height: '100%', borderRadius: 'inherit', background: accent, '@media (forced-colors: active)': { background: 'Highlight' } },
      },
    },
    // The line moves with a tick made here. When the page opens it is simply where it was.
    [motion]: { '&:has(input[data-now]) .practice-progress > span:last-child > span': { transition: `width 250ms ${easing.settle}` } },
    '& .practice-notes': { ...muted, marginTop: '20px', '& p + p': { marginTop: '4px' } },
    '& .resume-card': { marginTop: '20px' },
    '& h2 + .resume-card': { marginTop: 0 },
    // Its words line up with the text around them; the room of the button is outside.
    '& .practice-links': { display: 'flex', flexWrap: 'wrap', columnGap: '22px', '& > button': { marginInlineStart: '-12px' } },

    '& .practice-note + :is(.row-list, .practice-versions)': { marginTop: '12px' },
    '& .row-list + .practice-notes': { marginTop: '16px' },
    '& .practice-text': { font: '400 1rem/1.75 token(fonts.ui)' },

    '& .practice-preview': preview,

    // Project: version 1 in full, the later ones named.
    '& .practice-version': {
      ...card, display: 'grid', justifyItems: 'center', gap: '24px', marginTop: '28px', padding: '20px 18px 24px',
      '& > div:first-child': { display: 'grid', gap: '4px', width: '100%' },
      '& h2': { margin: 0, font: `700 1.5rem/1.42 ${heading}` },
      '& p': { font: '400 1rem/1.625 token(fonts.ui)' },
      '& p:first-child': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.57, 500) },
      '& p:last-child': muted,
      '& .practice-version-look': { display: 'grid', justifyItems: 'center', gap: '12px' },
      '& .practice-version-action': { width: '100%', '&:empty': { display: 'none' }, '& > a': { width: '100%' } },
      '@media (min-width: 768px)': {
        gridTemplateColumns: 'minmax(0, 1fr) auto', gridTemplateRows: '1fr auto auto 1fr', gap: '0 32px', padding: '28px',
        '& > div:first-child': { gridArea: '2 / 1' },
        '& .practice-version-action': { gridArea: '3 / 1', width: 'auto', marginTop: '20px', justifySelf: 'start' },
        '& .practice-version-look': { gridArea: '1 / 2 / -1 / 3' },
      },
    },

    // How to use.
    '& .practice-chat': {
      ...card, display: 'grid', gap: '12px', marginTop: '12px', padding: '18px',
      '& li': {
        justifySelf: 'start', maxWidth: '91%', padding: '10px 14px', border: hairline, borderRadius: '18px', background: 'token(colors.bg.canvas)',
        font: uiFont('subhead', 1.6),
      },
      '& li[data-from="ai"] p:first-of-type': { marginBottom: '2px', color: 'token(colors.fg.muted)', font: uiFont('label', 1.57, 500) },
      '& li[data-from="reader"]': {
        justifySelf: 'end', borderColor: 'transparent', background: 'token(colors.accent.default)', color: 'token(colors.onAccent)',
      },
    },
    '& .practice-chat + .practice-note': { marginTop: '12px' },
    '& .practice-info': {
      ...card,
      '& > div': { display: 'grid', gridTemplateColumns: '64px minmax(0, 1fr)', gap: '12px', padding: '13px 18px' },
      '& > div + div': { borderTop: hairline },
      '& dt': { color: 'token(colors.fg.muted)', font: '500 token(fontSizes.ui.label)/1.625rem token(fonts.ui)' },
      '& dd': { font: '400 1rem/1.625 token(fonts.ui)' },
    },
    '& .practice-info + .practice-note': { marginTop: '12px' },

    '& .practice-stage': { marginTop: '20px' },
    '& .practice-stage-heading': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '0 12px', margin: '36px 0 12px',
      '& h2': { margin: 0 },
    },

    '& .practice-steps': {
      display: 'grid', counterReset: 'step',
      '& li': {
        position: 'relative', display: 'grid', gridTemplateColumns: '28px minmax(0, 1fr)', gap: '14px', paddingBottom: '16px',
        counterIncrement: 'step', font: '400 1rem/1.625 token(fonts.ui)',
      },
      '& li::before': {
        ...marker, content: 'counter(step)', marginTop: '-1px',
      },
      '& li:not(:last-child)::after': {
        content: '""', position: 'absolute', insetBlock: '29px 3px', insetInlineStart: '13.5px', borderInlineStart: hairline,
      },
      '& li:last-child': { paddingBottom: 0 },
    },
    '& .practice-versions': {
      counterReset: 'step 1',
      '& li': { paddingBottom: '24px' },
      '& li::before': { borderColor: 'token(colors.border.default)', color: 'token(colors.fg.muted)' },
      '& li > div': { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'baseline', gap: '2px 12px' },
      '& h3': { font: `700 1.125rem/1.45 ${heading}`, letterSpacing: 0 },
      '& p': { gridColumn: '1 / -1' },
      '& p:last-child': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.57) },
    },
    '& .practice-copy': {
      marginBlock: '28px 20px',
      '& :is(a, button)': { width: 'fit-content', '@media (max-width: 599px)': { width: '100%', minHeight: size.wideButton } },
    },

    '& .practice-ring': { ...ring, width: '24px', height: '24px', font: uiFont('footnote', 1, 600) },
    '@media (scripting: none)': {
      '& button': { display: 'none' },
    },
  },
});

const sheet = { borderRadius: radius.large, background: 'token(colors.bg.surface)', boxShadow: elevation.card } as const;
const ground = 'token(colors.bg.inset)';

// The card of the small topic at the door. Unlike the drawing above, it stands upright and answers the pointer.
export const signUpCard = defineRecipe({
  className: 'sign-up-card',
  base: {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', justifyItems: 'start', rowGap: '4px', width: '100%', maxWidth: '300px', padding: '20px',
    borderRadius: radius.large, background: 'token(colors.bg.surface)', boxShadow: elevation.window, color: 'token(colors.fg.default)',
    '& strong': { font: `700 1.1875rem/1.47 ${heading}` },
    '& > :is(small, p)': { gridColumn: '1 / -1' },
    '& small': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.43) },
    '&& p': { color: 'inherit', marginTop: '6px', font: '500 1.25rem/1.4 token(fonts.ui)', textAlign: 'start', fontVariantNumeric: 'tabular-nums' },
    // The way back to three places keeps its corner, so that nothing moves when it appears.
    '& button:first-of-type': { gridArea: '1 / 2', marginBlock: '-8px', marginInlineEnd: '-12px', '&:disabled': { visibility: 'hidden' } },
    '& button:last-of-type': { gridColumn: '1 / -1', width: '100%', marginTop: '14px' },
    '@media (forced-colors: active)': { border: '1px solid CanvasText' },
  },
});

// One thing to do before choosing anything: the words, the card on its own ground, and the button under the words.
const doorstep = {
  '& .practice-doorstep': {
    ...sheet, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 45%', gridTemplateRows: '1fr auto', background: `linear-gradient(to left, ${ground} 45%, token(colors.bg.surface) 0)`,
    '& > div:first-child': { alignSelf: 'end', padding: '40px 40px 0' },
    '& > div:last-child': { display: 'grid', justifyItems: 'start', gap: '14px', padding: '14px 40px 40px' },
    '& > div:first-child > h2': { margin: 0, font: `700 1.75rem/1.43 ${heading}`, [phone]: { fontSize: '1.375rem' } },
    '& > div:first-child > p': { marginTop: '10px', color: 'token(colors.fg.muted)', font: '400 1.0625rem/1.65 token(fonts.ui)', textWrap: 'pretty' },
    '& .sign-up-card': { gridArea: '1 / 2 / -1 / 3', placeSelf: 'center', marginBlock: '40px' },
    [tablet]: { '& > div:first-child': { paddingInline: '32px' }, '& > div:last-child': { paddingInline: '32px' } },
    [phone]: {
      display: 'block', padding: '20px 22px 22px', background: 'token(colors.bg.surface)', '& > div:first-child, & > div:last-child': { padding: 0 },
      '& .sign-up-card': { maxWidth: 'none', marginBlock: '18px 20px', background: ground },
    },
  },
} as const;

const startingPoints = {
  '& .practice-choices': {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 384px', gap: '24px', [tablet]: { gridTemplateColumns: 'minmax(0, 1fr)' },
    [phone]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: '14px' },
    '& h3': { font: `700 1.75rem/1.43 ${heading}`, [phone]: { fontSize: '1.375rem' } },
    '& p': { marginTop: '18px', color: 'token(colors.fg.muted)', font: '400 1.0625rem/1.65 token(fonts.ui)', textWrap: 'pretty', [phone]: { marginTop: '12px' } },
  },
  // With a small topic at the door, the two ways on are as wide as each other and neither has a picture.
  '& .practice-choices[data-even]': {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', [tablet]: { gridTemplateColumns: 'minmax(0, 1fr)' }, [phone]: { gridTemplateColumns: 'minmax(0, 1fr)' },
    '& .practice-start': { display: 'block', background: 'token(colors.bg.surface)', '& p': { marginTop: '8px' } },
    '& .practice-gap': { paddingTop: '40px', paddingInline: '40px', [tablet]: { paddingTop: '28px', paddingInline: '32px' }, [phone]: { paddingTop: '20px', paddingInline: '22px' } },
  },
  // The picture stands on its own ground at the end of the card.
  '& .practice-start': {
    ...sheet, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 288px', alignItems: 'center', background: `linear-gradient(to left, ${ground} 288px, token(colors.bg.surface) 0)`,
    '& > div:first-child': { containerType: 'inline-size', padding: '40px', [tablet]: { padding: '32px' } },
    '& .practice-preview': { ...preview, justifySelf: 'center', '& > div': { ...preview['& > div'], background: 'token(colors.bg.surface)' } },
    [tablet]: { gridTemplateColumns: 'minmax(0, 1fr) 264px', background: `linear-gradient(to left, ${ground} 264px, token(colors.bg.surface) 0)` },
    [phone]: { display: 'block', background: 'token(colors.bg.surface)', '& > div:first-child': { padding: '20px 22px 22px' }, '& .practice-preview': { display: 'none' } },
  },
  '& .practice-track': {
    display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr)) auto', columnGap: '4px', margin: '18px 0', counterReset: 'version',
    '& li': {
      position: 'relative', display: 'grid', justifyItems: 'start', gap: '8px', counterIncrement: 'version', color: 'token(colors.fg.muted)', font: uiFont('label', 1.43),
    },
    '& li::before': {
      ...marker, content: 'counter(version)', borderColor: 'token(colors.border.default)', background: ground, color: 'token(colors.fg.muted)',
    },
    '& li:not(:last-child)::after': { content: '""', position: 'absolute', top: '14px', insetInline: '34px 2px', borderTop: hairline },
    '& li:first-child': { color: 'inherit', fontWeight: 700 },
    '& li:first-child::before': {
      borderColor: 'token(colors.accent.default)', background: 'token(colors.accent.default)', color: 'token(colors.onAccent)',
    },
    // With large text five names in one row would break into single characters.
    '@container (width < 14rem)': {
      gridTemplateColumns: 'minmax(0, 1fr)', rowGap: '8px',
      '& li': { gridTemplateColumns: 'auto minmax(0, 1fr)', alignItems: 'center' }, '& li:not(:last-child)::after': { display: 'none' },
    },
  },
  '& .practice-gap': {
    ...sheet, padding: '38px 32px 26px',
    '& p': { marginTop: '8px' }, '& .practice-topics': { marginTop: '20px' },
    [tablet]: {
      display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gridTemplateRows: 'auto auto 1fr', columnGap: '40px', padding: '28px 32px',
      '& h3': { fontSize: '1.5rem' }, '& > *': { gridColumn: 1, justifySelf: 'start' }, '& .practice-topics': { gridArea: '1 / 2 / -1 / 3', justifySelf: 'stretch', marginTop: 0 },
    },
    [phone]: { padding: '20px 22px 12px', '& h3': { fontSize: '1.25rem' }, '& .practice-topics': { display: 'none' } },
  },
} as const;

const directions = {
  '& .practice-directions': {
    display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '24px',
    '& > li': { ...sheet, padding: '20px 22px 16px' },
    '& .opening-picture': { ...openingPicture, width: 'auto', height: '124px', maxWidth: '100%', marginInline: 'auto' },
    '& h3': { textStyle: 'item-title', marginTop: '12px' },
    '& p': { display: 'grid', justifyItems: 'start' },
    [tablet]: {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      '& > li': { display: 'grid', gridTemplateColumns: '112px minmax(0, 1fr)', alignContent: 'center', columnGap: '14px', padding: '16px' },
      '& > li:last-child:nth-child(odd)': { gridColumn: '1 / -1' },
      '& .opening-picture': { ...openingPicture, gridRow: '1 / span 2', width: '100%', alignSelf: 'center' }, '& h3': { marginTop: 0, alignSelf: 'end' },
      '& p': { display: 'flex', flexWrap: 'wrap', columnGap: '18px' },
    },
    // A card with one link opens as a whole.
    [wide]: {
      '& > li:has(p > a:only-child)': {
        position: 'relative', '& a::after': { content: '""', position: 'absolute', inset: 0, borderRadius: radius.large }, '& a:active': { background: 'none' },
        '& a:focus-visible': { outline: 'none', '&::after': focusRing },
        transition: colourChange, [pointer]: { '&:hover:not(:active)': { background: tinted('hover', 'token(colors.bg.surface)') } }, '&:active': { background: tinted('pressed', 'token(colors.bg.surface)') },
      },
    },
    // On phones the directions are the rows of one card, each with its picture at the start. Figma page 29, LV · 06.
    [phone]: {
      ...sheet, display: 'block',
      '& > li': {
        display: 'grid', gridTemplateColumns: '72px minmax(0, 1fr)', alignItems: 'center', columnGap: '14px', padding: '10px 16px 6px 12px',
        borderRadius: 0, background: 'none', boxShadow: 'none', '& + li': { borderTop: hairline },
      },
      '& .opening-picture': { ...openingPicture, gridRow: '1 / span 2', width: '72px', height: 'auto', marginInline: 0 }, '& h3': { marginTop: 0, alignSelf: 'end', fontSize: '1.125rem', lineHeight: 1.4 },
      '& p': { display: 'flex', flexWrap: 'wrap', alignSelf: 'start', columnGap: '14px' },
    },
  },
} as const;

const fields = {
  '& .practice-topics': {
    '& li': openingRowPlace, '& li + li': { borderTop: hairline },
    '& :is(a, li > span)': { display: 'flex', minHeight: size.row, color: 'inherit', font: '400 1rem/1.5 token(fonts.ui)' }, '& a': openingRow,
    '& li > span': { alignItems: 'center', justifyContent: 'space-between', gap: '12px', color: 'token(colors.fg.muted)' },
    '& small': { flex: 'none' },
  },
  // One card: the fields on their own ground, and the lists of the chosen one beside them. On phones the fields are a strip on top.
  '& .practice-fields': {
    ...sheet, overflow: 'hidden', [wide]: { display: 'grid', gridTemplateColumns: '232px minmax(0, 1fr)' }, [tablet]: { gridTemplateColumns: '188px minmax(0, 1fr)' },
    '& [role=tablist]': {
      position: 'relative', background: ground, boxShadow: 'none', gap: '4px',
      [wide]: {
        display: 'grid', alignContent: 'start', padding: '20px 14px',
        // The tint slides to the chosen field. Every field is as high as the next.
        '&::before': {
          content: '""', position: 'absolute', inset: '20px 14px auto', height: touch, borderRadius: 'token(radii.shape.control)', background: currentTint, translate: '0 calc(var(--at) * (44px + 4px))',
          [motion]: { transition: `translate 200ms ${easing.settle}` }, '@media (forced-colors: active)': { border: '2px solid Highlight' },
        },
      },
      [phone]: { padding: '12px 14px' },
      '@media (scripting: none)': { display: 'none' },
    },
    '& [role=tab]': {
      height: 'auto', minHeight: touch, justifyContent: 'space-between', paddingInline: '14px', borderRadius: 'token(radii.shape.control)', color: 'token(colors.fg.default)', font: '400 1rem/1.5 token(fonts.ui)',
      '&::after': { display: 'none' },
      '& > span': { minWidth: 0, padding: 0, background: 'none', color: 'token(colors.fg.muted)', font: uiFont('label', 1.5) },
      [pointer]: { '&:hover:not([data-selected])': { background: 'token(colors.state.hover)' } }, '&:active:not([data-selected])': { background: 'token(colors.state.pressed)' },
      '&[data-selected]': { color: 'token(colors.fg.link)', fontWeight: 600, '& > span': { color: 'inherit' }, [phone]: { background: currentTint } },
      [phone]: { borderRadius: 'token(radii.full)', gap: '6px' },
    },
    '& [role=tabpanel]': {
      padding: '26px 34px 22px', [tablet]: { padding: '22px 26px 18px' }, [phone]: { padding: '6px 20px 8px' }, ...ringInside,
      [motion]: { '&:not([hidden])': { animation: `field-arrive 200ms ${easing.settle}` } },
      '@media (scripting: none)': { '&[hidden]': { display: 'block' }, gridColumn: '1 / -1' },
    },
  },
  '& .practice-field-name': {
    display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '10px', '& h3': { textStyle: 'item-title', fontSize: '1.5rem' }, '& small': { flex: 'none' },
    [phone]: { '@media (scripting: enabled)': { display: 'none' } },
  },
  '& .practice-field-lists': {
    display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: '36px', '@media (max-width: 1100px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
    // The whole block is the link. Its tint stands without the lines above and below it.
    '& li': {
      borderTop: hairline, '&:first-child': { borderTop: 0 }, '@media (min-width: 1101px)': { '&:nth-child(2)': { borderTop: 0 } },
      [pointer]: {
        '&:has(a:hover)': { borderTopColor: 'transparent' },
        '@media (max-width: 1100px)': { '&:has(a:hover) + li': { borderTopColor: 'transparent' } }, '@media (min-width: 1101px)': { '&:has(a:hover) + li + li': { borderTopColor: 'transparent' } },
      },
    },
    '& li > *': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignContent: 'start', gap: '1px 12px', height: '100%', marginInline: '-14px', padding: '13px 14px 14px', borderRadius: 'token(radii.shape.control)',
      color: 'token(colors.fg.muted)', textDecoration: 'none', [phone]: { marginInline: '-12px', paddingInline: '12px' },
    },
    '& a': {
      color: 'inherit', transition: colourChange, ...ringInside,
      [pointer]: { '&:hover': { background: 'token(colors.state.hover)', '& strong': { color: 'token(colors.fg.link)' } } }, '&:active': { background: 'token(colors.state.pressed)' },
    },
    '& strong': { font: '500 1rem/1.5 token(fonts.ui)' },
    '& small': { paddingTop: '2px' },
    '& small + span': { gridColumn: '1 / -1', color: 'token(colors.fg.muted)', font: '400 .9375rem/1.6 var(--serif)', textWrap: 'pretty' },
  },
} as const;

// Page 25: the enrolment project is the front door until a direction opens in English.
const frontDoor = {
  '& .practice-single': {
    gridTemplateColumns: 'minmax(0, 1fr)',
    '& h2': { marginBottom: 0, font: `700 1.75rem/1.43 ${heading}`, [phone]: { fontSize: '1.375rem' } },
    '@media (min-width: 1101px)': {
      '& .practice-start': { gridTemplateColumns: 'minmax(0, 1fr) 36.667%', background: `linear-gradient(to left, ${ground} 36.667%, token(colors.bg.surface) 0)` },
    },
  },
  '& .practice-start p + a': { marginTop: '20px', maxWidth: '100%' },
  '& :is(.practice-front-stages, .practice-front-chapters)': {
    display: 'grid', gap: '24px',
    '& li': { ...sheet, minWidth: 0 },
    '& a': {
      display: 'grid', gap: '6px', padding: '22px', height: '100%', color: 'inherit', textDecoration: 'none',
      borderRadius: 'inherit', transition: colourChange, '&:focus-visible': focusRing,
      [pointer]: { '&:hover': { background: 'token(colors.state.hover)' } },
      '&:active': { background: 'token(colors.state.pressed)' },
      '& > span:last-child': { alignSelf: 'end', paddingTop: '6px', color: 'token(colors.fg.link)', font: '400 1rem/1.5 token(fonts.ui)' },
    },
    '& strong': { font: `700 1.1875rem/1.47 ${heading}` },
    [phone]: {
      ...sheet, gap: 0,
      '& li': { background: 'transparent', borderRadius: 0, boxShadow: 'none', '& + li': { borderTop: hairline } },
      '& a': { alignItems: 'center', padding: '13px 18px', gap: '2px 14px', borderRadius: 'token(radii.shape.control)' },
      '& a > span:last-child': { alignSelf: 'center', gridArea: '1 / -2 / 3 / -1', paddingTop: 0, fontSize: '.875rem' },
      '& strong': { font: '400 1rem/1.5 token(fonts.ui)' },
    },
    '@media (forced-colors: active)': { '& li': { border: '1px solid CanvasText' } },
  },
  '& .practice-front-stages': {
    gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
    '& a': { gridTemplateRows: 'auto auto 1fr auto' },
    '& a > span:first-child': { color: 'token(colors.fg.link)', font: `400 2.625rem/1.1 ${heading}` },
    [tablet]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
    [phone]: {
      gridTemplateColumns: 'minmax(0, 1fr)',
      '& a': { gridTemplateColumns: 'auto minmax(0, 1fr) fit-content(35%)', gridTemplateRows: 'auto auto' },
      '& a > span:first-child': { gridRow: '1 / 3', fontSize: '1.5rem' },
    },
  },
  '& .practice-front-chapters': {
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    '& a': { gridTemplateRows: 'auto 1fr auto' },
    [phone]: {
      gridTemplateColumns: 'minmax(0, 1fr)',
      '& a': { gridTemplateColumns: 'minmax(0, 1fr) auto', gridTemplateRows: 'auto auto' },
      '& a > span > span:first-child': { display: 'none' },
    },
  },
} as const;

const newest = {
  '& h2:has(+ .practice-updates)': { marginBottom: '14px' },
  '& .practice-updates': {
    ...sheet, marginBottom: '16px', padding: '10px 28px', [phone]: { padding: '4px 18px' },
    '& li': openingRowPlace, '& li + li': { borderTop: hairline },
    '& a': {
      ...openingRow, display: 'grid', gridTemplateColumns: 'minmax(0, 300fr) minmax(0, 704fr) auto', alignItems: 'baseline', gap: '2px 24px',
      color: 'inherit', [phone]: { gridTemplateColumns: 'minmax(0, 1fr) auto', columnGap: '12px', paddingBlock: '9px' },
    },
    '& strong': { font: '400 1rem/1.5 token(fonts.ui)' },
    '& :is(time, .update-change)': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.43) },
    '& .update-change': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', [phone]: { gridArea: '2 / 1' } },
    '& .update-kind': { marginInlineEnd: '8px', '&:not(.change-mark)': { color: 'token(colors.fg.default)', [phone]: { color: 'inherit' } } },
    // A phone has room for what happened. The checklist has the names.
    '& .update-detail': { [phone]: { display: 'none' } },
  },
} as const;

export const practiceIndex = defineRecipe({
  className: 'practice-index',
  base: {
    '--serif': 'token(fonts.readingChinese)', '&:lang(en)': { '--serif': 'token(fonts.readingEnglish)' },
    '& .practice-body': {
      paddingInline: frameSides, paddingBlock: '56px', overflowWrap: 'anywhere', color: 'token(colors.fg.default)',
      [tablet]: { paddingTop: '44px' }, [phone]: { paddingBlock: '26px 36px' },
      '& :where(h1, h2, h3, p, ul, ol)': { margin: 0, padding: 0 }, '& :where(ul, ol)': { listStyle: 'none' },
      '& small': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.43) },
      '& h2': { textStyle: 'list-heading', marginBottom: '24px', scrollMarginBlockStart: '5rem', [phone]: { marginBottom: '16px' } },
      '& > section': { marginTop: '56px', [phone]: { marginTop: '44px' } },
    },
    '& .practice-opening': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'end', columnGap: '24px',
      '& h1': { textStyle: 'section-title' },
      '& p': { textStyle: 'lead', marginTop: '12px', maxWidth: '40em', color: 'token(colors.fg.muted)' },
      '& .side-link': { marginTop: '12px', fontSize: '1rem' },
      '& .resume-card': { width: '384px' },
      [tablet]: { gridTemplateColumns: 'minmax(0, 1fr)', '& p': { maxWidth: '32em' }, '& .resume-card': { width: 'auto', marginTop: '20px' } },
      [phone]: { gridTemplateColumns: 'minmax(0, 1fr)', '& .resume-card': { width: 'auto', marginTop: '20px' } },
    },
    ...doorstep, ...startingPoints, ...directions, ...fields, ...newest, ...frontDoor,
    '& .side-link': { fontSize: '1rem' },
    '& :is(.practice-later, .practice-notes)': { marginTop: '24px', color: 'token(colors.fg.muted)', font: uiFont('subhead', 1.6), [phone]: { marginTop: '18px' } },
    '& .practice-notes': { maxWidth: '720px', marginTop: '56px', [phone]: { marginTop: '44px' } },
    '@media (forced-colors: active)': { '& :is(.practice-doorstep, .practice-choices > div, .practice-directions > li, .practice-fields, .practice-updates)': { border: '1px solid CanvasText' } },
  },
});

// On Volume I's page, between the reading routes and the other two books.
export const practicePanel = defineRecipe({
  className: 'practice-panel',
  base: {
    '& a': { color: 'token(colors.fg.link)', ...textLink },
    '& h2 a': { display: 'inline-flex', alignItems: 'center', gap: '.25em', minHeight: touch },
    '& .practice-panel-card': {
      display: 'grid', marginTop: '8px', padding: '16px 20px 8px', borderRadius: radius.large, background: 'token(colors.bg.inset)',
      '& p': { display: 'grid', gap: '2px', margin: 0 },
      '& small': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.57), '& span': { display: 'inline-block' } },
      // The book page around it sets this font by language.
      '& strong': { font: '700 1.125rem/1.45 var(--serif)' },
      '& div': { display: 'flex', flexWrap: 'wrap', columnGap: '22px', marginTop: '4px' },
      '& div a': { display: 'inline-flex', alignItems: 'center', font: uiFont('subhead', 1.45, 500) },
    },
    '@media (min-width: 768px)': {
      '& .practice-panel-card': {
        gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: '20px', padding: '16px 20px', '& div': { marginTop: 0 },
      },
    },
  },
});
