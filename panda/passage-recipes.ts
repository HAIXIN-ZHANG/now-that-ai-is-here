import { defineRecipe } from '@pandacss/dev';
import { elevation, hairline, layer, radius, scrim, textLink, touch, uiFont, colourChange, pointer, size, tinted } from './foundations.ts';

// Things a reader can act on inside a chapter: figures, passage links, reports and recovery notices.

export const chapterFigure = defineRecipe({
  className: 'chapter-figure',
  base: {
    margin: '1.5em 0', scrollMarginBlockStart: 'calc(var(--reader-sticky-header) + 1rem)',
    '& .chapter-figure-content': { position: 'relative' },
    '& .chapter-figure-art': {
      '--fig-box': 'token(colors.bg.surface)', '--fig-ink': 'token(colors.fg.default)',
      '--fig-accent': 'token(colors.accent.default)', '--fig-font': 'token(fonts.readingChinese)',
      // The English reading font without Georgia: the labels have fixed places, and Georgia is wide enough to leave their boxes.
      '&:lang(en)': { '--fig-font': 'Spectral, "Iowan Old Style", serif' },
      boxSizing: 'border-box', padding: 'clamp(.375rem, 1.5vw, 1rem)', borderRadius: 'token(radii.shape.panel)',
      background: 'token(colors.bg.subtle)',
    },
    '& .chapter-figure-svg > svg': {
      display: 'block', inlineSize: '100%', maxInlineSize: '380px', blockSize: 'auto', marginInline: 'auto',
    },
    '& .chapter-figure-trigger': {
      display: 'block', cursor: 'zoom-in', textDecoration: 'none',
      // Keep the whole illustration clickable without putting SVG text into the zoom link.
      '&::before': { content: '""', position: 'absolute', inset: 0 },
      '& > span': {
        display: 'inline-grid', alignItems: 'center', minBlockSize: touch,
        color: 'token(colors.fg.link)', fontSize: 'token(fontSizes.ui.label)',
      },
    },
    '& figcaption': {
      marginBlockStart: '.25rem', color: 'token(colors.fg.muted)', fontSize: 'token(fontSizes.ui.label)', lineHeight: 1.6,
    },
    '&[data-figure-returned] .chapter-figure-content .chapter-figure-art': {
      outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '-2px',
    },
    // Closing the enlarged figure also marks the paragraph it belongs to.
    '&[data-figure-place="before"][data-figure-returned] + .chapter-figure-original + p[data-passage-section], &[data-figure-place="before"][data-figure-returned] + p[data-passage-section], p[data-passage-section]:has(+ &[data-figure-place="after"][data-figure-returned])': { background: 'token(colors.bg.selected)', borderRadius: '.25rem' },
    'html:has(& .chapter-figure-dialog[open])': { overflow: 'hidden' },
    '& .chapter-figure-dialog': {
      boxSizing: 'border-box', maxInlineSize: 'calc(100% - 1rem)', inlineSize: '44rem',
      maxBlockSize: 'calc(100dvh - 1.5rem)', padding: 0, border: 0, overflow: 'visible', background: 'transparent',
      color: 'token(colors.fg.default)',
      '&::backdrop': { background: scrim.figure },
    },
    '& .chapter-figure-dialog-panel': {
      boxSizing: 'border-box', maxBlockSize: 'inherit', padding: 'clamp(.5rem, 2vw, 1rem)', border: hairline,
      borderRadius: 'token(radii.shape.panel)', background: 'token(colors.bg.surface)', overflow: 'auto',
      opacity: 'var(--figure-panel-opacity, 1)', transform: 'var(--figure-drag-offset, none)',
      '& > p': { margin: '.5rem .25rem 0', fontSize: 'token(fontSizes.ui.label)', textAlign: 'start' },
    },
    '& .chapter-figure-flight': {
      display: 'none', position: 'fixed', inset: '0 auto auto 0', margin: 0, padding: 0, background: 'transparent',
      pointerEvents: 'none', transformOrigin: '0 0',
      '& > svg': { display: 'block', inlineSize: '100%', blockSize: 'auto' },
    },
    '& .chapter-figure-dialog[data-figure-motion] .chapter-figure-flight': { display: 'block' },
    '&:has(.chapter-figure-dialog[data-figure-motion]) > .chapter-figure-content svg, & .chapter-figure-dialog[data-figure-motion] .chapter-figure-dialog-scroll svg': { visibility: 'hidden' },
    '& .chapter-figure-dialog-actions, & .chapter-figure-dialog[data-figure-drag-art]:not([data-zoomed]) .chapter-figure-dialog-scroll, & .chapter-figure-dialog[data-figure-motion]': { touchAction: 'none' },
    '& .chapter-figure-dialog[data-figure-drag-art]:not([data-zoomed]) .chapter-figure-dialog-scroll': { userSelect: 'none' },
    '& .chapter-figure-dialog-actions': {
      display: 'flex', flexWrap: 'wrap', gap: '.25rem', justifyContent: 'end',
      '& > button': {
        minBlockSize: size.button, paddingInline: '.75rem', color: 'token(colors.fg.link)', background: 'token(colors.bg.subtle)', transition: colourChange,
        [pointer]: { '&:hover:not(:active)': { background: tinted('hover', 'token(colors.bg.subtle)') } }, '&:active': { color: 'token(colors.fg.default)', background: tinted('pressed', 'token(colors.bg.subtle)') },
        border: 0, borderRadius: 'token(radii.shape.control)', cursor: 'pointer', font: uiFont('label', 1.4, 550),
        marginBlockEnd: '.5rem',
      },
    },
    '& .chapter-figure-dialog-scroll': {
      maxBlockSize: 'min(62dvh, 38rem)', overflow: 'auto', overscrollBehavior: 'contain',
      '& .chapter-figure-svg > svg': { maxInlineSize: 'none' },
    },
    '& .chapter-figure-dialog[data-zoomed] .chapter-figure-dialog-scroll .chapter-figure-art': { inlineSize: '150%' },
    '& .chapter-figure-recovered': { display: 'block', maxInlineSize: '100%', marginInline: 'auto' },
    '& [hidden]': { display: 'none' },
    '& .chapter-figure-fallback': {
      minWidth: 0, padding: '16px', border: '1px dashed token(colors.border.default)',
      borderRadius: 'token(radii.shape.panel)', textAlign: 'center', overflowWrap: 'anywhere',
      '& p': { margin: '4px 0', color: 'token(colors.fg.muted)', fontSize: '.875em' },
      '& button': { minHeight: touch, color: 'token(colors.fg.link)' },
    },
    '@media print': {
      '& .chapter-figure-art': {
        '--fig-box': 'initial', '--fig-ink': 'initial', '--fig-accent': 'initial', '--fig-font': 'initial',
        background: 'transparent',
      },
      '& .chapter-figure-trigger > span, & .chapter-figure-dialog': { display: 'none !important' },
    },
  },
});

export const figureOriginal = defineRecipe({
  className: 'chapter-figure-original',
  base: {
    '& > summary': {
      cursor: 'pointer', alignContent: 'center', minBlockSize: touch, color: 'token(colors.fg.link)',
      fontSize: 'token(fontSizes.ui.label)',
    },
  },
});

// The label waits for focus or hover and then sits above the button.
const passageLabel = {
  position: 'absolute', content: 'attr(aria-label)', background: 'token(colors.fg.default)',
  color: 'token(colors.bg.canvas)', font: uiFont('label', 1.35), whiteSpace: 'nowrap', padding: '12px',
  borderRadius: 'token(radii.shape.control)', inset: 'auto auto calc(100% + 4px) 0', zIndex: layer.above,
} as const;

export const passageCopy = defineRecipe({
  className: 'passage-copy',
  base: {
    // With no margin, keep the control in the accessibility tree and give
    // keyboard focus its own line after the passage.
    position: 'absolute', width: '1px', height: '1px', padding: 0, clipPath: 'inset(50%)', overflow: 'hidden',
    border: 0, scrollMarginBlock: '110px',
    '&:focus-visible': {
      position: 'static', display: 'block', width: 'fit-content', height: 'auto', minHeight: touch, clipPath: 'none',
      color: 'token(colors.fg.link)', background: 'token(colors.bg.subtle)', font: uiFont('label', 1.5), padding: '4px 10px',
      '&::before': { content: 'attr(aria-label)' },
    },
    '.chapter-opening-grid:has(&:focus-visible)': { display: 'block' },
    '@media (min-width: 800px) and (hover: hover), (min-width: 1024px)': {
      '.chapter-prose &': {
        display: 'grid', clipPath: 'none', overflow: 'visible', padding: 0, placeItems: 'center', position: 'absolute',
        top: 0, right: 'calc(100% + 4px)', width: '44px', height: '44px', border: 0,
        background: 'token(colors.bg.subtle)', color: 'token(colors.fg.link)',
        font: '600 1.125rem/1.3 token(fonts.readingEnglish)', borderRadius: 'token(radii.shape.control)', opacity: 0,
        cursor: 'pointer', scrollMarginBlock: '90px',
      },
      'p:has(.chapter-margin-note) > &': { top: 'auto' },
      '.chapter-prose &::before': { content: '"¶"' },
      'p:hover > &, &:focus-visible': { opacity: 1 },
      '&:is(:hover, :focus-visible)::after': passageLabel,
    },
    '@media (min-width: 1280px)': {
      '.chapter-layout:not([data-wide-contents="open"]) &:is(:hover, :focus-visible)::after': {
        inset: '0 calc(100% + 10px) auto auto',
      },
    },
    // At 1024 the pinned rail leaves 42px or less beside the column.
    '@media (1024px <= width < 1080px)': {
      '.chapter-layout[data-wide-contents="open"] .chapter-prose &': {
        right: 'auto', left: 0, clipPath: 'inset(50%)', width: '1px', height: '1px',
        '&:focus-visible': {
          position: 'static', clipPath: 'none', width: 'fit-content', height: 'auto', padding: '4px 10px', font: uiFont('label', 1.5),
        },
      },
      '.chapter-layout[data-wide-contents="open"] &:focus-visible::before': { content: 'attr(aria-label)' },
      '.chapter-layout[data-wide-contents="open"] &::after': { display: 'none' },
    },
  },
});

export const passageStatus = defineRecipe({
  className: 'passage-status',
  base: {
    '&:not(:empty)': {
      position: 'fixed', inset: 'calc(var(--reader-sticky-header, 68px) + 12px) 0 auto', zIndex: layer.chrome, margin: 'auto',
      maxWidth: 'min(640px, 100% - 28px)', textAlign: 'center', padding: '16px', font: uiFont('subhead', 1.5),
      background: 'token(colors.bg.surface)', color: 'token(colors.fg.default)', boxShadow: elevation.window,
      borderRadius: 'token(radii.shape.control)', pointerEvents: 'none',
    },
    '&.passage-recovery:empty': { display: 'none' },
  },
});

export const passageMenu = defineRecipe({
  className: 'passage-menu',
  base: {
    position: 'fixed', zIndex: layer.panel, display: 'flex', width: 'max-content', maxWidth: 'calc(100vw - 16px)', gap: '2px',
    transform: 'translateX(-50%)', padding: '4px', borderRadius: radius.menu,
    color: 'token(colors.bg.canvas)', background: 'token(colors.fg.default)', boxShadow: elevation.window,
    font: uiFont('label', 1.4, 550), cursor: 'pointer',
    '& button': {
      minHeight: size.menuRow, border: 0, borderRadius: 'token(radii.shape.control)', color: 'inherit', background: 'transparent', padding: '4px 10px',
      font: uiFont('label', 1.4), cursor: 'pointer', transition: colourChange,
      // On a dark ground the tint is the ground's own opposite.
      [pointer]: { '&:hover:not(:active)': { background: 'color-mix(in srgb, currentColor 10%, transparent)' } }, '&:active': { background: 'color-mix(in srgb, currentColor 18%, transparent)' },
    },
  },
});

export const reportTrigger = defineRecipe({
  className: 'reader-report-trigger',
  base: {
    padding: '4px 0', color: 'token(colors.fg.link)', font: uiFont('label', 1.4, 550),
    textAlign: 'start', cursor: 'pointer', ...textLink,
  },
});

const reportPadding = '14px 18px max(15px, env(safe-area-inset-bottom))';

export const readerReport = defineRecipe({
  className: 'reader-report',
  base: {
    'html:has(&[open])': { overflow: 'hidden' },
    position: 'fixed', inset: 'auto 0 0', width: '100%', maxWidth: '100%', maxHeight: 'calc(100dvh - 12px)',
    margin: 0, padding: 0, border: 0, borderRadius: radius.sheetTop, overflow: 'auto', overscrollBehavior: 'contain',
    background: 'token(colors.bg.canvas)', color: 'token(colors.fg.default)', boxShadow: elevation.sheet,
    font: uiFont('label', 1.6),
    '&::backdrop': { background: scrim.bottomSheet },
    '& .correction-preview': { padding: reportPadding, overflowWrap: 'anywhere' },
    '& header': { display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'space-between' },
    '& header h2': { font: '700 1.125rem/1.4 token(fonts.ui)', margin: 0 },
    '& .reader-report-cancel': {
      padding: '4px 10px', color: 'token(colors.fg.link)', font: uiFont('label', 1.4, 550),
      cursor: 'pointer', marginInlineEnd: '-10px', ...textLink,
    },
    '& dl': {
      margin: '12px 0', borderRadius: 'token(radii.shape.card)', padding: '10px 14px', background: 'token(colors.bg.subtle)',
    },
    '& dt': { display: 'inline', marginInlineEnd: '.6em', fontWeight: 650 },
    '& dd': { display: 'inline', margin: 0 },
    '& dl > div + div': { marginBlockStart: '5px' },
    '& dd code': { fontSize: '.8125em' },
    '& blockquote': { margin: 0, whiteSpace: 'pre-wrap' },
    '& p': { margin: '.3em 0', font: 'inherit' },
    '& .report-sign-in': { textAlign: 'center', color: 'token(colors.fg.muted)' },
    '& .report-location-details': {
      marginBlock: '4px 10px', color: 'token(colors.fg.muted)',
      '& summary': { cursor: 'pointer', minHeight: touch, alignContent: 'center' },
    },
    '& .report-include-excerpt': { display: 'flex', alignItems: 'center', gap: '6px', minHeight: touch },
    '& .reader-copy-location': {
      display: 'block', marginInline: 'auto', background: 'none', border: 'none',
      color: 'token(colors.fg.link)', cursor: 'pointer', font: 'inherit', ...textLink,
    },
    '& textarea': { width: '100%', color: 'inherit', background: 'token(colors.bg.subtle)' },
    // The same sheet shows a link that could not be copied automatically.
    '&.passage-manual': {
      padding: reportPadding,
      '& button': {
        border: 0, color: 'inherit', background: 'transparent', padding: '4px 10px',
        font: uiFont('label', 1.4), cursor: 'pointer', ...textLink,
      },
      '& textarea': { display: 'block', height: '7rem', marginBlock: '12px' },
    },
    '@media (min-width: 600px)': { inset: 0, margin: 'auto', width: 'min(480px, calc(100% - 32px))', borderRadius: radius.window, boxShadow: elevation.window },
  },
});

export const recoveryNotice = defineRecipe({
  className: 'reader-recovery-notice',
  base: {
    margin: '16px 0 0', padding: '11px 14px', borderRadius: 'token(radii.shape.card)',
    background: 'token(colors.bg.selected)', color: 'token(colors.fg.default)', font: uiFont('label', 1.55, 500),
    '&.reader-storage-notice': { margin: 0, background: 'token(colors.bg.subtle)' },
  },
});

export const missingPage = defineRecipe({
  className: 'reader-missing',
  base: {
    'body:has(&) > .site-footer': { display: 'none' },
    maxWidth: '640px', marginInline: 'auto', padding: 'clamp(32px, 8vw, 72px) 0 48px',
    '&[data-auxiliary]': { paddingTop: 0 },
    '& > .reader-missing-code': { margin: 0, paddingInline: '12px', color: 'token(colors.fg.link)', font: '700 1.75rem/1.4 token(fonts.readingEnglish)' },
    '& :is(h1, h2)': { margin: '10px 0 14px', paddingInline: '12px', font: '700 1.375rem/1.5 token(fonts.readingEnglish)' },
    '&:lang(zh) :is(h1, h2)': { fontFamily: 'token(fonts.heading)' },
    '& .reader-missing-home': { display: 'inline-flex', alignItems: 'center', marginTop: '14px', paddingInline: '12px', font: '500 1rem/1.5 token(fonts.ui)', ...textLink },
  },
});
