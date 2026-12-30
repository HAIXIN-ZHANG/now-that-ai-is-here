import type { Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import next from '@next/eslint-plugin-next';
import hooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

// A layer never imports from a row below its own in the Layers table of docs/engineering.md.
// No page or component reads the register of works either: its drafts would reach the browser.
const register = { regex: '(?:^|/)works\\.ts$', message: 'This file holds drafts. Read published.ts or books.ts.' };
const layerRule = (message: string, regex: string): Linter.RulesRecord => ({
  'no-restricted-imports': ['error', { patterns: [{ regex, message }, register] }],
});

export default defineConfig([
  globalIgnores(['site/.next/**', 'site/out/**', 'site/styled-system/**', 'site/next-env.d.ts', '.artifacts/**']),
  {
    files: ['**/*.{js,mjs,jsx}'],
    extends: [js.configs.recommended],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { process: 'readonly', console: 'readonly', URL: 'readonly' },
    },
  },
  {
    files: ['site/**/*.{ts,tsx}', 'scripts/**/*.ts', 'book/print/**/*.ts', 'tests/**/*.ts', 'eslint.config.ts', 'playwright.config.ts',
      'panda.config.ts', 'panda/**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {
      globals: { process: 'readonly', console: 'readonly', URL: 'readonly', window: 'readonly', document: 'readonly' },
    },
  },
  {
    files: ['site/**/*.{js,jsx,ts,tsx}'],
    extends: [next.configs['core-web-vitals'], hooks.configs.flat.recommended],
    settings: { next: { rootDir: 'site/' } },
  },
  {
    // Limits for new code. The longest checks and readers sit just below them.
    files: ['site/**/*.{ts,tsx}', 'scripts/**/*.ts', 'book/print/**/*.ts'],
    rules: {
      complexity: ['error', 35],
      'max-lines-per-function': ['error', { max: 170, skipBlankLines: true, skipComments: true }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },
  {
    files: ['site/app/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [register] }] },
  },
  {
    files: ['site/{config,content,reading-progress,theme}/**/*.{ts,tsx}'],
    rules: layerRule('Data and browser state must not depend on components or pages.', '^(?:\\.\\.?/)+(?:components|app)/'),
  },
  {
    files: ['site/components/**/*.{ts,tsx}'],
    rules: layerRule('Components must not depend on pages.', '^(?:\\.\\.?/)+app/'),
  },
  {
    files: ['site/components/ui/**/*.{ts,tsx}'],
    // One step up from ui is every feature. Two steps up are the lower layers, apart from these two folders.
    rules: layerRule('Shared controls must not depend on a feature or a page.', '^\\.\\./(?!\\.\\./)|^(?:\\.\\.?/)+(?:components|app)/'),
  },
  {
    files: ['site/**/*.tsx'],
    ignores: ['site/components/ui/**'],
    rules: {
      'no-restricted-syntax': ['error',
        { selector: "JSXOpeningElement[name.name='button']", message: 'Use a control from paperglass, or BareButton from components/ui where it has none.' },
        { selector: "JSXOpeningElement[name.name='dialog']", message: 'Use Window, or Dialog from components/ui where a sheet moves with the finger.' },
      ],
    },
  },
]);
