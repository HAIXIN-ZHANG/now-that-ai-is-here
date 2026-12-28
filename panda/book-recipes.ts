import { defineRecipe } from '@pandacss/dev';
import { easing, elevation, frameSides, hairline, turningCover, motion, phone, tablet, touch, uiFont, wide } from './foundations.ts';

// Every book's own page, the three books and the shelf books alike. Accepted design: Figma 1289:2576 and 1289:2002.
const muted = 'token(colors.fg.muted)';
const link = 'token(colors.fg.link)';
const heading = 'token(fonts.heading)';

export const bookPage = defineRecipe({
  className: 'book-page',
  base: {
    '--serif': 'token(fonts.readingChinese)', '&:lang(en)': { '--serif': 'token(fonts.readingEnglish)' }, color: 'token(colors.fg.default)',
    '& .book-body': {
      paddingInline: frameSides, paddingBlock: '32px 88px', overflowWrap: 'anywhere', lineBreak: 'strict', [phone]: { paddingBlock: '10px 48px' },
    },
    '& :where(.book-body :is(h1, h2, h3, p, ul, ol, blockquote))': { margin: 0, padding: 0 }, '& :where(.book-body :is(ul, ol))': { listStyle: 'none' },
    '& .book-back': { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: '24px', '& a': { gap: '.3em', font: '500 1rem/1.5 token(fonts.ui)' } },
    '& .page-back': { display: 'inline-flex', alignItems: 'center', minHeight: touch, color: link, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
    '& .book-hero': {
      display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', columnGap: '120px', alignItems: 'start', marginTop: '28px',
      [tablet]: { gridTemplateColumns: '220px minmax(0, 1fr)', columnGap: '44px' }, [phone]: { gridTemplateColumns: 'minmax(0, 1fr)', rowGap: '24px', marginTop: '10px' },
    },
    '& .book-front': {
      // A tall window keeps the cover beside a long list of chapters.
      [wide]: { '@media (min-height: 640px)': { position: 'sticky', top: '88px' } }, [phone]: { width: 'min(220px, 100%)', marginInline: 'auto' },
      '& .book-cover': { boxShadow: elevation.standingBook },
    },
    // On a phone the place to go on from comes before the picture and the opening line.
    [phone]: { '& .book-hero:has(.resume-card)': { '& .book-front': { width: 'min(140px, 100%)' }, '& blockquote': { display: 'none' } } },
    '& .book-text': { minWidth: 0, [wide]: { paddingTop: '28px' } },
    '& .book-facts': { color: muted, font: uiFont('label', 1.43, 500) },
    '& h1': {
      textStyle: 'work-title', marginTop: '14px', '& > span': { display: 'inline-block' }, '&[data-reading-font]': { fontFamily: 'var(--serif)' },
    },
    '& blockquote': {
      marginTop: '14px', paddingInlineStart: '16px', borderInlineStart: `3px solid ${link}`, font: '400 1.1875rem/1.68 var(--serif)', textWrap: 'pretty', [phone]: { fontSize: '1.0625rem', lineHeight: 1.65 },
    },
    '& .book-note': { marginTop: '8px', color: muted, font: uiFont('subhead', 1.6) },
    '& .book-actions': {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 28px', marginTop: '22px', scrollMarginTop: '88px',
      '& .primary-action': { minHeight: '52px', borderRadius: 'token(radii.full)', font: '600 1.0625rem/1.4 token(fonts.ui)', [phone]: { flex: '1 1 auto' } },
      '& .text-action': { minWidth: touch, font: '500 1.0625rem/1.65 token(fonts.ui)', [phone]: { justifyContent: 'center' } },
      // The card takes the row to itself, so the quiet links start below it.
      '& > .resume-card': { flex: 'none', width: 'min(30rem, 100%)', marginInlineEnd: 'max(0px, 100% - 30rem)', '& ~ .text-action': { justifyContent: 'start' } },
      '& > :is(.withdrawn-place, .v4-home-restart)': { flexBasis: '100%', margin: 0 }, '& > .v4-home-restart': { justifyItems: 'start', paddingInline: 0 }, '& > .withdrawn-place': { padding: '12px' },
    },
    '& .book-text section': { marginTop: '52px', [phone]: { marginTop: '44px' } },
    '& :is(.book-text, .book-heading, .practice-panel, .study-routes) h2': { textStyle: 'list-heading', '&[data-reading-font]': { fontFamily: 'var(--serif)' } },
    '& h2 a': { color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
    '& .book-rows': {
      display: 'grid', gap: '8px', marginTop: '8px',
      '& a': {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', minHeight: '56px', borderBottom: hairline, color: 'inherit', textDecoration: 'none', font: '500 1.0625rem/1.65 token(fonts.ui)',
        '&:hover': { color: link }, '& span': { color: muted },
      },
    },
    '& .book-heading': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0 24px', '& .text-action': { fontSize: '1rem' } },
    '& :is(.study-routes, .practice-panel)': { marginBlock: '72px 0', [phone]: { marginBlock: '44px 0' } },

    // The cover turns a little towards the pointer.
    '& .tilting-cover': {
      perspective: '1250px',
      '& > div': { position: 'relative', pointerEvents: 'none' },
      '& img': { display: 'block', width: '100%', height: 'auto', borderRadius: '4px', boxShadow: elevation.standingBook },
      [motion]: {
        '& > div': { transition: `transform 380ms ${easing.arrive}, scale 400ms ${easing.settle}` },
        '& > div::after': { content: '""', position: 'absolute', inset: 0, opacity: 0, borderRadius: '4px', background: turningCover.glint, boxShadow: turningCover.pageEdges, transition: 'opacity 220ms' },
        '&[data-turning] > div': { transform: 'rotateY(var(--cover-yaw)) rotateX(var(--cover-pitch))', scale: '1.035' },
        '&[data-turning] > div::after': { opacity: 1 },
      },
    },
  },
});

export const otherBooks = defineRecipe({
  className: 'other-books',
  base: {
    marginTop: '72px', scrollMarginTop: '88px', [phone]: { marginTop: '44px' },
    '& ul': { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '24px', marginTop: '16px', [phone]: { gridTemplateColumns: 'minmax(0, 1fr)', marginTop: '8px' } },
    '& li': { position: 'relative', display: 'grid', gridTemplateColumns: 'min(84px, 30%) minmax(0, 1fr)', alignItems: 'start', columnGap: '16px', minWidth: 0 },
    '& .other-cover': { display: 'block', width: '100%', height: 'auto', borderRadius: '2px', boxShadow: elevation.shelfCover },
    '& h3': { font: `700 1rem/1.5 ${heading}`, textWrap: 'balance' },
    // One link per book: the title, with its target stretched over the cover.
    '& h3 a': {
      color: 'inherit', textDecoration: 'none', '&:hover': { color: link },
      '&::after': { content: '""', position: 'absolute', insetInlineStart: 0, top: 0, width: 'min(84px, 30%)', aspectRatio: '740 / 1050' },
    },
    '& small': { display: 'block', marginTop: '6px', color: muted, font: uiFont('label', 1.5) },
    '& .entry-place + small': { marginTop: 0 },
    '& .entry-actions': { display: 'flex', flexWrap: 'wrap', gap: '0 20px' },
    '& .entry-actions a': { display: 'inline-flex', alignItems: 'center', minHeight: touch, color: link, textDecoration: 'none', font: uiFont('subhead', 1.6, 500), '&:hover': { textDecoration: 'underline' } },
  },
});
