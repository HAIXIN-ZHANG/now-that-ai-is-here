import { defineRecipe } from '@pandacss/dev';
import { elevation, hairline, layer, moreBelow, panelSheen, phone, states, tinted, touch, uiFont, wide } from './foundations.ts';
import { firstHeaderRow } from './entrance-recipes.ts';
import { inlineCode, ring } from './practice-recipes.ts';

// One topic of 动手做 in three parts: the text to read, the dark panel with the prompt, and the pale band for afterwards.
// Accepted design: Figma page 26, sheet "For the coder" (1364:426). Rows and hover follow page 27.
// The recipe below sets it to the reading font of the page's language.
const serif = 'var(--serif)', ui = 'token(fonts.ui)';
const muted = 'token(colors.fg.muted)', ink = 'token(colors.fg.default)', accent = 'token(colors.fg.link)';
// The contents fold below this width, and the list of this page's headings needs the second one.
const narrow = '@media (max-width: 999px)', beside = '@media (min-width: 1000px)', threeColumns = '@media (min-width: 1264px)';
const mouse = '@media (hover: hover) and (pointer: fine)';
const heading = { margin: 0, font: `700 1.375rem/1.4545 ${serif}`, letterSpacing: 0, [phone]: { fontSize: '1.25rem', lineHeight: 1.5 } } as const;
const bar = '44px';

// Rows are 32 high with a mouse and 40 to touch, 4 apart. The touch area reaches 2 past each edge, so neighbours meet and never overlap.
const row = {
  position: 'relative', display: 'grid', alignItems: 'center', minHeight: '40px', padding: '6px', borderRadius: '8px', color: 'inherit', textDecoration: 'none',
  font: uiFont('subhead', 1.45),
  '&::after': { content: '""', position: 'absolute', insetInline: 0, insetBlock: '-2px' },
  [mouse]: { minHeight: '32px', font: `400 .84375rem/1.4815 ${ui}` },
} as const;

const lists = {
  // This page's headings, and the topics of the checklist.
  '& :is(.topic-list, .topic-contents nav)': {
    '& :where(ul, ol)': { display: 'grid', gap: '4px' },
    '& li > a': { ...row, ...states(), '&:focus-visible': { outlineOffset: '-2px' } },
    '& .topic-list-head': {
      display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', padding: '6px 8px', font: uiFont('label', 1.5714, 500),
      '& small': { flex: 'none', color: muted, font: uiFont('footnote', 1.54) },
    },
  },
  '& nav.topic-list': {
    '& li > a': { paddingInline: '8px', color: muted }, '& .topic-list-parts li > a': { color: ink },
    '& ul + ul': { marginTop: '12px' },
  },
  '& .topic-contents nav:not(.topic-list)': {
    '& li > :is(a, div)': { ...row, gridTemplateColumns: 'minmax(20px, auto) minmax(0, 1fr) auto', columnGap: '8px' },
    '& li > div': { ...row, gridTemplateColumns: 'minmax(20px, auto) minmax(0, 1fr) auto', columnGap: '8px', color: muted },
    '& .practice-ring': { ...ring, minWidth: '20px', aspectRatio: 1, font: uiFont('caption', 1, 500) },
    '& .topic-number': { display: 'grid', placeItems: 'center', color: muted, font: uiFont('caption', 1), fontVariantNumeric: 'tabular-nums' },
    '& .topic-ring-note': {
      display: 'flex', alignItems: 'center', gap: '8px', padding: '0 8px 4px', color: muted, font: uiFont('footnote', 1.54),
      '& .practice-ring': { minWidth: '14px', width: '14px' },
    },
    '& .topic-stage': { margin: '10px 0 4px', paddingInline: '8px', color: muted, font: uiFont('footnote', 1.54) },
    '& .practice-known': { color: accent, paddingInlineEnd: '2px' },
    // The tint says where the reader is, and so does the weight.
    '& li > a[aria-current]': {
      background: 'color-mix(in srgb, token(colors.accent.default) 10%, transparent)', color: accent, fontWeight: 600,
      '& .topic-number': { color: 'inherit', fontWeight: 600 }, '& .practice-ring': { borderColor: 'currentColor', color: 'inherit', fontWeight: 600 },
      _dark: { background: 'color-mix(in srgb, token(colors.accent.default) 16%, transparent)' },
      '@media (forced-colors: active)': { outline: '2px solid Highlight' },
    },
  },
} as const;

// Above the text on small screens: the way back, and the contents that open under it.
const bars = {
  folded: {
    // The row stays through the pale band too.
    '& > .topic-body': { display: 'contents' },
    '& .topic-bar': {
      position: 'sticky', top: firstHeaderRow, zIndex: layer.chrome, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', minHeight: bar, containerType: 'inline-size',
      paddingInline: 'max(22px, (100% - 576px) / 2)', background: 'token(colors.bg.canvas)',
      // The text fades out just below the row instead of being cut.
      '&::after': { content: '""', position: 'absolute', inset: '100% 0 auto', height: '10px', background: 'linear-gradient(token(colors.bg.canvas), transparent)', pointerEvents: 'none' },
    },
    '& .topic-contents': {
      flex: 'none',
      '& > summary': {
        display: 'flex', alignItems: 'center', gap: '8px', minHeight: touch, cursor: 'pointer', listStyle: 'none', color: accent, font: uiFont('subhead', 1.45, 500),
        '&::-webkit-details-marker': { display: 'none' }, '& small': { color: muted, font: 'inherit', fontWeight: 400, fontVariantNumeric: 'tabular-nums' },
      },
      // With very large text the way back needs the room more than the position does.
      '@container (width < 12rem)': { '& > summary small': { display: 'none' } },
      '&[open] .when-closed, &:not([open]) .when-open': { display: 'none' },
      '& > .topic-contents-list': {
        position: 'absolute', insetInline: 0, top: '100%', zIndex: layer.raised, maxHeight: 'calc(100dvh - 11rem)', overflowY: 'auto', overscrollBehavior: 'contain',
        paddingInline: 'max(14px, (100% - 592px) / 2)', paddingBlock: '8px 20px', borderBlock: hairline, background: 'token(colors.bg.canvas)', boxShadow: elevation.window,
      },
      '& .topic-list + nav': { marginTop: '12px', paddingTop: '12px', borderTop: hairline },
    },
  },
  // Beside the text on wide ones.
  open: {
    '& .topic-bar': { display: 'contents' },
    '& .page-back': { gridArea: '1 / text', justifySelf: 'start' },
    '& .topic-contents': {
      gridArea: '1 / contents / span 2', alignSelf: 'start', position: 'sticky', top: '76px', maxHeight: 'calc(100svh - 92px)', overflowY: 'auto', scrollbarWidth: 'thin', paddingBlock: '5px 8px',
      '& .topic-list': { display: 'none' },
      // Without JavaScript the contents still stand open beside the text.
      '@supports selector(::details-content)': { '& > summary': { display: 'none' }, '&::details-content': { contentVisibility: 'visible' } },
    },
  },
} as const;

const opening = {
  '& .topic-outline': {
    display: 'none',
    [threeColumns]: { display: 'block', gridArea: '1 / outline / span 2', alignSelf: 'start', position: 'sticky', top: '76px', maxHeight: 'calc(100svh - 92px)', overflowY: 'auto', scrollbarWidth: 'thin', paddingBlock: '5px 8px' },
  },
  '& header': { marginBottom: '22px' },
  '& h1': { margin: '4px 0 0', font: `700 1.75rem/1.357 ${serif}`, textWrap: 'balance', '& span': { display: 'inline-block' }, [wide]: { fontSize: '2rem', lineHeight: 1.375 }, [beside]: { fontSize: '2.25rem', lineHeight: 1.3333 } },
  '& .topic-dek': { marginTop: '6px', color: muted, font: `400 1.125rem/1.5556 ${ui}`, [phone]: { fontSize: '1.0625rem' } },
  '& .topic-meta': {
    display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0 18px', marginTop: '10px', color: muted, font: uiFont('label', 1.43),
    // The room to press reaches past the line that the link stands on.
    '& .topic-jump': { marginBlock: '-10px' },
    [phone]: { display: 'grid', justifyItems: 'start', '& .topic-jump': { marginBlock: '0 -10px' } },
  },
} as const;

const example = { padding: '18px 24px', borderRadius: '16px', background: 'token(colors.bg.inset)', [phone]: { padding: '16px 12px' } } as const;
const reading = {
  '& .topic-text': {
    containerType: 'inline-size', font: `400 1.0625rem/1.853 ${serif}`, overflowWrap: 'break-word', [beside]: { fontSize: '1.1875rem', lineHeight: 1.842 },
    '& > *': { marginBlock: '1em 0' }, '& > :first-child': { marginTop: 0 },
    '& > h2': { ...heading, marginBlock: '38px 12px', scrollMarginBlockStart: '12px', textWrap: 'balance', [wide]: { marginBlock: '44px 14px' }, '& + *': { marginTop: 0 } },
    // Only Chinese is set in even lines, as in the books. English would open wide gaps between its words.
    '& :is(p, li)': { textAlign: 'justify', lineBreak: 'strict', '&:lang(en)': { textAlign: 'start' } },
    // Code never breaks inside a word, so the line before it would be spread out to fill the gap.
    '& :is(p, li):has(code)': { textAlign: 'start' },
    // A few characters on a line cannot be spread out without holes.
    '@container (width < 17em)': { '& :is(p, li)': { textAlign: 'start' } },
    '& > :is(ul, ol)': {
      display: 'grid', gap: '10px', paddingInlineStart: '21px',
      '& > li': { position: 'relative' },
      '& > li::before': { content: '""', position: 'absolute', insetInlineStart: '-19px', top: 'calc(.92em - 2.5px)', width: '5px', height: '5px', borderRadius: '50%', background: muted },
    },
    '& > ol': { counterReset: 'line', '& > li': { counterIncrement: 'line' }, '& > li::before': { content: 'counter(line)', top: 0, insetInlineStart: '-21px', width: 'auto', height: 'auto', background: 'none', color: muted, font: `500 .75em/2.47 ${ui}` } },
    // English lines stand closer, as in the books. The marks of a list stay in the middle of its first line.
    '&:lang(en)': { lineHeight: 1.65, '& > :is(ul, ol) > li::before': { top: 'calc(.825em - 2.5px)' }, '& > ol > li::before': { top: 0, lineHeight: 2.2 } },
    '& a': { color: 'token(colors.fg.proseLink)', textDecorationThickness: '1px', textUnderlineOffset: '3px' },
    '& :not(pre) > code': { ...inlineCode, fontSize: '.86em' },
  },
  '& .topic-example': {
    ...example,
    '& pre': { margin: 0, font: '400 .8125rem/1.769 token(fonts.mono)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', tabSize: 2, [beside]: { fontSize: '.9375rem', lineHeight: 1.7333 } },
    '& :is(code, samp)': { font: 'inherit' },
    '& > p': { margin: '14px 0 4px', paddingTop: '12px', borderTop: hairline, color: muted, font: uiFont('label', 1.43) },
    '& :is([data-line=command], [data-line=added])': { fontWeight: 700 }, '& :is([data-line=where], [data-line=removed])': { color: muted },
  },
  '& .topic-example-copy': { marginTop: '4px', marginInlineStart: '-12px' },
  '& .topic-text > .sign-up-card': { marginBlock: '24px 28px', marginInline: 'auto', [phone]: { maxWidth: 'none' } },
  '& .topic-text table': {
    display: 'table', width: '100%', borderCollapse: 'collapse', font: `400 1rem/1.625 ${ui}`, tableLayout: 'fixed',
    '& :is(th, td)': { paddingInline: 0 },
    '& th': { paddingBlock: '0 8px', textAlign: 'start', color: muted, font: uiFont('label', 1.43) }, '& th:first-child': { width: '40%' }, '& th:first-child:nth-last-child(n + 3)': { width: '26%' },
    '& td': { paddingBlock: '12px', verticalAlign: 'top', borderTop: hairline }, '& :is(th, td):not(:last-child)': { paddingInlineEnd: '24px' }, '& td:first-child': { fontWeight: 500 },
    '& code': { fontWeight: 400 },
    // Short code still stays on one line, unless its column is narrower than the code.
    '& :not(pre) > code .code-word': { display: 'inline-block', maxWidth: '100%', whiteSpace: 'normal', lineHeight: 1.7 },
    // On a phone each row is one thing, and what it means stands under it.
    [phone]: {
      '& thead': { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }, '&, & tbody, & tr, & td': { display: 'block' },
      '& tr': { paddingBlock: '12px', borderTop: hairline, '&:first-child': { borderTop: 0, paddingTop: 0 } }, '& td': { padding: 0, border: 0 }, '& td + td': { marginTop: '4px' }, '& td:not(:last-child)': { paddingInlineEnd: 0 },
    },
  },
  '& .topic-text figure': { marginInline: 0 },
  // What is still in front of the model stands on the table. The rest is only in the record.
  '& .topic-chat': {
    display: 'grid', gap: '14px', font: `400 1rem/1.5 ${ui}`,
    '& > div': { display: 'grid', gap: '6px', paddingInline: '24px', color: muted, [phone]: { paddingInline: '16px' } },
    '& > div:last-child': { paddingBlock: '16px', border: '1.5px solid', borderColor: muted, borderRadius: '16px', background: 'token(colors.bg.inset)', '& dd': { color: ink } },
    '& p': { textAlign: 'start', color: muted, font: uiFont('label', 1.43, 500) }, '& dl': { display: 'grid', gap: '10px' },
    '& dl > div': { display: 'grid', gridTemplateColumns: 'minmax(26px, auto) minmax(0, 1fr)', gap: '12px', alignItems: 'baseline' }, '& dt': { color: muted, font: uiFont('label', 1.7) },
  },
  '& .topic-pieces': {
    ...example, padding: '24px', [phone]: { padding: '20px 16px' },
    '& p': { display: 'flex', flexWrap: 'wrap', gap: '5px' },
    '& p span': { padding: '5px 11px', borderRadius: '7px', background: 'token(colors.bg.surface)', boxShadow: `0 0 0 1px token(colors.border.default)`, font: `400 1.125rem/1.5556 ${ui}`, whiteSpace: 'pre' },
    '& figcaption': { marginTop: '12px', color: muted, font: uiFont('label', 1.57) },
  },
} as const;

const line = { borderTop: hairline, marginTop: '22px', paddingTop: '20px' } as const;
const facts = {
  '& .topic-facts': {
    display: 'grid', gap: '6px', marginTop: '18px', font: uiFont('subhead', 1.6),
    '& > div': { display: 'grid', gridTemplateColumns: '3.2em minmax(0, 1fr)', gap: '14px' }, '& dt': { color: muted },
    '&:lang(en) > div': { gridTemplateColumns: 'min(6em, 34%) minmax(0, 1fr)' },
  },
  // A paid service and its limits, before the steps.
  '& .practice-cost': {
    ...line,
    '& h3': {
      display: 'flex', alignItems: 'center', gap: '10px', color: ink, font: `600 1rem/1.5 ${ui}`,
      '& > span': { display: 'grid', placeItems: 'center', flex: 'none', width: '1.375rem', height: '1.375rem', border: '1.5px solid', borderRadius: '50%', font: uiFont('footnote', 1, 700) },
    },
    '& ul': { display: 'grid', gap: '6px', marginTop: '10px', font: uiFont('subhead', 1.6) },
  },
  '& .topic-steps': {
    ...line, '& h3': { color: muted, font: uiFont('label', 1.43, 500) },
    '& ol': { display: 'grid', gap: '8px', marginTop: '6px', counterReset: 'step', font: `400 1rem/1.625 ${ui}` },
    '& li': { position: 'relative', paddingInlineStart: '26px', counterIncrement: 'step', '&::before': { content: 'counter(step)', position: 'absolute', insetInlineStart: 0, color: muted, font: uiFont('label', 1.857, 500) } },
  },
} as const;

const mono = 'token(fonts.mono)';
const prompt = {
  '& .topic-prompt': {
    ...line,
    '& .topic-prompt-name': { display: 'flex', justifyContent: 'space-between', gap: '12px', color: muted, font: uiFont('label', 1.43), '& span:first-child': { fontFamily: mono } },
    // Six lines that fade away: there is more.
    '& .topic-prompt-preview': { height: '9rem', marginTop: '8px', overflow: 'hidden', font: `400 .875rem/1.7143 ${mono}`, maskImage: moreBelow, [phone]: { fontSize: '.8125rem', lineHeight: 1.846 } },
    '& pre': {
      height: '480px', maxHeight: '80svh', margin: '8px 0 0', overflow: 'auto', overscrollBehavior: 'contain', font: `400 .875rem/1.7143 ${mono}`, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', scrollbarColor: `${muted} transparent`,
      [phone]: { height: '420px', fontSize: '.8125rem', lineHeight: 1.846 },
    },
    '&[data-open] .topic-prompt-preview, &:not([data-open]) pre': { display: 'none' },
    '@media (scripting: none)': { '& .topic-prompt-preview': { display: 'none' }, '&:not([data-open]) pre': { display: 'block' } },
    // The field for copying by hand takes a line of its own under both controls.
    '& .topic-prompt-actions': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0 20px', marginTop: '18px', '& .copy-field': { order: 1, font: `400 .8125rem/1.7 ${mono}` },
      [phone]: { '& > button:first-child': { width: '100%' } },
    },
    '& .copy-field::selection': { background: 'color-mix(in srgb, token(colors.accent.default) 30%, transparent)', color: ink },
    '& .topic-stuck': { display: 'block', width: 'fit-content', marginTop: '6px', paddingBlock: '6px', color: 'inherit', font: uiFont('subhead', 1.6, 600), textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
  },
  '& .topic-paste': { marginTop: '10px', font: uiFont('subhead', 1.6) },
  '& .topic-settings': { marginTop: '2px', color: muted, font: uiFont('label', 1.643) },
  '& .topic-back': { marginTop: '8px', marginBottom: '-12px', color: muted },
} as const;

const work = {
  '& .topic-work': {
    marginTop: '56px', marginInline: '-12px', padding: '26px 22px 28px', borderRadius: '28px', color: ink, background: 'token(colors.bg.canvas)', backgroundImage: panelSheen, boxShadow: elevation.workPanel, scrollMarginBlockStart: '8px',
    [wide]: { marginInline: '-32px', padding: '30px 32px' }, [beside]: { marginInline: '-24px', padding: '30px 24px' },
    '& h2': { ...heading, fontSize: '1.5rem', lineHeight: 1.4167 },
    '& .topic-line': { marginTop: '4px', color: muted, font: `400 1rem/1.625 ${ui}`, '& span': { display: 'inline-block' } },
    ...facts, ...prompt,
    // With very large text a line here can be narrower than one piece of code, which then has to break.
    '& :is(.topic-facts dd, .topic-steps li)': { containerType: 'inline-size', '@container (max-width: 11em)': { '& .code-word': { whiteSpace: 'normal' } } },
    '@media (forced-colors: active)': { border: '1px solid CanvasText' },
  },
  // Without a text the panel follows the title.
  '& header + .topic-work': { marginTop: '28px' },
} as const;

const after = {
  '& .topic-after': {
    marginTop: '64px', paddingBlock: '56px 64px', background: 'token(colors.bg.canvas)', color: ink, paddingInline: 'max(22px, (100% - 576px) / 2)',
    '& > section + section': { marginTop: '48px' }, '& > section': { scrollMarginBlockStart: '8px' },
    '& h2': heading, '& .topic-line': { marginTop: '4px', color: muted, font: uiFont('subhead', 1.6) },
    '& .topic-rescue': {
      display: 'grid', gap: '12px', marginBlock: '18px 14px',
      '& li': { display: 'grid', gridTemplateColumns: 'minmax(4rem, max-content) minmax(0, 1fr)', alignItems: 'center', gap: '4px 16px', [phone]: { gridTemplateColumns: 'minmax(0, 1fr)' } },
      '& small': { color: muted, font: uiFont('label', 1.43, 500) },
      '& li > div': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: '20px' },
      // Beside its line while there is room for both, and under it with large text.
      '& p': { flex: '0 1 auto', maxWidth: 'max(100% - 3.5rem, min(100%, 15rem))', padding: '10px 16px', borderRadius: '18px 18px 5px 18px', background: 'token(colors.bg.surface)', boxShadow: elevation.message, font: uiFont('subhead', 1.667) },
      '& button': { flex: 'none' },
    },
    '& .practice-goal-list': {
      marginTop: '16px', '& li + li': { borderTop: hairline }, '& label': { minHeight: '48px', paddingBlock: '10px' }, '& .topic-known span': { fontWeight: 600 },
    },
    '& > a': {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: '24px', padding: '14px 20px', borderRadius: '18px', color: 'inherit', background: 'token(colors.bg.surface)', boxShadow: elevation.message, textDecoration: 'none', '&:active': { background: tinted('pressed', 'token(colors.bg.surface)') },
      '& > span:first-child': { display: 'grid' }, '& small': { color: muted, font: uiFont('label', 1.43) }, '& strong': { font: `700 1.125rem/1.5556 ${serif}` },
      '& > span:last-child': { color: accent, font: `500 1.25rem/1 ${ui}` }, '&:hover strong': { textDecoration: 'underline' },
    },
    '& > footer': {
      display: 'flex', flexWrap: 'wrap', columnGap: '22px', marginTop: '28px',
      '& p': { flex: '1 0 100%', color: muted, font: uiFont('label', 1.643) },
    },
  },
} as const;

export const practiceTopic = defineRecipe({
  className: 'practice-topic',
  base: {
    // The page column supplies the title's and the back link's look. This page is wider and has its own columns.
    '&[data-topic]': {
      '--serif': 'token(fonts.readingChinese)', '&:lang(en)': { '--serif': 'token(fonts.readingEnglish)' },
      width: '100%', paddingBlock: 0, color: ink,
      '& :where(h1, h2, h3, p, ul, ol, dl, dd)': { margin: 0 }, '& :where(ul, ol)': { padding: 0, listStyle: 'none' }, '& code': inlineCode,
      '& article': { width: 'min(100% - 44px, 576px)', marginInline: 'auto', [beside]: { width: 'auto', marginInline: 0, gridArea: '2 / text' } },
      // The pale band repeats the columns, so that the lists at the sides end where it starts.
      [beside]: {
        ...bars.open,
        '& > :is(.topic-body, .topic-after)': { display: 'grid', gridTemplateColumns: 'minmax(40px, 1fr) [contents] 240px 40px [text] minmax(0, 640px) [end] minmax(40px, 1fr)' },
        '& > .topic-body': { gridTemplateRows: 'auto 1fr', paddingTop: '22px' },
        '& > .topic-after': { paddingInline: 0, '& > *': { gridColumn: 'text / end' } },
      },
      [threeColumns]: { '& > :is(.topic-body, .topic-after)': { gridTemplateColumns: 'minmax(32px, 1fr) [contents] 240px 40px [text] 640px [end] 56px [outline] 224px minmax(32px, 1fr)' } },
      // The header's room is on the page itself. On small screens the row under it needs its own.
      [narrow]: { ...bars.folded, '& :is(.topic-text, .topic-text > h2, .topic-work, .topic-after > section)': { scrollMarginBlockStart: `calc(${bar} + 8px)` } },
      // Without JavaScript nothing can be copied or ticked, but the goals still say what finished means.
      '@media (scripting: none)': { '& button, & .practice-goal-list input, & .topic-known': { display: 'none' }, '& .practice-goal-list label': { display: 'grid' } },
      ...opening, ...reading, ...work, ...after, ...lists,
    },
  },
});
