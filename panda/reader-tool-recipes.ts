import { defineRecipe } from '@pandacss/dev';
import { easing, elevation, hairline, layer, radius, scrim, swatch, touch } from './foundations.ts';

// Everything around a chapter: header, dock, contents, sheets, settings, bookmarks and footer.

export const readerHeader = defineRecipe({
  className: 'reader-header',
  base: {
    '.chapter-layout:has(&)': {
      '--reader-sticky-header': 'var(--reader-header-height, 56px)', '--reading-tools-fallback': '0px',
      '--reading-tools-height': '0px',
    },
    '&.site-header': {
      '--reader-lift': 0, position: 'sticky', top: 0, zIndex: layer.chrome, display: 'grid',
      gridTemplateColumns: 'auto minmax(0, 1fr) auto auto', alignItems: 'center', justifyItems: 'start',
      gap: '.375rem', minHeight: '56px', width: '100%', padding: '4px clamp(12px, 2vw, 28px) 6px', border: 0,
      color: 'token(colors.fg.default)', background: 'transparent',
    },
    '&::before': {
      content: '""', position: 'absolute', inset: 0, zIndex: layer.behind, pointerEvents: 'none',
      background: 'color-mix(in srgb, token(colors.bg.canvas) calc(100% * var(--reader-lift)), transparent)',
      backdropFilter: 'blur(calc(12px * var(--reader-lift)))',
    },
    '@media (prefers-reduced-transparency: reduce), (forced-colors: active)': {
      '&::before': { background: 'token(colors.bg.canvas)', backdropFilter: 'none' },
    },
    '& .reader-header-books': { display: 'grid', minWidth: touch },
    // Words on a wide screen, an arrow on a phone. A shelf book has the arrow alone, because its title already stands beside it.
    '& .reader-header-books svg:not(:only-child)': { display: 'none' },
    '& .reader-header-title': {
      display: 'grid', alignItems: 'center', minWidth: 0, maxWidth: '100%', minHeight: touch,
      color: 'token(colors.fg.default)', textDecoration: 'none',
      font: '600 token(fontSizes.ui.label)/1.25 token(fonts.ui)',
    },
    '& .reader-header-title > span': {
      gridArea: '1 / 1', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis',
    },
    '& .reader-book-title': { opacity: 'calc(1 - var(--reader-lift))' },
    '& .reader-current-title': { opacity: 'var(--reader-lift)' },
    '& .reader-save-bookmark': {
      minHeight: touch, minWidth: touch, border: 0,
      borderRadius: 'token(radii.shape.control)', color: 'inherit', background: 'transparent', cursor: 'pointer',
      font: '500 token(fontSizes.ui.label)/1.15 token(fonts.ui)', display: 'inline-grid', placeItems: 'center',
      padding: 0,
    },
    '& .reader-save-bookmark[aria-pressed="true"]': { color: 'token(colors.accent.default)' },
    '@media (hover: hover)': { '& .reader-save-bookmark:hover': { background: 'token(colors.bg.hover)' } },
    '& .reader-progress-track': {
      position: 'absolute', inset: 'auto 0 0', height: '2px', background: 'token(colors.border.default)',
      pointerEvents: 'none',
    },
    '& .reader-progress-track > div': { height: '100%', background: 'token(colors.accent.default)' },
    '& .reader-bookmark-toast[data-visible="true"]': {
      position: 'fixed', zIndex: layer.chrome, inset: 'auto auto max(24px, env(safe-area-inset-bottom)) 50%', translate: '-50%',
      width: 'max-content', maxWidth: 'calc(100vw - 24px)', margin: 0, padding: '10px 14px',
      borderRadius: 'token(radii.shape.pill)', background: 'token(colors.fg.default)',
      color: 'token(colors.bg.canvas)', font: '500 token(fontSizes.ui.label)/1.3 token(fonts.ui)',
      textAlign: 'center', boxShadow: elevation.toast, display: 'flex', gap: '6px',
      alignItems: 'center',
    },
    '& .reader-bookmark-toast button': {
      border: 0, minHeight: touch, minWidth: touch,
      background: 'transparent', color: 'inherit', font: 'inherit', textDecoration: 'underline', cursor: 'pointer',
    },
    '& .reader-bookmark-toast[data-visible="false"]': { width: 0, height: 0, margin: 0, position: 'absolute' },
    '& .reader-bookmark-ribbon': {
      position: 'absolute', top: '100%', right: 'clamp(24px, 3vw, 44px)', width: '14px', height: '44px',
      background: 'token(colors.accent.default)', clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)',
      opacity: 0, pointerEvents: 'none',
    },
    '@media (width < 600px), (744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait)': {
      'html:has(&)': { scrollPaddingBottom: 'calc(82px + env(safe-area-inset-bottom))' },
      '.chapter-layout:has(&) .reader-body': { paddingBottom: 0 },
      '&.site-header': { gridTemplateColumns: 'auto minmax(0, 1fr) auto', minHeight: '52px' },
      '& .reader-header-title': { justifySelf: 'center', textAlign: 'center' },
      '& .reader-header-books svg:not(:only-child)': { display: 'inline' },
      '& .reader-header-books span': { display: 'none' },
      '& .reader-bookmark-toast[data-visible="true"]': { bottom: 'calc(90px + env(safe-area-inset-bottom))' },
    },
    '@media (prefers-reduced-motion: no-preference)': {
      '& .reader-save-bookmark[data-bookmark-effect="added"] svg': { animation: 'reader-mark-fill 460ms ease-out' },
      '& .reader-save-bookmark[data-bookmark-effect="removed"] svg': { animation: 'reader-mark-fill 200ms ease-out' },
      '& .reader-bookmark-ribbon': { animation: 'reader-ribbon 1.3s linear both' },
      '& .reader-bookmark-toast[data-visible="true"]': { animation: `reader-toast 400ms ${easing.arrive}` },
    },
    '@media (forced-colors: active)': {
      '&.site-header': { background: 'Canvas', border: 'token(borderWidths.stroke.subtle) solid CanvasText' },
      '& .reader-progress-track > div': { background: 'Highlight', forcedColorAdjust: 'none' },
    },
    '@media (scripting: none)': {
      '& .reader-save-bookmark': { display: 'none' },
      '&:has(.reader-contents details[open])': { position: 'relative' },
    },
    '@media (scripting: none) and (width < 600px), (scripting: none) and (744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait)': {
      '&.site-header:has(.reader-contents details[open])': { display: 'flex', flexWrap: 'wrap' },
    },
    '@media (min-width: 600px)': {
      '& [data-reader-hint]': { position: 'relative' },
      '& [data-reader-hint]:is(:hover, :focus-visible)::after': {
        content: 'attr(data-reader-hint)', position: 'absolute', inset: 'calc(100% + 4px) 0 auto auto', zIndex: layer.above,
        whiteSpace: 'nowrap', borderRadius: '8px', padding: '6px 10px',
        font: '500 token(fontSizes.ui.footnote)/1.4 token(fonts.ui)', background: 'token(colors.fg.default)',
        color: 'token(colors.bg.canvas)', pointerEvents: 'none',
      },
    },
    '& .reader-header-actions': { display: 'flex', alignItems: 'center', gap: 0 },
  },
});

export const readerDock = defineRecipe({
  className: 'reader-dock',
  base: {
    '& .reader-dock-action, & .reader-progress-pill': {
      minHeight: touch, minWidth: touch, border: 0,
      borderRadius: 'token(radii.shape.control)', color: 'inherit', background: 'transparent', cursor: 'pointer',
      font: '500 token(fontSizes.ui.label)/1.15 token(fonts.ui)',
    },
    position: 'relative',
    '& .reading-tools': {
      display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 0, position: 'static', margin: 0,
      padding: 0, background: 'none',
    },
    '& .reader-dock-action': {
      display: 'flex', width: '100%', height: '48px', padding: '2px 3px', gap: '2px', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center', fontSize: 'min(.6875rem, 14px)', alignSelf: 'center',
      color: 'token(colors.fg.default)', textAlign: 'center',
    },
    '& .appearance-trigger': { flexShrink: 0 },
    // A tap leaves :hover behind on a touch screen, so only a real pointer gets the hover fill.
    '@media (hover: hover)': { '& .reader-dock-action:hover': { background: 'token(colors.bg.hover)' } },
    ':root:not([data-pointer]) & .reader-dock-action:focus-visible': { background: 'token(colors.bg.hover)' },
    '& .reader-dock-action svg, & .reader-dock-action .reading-disclosure-icon, & .reader-dock-action .search-trigger-icon': {
      width: '20px', height: '20px', flexShrink: 0,
    },
    '& .search-trigger-icon': { display: 'inline-block' },
    '& .search-trigger-label': { position: 'static', width: 'auto', height: 'auto', clipPath: 'none' },
    '& .appearance-control': { display: 'block' },
    '& .reader-aa': { font: '600 18px/20px token(fonts.ui)' },
    '& .reading-disclosure-body': {
      position: 'absolute', inset: '100% 0 auto auto', width: 'min(24rem, calc(100vw - 24px))',
      maxHeight: 'min(55svh, 28rem)', margin: '8px 0 0', padding: '12px',
      boxShadow: elevation.contentsMenu,
    },
    '& .reader-progress-pill': { display: 'none' },
    '& .reader-end-dock': { display: 'none' },
    '@media (width < 600px), (744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait)': {
      position: 'fixed', inset: 'auto auto calc(12px + env(safe-area-inset-bottom)) 50%', translate: '-50%',
      width: 'min(366px, calc(100% - 24px))', minHeight: '58px', padding: '5px 3px',
      background: 'color-mix(in srgb, token(colors.bg.canvas) 90%, transparent)', backdropFilter: 'blur(10px)',
      boxShadow: elevation.dock,
      borderRadius: radius.large,
      '&:has(.reader-end-dock) .reader-dock-controls': { transition: 'opacity 160ms linear' },
      '&[data-next-mode="true"] .reader-dock-controls': { opacity: 0 },
      '& .reader-end-dock': {
        position: 'absolute', isolation: 'isolate', inset: 0, display: 'grid',
        gridTemplateColumns: '46px minmax(0, 1fr)', alignItems: 'center', gap: '6px', paddingInline: '6px',
        borderRadius: '29px', pointerEvents: 'none',
      },
      '& .reader-end-dock::before': {
        content: '""', position: 'absolute', inset: 0, zIndex: layer.behind, borderRadius: 'inherit',
        background: 'token(colors.accent.default)', opacity: 0, transform: 'scaleX(.14)',
        transition: 'transform 320ms cubic-bezier(.2,.8,.25,1), opacity 180ms linear',
      },
      '& .reader-end-dock > :is(a, button)': {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
        minBlockSize: touch, borderRadius: 'token(radii.shape.pill)', border: 0, opacity: 0,
        transition: 'opacity 160ms linear', font: '600 token(fontSizes.ui.footnote)/1.3 token(fonts.ui)',
      },
      '& .reader-end-dock .reader-end-tools': {
        inlineSize: '46px', blockSize: '46px', padding: 0, background: 'token(colors.bg.canvas)',
        color: 'token(colors.fg.link)', cursor: 'pointer',
      },
      '& .reader-end-dock .reader-end-tools svg': { inlineSize: '20px', blockSize: '20px' },
      '& .reader-end-dock .reader-end-go': {
        color: 'token(colors.onAccent)', paddingInline: '4px', textAlign: 'center', textDecoration: 'none',
      },
      '& .reader-end-go:hover': { textDecoration: 'underline' },
      '& .reader-end-dock :is(a, button):focus-visible': { outlineColor: 'token(colors.bg.canvas)', outlineOffset: '2px' },
      '& .reader-end-dock .reader-end-tools:focus-visible': {
        outlineOffset: '-4px', outlineColor: 'token(colors.fg.link)',
      },
      '&[data-next-mode="true"] .reader-end-dock::before': { opacity: 1, transform: 'scaleX(1)' },
      '&[data-next-mode="true"] .reader-end-dock > :is(a, button)': {
        opacity: 1, pointerEvents: 'auto', transitionDelay: '100ms',
      },
      '&[data-collapsed="true"]': {
        width: '112px', minHeight: touch, padding: 0, borderRadius: 'token(radii.shape.pill)',
      },
      '&[data-collapsed="true"] .reading-tools': { display: 'none' },
      '& .reader-progress-pill': {
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%',
      },
      '& .reader-progress-ring': {
        width: '19px', height: '19px', padding: '2px', borderRadius: '50%',
        background: 'conic-gradient(token(colors.accent.default) var(--reader-percent), token(colors.border.default) 0)',
      },
      '& .reader-progress-ring::after': {
        display: 'block', width: '100%', height: '100%', borderRadius: '50%', background: 'token(colors.bg.canvas)',
        content: '""',
      },
      '& .reading-disclosure-body': { inset: 'auto 0 calc(100% + 8px)', width: '100%', margin: 0 },
    },
    // Reserve the same height as the icon and leave taps to the button.
    '& .reader-progress-slot': { flex: 'none', width: '42px', height: '20px' },
    '& .reader-dock-percent': {
      position: 'absolute', pointerEvents: 'none', color: 'token(colors.fg.default)',
      font: '500 14px/20px token(fonts.ui)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
      translate: '-50% -50%',
      // Centre of the first of four columns inside 3px horizontal padding.
      left: 'calc(3px + (100% - 6px) / 8)', top: 'calc(50% - 8px)',
    },
    '&[data-collapsed="true"] .reader-dock-percent': {
      // Centre the ring, gap and number together in the pill.
      left: 'calc(50% + (19px + 8px) / 2)', top: '50%',
    },
    '@media (max-width: 349px)': {
      '& .reader-dock-action': { fontSize: 'min(.6875rem, 12px)' },
    },
    '@media (prefers-reduced-motion: no-preference)': {
      '--dock-motion': '420ms cubic-bezier(.2,.8,.25,1)',
      transition: 'width var(--dock-motion), border-radius var(--dock-motion)',
      '& .reader-dock-percent': { transition: 'left var(--dock-motion), top var(--dock-motion)' },
      // Let the number clear the incoming icons before they fade in.
      '&:has(.reader-dock-percent) .reader-dock-controls, & .reader-dock-percent + .reader-progress-pill .reader-progress-ring': {
        transition: 'opacity 160ms linear 150ms',
      },
      '@starting-style': {
        '&:has(.reader-dock-percent) .reader-dock-controls, & .reader-dock-percent + .reader-progress-pill .reader-progress-ring': {
          opacity: 0,
        },
      },
    },
    '@media (forced-colors: active)': {
      background: 'Canvas', border: 'token(borderWidths.stroke.subtle) solid CanvasText',
    },
    '@media (scripting: none)': {
      '& .reader-dock-controls > :not(.reader-contents)': { display: 'none' },
      '& .reading-tools': { gridTemplateColumns: 'minmax(0, 1fr)' },
      '& .reader-dock-action': { flexDirection: 'row', gap: '8px' },
      '.reader-header:has(.reader-contents details[open]) &': { position: 'static' },
      '& .reading-disclosure[open] .reading-disclosure-body': { position: 'static', width: '100%' },
    },
    '@media (scripting: none) and (width < 600px), (scripting: none) and (744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait)': {
      '.reader-header:has(.reader-contents details[open]) &': { order: 1, width: '100%', translate: 'none' },
    },
    '@media (width < 600px) and (prefers-reduced-motion: reduce), (744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait) and (prefers-reduced-motion: reduce)': {
      // The extra ancestor outranks the moving version, whichever comes first.
      '.reader-header &:has(.reader-end-dock) .reader-dock-controls, .reader-header & .reader-end-dock::before, .reader-header &[data-next-mode] .reader-end-dock > :is(a, button)': {
        transform: 'none', transition: 'opacity 150ms linear',
      },
      '.reader-header &[data-next-mode="true"] .reader-end-dock::before': { transform: 'none' },
    },
    '@media (min-width: 820px)': {
      '& .reader-contents .reading-disclosure-body:has(.reader-current-chapter-outline) > .reader-outline': {
        display: 'none',
      },
      '& .reader-contents .reading-disclosure-body': { display: 'block', paddingTop: 0, scrollPaddingTop: '56px' },
      '& .reader-contents-actions': {
        position: 'sticky', top: 0, zIndex: layer.raised, background: 'token(colors.bg.surface)', display: 'flex',
        justifyContent: 'space-between', alignItems: 'center',
      },
      '& .reader-contents-actions :is(.volume-map-link, button)': {
        minHeight: touch, minWidth: touch, display: 'inline-flex',
        alignItems: 'center', justifyContent: 'center', font: '500 token(fontSizes.ui.label)/1.4 token(fonts.ui)',
        background: 'none', border: 0, color: 'token(colors.fg.link)', cursor: 'pointer',
      },
      '& .reader-contents .reader-book-navigation': { marginTop: 0 },
      '& .reader-contents .reading-disclosure-body nav ul a': { paddingInlineStart: 0 },
      '& .reader-contents .reading-disclosure-body :is(.book-overview, .volume-map-link)': { paddingInlineStart: 0 },
    },
    '@media (min-width: 1024px)': {
      '& [data-wide-contents-trigger][aria-expanded="true"]': {
        background: 'var(--colors-bg-selected, token(colors.bg.hover))',
      },
    },
    '&:has(.reader-text-popover:popover-open) .appearance-trigger': {
      color: 'token(colors.fg.link)', background: 'token(colors.bg.selected)',
    },
    '@media (min-width: 600px) and (not ((744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait)))': {
      '& .reader-dock-action > span:not(.reader-aa, .search-trigger-icon, .reading-disclosure-icon)': {
        position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)',
        whiteSpace: 'nowrap',
      },
    },
  },
});

export const readerRail = defineRecipe({
  className: 'reader-wide-contents',
  base: {
    display: 'none',
    '@media (min-width: 1024px)': {
      display: 'flex', flexDirection: 'column', position: 'fixed', zIndex: layer.panel,
      inset: 'var(--reader-header-height, 56px) auto 0 0', width: '300px', padding: '12px 16px 0',
      borderInlineEnd: hairline,
      color: 'token(colors.fg.default)', background: 'token(colors.bg.canvas)', visibility: 'hidden',
      transform: 'translateX(-100%)', font: '400 token(fontSizes.ui.label)/1.4 token(fonts.ui)',
      '&[data-open="true"]': { visibility: 'visible', transform: 'translateX(0)' },
      '& .reader-wide-contents-heading': {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
      },
      '& .reader-wide-contents-heading h2': { margin: 0, font: '600 token(fontSizes.ui.label)/1.4 token(fonts.ui)' },
      '& .reader-wide-contents-heading button': {
        minWidth: touch, minHeight: touch, padding: '0 4px',
        color: 'token(colors.fg.link)', background: 'none', border: 0, cursor: 'pointer',
      },
      '& .reader-wide-contents-scroll': { minHeight: 0, overflow: 'auto', overscrollBehavior: 'contain' },
    },
    '@media (min-width: 1024px) and (prefers-reduced-motion: no-preference)': {
      transition: `transform 460ms ${easing.glide}, visibility 460ms step-end`,
      '&[data-open="true"]': { transitionTimingFunction: `${easing.glide}, step-start` },
    },
  },
});

export const readerSheet = defineRecipe({
  className: 'reader-v4-sheet',
  base: {
    '& .reader-nearby': {
      minHeight: touch, border: 0, background: 'transparent', color: 'token(colors.fg.link)',
      cursor: 'pointer',
    },
    'html:has(&[open])': { overflow: 'hidden' },
    position: 'fixed', inset: 'auto 0 0', width: '100%', maxWidth: 'none', maxHeight: 'calc(100dvh - 56px)',
    margin: 0, padding: 0, border: 0, borderRadius: radius.sheetTop, overflow: 'hidden',
    color: 'token(colors.fg.default)', background: 'token(colors.bg.surface)',
    boxShadow: elevation.readerSheet, transformOrigin: 'left top',
    font: 'token(fontSizes.ui.subhead)/1.45 token(fonts.ui)',
    '&[data-sheet="contents"]': { height: 'min(calc(100dvh - 56px), 86dvh)' },
    '&[data-sheet="text"]': { minHeight: 'min(37rem, calc(100dvh - 56px))' },
    '&::backdrop': { background: scrim.readerSheet },
    '&[data-sheet="text"]::backdrop': { background: 'transparent' },
    '&[data-closing="true"]::backdrop': { opacity: 0 },
    '& .reader-v4-sheet-inner': { display: 'flex', flexDirection: 'column', maxHeight: 'inherit', height: '100%' },
    '& .reader-sheet-grab': {
      display: 'grid', placeItems: 'start center', flex: 'none', height: '18px', paddingTop: '8px', cursor: 'grab',
      touchAction: 'none',
    },
    '& .reader-sheet-grab > span': {
      width: '36px', height: '5px', borderRadius: '3px', background: 'token(colors.border.default)',
    },
    '& .reader-sheet-heading': {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', paddingInline: '18px',
    },
    '& .reader-sheet-heading h2': { margin: 0, font: '650 1.125rem/1.2 token(fonts.ui)' },
    '& button': { cursor: 'pointer' },
    '& .reader-sheet-heading button': {
      minHeight: touch, border: 0, color: 'token(colors.fg.link)', background: 'none',
      textAlign: 'start',
    },
    '& .reader-sheet-body': {
      minHeight: 0, overflow: 'auto', overscrollBehavior: 'contain',
      padding: '0 18px calc(20px + env(safe-area-inset-bottom))',
    },
    '& .reader-sheet-body :is(nav, nav section, nav ul, nav ol, nav li)': {
      display: 'block', width: '100%', margin: 0, minWidth: 0,
    },
    '& .reader-sheet-body nav :is(ul, ol)': { padding: 0, listStyle: 'none' },
    '& .reader-sheet-body nav p': {
      margin: '0 0 6px', padding: 0, color: 'token(colors.fg.muted)', fontSize: 'token(fontSizes.ui.caption)',
    },
    '& .reader-sheet-body .reader-outline nav ol': { background: 'token(colors.bg.subtle)', borderRadius: 'token(radii.shape.panel)' },
    '& .reader-sheet-body .reader-outline nav a': {
      display: 'block', minHeight: touch, padding: '11px 12px',
    },
    '& .reader-sheet-body .reader-book-navigation': { marginBlock: '12px' },
    '& .reader-sheet-body .reader-book-navigation .book-overview': {
      display: 'grid', minHeight: touch, alignItems: 'center',
    },
    '& .reader-sheet-body .reader-book-navigation nav section': { marginBlock: '12px' },
    '& .reader-sheet-body .reader-book-navigation nav section ul': {
      borderRadius: 'token(radii.shape.panel)', background: 'token(colors.bg.subtle)', padding: '3px',
    },
    '& .reader-sheet-body .reader-book-navigation nav section li + li': {
      borderTop: hairline,
    },
    '& .reader-sheet-body .reader-book-navigation nav section a': {
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '6px', alignItems: 'center',
      minHeight: touch, padding: '7px 10px', overflowWrap: 'anywhere',
    },
    '& .reader-sheet-body .reader-book-navigation nav section a[data-numbered]': {
      gridTemplateColumns: 'minmax(1.6em, max-content) minmax(0, 1fr) auto',
    },
    '& .reader-sheet-body .reader-book-navigation nav section a[aria-current="page"]': {
      background: 'var(--colors-bg-selected, token(colors.bg.hover))',
    },
    '@media (prefers-reduced-motion: no-preference)': {
      '&::backdrop': { transition: 'opacity 240ms ease' },
    },
    '@media (forced-colors: active)': {
      border: 'token(borderWidths.stroke.subtle) solid CanvasText',
    },
    '& .reader-sheet-actions': { display: 'flex', gap: '12px' },
    '&[data-sheet="bookmarks"]': { height: 'min(calc(100dvh - 56px), 76dvh)' },
    '@media (744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait)': {
      '.reader-dock & button': { minInlineSize: touch },
      inset: 'auto 0 0', width: 'min(560px, 100%)', margin: '0 auto', borderRadius: radius.sheetTop,
      paddingBottom: 'env(safe-area-inset-bottom)',
    },
  },
});

export const textPopover = defineRecipe({
  className: 'reader-text-popover',
  base: {
    '&.appearance-panel': { width: 'min(360px, calc(100vw - 32px))' },
    '& .reader-text-popover-title': { margin: '0 0 12px', font: '650 1.125rem/1.2 token(fonts.ui)' },
    // The native popover still owns dismissal, tab order and Escape.
    '@media (min-width: 600px) and (prefers-reduced-motion: no-preference)': {
      transform: 'scale(.4)', opacity: 0, filter: 'blur(8px)', pointerEvents: 'none',
      transition: 'transform 240ms ease-in, filter 240ms ease-in, opacity 240ms, display 240ms allow-discrete, overlay 240ms allow-discrete',
      '&:popover-open': {
        pointerEvents: 'auto',
        transition: 'transform 340ms cubic-bezier(.18,.85,.29,1.09), filter 340ms, opacity 180ms', transform: 'none',
        filter: 'none', opacity: 1,
      },
      '@starting-style': {
        '&:popover-open': { transform: 'scale(.4)', filter: 'blur(8px)', opacity: 0 },
      },
    },
    '.reader-dock &': { width: 'min(360px, calc(100vw - 32px))' },
  },
});

export const readingSizes = defineRecipe({
  className: 'reader-size-settings',
  base: {
    '& label': {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '.5rem',
      minHeight: touch,
    },
    '& select': {
      maxWidth: '100%', minHeight: touch, color: 'inherit',
      background: 'token(colors.bg.surface)',
    },
    '& summary, & button': { cursor: 'pointer', minHeight: touch, alignContent: 'center' },
  },
});

export const textSettings = defineRecipe({
  className: 'reader-text-settings',
  base: {
    '& .reader-settings-footer button, & .reader-settings-back': {
      minHeight: touch, border: 0, color: 'token(colors.fg.link)', background: 'none',
      textAlign: 'start',
    },
    display: 'grid', gap: '10px',
    '& fieldset': { border: 0, padding: 0, margin: 0, minInlineSize: 0 },
    '& legend, & .reader-scale-label': { color: 'token(colors.fg.muted)', fontSize: 'token(fontSizes.ui.caption)' },
    '& legend': { marginBottom: '5px' },
    '& .reader-scale-label': { marginBottom: '-5px', display: 'flex', alignItems: 'baseline', gap: '8px' },
    '& .reader-scale-control': {
      display: 'grid', gridTemplateColumns: '1em minmax(0, 1fr) 1.25em', alignItems: 'center', gap: '10px',
      minHeight: '50px', padding: '0 14px', background: 'var(--reader-settings-well, token(colors.bg.subtle))',
      borderRadius: '14px',
    },
    '& .reader-scale-control span': { font: '400 token(fontSizes.ui.label) token(fonts.readingChinese)' },
    '& .reader-scale-control span:last-child': { fontSize: '1.375rem', textAlign: 'end' },
    '& .reader-scale-control input': {
      appearance: 'none', width: '100%', height: '44px', margin: 0, color: 'token(colors.accent.default)',
      background: 'transparent', cursor: 'pointer',
    },
    '& .reader-scale-control input::-webkit-slider-runnable-track': {
      height: '4px', borderRadius: '3px',
      background: 'linear-gradient(to right, currentColor var(--slider-progress), var(--reader-settings-track, token(colors.border.default)) var(--slider-progress))',
    },
    '& .reader-scale-control input::-webkit-slider-thumb': {
      appearance: 'none', width: '17px', height: '17px', marginTop: '-6.5px', borderRadius: '50%',
      border: hairline,
      background: 'token(colors.bg.surface)', boxShadow: elevation.sliderThumb,
    },
    '& .reader-scale-control input::-moz-range-track': {
      height: '4px', borderRadius: '3px', background: 'var(--reader-settings-track, token(colors.border.default))',
    },
    '& .reader-scale-control input::-moz-range-progress': {
      height: '4px', borderRadius: '3px', background: 'currentColor',
    },
    '& .reader-scale-control input::-moz-range-thumb': {
      width: '17px', height: '17px', borderRadius: '50%',
      border: hairline,
      background: 'token(colors.bg.surface)',
    },
    '& .reader-tone-options, & .reader-appearance-options, & .reader-accent-options': { display: 'grid', gap: '7px' },
    '& .reader-tone-options': { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' },
    '& .reader-tone-options label, & .reader-appearance-options label, & .reader-accent-options label': {
      display: 'grid', placeItems: 'center', position: 'relative', cursor: 'pointer', minWidth: 0,
    },
    '& .reader-tone-options label': { gap: '2px', fontSize: 'token(fontSizes.ui.caption)' },
    '& :is(.reader-tone-options, .reader-appearance-options, .reader-accent-options) input': {
      margin: 0, appearance: 'none', cursor: 'pointer',
    },
    '& .reader-tone-options input': {
      width: '100%', height: '40px',
      border: `token(borderWidths.stroke.subtle) solid color-mix(in srgb, token(colors.border.default), ${swatch.toneEdge} 18%)`,
      borderRadius: 'token(radii.shape.control)', background: 'var(--swatch)',
    },
    '& [data-tone="white"]': { '--swatch': swatch.tone.white },
    '& [data-tone="paper"]': { '--swatch': swatch.tone.paper },
    '& [data-tone="mist"]': { '--swatch': swatch.tone.mist },
    '& [data-tone="grey"]': { '--swatch': swatch.tone.grey },
    '& .reader-tone-options input:checked': {
      outline: 'token(borderWidths.stroke.focus) solid token(colors.accent.default)', outlineOffset: '-2px',
    },
    '& .reader-accent-options input:checked': {
      outline: 'token(borderWidths.stroke.focus) solid var(--swatch)', outlineOffset: '2px',
    },
    '& .reader-tone-options label:has(:checked) span, & .reader-appearance-options label:has(:checked) span': {
      color: 'token(colors.fg.default)', fontWeight: 650,
    },
    '& .reader-appearance-options': {
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', position: 'relative', padding: '2px', gap: '2px',
    },
    // A fieldset's own background would start halfway up its legend.
    '& .reader-appearance-options::before': {
      content: '""', position: 'absolute', inset: 'auto 0 0', height: '48px',
      borderRadius: 'token(radii.shape.control)', background: 'var(--reader-settings-well, token(colors.bg.subtle))',
    },
    '& .reader-appearance-options input': {
      position: 'absolute', inset: 0, width: '100%', minHeight: touch, borderRadius: '9px',
    },
    '& .reader-appearance-options input:checked': {
      background: 'token(colors.bg.surface)', boxShadow: elevation.selectedOption,
    },
    '& .reader-appearance-options span': {
      position: 'relative', display: 'inline-flex', gap: '6px', alignItems: 'center', pointerEvents: 'none',
      minHeight: touch, fontSize: 'token(fontSizes.ui.footnote)',
    },
    '& .reader-appearance-options span::before': {
      content: '""', flex: 'none', width: '12px', height: '12px',
      border: `token(borderWidths.stroke.subtle) solid ${swatch.modeEdge}`, borderRadius: '50%',
      background: `var(--reader-appearance-swatch, ${swatch.mode.light})`,
    },
    '& .reader-appearance-options [value="dark"] + span': { '--reader-appearance-swatch': swatch.mode.dark },
    '& .reader-appearance-options [value="system"] + span': {
      '--reader-appearance-swatch': `linear-gradient(90deg, ${swatch.mode.light} 50%, ${swatch.mode.dark} 50%)`,
    },
    '@media (forced-colors: active)': {
      '& .reader-appearance-options span::before': { forcedColorAdjust: 'none' },
      '& .reader-tone-options input:checked, & .reader-accent-options input:checked': { outlineColor: 'Highlight' },
    },
    '& .reader-accent-options': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
    '& .reader-accent-options label': {
      gridTemplateColumns: 'auto 1fr', placeItems: 'center start', gap: '10px',
      minHeight: touch, fontSize: 'token(fontSizes.ui.caption)',
    },
    // Room for the selected ring, so it stays inside the panel's edge.
    '& .reader-accent-options input': {
      width: '28px', height: '28px', marginInlineStart: '4px', background: 'var(--swatch)', borderRadius: '50%',
    },
    '& .reader-accent-options [data-accent="blue"]': { '--swatch': swatch.accent.blue.base },
    '& .reader-accent-options [data-accent="purple"]': { '--swatch': swatch.accent.purple.base },
    '& .reader-accent-options [data-accent="graphite"]': { '--swatch': swatch.accent.graphite.base },
    // In dark appearance, show dark papers and the lighter accents. The papers are a
    // little stronger than on the page, so four small samples can be told apart.
    '[data-theme="dark"] &': {
      '--reader-settings-well': 'color-mix(in srgb, token(colors.fg.default) 8%, transparent)',
      '--reader-settings-track': 'color-mix(in srgb, token(colors.fg.default) 32%, transparent)',
    },
    '[data-theme="dark"] & .reader-tone-options [data-tone="white"]': { '--swatch': swatch.toneDark.white },
    '[data-theme="dark"] & .reader-tone-options [data-tone="paper"]': { '--swatch': swatch.toneDark.paper },
    '[data-theme="dark"] & .reader-tone-options [data-tone="mist"]': { '--swatch': swatch.toneDark.mist },
    '[data-theme="dark"] & .reader-tone-options [data-tone="grey"]': { '--swatch': swatch.toneDark.grey },
    '[data-theme="dark"] & .reader-tone-options input': {
      borderColor: 'color-mix(in srgb, token(colors.fg.default) 28%, transparent)',
    },
    '[data-theme="dark"] & .reader-accent-options [data-accent="blue"]': { '--swatch': swatch.accent.blue._dark },
    '[data-theme="dark"] & .reader-accent-options [data-accent="purple"]': { '--swatch': swatch.accent.purple._dark },
    '[data-theme="dark"] & .reader-accent-options [data-accent="graphite"]': { '--swatch': swatch.accent.graphite._dark },
    '[data-theme="dark"] & .reader-appearance-options input:checked': {
      background: 'color-mix(in srgb, token(colors.fg.default) 20%, token(colors.bg.surface))',
    },
    '[data-theme="dark"] & .reader-scale-control input::-webkit-slider-thumb': { background: 'token(colors.fg.default)' },
    '[data-theme="dark"] & .reader-scale-control input::-moz-range-thumb': { background: 'token(colors.fg.default)' },
    '& .reader-settings-advanced': {
      display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center', minHeight: '48px',
      padding: '8px 14px', border: 0, borderRadius: '14px', textAlign: 'start', color: 'inherit',
      background: 'var(--reader-settings-well, token(colors.bg.subtle))',
    },
    '& .reader-settings-footer': {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px',
      color: 'token(colors.fg.muted)', fontSize: 'token(fontSizes.ui.caption)',
    },
    '& .reader-scale-label output': { color: 'token(colors.fg.default)', fontVariantNumeric: 'tabular-nums' },
    '& .reader-scale-label span': { marginInlineStart: 'auto' },
    '& .reader-scale-control > :first-child': { gridArea: '1 / 1' },
    '& .reader-scale-control > input': { gridArea: '1 / 2' },
    '& .reader-scale-control > :last-child': { gridArea: '1 / 3' },
    '& .reader-scale-control::after': {
      content: '""',
      // Share the track's cell. WebKit measures an absolute mark against the whole box.
      gridArea: '1 / 2', placeSelf: 'end start', margin: '0 0 5px calc(25% + 3px)', height: '5px', width: '2px',
      background: 'token(colors.fg.muted)', pointerEvents: 'none',
    },
    '& .reader-settings-example': {
      margin: 0, textAlign: 'center', fontFamily: 'token(fonts.readingEnglish), token(fonts.readingChinese)',
      lineHeight: '1.5', overflowWrap: 'anywhere',
    },
  },
});

export const readerBookmarks = defineRecipe({
  className: 'reader-bookmarks',
  base: {
    '& button': {
      minHeight: touch, minWidth: touch, border: 0,
      borderRadius: 'token(radii.shape.control)', background: 'transparent', cursor: 'pointer',
      font: '500 token(fontSizes.ui.label)/1.15 token(fonts.ui)', color: 'token(colors.fg.link)',
    },
    width: 'min(30rem, calc(100vw - 24px))', maxHeight: 'min(75svh, 36rem)', margin: 'auto', padding: '16px 18px',
    border: hairline, borderRadius: radius.large,
    color: 'token(colors.fg.default)', background: 'token(colors.bg.canvas)',
    font: 'token(fontSizes.ui.subhead)/1.45 token(fonts.ui)', overscrollBehavior: 'contain',
    '&::backdrop': { background: scrim.bookmarks },
    '& .reader-bookmarks-heading': {
      display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
    },
    '& .reader-bookmarks-heading h2': { margin: 0, font: '700 1.125rem/1.3 token(fonts.ui)' },
    '@media (hover: hover)': { '& button:hover': { background: 'token(colors.bg.hover)' } },
    '@media (width < 600px), (744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait)': {
      position: 'fixed', inset: 'auto 0 0', width: '100%', maxWidth: 'none', margin: 0,
      paddingBottom: 'calc(16px + env(safe-area-inset-bottom))', borderRadius: radius.sheetTop,
    },
  },
});

export const bookmarkList = defineRecipe({
  className: 'reader-bookmarks-content',
  base: {
    '& .reader-bookmarks-list': { padding: 0, listStyle: 'none', margin: '.5rem 0 1rem' },
    '& .reader-bookmarks-list li, & .reader-bookmarks-continue': {
      background: 'token(colors.bg.subtle)', borderRadius: 'token(radii.shape.panel)', padding: '10px 14px', margin: '0 0 6px',
    },
    '& .reader-bookmarks-list li': { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.5rem' },
    '& .reader-bookmarks-list a': { color: 'inherit', textDecoration: 'none', overflowWrap: 'anywhere' },
    '& .reader-bookmarks-list a:hover, & .reader-bookmarks-list a:focus-visible': { textDecoration: 'underline' },
    '& .reader-bookmarks-list small, & .reader-bookmarks-continue small': {
      display: 'block', color: 'token(colors.fg.muted)',
    },
    '& .reader-bookmarks-continue': {
      display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: '.25rem .75rem',
      marginBlock: '14px',
    },
    '& .reader-bookmarks-continue h3': {
      gridColumn: '1 / -1', margin: '0 0 4px', color: 'token(colors.fg.muted)',
      font: '600 token(fontSizes.ui.footnote)/1.25 token(fonts.ui)',
    },
    '& .reader-bookmarks-continue p': { margin: 0 },
    '& .reader-bookmarks-continue small': { gridColumn: '1 / -1' },
    '& .reader-bookmarks-caption': { color: 'token(colors.fg.muted)', fontSize: 'token(fontSizes.ui.footnote)' },
    '& button': {
      minHeight: touch, border: 0, color: 'token(colors.fg.link)', background: 'transparent',
    },
    '@media (hover: hover)': { '& button:hover': { background: 'token(colors.bg.hover)' } },
  },
});

export const chapterLanguage = defineRecipe({
  className: 'chapter-language-control',
  base: {
    minWidth: touch,
    '& .chapter-language-trigger, & .chapter-language-panel button': {
      display: 'inline-grid', placeItems: 'center', minWidth: touch,
      minHeight: touch, padding: '0 6px', border: 0, background: 'transparent',
      color: 'token(colors.fg.link)', cursor: 'pointer',
      font: '550 token(fontSizes.ui.footnote)/1.35 token(fonts.ui)',
    },
    '& .chapter-language-native': { display: 'none' },
    'html:has(& .chapter-language-dialog[open])': { overflow: 'hidden' },
    '& .chapter-language-dialog': {
      position: 'fixed', inset: 'auto 0 0', width: '100%', maxWidth: 'none', maxHeight: 'calc(100dvh - 12px)',
      margin: 0, padding: 0, border: 0, borderRadius: radius.sheetTop, overflow: 'auto',
      overscrollBehavior: 'contain', background: 'token(colors.bg.canvas)', color: 'token(colors.fg.default)',
      boxShadow: elevation.languageSheet, font: '400 token(fontSizes.ui.label)/1.5 token(fonts.ui)',
    },
    '& .chapter-language-dialog::backdrop': { background: scrim.bottomSheet },
    '& .chapter-language-panel': { padding: '14px 18px max(16px, env(safe-area-inset-bottom))' },
    '& .chapter-language-panel header': {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px',
    },
    '& .chapter-language-panel h2': { margin: 0, font: '650 1.125rem/1.3 token(fonts.ui)' },
    '& .chapter-language-panel ul': {
      margin: 0, padding: '4px', listStyle: 'none', borderRadius: '14px', background: 'token(colors.bg.subtle)',
    },
    '& .chapter-language-panel li': { minWidth: 0 },
    '& .chapter-language-panel li[aria-current], & .chapter-language-panel li a': {
      display: 'grid', gap: '2px', padding: '10px', borderRadius: 'token(radii.shape.control)',
    },
    '& .chapter-language-panel li[aria-current]': { background: 'token(colors.bg.selected)' },
    '& .chapter-language-panel li a': {
      minHeight: touch, color: 'inherit', textDecoration: 'none',
    },
    '& .chapter-language-panel li a:hover': { textDecoration: 'underline' },
    '& .chapter-language-panel small, & .chapter-language-panel p': {
      color: 'token(colors.fg.muted)', overflowWrap: 'anywhere',
    },
    '& .chapter-language-panel p': { margin: '10px 0 0' },
    '@media (min-width: 600px)': {
      '& .chapter-language-dialog': {
        inset: 0, width: 'min(480px, calc(100% - 32px))', margin: 'auto', borderRadius: '18px',
      },
    },
    '@media (scripting: none)': {
      '& .chapter-language-trigger': { display: 'none' },
      '& .chapter-language-native': {
        display: 'inline-grid', minHeight: touch, minWidth: touch,
        placeItems: 'center',
      },
    },
  },
});

export const readerFooter = defineRecipe({
  className: 'v4-reader-footer',
  base: {
    position: 'static', borderBlockStart: hairline,
    display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px 24px', marginBlockStart: '34px',
    padding: '20px clamp(16px, 6vw, 80px) max(24px, env(safe-area-inset-bottom))',
    paddingInlineStart: 'calc(var(--reader-contents-space, 0px) + clamp(16px, 6vw, 80px))', alignItems: 'baseline',
    font: 'token(fontSizes.ui.label)/1.5 token(fonts.ui)', color: 'token(colors.fg.muted)', overflowWrap: 'anywhere',
    '& p': { margin: 0 },
    '& nav': {
      display: 'flex', flexWrap: 'wrap', gap: '0 14px', alignItems: 'baseline', justifyContent: 'end', flex: '1 1 22rem', minWidth: 0,
    },
    '& a': {
      display: 'inline-flex', alignItems: 'center', minHeight: touch, maxWidth: '100%', color: 'inherit', textDecoration: 'none',
    },
    'body:has(&) > .site-footer': { display: 'none' },
    '@media (width < 600px), (744px <= width < 1024px) and (pointer: coarse) and (orientation: portrait)': {
      '.chapter-layout &': { paddingBlockEnd: 'calc(110px + env(safe-area-inset-bottom))' },
      '& .chapter-pdfs': { scrollMarginBottom: 'calc(110px + env(safe-area-inset-bottom))' },
    },
    '& .chapter-footer-byline::before': { content: '" · "', whiteSpace: 'pre' },
    '@media (pointer: fine)': {
      '& > div a': { minHeight: '28px' },
    },
    '@media (width < 600px)': {
      '& .chapter-footer-byline': { display: 'block' },
      '& .chapter-footer-byline::before': { content: 'none' },
    },
    '& .chapter-pdfs': { width: 'fit-content', maxWidth: '100%', scrollMarginBottom: '24px' },
    '& .chapter-pdfs summary': { width: 'fit-content', marginInlineStart: 'auto', cursor: 'pointer', lineHeight: '44px' },
    '& .chapter-pdfs a': {
      display: 'flex', paddingBlock: '4px', color: 'token(colors.fg.link)', font: 'inherit',
    },
    '& :is(a, summary):is(:hover, :focus-visible)': { textDecoration: 'underline' },
    '@media (width >= 900px)': {
      '& .chapter-pdfs a': { justifyContent: 'end', textAlign: 'end', maxWidth: '32rem' },
    },
    '@media (width < 900px)': {
      '& nav': { flexBasis: '100%', justifyContent: 'start' },
      '& .chapter-pdfs': { marginInlineStart: 'auto' },
      '& .chapter-pdfs[open]': { width: '100%' },
    },
  },
});
