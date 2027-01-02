import type { Locale } from '../config/i18n.ts';

// How a file in book/practice is written in each language: the headings the site looks for and the lines it puts
// around a prompt. docs/engineering.md lists them for writers.
export type PracticeFormat = {
  /** Second-level headings: the text a page shows, and the prompt. */
  text: string; topic: string;
  /** Third-level headings inside the prompt. */
  steps: string; goals: string; code: string; otherCode: string[]; cost: string; cleanUp: string; route: string;
  /** Under `code`, when the work needs no code editor. */
  noCode: string;
  /** The paragraph between an example and what it prints. The page shows it as a label in the same box. */
  printed: string;
  /** A line of a drawn conversation, and what separates a row of pieces. */
  said: RegExp; pieces: string;
  /** The whole minutes at the start of `time`. */
  minutes: RegExp;
  firstSentence: (step: string) => string;
  withoutStop: (goal: string) => string;
  /** How many minutes these words take to read, not rounded. */
  reading: (prose: string) => number;
  bigPicture: (name: string) => string;
  stage: (number: number, name: string, units: readonly string[]) => string;
  before: (version: string, checked: string) => string;
  after: string;
};

export const practiceFormats: Record<Locale, PracticeFormat> = {
  zh: {
    text: '讲解', topic: '主题',
    steps: '步骤', goals: '学完能做到', code: '起始代码', otherCode: ['练习代码', '备用的路：Docker'], cost: '先说钱', cleanUp: '清理', route: '路线',
    noCode: '不用写代码',
    printed: '打印出来：', said: /^([^：]{1,6})：(.+)$/, pieces: '｜',
    minutes: /^约 (\d+) 分钟/,
    firstSentence: step => step.split('。')[0]!,
    withoutStop: goal => goal.replace(/。$/, ''),
    // About 300 characters a minute.
    reading: prose => (prose.match(/\p{Script=Han}/gu)?.length ?? 0) / 300,
    bigPicture: name => name + ' · 全貌',
    stage: (number, name, units) => `${number}. **${name}：** ${units.join('；')}`,
    before: (version, checked) => '> 整段复制，贴进一个新对话。用你手上的 AI 就行，免费版也可以试，能走多远看各家给多少；额度用完了就等它恢复，再接着做。能选的话，选会思考的模型，推理强度选中等（medium），打开联网。\n' +
      `> 版本：${version}（资料核对于 ${checked}）。讲解由你的 AI 现场写，没有人逐条审核过。`,
    after: '现在开始。先问我“开始前问”里的问题，等我回答。',
  },
  en: {
    text: 'Explanation', topic: 'Topic',
    steps: 'Steps', goals: 'Goals', code: 'Starting code', otherCode: ['Practice code', 'Another way: Docker'], cost: 'Cost first', cleanUp: 'Clean-up', route: 'Route',
    noCode: 'No code needed',
    printed: 'It prints:', said: /^([^:]{1,20}): (.+)$/, pieces: '|',
    minutes: /^(\d+) min/,
    // A name such as Node.js has a full stop without a space after it.
    firstSentence: step => step.split(/\.(?:\s|$)/)[0]!,
    withoutStop: goal => goal.replace(/\.$/, ''),
    // About 200 words a minute.
    reading: prose => (prose.match(/[\p{L}\p{N}][\p{L}\p{N}’'.-]*/gu)?.length ?? 0) / 200,
    bigPicture: name => name + ' · The big picture',
    stage: (number, name, units) => `${number}. **${name}:** ${units.join('; ')}`,
    before: (version, checked) => '> Copy all of this and paste it into a new chat. Use the AI you already have. A free plan is worth a try, though how far it gets depends on the provider. If it runs out, wait and pick up where you stopped. If you get to choose, pick a model that thinks, at medium effort, with web search on.\n' +
      `> Version: ${version} (sources checked on ${checked}). Your AI writes the explanations as it goes. Nobody has checked them line by line.`,
    after: 'Start now. Ask me the questions under “Before we start”, and wait for my answers.',
  },
};
