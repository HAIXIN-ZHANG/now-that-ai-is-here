import { defineRecipe } from '@pandacss/dev';
import { hairline, layer, radius, touch, uiFont } from './foundations.ts';

// Practice: the index, how-to-use, project, direction and list pages in the shared page column, and a page for each topic.
const serif = 'token(fonts.readingChinese)';
const muted = { color: 'token(colors.fg.muted)', font: uiFont('subhead', 1.6) } as const;
const card = { borderRadius: 'token(radii.shape.panel)', background: 'token(colors.bg.subtle)' } as const;

const marker = {
  display: 'grid', placeItems: 'center', width: '28px', height: '28px', border: '1px solid token(colors.border.control)', borderRadius: '50%',
  color: 'token(colors.fg.link)', font: uiFont('footnote', 1, 600),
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
    '& code': { font: '.94em token(fonts.mono)', overflowWrap: 'anywhere' },
    '& .practice-dek': { marginTop: '8px', color: 'token(colors.fg.muted)', font: '400 1rem/1.625 token(fonts.ui)' },
    '& .practice-note': { ...muted, marginTop: '4px' },
    '& h2 + .practice-note': { marginTop: '-4px' },
    '& .practice-notes': { ...muted, marginTop: '20px', '& p + p': { marginTop: '4px' } },
    '& .resume-card': { marginTop: '20px' },
    '& h2 + .resume-card': { marginTop: 0 },
    '& .practice-links': { display: 'flex', flexWrap: 'wrap', columnGap: '22px' },

    '& .practice-note + :is(.row-list, .practice-versions)': { marginTop: '12px' },
    '& .row-list + .practice-notes': { marginTop: '16px' },
    '& .practice-text': { font: '400 1rem/1.75 token(fonts.ui)' },

    // Index: where the reader is now.
    '& :is(.practice-start, .practice-gap)': {
      ...card, '& h3': { font: `700 1.125rem/1.45 ${serif}`, letterSpacing: 0 }, '& p': muted,
    },
    '& .practice-start': {
      padding: '18px 18px 20px',
      '& h3': { fontSize: '1.25rem', lineHeight: 1.5 }, '& p': { marginTop: '4px', fontSize: '1rem', lineHeight: 1.625 },
      '& .practice-preview': { display: 'none' },
      '@media (min-width: 768px)': {
        display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: '32px', padding: '24px',
        '& .practice-preview': { display: 'grid' }, '& .primary-action': { width: 'fit-content' },
      },
    },
    '& .practice-gap': { marginTop: '16px', padding: '16px 18px 8px', '& p': { marginTop: '4px' } },
    '& .practice-gap + .practice-note': { marginTop: '12px' },
    '& .practice-track': {
      display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', margin: '16px 0 18px', counterReset: 'version',
      '& li': {
        position: 'relative', display: 'grid', justifyItems: 'center', gap: '8px', counterIncrement: 'version', color: 'token(colors.fg.muted)',
        font: uiFont('label', 1.43), textAlign: 'center',
      },
      '& li::before': {
        ...marker, content: 'counter(version)', zIndex: layer.raised, borderColor: 'token(colors.border.default)', background: 'token(colors.bg.canvas)',
        color: 'token(colors.fg.muted)',
      },
      '& li + li::after': {
        content: '""', position: 'absolute', top: '14px', insetInlineEnd: 'calc(50% + 14px)', width: 'calc(100% - 28px)', borderTop: hairline,
      },
      '& li:first-child': { color: 'inherit', fontWeight: 700 },
      '& li:first-child::before': {
        borderColor: 'token(colors.accent.default)', background: 'token(colors.accent.default)', color: 'token(colors.onAccent)',
      },
    },
    '& .practice-preview': {
      display: 'grid', gap: '4px', width: '228px', padding: '20px', borderRadius: radius.large, background: 'token(colors.bg.canvas)',
      font: uiFont('label', 1.57), boxShadow: '0 1px 2px token(colors.glass.shade), 0 12px 30px -12px token(colors.glass.shade)',
      '& strong': { font: `700 1.125rem/1.45 ${serif}` },
      '& span': { color: 'token(colors.fg.muted)' },
      '& .practice-preview-seats': { color: 'inherit', fontWeight: 500 },
      '& .practice-preview-label': { marginTop: '10px' },
      '& .practice-preview-field': {
        padding: '8px 12px', border: hairline, borderRadius: '10px', color: 'inherit', font: '400 1rem/1.5 token(fonts.ui)',
      },
      '& .practice-preview-action': {
        display: 'grid', placeItems: 'center', minHeight: touch, marginTop: '12px', borderRadius: '22px', background: 'token(colors.bg.subtle)',
        color: 'token(colors.fg.link)', font: uiFont('subhead', 1.45, 700),
      },
    },

    // Project: version 1 in full, the later ones named.
    '& .practice-version': {
      ...card, display: 'grid', justifyItems: 'center', gap: '24px', marginTop: '28px', padding: '20px 18px 24px',
      '& > div:first-child': { display: 'grid', gap: '4px', width: '100%' },
      '& h2': { margin: 0, font: `700 1.5rem/1.42 ${serif}` },
      '& p': { font: '400 1rem/1.625 token(fonts.ui)' },
      '& p:first-child': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.57, 500) },
      '& p:last-child': muted,
      '& .practice-version-look': { display: 'grid', justifyItems: 'center', gap: '12px' },
      '& .practice-version-action': { width: '100%', '&:empty': { display: 'none' } },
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

    '& :is(a, summary, pre):focus-visible': {
      outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '2px',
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
      '& h3': { font: `700 1.125rem/1.45 ${serif}`, letterSpacing: 0 },
      '& p': { gridColumn: '1 / -1' },
      '& p:last-child': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.57) },
    },
    '& .practice-copy': {
      marginBlock: '28px 20px',
      '& :is(a, button)': { width: 'fit-content', '@media (max-width: 599px)': { width: '100%' } },
    },

    // Topic page.
    '&[data-topic]': {
      '& h2': { font: `700 1.125rem/1.45 ${serif}` },
      '& .practice-opener': {
        display: 'grid', justifyItems: 'center', padding: '20px 0 28px', textAlign: 'center',
        '& p': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.43, 500) },
        '& .practice-number': { color: 'token(colors.fg.link)', font: '400 2.875rem/1.09 token(fonts.readingEnglish)', marginBlock: '6px 10px' },
        '& h1': { margin: '0 0 10px', font: `700 1.6875rem/1.41 ${serif}`, textWrap: 'balance', '& span': { display: 'inline-block' } },
        '& > p:first-child + h1': { marginTop: '14px' },
      },
      '& .practice-line': { font: `400 1.0625rem/1.77 ${serif}` },
      '& .practice-facts': {
        display: 'grid', gap: '8px', marginTop: '14px', font: uiFont('subhead', 1.6),
        '& > div': { display: 'grid', gridTemplateColumns: '48px minmax(0, 1fr)', gap: '16px' },
        '& dt': { color: 'token(colors.fg.muted)' },
      },
      '& .practice-cost': {
        ...card, marginTop: '24px', padding: '16px',
        '& h2': { margin: '0 0 8px' },
        '& ul': { display: 'grid', gap: '2px', paddingInlineStart: '1.2em', listStyle: 'disc', font: uiFont('subhead', 1.6) },
      },
      '& .practice-how': { paddingInlineStart: '1.4em', listStyle: 'decimal', font: uiFont('subhead', 1.6) },
      '& .practice-rescue': {
        marginTop: '12px',
        '& > li': { gridTemplateColumns: '60px minmax(0, 1fr) auto', gap: '12px', padding: '8px 18px' },
        '& p': { font: '400 1rem/1.625 token(fonts.ui)' },
        '& button': { justifyContent: 'flex-end', minWidth: touch, fontSize: 'token(fontSizes.ui.label)' },
      },
      '& .practice-full': {
        '& summary': { width: 'fit-content', listStyle: 'none', '&::-webkit-details-marker': { display: 'none' } },
        '& pre': {
          ...card, margin: '4px 0 0', padding: '16px 18px', maxHeight: '60vh', overflow: 'auto', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere',
          font: uiFont('label', 1.7),
        },
      },
      '& .practice-goal-list': { marginTop: '4px' },
      '& .practice-after': {
        marginTop: '30px', borderTop: hairline,
        '& label': { minHeight: '55px' },
        '& a': {
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', minHeight: touch, paddingBlock: '16px',
          borderTop: hairline, color: 'inherit', textDecoration: 'none',
          '& > span:first-child': { display: 'grid', gap: '4px' },
          '& > span:last-child': { color: 'token(colors.fg.link)', font: '500 1.25rem/1 token(fonts.ui)' },
          '& strong': { font: `700 1.25rem/1.5 ${serif}` },
          '&:hover strong': { textDecoration: 'underline' },
        },
      },
      '@media (min-width: 768px)': {
        '& .practice-opener .practice-number': { fontSize: '3.75rem', lineHeight: 1.07 },
        '& .practice-opener h1': { fontSize: '2.125rem', lineHeight: 1.36 },
        '& .practice-line': { fontSize: '1.15625rem', lineHeight: 1.73 },
      },
    },

    '& .practice-contents': {
      borderBlock: hairline,
      '& summary': {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: touch, cursor: 'pointer', listStyle: 'none',
        color: 'token(colors.fg.link)', font: uiFont('subhead', 1.45, 500), '&::-webkit-details-marker': { display: 'none' },
      },
      '& nav': { paddingBottom: '12px' },
      '& nav p': { margin: '14px 0 4px', color: 'token(colors.fg.muted)', font: uiFont('footnote', 1.54) },
      '& li > :is(a, div)': {
        // The number column holds two bold digits. Sized in em, it grows with large text and is the same for every row.
        display: 'grid', gridTemplateColumns: '1.5em minmax(0, 1fr) auto', gap: '8px', minHeight: touch, padding: '11px 8px', marginInline: '-8px',
        borderRadius: 'token(radii.shape.control)', color: 'inherit', textDecoration: 'none', font: uiFont('label', 1.57),
        '& > span:first-child': { color: 'token(colors.fg.muted)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
      },
      '& li > div': { color: 'token(colors.fg.muted)' },
      '& li > a:hover': { background: 'token(colors.bg.hover)' },
      '& li > a[aria-current]': {
        background: 'token(colors.bg.selected)', color: 'token(colors.fg.link)', fontWeight: 700,
        '& > span:first-child': { color: 'inherit' },
      },
      '& .practice-known': { color: 'token(colors.fg.link)' },
    },
    '@media (min-width: 1000px)': {
      '&[data-topic]:has(.practice-contents)': {
        display: 'grid', gridTemplateColumns: '240px minmax(0, 640px)', gridTemplateRows: 'auto 1fr', columnGap: '48px',
        width: 'min(100% - 44px, 928px)', '& > .page-back': { gridArea: '1 / 2', justifySelf: 'start' }, '& > article': { gridArea: '2 / 2' },
      },
      '& .practice-contents': {
        gridArea: '1 / 1 / 3 / 2', alignSelf: 'start', position: 'sticky', top: '76px', maxHeight: 'calc(100svh - 92px)', overflowY: 'auto',
        paddingInline: '8px 16px', border: 0, borderInlineEnd: hairline, scrollbarWidth: 'thin',
        '& summary': { color: 'inherit', fontWeight: 700 },
      },
    },
    '@media (scripting: none)': {
      '& button': { display: 'none' },
    },
  },
});

// The home page entry, between the reading routes and the shelf.
export const practicePanel = defineRecipe({
  className: 'practice-panel',
  base: {
    marginTop: '40px',
    '& h2': { margin: '0 0 16px', font: `700 1.125rem/1.45 ${serif}`, letterSpacing: 0 },
    '& a': { color: 'token(colors.fg.link)', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
    '& h2 a': { display: 'inline-flex', alignItems: 'center', gap: '.25em', minHeight: touch, marginBlock: '-9px', color: 'inherit' },
    '& .practice-panel-card': {
      ...card, display: 'grid', padding: '16px 16px 8px',
      '& p': { display: 'grid', gap: '2px', margin: 0 },
      '& small': { color: 'token(colors.fg.muted)', font: uiFont('label', 1.57), '& span': { display: 'inline-block' } },
      '& strong': { font: `700 1.125rem/1.45 ${serif}` },
      '& div': { display: 'flex', flexWrap: 'wrap', columnGap: '22px', marginTop: '4px' },
      '& div a': { display: 'inline-flex', alignItems: 'center', minHeight: touch, font: uiFont('subhead', 1.45, 500) },
    },
    '@media (min-width: 768px)': {
      marginTop: '52px',
      '& .practice-panel-card': {
        gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: '20px', padding: '16px 20px', '& div': { marginTop: 0 },
      },
    },
  },
});
