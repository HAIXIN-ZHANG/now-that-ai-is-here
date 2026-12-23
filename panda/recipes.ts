import { defineRecipe, defineSlotRecipe } from '@pandacss/dev';

// Recipes that draw their own button start from the same size, spacing and focus ring.
export const actionBase = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 'token(spacing.control.gap)',
  minHeight: 'token(sizes.size.actionMin)', paddingInline: 'token(spacing.control.paddingInline)', paddingBlock: 'token(spacing.control.gap)',
  borderRadius: 'token(radii.shape.control)', borderWidth: 'token(borderWidths.stroke.subtle)', borderStyle: 'solid',
  font: 'inherit', textStyle: 'ui', textDecoration: 'none', cursor: 'pointer',
  '&:focus-visible': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: 'token(spacing.focus.inset)' },
} as const;

export const action = defineRecipe({
  className: 'action',
  description: 'Shared native button and icon-button states.',
  base: actionBase,
  variants: {
    visual: {
      primary: {
        backgroundColor: 'token(colors.accent.surface)', color: 'token(colors.fg.onAccent)', borderColor: 'token(colors.border.control)',
        '&:hover:not(:disabled)': { backgroundColor: 'token(colors.accent.surfaceHover)' },
        '&:disabled': { color: 'token(colors.fg.disabled)', backgroundColor: 'token(colors.bg.disabled)', borderColor: 'token(colors.border.default)', cursor: 'not-allowed' },
      },
      quiet: {
        backgroundColor: 'transparent', color: 'token(colors.fg.default)', borderColor: 'token(colors.border.control)',
        '&:hover:not(:disabled)': { backgroundColor: 'token(colors.bg.hover)' },
        '&:disabled': { color: 'token(colors.fg.disabled)', backgroundColor: 'token(colors.bg.disabled)', borderColor: 'token(colors.border.default)', cursor: 'not-allowed' },
      },
      toolbar: {
        backgroundColor: 'transparent', color: 'token(colors.fg.muted)', borderColor: 'transparent',
        '&:hover:not(:disabled)': { backgroundColor: 'token(colors.bg.hover)', color: 'token(colors.fg.default)' },
        '&:active:not(:disabled)': { backgroundColor: 'token(colors.bg.selected)', color: 'token(colors.fg.default)' },
        '&:disabled': { color: 'token(colors.fg.disabled)', borderColor: 'transparent', cursor: 'not-allowed' },
        '@media (forced-colors: active)': { borderColor: 'ButtonText', color: 'ButtonText', '&:focus-visible': { outlineColor: 'Highlight' } },
      },
      search: {
        backgroundColor: 'token(colors.bg.subtle)', color: 'token(colors.fg.muted)', borderColor: 'transparent',
        '&:hover:not(:disabled)': { backgroundColor: 'token(colors.bg.hover)', color: 'token(colors.fg.default)' },
        '&:active:not(:disabled)': { backgroundColor: 'token(colors.bg.selected)' },
        '&:disabled': { color: 'token(colors.fg.disabled)', backgroundColor: 'token(colors.bg.disabled)', cursor: 'not-allowed' },
        '@media (forced-colors: active)': { borderColor: 'ButtonText', color: 'ButtonText', '&:focus-visible': { outlineColor: 'Highlight' } },
      },
    },
    icon: { true: { width: 'token(sizes.size.actionMin)', padding: '0', flexShrink: 0 } },
  },
  defaultVariants: { visual: 'primary' },
  staticCss: ['*'],
});

// A plain recipe, not slots: the rail, the sheet and the dock each lay these rows out again,
// and slot styles would always win over them.
export const readingNavigation = defineRecipe({
  className: 'reading-nav',
  base: {
    minWidth: 0, textStyle: 'ui',
    '& :where(.reading-nav__group)': { marginBlock: 'token(spacing.prose.blockGap)' },
    '& :where(.reading-nav__heading)': { color: 'token(colors.fg.muted)', textStyle: 'small', marginBlock: 'token(spacing.control.gap)' },
    '& :where(.reading-nav__list)': { listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'token(spacing.control.gap)' },
    '& :where(.reading-nav__item)': {
      minWidth: 0,
      '&[data-level="3"]': { marginInlineStart: 'token(spacing.control.paddingInline)' },
      '&[data-level="4"]': { marginInlineStart: 'token(spacing.card.padding)' },
    },
    '& :where(.reading-nav__link)': {
      display: 'block', minHeight: 'token(sizes.size.actionMin)', padding: 'token(spacing.control.gap)', borderRadius: 'token(radii.shape.control)',
      color: 'token(colors.fg.default)', textDecoration: 'none', overflowWrap: 'anywhere',
      '&:hover': { backgroundColor: 'token(colors.bg.hover)' },
      '&[aria-current]': { backgroundColor: 'token(colors.bg.selected)', color: 'token(colors.fg.link)', fontWeight: 600 },
      '&[aria-disabled="true"]': { color: 'token(colors.fg.disabled)', cursor: 'default', '&:hover': { backgroundColor: 'transparent' } },
    },
    '& :where(.reading-nav__availability)': { display: 'block', color: 'token(colors.fg.muted)', textStyle: 'small' },
  },
});

// Shown in search before anything is typed. Figma V4 page 16, S2.
export const searchSuggestions = defineSlotRecipe({
  className: 'search-suggestions', slots: ['root', 'label', 'rows', 'row', 'title', 'meta', 'enter'],
  base: {
    root: {
      display: 'grid', gap: 'token(spacing.metric.14)', padding: 'token(spacing.4) token(spacing.3)',
      maxHeight: 'calc(75dvh - 114px)', overflow: 'auto', overscrollBehavior: 'contain',
      // The phone panel fills the screen, so the list can use everything below the field.
      '@media (max-width: 599px)': { maxHeight: 'calc(100dvh - 114px)' },
    },
    label: { textStyle: 'small', fontWeight: 500, color: 'token(colors.fg.muted)', marginBlock: '0 token(spacing.1)', marginInline: 'token(spacing.3)' },
    rows: {
      display: 'grid',
      '[data-group="revised"] > &': { '@media (min-width: 1024px)': { gridTemplateColumns: '1fr 1fr' } },
    },
    row: {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignContent: 'start', columnGap: 'token(spacing.3)',
      minHeight: '52px', padding: 'token(spacing.2) token(spacing.3)', borderRadius: 'token(radii.shape.control)',
      color: 'token(colors.fg.default)', textDecoration: 'none',
      '&[aria-selected="true"]': { backgroundColor: 'token(colors.bg.subtle)', color: 'token(colors.fg.link)' },
      '@media (forced-colors: active)': { '&[aria-selected="true"]': { outline: 'token(borderWidths.stroke.focus) solid Highlight', outlineOffset: '-2px' } },
    },
    title: { gridColumn: 1, fontWeight: 500 },
    meta: { gridColumn: 1, textStyle: 'small', color: 'token(colors.fg.muted)' },
    enter: {
      gridArea: '1 / 2 / span 2', alignSelf: 'center', color: 'token(colors.fg.muted)', visibility: 'hidden',
      '[aria-selected="true"] > &': { visibility: 'visible' },
      '@media (max-width: 1023px)': { display: 'none' },
    },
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
      '& textarea': {
        display: 'block', width: '100%', maxWidth: '100%', minHeight: '6rem',
        marginTop: 'token(spacing.control.gap)', padding: 'token(spacing.control.gap)',
        color: 'token(colors.fg.default)', backgroundColor: 'token(colors.bg.surface)',
        borderColor: 'token(colors.border.control)', textStyle: 'mono',
      },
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
