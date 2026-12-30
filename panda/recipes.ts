import { defineRecipe, defineSlotRecipe } from '@pandacss/dev';
import { contentsRow, current, rowGap, states } from './foundations.ts';

// A plain recipe, not slots: the rail, the sheet and the dock each lay these rows out again,
// and slot styles would always win over them.
export const readingNavigation = defineRecipe({
  className: 'reading-nav',
  base: {
    minWidth: 0, textStyle: 'ui',
    '& :where(.reading-nav__group)': { marginBlock: 'token(spacing.prose.blockGap)' },
    '& :where(.reading-nav__heading)': { color: 'token(colors.fg.muted)', textStyle: 'small', marginBlock: 'token(spacing.control.gap)' },
    '& :where(.reading-nav__list)': { listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: rowGap },
    '& :where(.reading-nav__item)': {
      minWidth: 0,
      '&[data-level="3"]': { marginInlineStart: 'token(spacing.control.paddingInline)' },
      '&[data-level="4"]': { marginInlineStart: 'token(spacing.card.padding)' },
    },
    '& :where(.reading-nav__link)': {
      ...contentsRow, ...states('[aria-current], [aria-disabled="true"]'), display: 'grid', alignItems: 'center',
      color: 'token(colors.fg.default)', overflowWrap: 'anywhere', '&:is([aria-current])': current,
      '&:is([aria-disabled="true"])': { color: 'token(colors.fg.disabled)', cursor: 'default' },
    },
    '& :where(.reading-nav__availability)': { display: 'block', color: 'token(colors.fg.muted)', textStyle: 'small' },
  },
});

// A reader's own size for notes and captions. It has to sit in the slots, which outrank the chapter's styles.
const ownNoteSize = {
  '[data-reader-notes] .chapter-prose &': {
    fontSize: 'var(--reader-size-notes, calc(.84375rem * var(--reader-scale, 1)))', lineHeight: '1.6',
  },
} as const;

export const callout = defineSlotRecipe({
  className: 'reading-callout', slots: ['root', 'title', 'body'],
  base: {
    root: { marginBlock: 'token(spacing.prose.blockGap)', padding: 'token(spacing.card.padding)', borderRadius: 'token(radii.shape.card)', borderWidth: 'token(borderWidths.stroke.subtle)', borderStyle: 'solid', borderColor: 'token(colors.border.default)' },
    title: { margin: 0, marginBottom: 'token(spacing.control.gap)', textStyle: 'ui', fontWeight: 600 },
    body: { '& > :first-child': { marginTop: 0 }, '& > :last-child': { marginBottom: 0 } },
  },
  variants: { tone: {
    information: { root: { backgroundColor: 'token(colors.bg.selected)', color: 'token(colors.fg.default)' } },
    caution: { root: { backgroundColor: 'token(colors.notice.bg)', color: 'token(colors.notice.fg)', borderColor: 'token(colors.border.default)' } },
  } },
  defaultVariants: { tone: 'information' },
  staticCss: ['*'],
});

export const codeBlock = defineSlotRecipe({
  className: 'reading-code', slots: ['root', 'header', 'language', 'pre', 'status', 'fallback'],
  base: {
    root: { minWidth: 0, maxWidth: '100%', marginInline: 0, marginBlock: 'token(spacing.prose.blockGap)' },
    header: {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center',
      gap: 'token(spacing.control.gap)', paddingInline: 'token(spacing.control.gap)',
    },
    language: { minWidth: 0, textStyle: 'small', color: 'token(colors.fg.muted)' },
    pre: {
      margin: 0, minWidth: 0, maxWidth: '100%', padding: 'token(spacing.card.padding)',
      backgroundColor: 'token(colors.bg.subtle)', borderRadius: '12px',
      overflowX: 'auto', overscrollBehaviorX: 'contain',
      textStyle: 'mono', whiteSpace: 'pre', overflowWrap: 'normal',
      '& code': { font: 'inherit' },
      // A reader's own code size.
      '[data-reader-code] .chapter-prose &': {
        fontSize: 'var(--reader-size-code, calc(.875rem * var(--reader-scale, 1)))', lineHeight: '1.6',
      },
    },
    status: {
      margin: 0, paddingInline: 'token(spacing.control.gap)', textStyle: 'small', color: 'token(colors.fg.muted)',
      ...ownNoteSize,
    },
    fallback: {
      display: 'block', marginBlockStart: 'token(spacing.control.gap)',
    },
  },
});

export const comparison = defineSlotRecipe({
  className: 'reading-comparison', slots: ['root', 'region', 'table', 'caption', 'header', 'cell'],
  base: {
    root: { minWidth: 0, maxWidth: '100%', marginInline: 0, marginBlock: 'token(spacing.prose.blockGap)' },
    region: { minWidth: 0, maxWidth: '100%', overflowX: 'auto', overscrollBehaviorX: 'contain' },
    table: { borderCollapse: 'collapse', width: '100%', textStyle: 'ui', color: 'token(colors.fg.default)', '& th, & td': { minWidth: '12ch', overflowWrap: 'normal', wordBreak: 'normal' } },
    caption: {
      textAlign: 'start', color: 'token(colors.fg.muted)', textStyle: 'small', marginBlockStart: 'token(spacing.control.gap)',
      ...ownNoteSize,
    },
    header: { paddingInline: 'token(spacing.table.cellInline)', paddingBlock: 'token(spacing.table.cellBlock)', textAlign: 'start', borderBottomWidth: 'token(borderWidths.stroke.subtle)', borderBottomStyle: 'solid', borderColor: 'token(colors.border.default)', verticalAlign: 'top' },
    cell: { paddingInline: 'token(spacing.table.cellInline)', paddingBlock: 'token(spacing.table.cellBlock)', textAlign: 'start', borderBottomWidth: 'token(borderWidths.stroke.subtle)', borderBottomStyle: 'solid', borderColor: 'token(colors.border.default)', verticalAlign: 'top', '& code': { whiteSpace: 'nowrap' } },
  },
});
