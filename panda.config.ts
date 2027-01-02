import { defineConfig } from '@pandacss/dev';
import { tokens, semanticTokens, textStyles } from './panda/tokens.ts';
import { globalCss } from './panda/global-styles.ts';
import { readingNavigation, callout, codeBlock, comparison } from './panda/recipes.ts';
import {
  chapterEdition, chineseDestinations, editionReference, footerTrigger,
  glossaryCard, glossaryWord, queueFigure, seriesFooter, seriesPage, updateLog, updateNotice,
} from './panda/reader-recipes.ts';
import {
  chapterFigure, figureOriginal, missingPage, passageCopy, passageMenu, passageStatus,
  readerReport,
} from './panda/passage-recipes.ts';
import { routeProgress, routeStatus, studyRoutes } from './panda/route-recipes.ts';
import { copyField, checkBox, rowList, segments } from './panda/control-recipes.ts';
import { practiceIndex, practicePage, practicePanel, signUpCard } from './panda/practice-recipes.ts';
import { practiceTopic } from './panda/practice-topic-recipe.ts';
import { searchDialog, sectionLinks } from './panda/search-recipes.ts';
import {
  landingHeader, readingRestart, resumeCard, volumeMapLink, volumePage,
} from './panda/entrance-recipes.ts';
import { bookPage, otherBooks } from './panda/book-recipes.ts';
import { homePage } from './panda/home-recipes.ts';
import { landingPage } from './panda/landing-recipes.ts';
import { updatesPage } from './panda/updates-recipes.ts';
import { bookCover, homeShelf, shelfBook, shelfPage, shelfSheet } from './panda/shelf-recipes.ts';

import {
  adaptationNote, caseIndex, chapterAudio, chapterEnd, chapterEndTools, chapterLayout, chapterOpener, chapterProse, endMarker,
  openingTitles, passageTools, shortReading,
} from './panda/chapter-recipes.ts';
import {
  chapterRows, chineseOriginals, contentsPage, englishNavigation, notePage, pageColumn,
} from './panda/directory-recipes.ts';
import {
  bookmarkList, chapterLanguage, readerDock, readerFooter, readerHeader, readerRail, readerSheet,
  readingSizes, textPopover, textSettings,
} from './panda/reader-tool-recipes.ts';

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
    mouse: '@media (hover: hover) and (pointer: fine)',
    english: '[lang|="en"] &',
    chinese: '[lang|="zh"] &',
  },
  theme: {
    extend: {
      tokens,
      semanticTokens,
      textStyles,
      keyframes: {
        'volume-map-settle': {
          '0%': { transform: 'translateY(calc((4 - var(--layer, 1)) * 41px + 44px)) scale(.84) rotate(12deg)' },
          '48%, 62%': { transform: 'translateY(10px) scale(.9) rotate(9deg)' },
          '100%': { transform: 'none' },
        },
        'shelf-menu': { from: { opacity: '0', transform: 'translateY(-6px) scale(.98)' }, to: { opacity: '1', transform: 'none' } },
        'passage-arrival': {
          '75%': { background: 'token(colors.bg.selected)' },
          to: { background: 'transparent' },
        },
        'check-box-fill': { from: { scale: '.96' }, '40%': { scale: '1.08' }, to: { scale: '1' } },
        'tick-draw': { from: { maskSize: '0% 100%' }, to: { maskSize: '100% 100%' } },
        'banner-in': { from: { opacity: 0, transform: 'translateX(64px)' } },
        'field-arrive': { from: { opacity: 0, transform: 'translateY(6px)' } },
        'copied-tick': { from: { strokeDashoffset: 1 }, to: { strokeDashoffset: 0 } },
        'row-ticked': { '0%, 60%': { background: 'color-mix(in srgb, token(colors.accent.default) 8%, transparent)' } },
        'reader-mark-fill': { '0%, 100%': { scale: '1' }, '38%': { scale: '1.18' }, '68%': { scale: '.96' } },
        'reader-ribbon': {
          '0%': {
            transform: 'scaleY(0)', opacity: '1', transformOrigin: 'top',
            animationTimingFunction: 'cubic-bezier(.2,1.55,.44,1)',
          },
          '38%, 69.23%': {
            transform: 'scaleY(1)', opacity: '1', transformOrigin: 'top', animationTimingFunction: 'ease-in-out',
          },
          '100%': { transform: 'scaleY(0)', opacity: '0', transformOrigin: 'top' },
        },
        'reader-toast': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'reader-note-inline': { '0%, 32%': { opacity: '0' }, '100%': { opacity: '1' } },
      },
      recipes: {
        chapterEdition, chineseDestinations, editionReference, footerTrigger,
        glossaryCard, glossaryWord, queueFigure, seriesFooter, seriesPage, updateLog, updateNotice,
        bookCover, homePage, homeShelf, shelfBook, shelfPage, shelfSheet, bookPage, otherBooks, landingHeader, landingPage, readingRestart, resumeCard, volumeMapLink, volumePage,
        chapterFigure, figureOriginal, missingPage, passageCopy, passageMenu, passageStatus,
        readerReport, routeProgress, routeStatus, studyRoutes,
        searchDialog, sectionLinks, readingNavigation, practiceIndex, practicePage, practicePanel, practiceTopic, signUpCard,
        copyField, checkBox, rowList, segments, updatesPage,
        adaptationNote, caseIndex, chapterAudio, chapterEnd, chapterEndTools, chapterLayout, chapterOpener, chapterProse, endMarker,
        openingTitles, passageTools, shortReading,
        chapterRows, chineseOriginals, contentsPage, englishNavigation, notePage, pageColumn,
        bookmarkList, chapterLanguage, readerDock, readerFooter, readerHeader, readerRail, readerSheet,
        readingSizes, textPopover, textSettings,
      },
      slotRecipes: { callout, codeBlock, comparison },
      breakpoints: { tablet: '768px', compact: '900px', wide: '1200px' },
    },
  },
  globalCss,
});
