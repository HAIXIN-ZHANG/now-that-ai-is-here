import { defineRecipe } from '@pandacss/dev';
import { firstHeaderRow } from './entrance-recipes.ts';
import { frameSides, hairline, layer, openingRow, openingRowPlace, ringInside, uiFont } from './foundations.ts';

// The table of all updates. Figma page 1331:7650.
const muted = 'token(colors.fg.muted)';
const text = 'token(colors.fg.default)';
const small = '400 token(fontSizes.ui.label)/1.71 token(fonts.ui)';
const heading = 'token(fonts.heading)';
const oneLine = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;

// The page counts its own width in rem, so larger text gets the layout of a narrower screen before anything is cut.
const columns = '@container updates (width >= 60rem)';
const pairs = '@container updates (44rem <= width < 60rem)';
const beside = '@container updates (width >= 44rem)';
const stacked = '@container updates (width < 44rem)';
// Enough for one line of a phone's row. With larger text than that, every word is shown and nothing is shortened.
const roomy = '@container updates (width >= 18rem)';

/** The sections that a reader can choose. Each needs its own rules, because a style cannot compare two attributes. */
const chosenRules = Object.fromEntries(['books', 'practice', 'shelf'].flatMap(id => {
  const chosen = `&[data-chosen=${id}]`, own = `[data-section=${id}]`;
  return [
    [`${chosen} li:not(${own}), ${chosen} :is(.updates-day, .updates-month):not(:has(${own}))`, { display: 'none' }],
    // The first row that is left has no line above it.
    [`${chosen} li${own}:not(${own} ~ li)`, { borderTopColor: 'transparent' }],
    // Nor does the first day that is left need room above it.
    [`${chosen} .updates-day:has(${own}):not(.updates-day:has(${own}) ~ *) h3`, { '--above': '6px' }],
    [`${chosen} [data-for=all]`, { display: 'none' }], [`${chosen} [data-for=${id}]`, { display: 'inline' }],
  ];
}));

const row = {
  '& .updates-day li': { borderTop: hairline, ...openingRowPlace, '&:first-child': { borderTopColor: 'transparent' } },
  '& .updates-day a': {
    ...openingRow, display: 'block', color: text, font: small,
    [stacked]: { paddingBlock: '9px', lineHeight: 1.43, '& > :not(:first-child)': { marginTop: '2px' } },
    [pairs]: { display: 'grid', gridTemplateColumns: 'minmax(0, 296fr) minmax(0, 320fr)', columnGap: '24px', rowGap: '2px', paddingBlock: '10px' },
    [columns]: { display: 'grid', gridTemplateColumns: 'minmax(11.5rem, 192fr) minmax(0, 352fr) minmax(0, 520fr)', columnGap: '24px', alignItems: 'baseline', paddingBlock: '6px' },
  },
  '&:lang(en) .updates-day a': { [columns]: { gridTemplateColumns: 'minmax(8.5rem, 152fr) minmax(0, 536fr) minmax(0, 376fr)' } },
  '& .update-name': { display: 'block', font: '400 1rem/1.5 token(fonts.ui)', [columns]: { gridArea: '1 / 2' } },
  '& .update-place': { display: 'block', color: muted, font: small, [stacked]: { lineHeight: 1.43 }, [pairs]: { lineHeight: 1.43, gridArea: '2 / 1' }, [columns]: { gridArea: '1 / 1' } },
  '& .update-place > span + span::before': { content: '" ·"' },
  '& .update-change': {
    display: 'block', minWidth: 0, color: muted, font: small,
    [roomy]: oneLine, [stacked]: { lineHeight: 1.43 }, [pairs]: { display: 'grid', alignContent: 'start', gap: '2px', gridArea: '1 / 2 / 3 / 3', lineHeight: 1.43 }, [columns]: { gridArea: '1 / 3' },
  },
  '& .update-kind': { color: text, wordBreak: 'keep-all', [columns]: { marginInlineEnd: '8px' }, [stacked]: { marginInlineEnd: '4px' } },
  '& .update-kind.change-mark': { color: 'token(colors.fg.link)', [pairs]: { justifySelf: 'start' } },
  '& .update-detail': { [pairs]: oneLine },
  // On a phone the number of new topics ends the line about the place, and the checklist has their names.
  [stacked]: {
    '& a[data-mark=added]': {
      '& .update-name': { marginBottom: '2px' },
      '& :is(.update-place, .update-change)': { display: 'inline', whiteSpace: 'normal' },
      '& .update-kind': { margin: 0, color: muted, '&::before': { content: '"· "' } },
      '& .update-detail': { display: 'none' },
    },
    // Without its section the project has no place to name.
    '&[data-chosen] a[data-mark=added] .update-place:not(:has(:nth-child(2))) ~ .update-change .update-kind::before': { content: 'none' },
  },
  '@container updates (width < 18rem)': { '& .update-kind.change-mark': { display: 'table' } },
  // The section is in the choice above, so the rows need not repeat it.
  '&[data-chosen] .update-section': { display: 'none', '& + span::before': { content: 'none' } },
} as const;

const days = {
  '& .updates-day': {
    marginInline: frameSides, position: 'relative',
    [beside]: { display: 'grid', gridTemplateColumns: '4rem minmax(0, 1fr)', borderTop: hairline, paddingBlock: '6px' },
    [columns]: { gridTemplateColumns: '5.5rem minmax(0, 1fr)', paddingBlock: '8px' },
  },
  '& .updates-day h3': {
    margin: 0, font: `700 1.25rem/1.4 ${heading}`, whiteSpace: 'nowrap',
    '&:lang(en)': { fontWeight: 600 },
    // Below the header while its own rows pass, on a ground that reaches both edges of the screen.
    [stacked]: {
      position: 'sticky', top: 'var(--below-header)', zIndex: layer.raised, marginInline: `calc(-1 * ${frameSides})`, padding: `var(--above, 18px) ${frameSides} 8px`, background: 'token(colors.bg.canvas)',
      '&::after': { content: '""', position: 'absolute', insetInline: frameSides, bottom: 0, borderBottom: hairline },
    },
    [beside]: {
      font: '600 1.25rem/1.4 token(fonts.readingEnglish)', alignSelf: 'start', position: 'sticky', top: 'calc(var(--below-header) + 2.5rem)', paddingTop: '10px', '& span': { display: 'none' },
    },
    [pairs]: { top: 'var(--below-header)' },
    '& small': { font: 'inherit', [beside]: { font: small } },
  },
  '& .updates-month > .updates-day:first-of-type h3': { '--above': '6px' },
  '& .updates-day ul': { [stacked]: { paddingBottom: '8px' } },
} as const;

export const updatesPage = defineRecipe({
  className: 'updates-page',
  base: {
    '--below-header': `calc(${firstHeaderRow} + token(borderWidths.stroke.subtle))`,
    'html:has(&)': { scrollPaddingTop: '7.5rem' },
    '& .updates-body': {
      container: 'updates / inline-size', paddingBlock: '48px 96px', color: text, overflowWrap: 'anywhere', lineBreak: 'strict',
      '@media (max-width: 1100px)': { paddingBlock: '40px 80px' }, '@media (max-width: 767px)': { paddingBlock: '28px 64px' },
      '& :where(h1, h2, h3, p, ul)': { margin: 0, padding: 0 }, '& :where(ul)': { listStyle: 'none' },
      '& [data-for]:not([data-for=all])': { display: 'none' },
      ...row, ...days, ...chosenRules,
    },
    '& .updates-opening': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '18px 24px', marginInline: frameSides, marginBottom: '40px',
      [stacked]: { display: 'block', marginBottom: '22px' }, [pairs]: { marginBottom: '32px' },
      '& h1': { textStyle: 'page-title' },
      '& .updates-choice': { [stacked]: { marginTop: '18px' }, '@media (scripting: none)': { display: 'none' } },
      '& .segments > label': { paddingInline: '20px', [stacked]: { paddingInline: '4px' } },
    },
    '& :is(.updates-month-heading, summary)': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0 14px', marginInline: frameSides, paddingBottom: '12px', [columns]: { paddingBottom: '8px' },
      '& h2': { flex: 1, whiteSpace: 'nowrap', textStyle: 'list-heading', [stacked]: { font: small, color: muted } },
      '& p': { color: muted, font: small },
    },
    '& .updates-month + .updates-month': { marginTop: '40px', [stacked]: { marginTop: '32px' } },
    // A month is one line once there are more than two. Its sign is the footer's.
    '& details.updates-month': {
      '& > summary': {
        minHeight: '52px', alignItems: 'center', paddingBlock: '8px', borderBottom: hairline, listStyle: 'none', cursor: 'pointer', '&::-webkit-details-marker': { display: 'none' },
        '&::after': { content: '"+"', color: muted, font: '500 1.125rem/1 token(fonts.ui)' },
      },
      '&[open] > summary::after': { content: '"−"' },
      '& + details.updates-month': { marginTop: 0 }, '&[open] + details.updates-month': { marginTop: '32px' },
    },
    '& .updates-columns': {
      display: 'none',
      [columns]: {
        // The day's width, less the gap that its rows do not have.
        display: 'grid', gridTemplateColumns: '4rem minmax(11.5rem, 192fr) minmax(0, 352fr) minmax(0, 520fr)', columnGap: '24px', position: 'sticky', top: 'var(--below-header)', zIndex: layer.raised,
        paddingInline: frameSides, background: 'token(colors.bg.canvas)', color: muted, font: small,
        '& span': { paddingBlock: '8px', whiteSpace: 'nowrap' },
        '&[data-stuck]': { borderBottom: hairline, marginBottom: 'calc(-1 * token(borderWidths.stroke.subtle))', '& span:first-child': { color: text, fontWeight: 700 } },
      },
    },
    '&:lang(en) .updates-columns': { [columns]: { gridTemplateColumns: '4rem minmax(8.5rem, 152fr) minmax(0, 536fr) minmax(0, 376fr)' } },
    '& .updates-end': { marginInline: frameSides, marginTop: '32px', paddingTop: '16px', color: muted, font: uiFont('subhead', 1.6), [stacked]: { marginTop: '8px' } },
    '& summary': { borderRadius: 'token(radii.shape.control)', ...ringInside },
  },
});
