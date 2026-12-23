import { defineConfig } from '@pandacss/dev';
import { tokens, semanticTokens, textStyles } from './panda/tokens.ts';
import { globalCss } from './panda/global-styles.ts';
import { action, readingNavigation, callout, codeBlock, comparison, searchSuggestions } from './panda/recipes.ts';
import {
  chapterEdition, chineseDestinations, editionReference, entryPage, footerTrigger,
  glossaryCard, glossaryWord, queueFigure, seriesFooter, seriesPage, updateLog, updateNotice,
} from './panda/reader-recipes.ts';

export default defineConfig({
  preflight: false,
  include: ['./site/**/*.{ts,tsx}'],
  exclude: ['./site/.next/**', './site/out/**', './site/styled-system/**'],
  outdir: 'site/styled-system',
  conditions: {
    accentBlue: '[data-accent="blue"] &',
    accentGreen: '[data-accent="green"] &',
    accentPurple: '[data-accent="purple"] &',
    accentOrange: '[data-accent="orange"] &',
    accentRose: '[data-accent="rose"] &',
    accentGraphite: '[data-accent="graphite"] &',
    dark: '[data-theme="dark"] &',
    // A system fallback belongs on the document, never on unmarked descendants.
    system: ':root:not([data-theme]) &',
    osDark: '@media (prefers-color-scheme: dark)',
  },
  theme: {
    extend: {
      tokens,
      semanticTokens,
      textStyles,
      recipes: {
        action, chapterEdition, chineseDestinations, editionReference, entryPage, footerTrigger,
        glossaryCard, glossaryWord, queueFigure, seriesFooter, seriesPage, updateLog, updateNotice,
      },
      slotRecipes: { readingNavigation, callout, codeBlock, comparison, searchSuggestions },
      breakpoints: { tablet: '768px', compact: '900px', wide: '1200px' },
    },
  },
  globalCss,
});
