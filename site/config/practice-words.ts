import type { Locale } from './i18n.ts';

// Every word of a topic's page, a checklist and the first page of 动手做, once for each language.
// The English edition adds `en` here. Titles, steps, goals and the texts come from the topics' own files.

const minutesAndHours = (minutes: number) => minutes < 60 ? `约 ${minutes} 分钟`
  : `约 ${Math.floor(minutes / 60)} 小时${minutes % 60 ? ` ${minutes % 60} 分钟` : ''}`;
// A space between Chinese and a name that starts or ends in Latin letters.
const spaced = (name: string) => name.replace(/^(?=\w)/, ' ').replace(/(?<=\w)$/, ' ');
const numerals = ['零', '一', '两', '三', '四', '五', '六', '七', '八', '九', '十'];

const zh = {
  /** The section's name, which the pages above link back to. */
  section: '动手做',
  level: { beginner: '初级', intermediate: '中级', senior: '高级' },
  advice: { first: '先做', common: '常用', later: '以后再看' },
  /** Beside the title. Readers use their own accounts. */
  paid: { aws: '要 AWS 账户，可能收费', ai: '要 AI API，另外收费' },
  notWritten: '还没写',
  known: '会了',
  knownCount: (count: number) => `会了 ${count} 个。`,
  knownInRow: (count: number) => ` · 会了 ${count}`,
  knowTopic: (title: string) => `${title}，我会了`,
  duration: minutesAndHours,

  copied: '已复制，去贴给 AI',
  copiedLine: '已复制',
  copyFailed: '没复制成功，在下面手动复制',
  copyByHand: '手动复制这段文字',

  front: {
    // The heading font holds every character of these six. After a change run `npm run heading-font`.
    title: '动手做',
    where: '你现在在哪一步？',
    fromZero: '从零开始',
    fillGap: '会一点，想补缺的',
    hasDirection: '已经有方向了？',
    onlyOne: '只想补一样？',
    lead: '书里的事，自己做一遍。挑一个主题，把 prompt 贴给你的 AI，它一步一步带你做。',
    howToUse: '第一次来？先看怎么用',
    fromZeroLine: '做一个课程报名系统。先做出能打开的网页，再一版一版加。',
    openProject: '打开这个项目',
    startProject: '从第 1 版开始',
    fillGapLine: '学过，但 Git、SQL 总有一块不踏实。',
    pickOne: '挑一样来补',
    later: '以后写：想做得稳、想练取舍、在找工作。',
    writtenLists: (count: number) => `写好 ${count} 份`,
    startedLists: '写了开头',
    updates: '最近更新',
    allUpdates: (section: string, updates: string) => `${section}的${updates}`,
    costs: '推荐用付费版的 Codex 或 Claude。免费版和别的 AI 也可以试，用量可能不够一次做完。AWS 和 AI API 另外收费，清单里会标出来。',
    resume: '接着来',
  },

  /** The drawing of the page that the first version makes. The heading font holds the course. */
  preview: {
    described: '示意图：一张课程卡片，英语课，周日 10:00，还剩 3 个位子，下面填名字，按报名',
    course: '英语课', when: '周日 10:00', seats: '还剩 3 个位子', name: '名字', someone: '小林', action: '报名',
  },

  list: {
    overview: '先看全貌，复制这段 prompt',
    /** `ringed` is false for a list without a topic to do first. */
    count: (topics: number, ringed: boolean) => ringed ? `${topics} 个主题，圈起来的先做。` : `${topics} 个主题。`,
    tick: '会的打个勾，跳过。',
    /** Names only the levels that the list has. */
    levels: { beginner: '初级照着步骤就能做', intermediate: '中级要先做过一点东西', senior: '高级要自己拿主意' },
    joinLevels: (parts: readonly string[]) => parts.join('，') + '。',
    lastChange: '最近一次改动：',
    lastChangeEnd: '。',
    year: (year: string) => `${year} 年 `,
    stage: (topics: number, time: string | null) => `${topics} 个${time ? ' · ' + time : ''}`,
  },

  topic: {
    contents: '目录',
    closeContents: '收起目录',
    contentsOf: (list: string) => list + '目录',
    ringed: '圈起来的先做',
    onThisPage: '这一页',
    reading: (minutes: number) => `读约 ${minutes} 分钟`,
    doing: (time: string) => `动手${time}`,
    toWork: '直接动手',
    toHelp: '卡住了，去拿一句话',

    work: '换你动手',
    workLine: '把下面这段 prompt 贴给你的 AI，它一步一步带你做。在你自己的 AI 里做，不在这个网站上。',
    need: '先要会',
    /** The sources say 会用变量. After 先要会 the first 会 would be said twice. */
    needed: (need: string) => need.replace(/^会(?!的)/, ''),
    out: '做完有',
    folder: '在哪做',
    cost: '费用',
    costLine: '推荐用付费版的 Codex 或 Claude，免费版也可以试，用量可能不够一次做完。',
    paidHeading: '这个主题要另外花钱',
    paidLines: {
      aws: ['账户要你自己注册，要填手机号和付款方式。产生的费用由你自己承担。',
        '先选免费方案：升级之前不扣钱，满六个月或额度用完，账户会关。升级以后，超出额度就会扣钱。',
        '预算提醒只会通知你，不会帮你停下来，还会晚几个小时。',
        '练完一定要清理。没删的东西可能一直收钱，这笔钱也是你的。'],
      ai: ['API 和 Claude、ChatGPT 的月费分开收钱，要自己注册、自己充值。',
        '按用量扣，用完就停。充值一般不退。',
        '先设花费上限，关掉自动充值，再写代码。',
        '练完删掉不用的密钥。密钥泄露被人用掉的钱，也是你的。'],
    },
    steps: (count: number, noCode: boolean) => `它会带你走${numerals[count] ?? ` ${count} `}步${noCode ? '，不用写代码' : ''}`,
    prompt: 'prompt',
    promptLength: (text: string) => `约 ${(Math.round(text.length / 100) * 100).toLocaleString('en')} 字`,
    copyPrompt: '复制 prompt',
    openPrompt: '看全文（里面有答案）',
    closePrompt: '收起全文',
    wholePrompt: 'prompt 全文',
    afterCopying: '卡住了，回到这一页，下面有三句现成的话。',
    paste: '打开 Codex 或 Claude，开一个新对话，贴进去，回答它开头的几个问题。',
    settings: '能选的话，选会思考的模型，推理强度选中等，打开联网。',
    toText: '回到讲解',

    help: '卡住了',
    helpLine: '挑一句，贴到原来那个对话里。',
    rescue: [
      ['跑偏了', '回到计划。我们在第几步？怎样算完成？'],
      ['太难了', '这里没听懂。先别往下走，换个例子再讲一次。'],
      ['隔了几天', '我隔了几天才回来。先问我三个小问题，帮我想起来，再接着这一步。'],
    ],
    copyLine: '复制',
    copyThisLine: (when: string) => `复制“${when}”这一句`,
    lostChat: '对话找不到了，就开个新的，重贴 prompt，再说你做到第几步。',
    finished: '做完了',
    finishedLine: '不看聊天记录，说得出、做得到的再打勾。',
    knowThis: '这个主题我会了',
    next: '下一个',
    last: '这是最后一个',
    restNotWritten: '后面的还没写',
    backToList: (list: string) => `回到${spaced(list)}清单`,
    backToProject: (project: string) => `回到${spaced(project)}`.trim(),
    tellMe: 'AI 讲错了，卡住了，中途不想做了，都可以告诉我。不要写名字、公司、密码和密钥。',
    copyFeedback: '复制反馈格式',
    ask: '去 GitHub 提问',
    feedback: (topic: string, version: string) => `反馈
主题：${topic}
prompt 版本：${version}
用的是哪个 AI，免费版还是付费版：
卡在第几步，怎么卡的：
AI 讲错、漏讲或跑偏的地方：
实际花了多久：
还愿意再做一个吗，为什么：`,
    /** The label between an example and what it prints. */
    printed: '打印出来',
  },
};

export type PracticeWords = typeof zh;
export const practiceWords = { zh } satisfies Partial<Record<Locale, PracticeWords>>;
/** The languages that 动手做 has. */
export type PracticeLocale = keyof typeof practiceWords;
