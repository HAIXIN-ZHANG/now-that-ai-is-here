import type { Locale } from './i18n.ts';

// Every word of the pages of 动手做, once for each language. Titles, steps, goals and the texts come from the topics' own files,
// and the English names of checklists, stages and topics from practice-names-en.json.

const minutesAndHours = (minutes: number) => minutes < 60 ? `约 ${minutes} 分钟`
  : `约 ${Math.floor(minutes / 60)} 小时${minutes % 60 ? ` ${minutes % 60} 分钟` : ''}`;
// A space between Chinese and a name that starts or ends in Latin letters.
const spaced = (name: string) => name.replace(/^(?=\w)/, ' ').replace(/(?<=\w)$/, ' ');
const numerals = ['零', '一', '两', '三', '四', '五', '六', '七', '八', '九', '十'];

// Chinese uses the same wording for both cases of these English distinctions.
const positionZh: (list: string, position: number, ofProject: boolean) => string =
  (list, position) => `${list} · 第 ${position} 个`;
const fillGapLineZh: (sql: boolean) => string = () => '学过，但 Git、SQL 总有一块不踏实。';

const zh = {
  /** The section's name, which the pages above link back to. */
  section: '动手做',
  level: { beginner: '初级', intermediate: '中级', senior: '高级' },
  advice: { first: '先做', common: '常用', later: '以后再看' },
  /** Beside the title. Readers use their own accounts. */
  paid: { aws: '要 AWS 账户，可能收费', ai: '要 AI API，另外收费' },
  notWritten: '还没写',
  someWritten: (count: number) => `写好 ${count} 个`,
  known: '会了',
  knownCount: (count: number) => `会了 ${count} 个。`,
  progress: { ticked: (count: number) => `会了 ${count} 个`, outOf: (count: number) => `共 ${count} 个` },
  /** What a screen reader hears after the title of a topic to do first. */
  ringMark: '（先做）',
  knownInRow: (count: number) => ` · 会了 ${count}`,
  knowTopic: (title: string) => `${title}，我会了`,
  duration: minutesAndHours,
  /** For longer stretches, counted in half hours. */
  roughly: (halves: number) => {
    const hours = Math.floor(halves / 2);
    return !hours ? '约半小时' : halves % 2 ? `约 ${hours} 个半小时` : `约 ${hours} 小时`;
  },
  topics: (count: number) => `${count} 个`,
  /** Where a topic is, for a reader who comes back. Neither language numbers a list's earlier shared prompt. */
  position: positionZh,
  folderLine: (_name: string, line: string) => line,
  change: { added: '新增', changed: '改过' },
  changes: (added: number, changed: number) => !added ? '改过' : `新增 ${added} 个主题` + (changed ? `，改过 ${changed} 个` : ''),
  namesApart: '；',
  /** Under a title: where the work happens and what it costs, before anything can be copied. */
  whereAndCost: null as string | null,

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
    lead: '用你手上的 AI 做一个能上线的项目，做到不看 AI 也讲得清。',
    /** The small topic at the door. Its name and its line come from its own file. */
    doorstep: { invitation: '先按按看，再让你的 AI 陪你把它修好。', start: '修好它' },
    howToUse: '第一次来？先看怎么用',
    fromZeroLine: '做一个课程报名系统。先做出能打开的网页，再一版一版加。',
    openProject: '打开这个项目',
    startProject: (first: number) => `从第 ${first} 版开始`,
    fillGapLine: fillGapLineZh,
    pickOne: '挑一样来补',
    jobHunting: '快要投简历了？',
    fieldFacts: (lists: number, topics: number) => `${lists} 份，${topics} 个主题`,
    updates: '最近更新',
    allUpdates: (section: string, updates: string) => `${section}的${updates}`,
    costs: '用你手上的 AI 就能开始，免费版也可以试，能走多远看各家给多少。额度用完会停，等它恢复了再接着做，付费版宽裕一些。AWS 和 AI API 另外收费，清单里会标出来。',
    resume: '接着来',
  },

  /** The ways into the section, by the name of their picture. `links` names the paths when there is more than one. */
  directions: {
    compass: { name: '还没想好', note: '从零做出一个网页', count: (topics: number) => `${topics} 个主题` },
    'web-page': { name: '前端', note: '喜欢界面和交互', count: (topics: number) => `${topics} 个主题` },
    database: { name: '后端', note: '喜欢数据和系统', count: (topics: number) => `${topics} 个基础主题` },
    layers: { name: '全栈', note: '自己做完一个应用', count: (topics: number) => `${topics} 个主题` },
    chip: { name: 'AI 应用', note: '想把 AI 做进产品', count: (topics: number) => `${topics} 个主题` },
    laptop: { name: '用 AI 写代码', note: '会一点，想用好它', count: (topics: number) => `${topics} 个主题` },
  },
  seePath: '看这份清单',
  pathLinks: { 'backend-node': '用 Node.js', 'backend-python': '用 Python', 'backend-dotnet': '用 .NET', data: '做数据', 'full-stack-with-ai': '再加上 AI' } as Record<string, string>,

  /** The panel on the home page. */
  home: {
    guide: '先看怎么用', all: '所有清单', project: '课程报名系统',
    next: (place: string) => `接下来 · ${place}`,
    last: (place: string) => `上次做到 · ${place}`,
    resumeTopic: (title: string) => `接着来 · ${title}`,
  },

  /** The drawing of the page that the first version makes. The heading font holds the course. */
  preview: {
    described: '示意图：一个报名网页，英语课，周日 10:00，还剩 3 个位子，写着小林，下面是报名',
    course: '英语课', when: '周日 10:00', seats: '还剩 3 个位子', someone: '小林', action: '报名',
  },
  /** The same class as a card that can be pressed. It sells a seat that is not there, which is the point. */
  card: { label: '一张报名卡片，可以按', left: (seats: number) => `还剩 ${seats} 个位子`, again: '再来一次' },

  /** The page of the starter project. */
  project: {
    dek: '从一个能打开的网页，做到出了错也靠得住。一共五版，停在哪一版都能用。',
    look: '第 1 版大概长这样',
    start: (position: number) => `从第 ${position} 个开始`,
    goOn: (position: number) => `接着做第 ${position} 个`,
    version: (number: number) => `第 ${number} 版`,
    facts: (count: number, time: string, uses?: string) => `${count} 个主题，${time}。${uses ? `用到${/^[A-Za-z]/.test(uses) ? ' ' : ''}${uses}。` : ''}`,
    firstAddress: (count: number) => `做完前 ${count} 个，就有一个能发给别人的网址。`,
    route: (version: number) => `第 ${version} 版怎么走`,
    skip: (known: number) => (known ? `会了 ${known} 个。` : '') + '会的在右边打勾，跳过就行。',
    less: '收起',
    chapters: '书里对应的几章',
    chaptersLine: '先读后做，先做后读，都行。',
  },

  /** A direction, which lists checklists. */
  path: {
    dek: (note: string) => note + '。',
    count: (lists: number, topics: number, open: number) => `${lists} 份清单，${topics} 个主题${open < topics ? `，写好了 ${open} 个` : ''}。`,
    skip: '会的跳过，不用全做。',
    overview: '先看全貌',
    overviewLine: '贴给 AI，聊 20–30 分钟，先知道这些东西怎么连在一起。',
    copyOverview: '复制全貌 prompt',
    startHere: '从这里开始',
    order: '顺序',
    listTopics: (count: number) => `${count} 个主题`,
  },

  howTo: {
    title: '怎么用',
    description: '挑一个主题，把 prompt 贴给你自己的 AI，照着做。用哪个 AI、哪里会花钱、做到一半怎么接着来。',
    dek: '这里没有老师，也没有视频。带你做的是你自己的 AI，我们给它写好了怎么带。',
    steps: '三步就开始',
    stepLines: ['挑一个主题，按“复制 prompt”', '打开你的 AI，开一个新对话，贴进去', '回答它开头的几个问题，照着做'],
    chat: '大概是这样聊的',
    chatLine: '示意。你的 AI 说法会不一样。',
    speaker: { ai: 'AI 说：', reader: '你说：' },
    // An illustration. The page says so, because every AI words it differently.
    chatStep: '【第一次提交 · 第 2 步 / 共 3 步】',
    chatLines: [
      ['ai', '文件建好了，先别急着往下。敲一下 `git status`，把看到的贴给我。'],
      ['reader', '我保存过了，不就记下来了吗？'],
      ['ai', '保存是放在硬盘上，Git 还没记。你看 `Untracked files` 下面写了什么？'],
      ['reader', '`index.html, README.md`'],
      ['ai', '都看见了，还没记。下一步来记。', '进度：第一次提交，做完第 2 步，下一步是第 3 步，带法是新手'],
    ],
    rules: '我们跟它说好了：不替你写完，没看到你的结果，不说“对了”。它忘了，你就提醒一句。',
    which: '用哪个 AI',
    assistants: [
      ['手上有的', 'ChatGPT、Claude、Gemini，有哪个用哪个。免费版也可以试，能走多远看各家给多少。额度用完会停，等它恢复了再接着做。'],
      ['常常用完', '再考虑付费版的 Codex 或 Claude，中途停下来的时候少一些。'],
      ['能选的话', '选会思考的模型，推理强度选中等，打开联网。'],
    ],
    halfway: '做到一半停了',
    halfwayLine: '每做完一步，它会写一行进度，存下来。回来时开一个新对话，先贴 prompt，再贴那一行。',
    costs: '哪里会花钱',
    /** In place of the rows below while no topic that costs extra is open. */
    costsLine: null as string | null,
    costRows: [
      ['AI', '免费版不花钱。想订阅，月费直接付给它们，不经过这里。'],
      ['另外收费', 'AWS 和 AI API。要自己注册账户，费用也由你自己承担。'],
      ['练完', '一定要清理。没删的东西可能一直收钱，这笔钱也是你的。'],
    ],
    costsMarked: '会另外花钱的主题，页面上都标了出来。',
    never: '别贴进去',
    neverLine: '密码和密钥，公司的代码和资料，自己的证件号。贴出去就收不回来了。',
    known: '怎样算会了',
    knownLine: '过一周再来，不看 AI，把最关键的一小段重做一遍，五分钟就够。做不出来，就回去再走那一步。',
    wrong: '它讲错了怎么办',
    wrongLine: '会有这种时候。和官方文档不一样，就信官方文档。每个主题最下面都能把错处告诉我。',
    first: '去做第一个主题',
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
    /** On the small topic at the door, in place of its tags and its reading time. */
    doorstepFacts: '不用装东西 · 没写过代码也行',
    copyCode: '复制这段代码',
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
    costLine: '用你手上的 AI 就能开始，免费版也可以试，能走多远看各家给多少。额度用完会停，等它恢复了再接着做。',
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
    paste: '打开你的 AI，开一个新对话，贴进去，回答它开头的几个问题。',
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
    tellMe: 'AI 讲错了，卡住了，中途不想做了，都可以告诉我。没有 GitHub 账号也行：复制反馈格式，回给发你链接的人，或者贴到那个帖子下面。不要写名字、公司、密码和密钥。',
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

const costs = 'Start with the AI you already have. A free plan is worth a try, though how far it gets depends on the provider. If it runs out, wait and pick up where you stopped. AWS and AI API topics cost extra.';
const whereAndCost = 'You do this in your own AI, not on this site. ' + costs;
const counted = (count: number, one: string) => count === 1 ? '1 ' + one : `${count} ${one}s`;
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const topics = (count: number) => counted(count, 'topic');

const en: PracticeWords = {
  section: 'Practice',
  level: { beginner: 'Beginner', intermediate: 'Intermediate', senior: 'Advanced' },
  advice: { first: 'Do first', common: 'Everyday', later: 'Can wait' },
  paid: { aws: 'Needs an AWS account, and may cost money', ai: 'Needs an AI API, which costs extra' },
  // Nothing without a text shows on an English page.
  notWritten: '',
  someWritten: count => count === 1 ? '1 topic so far' : `${count} topics so far`,
  known: 'You know this',
  knownCount: count => `${count} ticked so far. `,
  progress: { ticked: count => `${count} ticked`, outOf: count => `of ${topics(count)}` },
  ringMark: ' (Do first)',
  knownInRow: count => ` · ${count} ticked`,
  knowTopic: title => 'I know this: ' + title,
  duration: minutes => minutes < 60 ? `about ${minutes} min` : `about ${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`,
  roughly: halves => {
    const hours = Math.floor(halves / 2);
    return !hours ? 'about half an hour' : halves === 2 ? 'about 1 hour' : `about ${hours}${halves % 2 ? '½' : ''} hours`;
  },
  topics,
  position: (list, position, ofProject) => ofProject ? `Topic ${position}` : `${list} · Topic ${position}`,
  folderLine: name => `the \`${name}\` folder`,
  change: { added: 'New', changed: 'Changed' },
  changes: (added, changed) => !added ? 'Changed' : counted(added, 'new topic') + (changed ? `, ${changed} changed` : ''),
  namesApart: '; ',
  whereAndCost,

  copied: 'Copied. Now paste it into your AI',
  copiedLine: 'Copied',
  copyFailed: 'Couldn’t copy. Copy it by hand below',
  copyByHand: 'Copy this text by hand',

  front: {
    title: 'Practice',
    where: 'Where are you now?',
    fromZero: 'Starting from scratch',
    fillGap: 'You know some of it',
    hasDirection: 'Already know where you’re heading?',
    onlyOne: 'Just want to brush up on one thing?',
    lead: 'Try your hand at what the books describe. Pick a topic, paste its prompt into your own AI, and it takes you through one step at a time.',
    doorstep: { invitation: 'Press it and see, then let your AI help you fix it.', start: 'Fix it' },
    howToUse: 'First time here? See how it works',
    fromZeroLine: 'Build an enrolment site. First a page that opens, then a bit more at a time.',
    openProject: 'Open the project',
    startProject: (): string => 'Start from the beginning',
    fillGapLine: sql => `You’ve done this before, but Git or ${sql ? 'SQL' : 'debugging'} never quite settled.`,
    pickOne: 'Pick one to brush up',
    jobHunting: 'About to send your resume?',
    fieldFacts: (lists, all) => `${counted(lists, 'checklist')}, ${topics(all)}`,
    updates: 'Latest updates',
    allUpdates: (_section, updates) => updates,
    costs,
    resume: 'Carry on',
  },

  directions: {
    compass: { name: 'Not sure yet', note: 'A page from nothing', count: topics },
    'web-page': { name: 'Front end', note: 'What people see', count: topics },
    database: { name: 'Back end', note: 'Data and systems', count: count => counted(count, 'core topic') },
    layers: { name: 'Full stack', note: 'An app of your own', count: topics },
    chip: { name: 'AI apps', note: 'AI inside a product', count: topics },
    laptop: { name: 'Coding with AI', note: 'Know a bit, want more', count: topics },
  },
  seePath: 'See the checklists',
  pathLinks: { 'backend-node': 'With Node.js', 'backend-python': 'With Python', 'full-stack-with-ai': 'Add AI' },

  home: {
    guide: 'See how it works', all: 'Open Practice', project: 'An enrolment site',
    next: place => `Next: ${place}`,
    last: place => `Last time: ${place}`,
    resumeTopic: title => `Carry on: ${title}`,
  },

  preview: {
    described: 'Drawing: a page for a Maths class on Sunday at 10:00, 3 places left, with the name Lin and the word Enrol.',
    course: 'Maths', when: 'Sunday 10:00', seats: '3 places left', someone: 'Lin', action: 'Enrol',
  },
  card: { label: 'An enrolment card you can press', left: seats => `${seats} places left`, again: 'Start again' },

  project: {
    dek: 'Start with a page that opens, then build on it a version at a time. Stop after any of them and you’ve still got something that works.',
    look: 'Roughly what you’ll have',
    start: position => `Start with topic ${position}`,
    goOn: position => `Go on with topic ${position}`,
    version: number => `Version ${number}`,
    facts: (count, time, uses) => `${topics(count)}, ${time}. ${uses ? `You’ll use ${uses}.` : ''}`,
    firstAddress: count => `Finish the first ${count} and there’s an address you can send to a friend.`,
    route: version => `The way through version ${version}`,
    skip: known => known ? `${known} ticked so far. Tick what you know and skip it.` : 'Know one already? Tick it and skip it.',
    less: 'Close',
    chapters: 'Chapters that go with it',
    chaptersLine: 'Read first or build first. Either’s fine.',
  },

  // No frame shows this page. Its words are those of the other pages.
  path: {
    dek: note => note + '.',
    count: (lists, all) => `${counted(lists, 'checklist')}, ${topics(all)}. `,
    skip: 'Know one already? Tick it and skip it.',
    overview: 'The big picture',
    overviewLine: whereAndCost,
    copyOverview: 'Copy the big-picture prompt',
    startHere: 'Start from the beginning',
    order: 'The way through',
    listTopics: topics,
  },

  howTo: {
    title: 'How it works',
    description: 'There’s no teacher here and no videos. Your own AI takes you through it, and we’ve written down how it should.',
    dek: 'There’s no teacher here and no videos. Your own AI takes you through it, and we’ve written down how it should.',
    steps: 'Three steps and you’re off',
    stepLines: ['Pick a topic and press “Copy the prompt”.', 'Open your AI, start a new chat and paste it in.', 'Answer its first few questions and do what it asks.'],
    chat: 'It goes something like this',
    chatLine: 'A made-up chat. Yours won’t go word for word.',
    speaker: { ai: 'AI: ', reader: 'You: ' },
    chatStep: '[Your first commit · Step 2 of 3]',
    chatLines: [
      ['ai', 'The file’s there. Don’t go on just yet. Type `git status` and paste me what you see.'],
      ['reader', 'But I saved it. Isn’t that the same as Git having it?'],
      ['ai', 'Saving puts it on your disk. Git hasn’t recorded it yet. What does it say under `Untracked files`?'],
      ['reader', '`index.html, README.md`'],
      ['ai', 'It can see both, and hasn’t recorded either. That’s the next step.', 'Progress: Your first commit, step 2 done, step 3 next, going as a beginner'],
    ],
    rules: 'We’ve asked it not to finish things for you, and not to say “that’s right” before it has seen your result. If it forgets, remind it.',
    which: 'Which AI',
    assistants: [
      ['To start', 'The one you already have: ChatGPT, Claude or Gemini. A free plan is worth a try, though how far it gets depends on the provider. If it runs out, wait and pick up where you stopped.'],
      ['If it keeps running out', 'Think about a paid Codex or Claude plan. It stops less often.'],
      ['Settings', 'A model that thinks, at medium effort, with web search on.'],
    ],
    halfway: 'Stopping halfway',
    halfwayLine: 'After each step it writes one line of progress. Keep it. When you come back, start a new chat, paste the prompt, then paste that line.',
    costs: 'What costs money',
    costsLine: costs + ' Whatever you pay for, you pay the provider directly.',
    costRows: [
      ['AI', 'A free plan costs nothing. If you subscribe, you pay the provider, not this site.'],
      ['Extra', 'AWS and AI API topics cost extra. You open the account and pay the bill.'],
      ['Afterwards', 'Always clean up. Anything you leave running can go on charging you.'],
    ],
    costsMarked: 'Any topic that costs extra says so on its page.',
    never: 'Don’t paste these in',
    neverLine: 'Passwords and keys. Your company’s code or documents. Your ID numbers. Once it’s out, you can’t take it back.',
    known: 'How do you know you’ve got it?',
    knownLine: 'Come back in a week. Without the AI, redo the one small piece that matters most. Five minutes will do. If it won’t come, go back and walk through that step again.',
    wrong: 'When it gets something wrong',
    wrongLine: 'It will, now and then. If it disagrees with the official documentation, go with the documentation. At the bottom of every topic there’s a way to tell me.',
    first: 'Go to the first topic',
  },

  list: {
    overview: 'Copy the big-picture prompt',
    count: (count, ringed) => topics(count) + (ringed ? '. Do the circled ones first. ' : '. '),
    tick: 'Know one already? Tick it and skip it.',
    levels: { beginner: 'Beginner: just follow the steps.', intermediate: 'Intermediate: you’ve made something small before.', senior: 'Advanced: the decisions are yours.' },
    joinLevels: parts => parts.join(' '),
    lastChange: 'Last changed: ',
    lastChangeEnd: '.',
    year: year => year + ' ',
    stage: (count, time) => topics(count) + (time ? ' · ' + time : ''),
  },

  topic: {
    contents: 'Contents',
    closeContents: 'Close contents',
    contentsOf: list => `${list}: contents`,
    ringed: 'Circled: do first',
    onThisPage: 'On this page',
    reading: minutes => `${minutes} min read`,
    doing: time => 'about ' + time.replace(/^\d+ min/, '$& to do'),
    doorstepFacts: 'nothing to install · no coding needed',
    copyCode: 'Copy this code',
    toWork: 'Go straight to the prompt',
    toHelp: 'Stuck? Get a line to paste',

    work: 'Your turn',
    workLine: 'You do this in your own AI, not on this site. Paste in the prompt below, and it takes you through one step at a time.',
    need: 'You’ll need',
    needed: need => need,
    out: 'You’ll end up with',
    folder: 'Where',
    cost: 'Cost',
    costLine: costs,
    paidHeading: 'This topic costs extra',
    paidLines: {
      aws: ['You sign up for the account yourself, with a phone number and a way to pay. Anything it costs is yours to pay.',
        'Start on the free plan. It takes no money until you upgrade, and the account closes after six months or when the credit runs out. Once you upgrade, going over the allowance costs money.',
        'A budget alert only tells you. It won’t stop anything, and it can be hours late.',
        'Always clean up afterwards. Anything you leave running can go on charging you.'],
      ai: ['The API is billed separately from a monthly Claude or ChatGPT plan. You sign up and add credit yourself.',
        'You pay for what you use, and it stops when the credit’s gone. Credit usually isn’t refunded.',
        'Set a spending limit and turn off auto top-up before you write any code.',
        'Delete the keys you’re done with. If one leaks and someone else spends on it, that’s your bill too.'],
    },
    steps: (count, noCode) => `It takes you through ${counted(count, 'step')}${noCode ? ', no code needed' : ''}`,
    prompt: 'Prompt',
    promptLength: text => `About ${(Math.round(text.split(/\s+/).length / 50) * 50).toLocaleString('en')} words`,
    copyPrompt: 'Copy the prompt',
    openPrompt: 'Read the whole prompt (it has the answers in it)',
    closePrompt: 'Close the prompt',
    wholePrompt: 'The whole prompt',
    afterCopying: 'Stuck later? Come back here. There are three lines ready to paste, further down.',
    paste: 'Open your AI, start a new chat, paste it in and answer its first few questions.',
    settings: 'If you get to choose, pick a model that thinks, at medium effort, with web search on.',
    toText: 'Back to the explanation',

    help: 'Stuck?',
    helpLine: 'Pick a line and paste it into the same chat.',
    rescue: [
      ['Off track', 'Let’s get back to the plan. Which step are we on, and how will we know it’s done?'],
      ['Too hard', 'You’ve lost me here. Don’t go on yet. Try explaining it again with a different example.'],
      ['Been away a few days', 'I’ve been away for a few days. Ask me three small questions to jog my memory, then pick up from this step.'],
    ],
    copyLine: 'Copy',
    copyThisLine: when => `Copy the line for “${when}”`,
    lostChat: 'Lost the chat? Start a new one, paste the prompt again and say which step you’d got to.',
    finished: 'Finished?',
    finishedLine: 'Don’t look back at the chat. Tick only what you can explain or do yourself.',
    knowThis: 'I know this topic now',
    next: 'Next',
    last: 'That’s the last one',
    restNotWritten: 'That’s the last one',
    backToList: list => `Back to the ${list} checklist`,
    backToProject: () => 'Back to the enrolment site',
    tellMe: 'Did the AI get something wrong? Did you get stuck, or give up halfway? You can tell me about any of it. No GitHub account? Copy the feedback form and send it to whoever gave you the link, or post it where you found it. Leave out names, companies, passwords and keys.',
    copyFeedback: 'Copy the feedback form',
    ask: 'Ask on GitHub',
    feedback: (topic, version) => `Feedback
Topic: ${topic}
Prompt version: ${version}
Which AI, and was it a free or a paid plan:
Which step you got stuck on, and how:
Anything the AI got wrong, left out or wandered off on:
How long it really took:
Would you do another one? Why, or why not:`,
    printed: 'It prints',
  },
};

export const practiceWords: Record<Locale, PracticeWords> = { zh, en };

/** What only the English pages say: the front page and the home page while little is open. */
export const englishPractice = {
  homeLine: 'Small jobs, done by you, with your own AI to talk you through them.',
  homeDirections: 'Pick a direction, and your own AI takes you through it.',
  homeProject: 'You start with an empty folder and finish with a page that takes an enrolment and remembers it.',
  homeFacts: (count: number, time: string) => `${topics(count)}, ${time} in all`,
  footer: { guide: 'How it works', project: 'The enrolment site', all: 'Practice home' },
  build: 'Build an enrolment site',
  buildLine: 'You start with an empty folder and finish with a page that takes an enrolment and still has it after a refresh.',
  buildTime: (time: string) => `${capital(time)} in all, in as many sittings as you like. Once the first part’s done, there’s an address you can send to a friend.`,
  stages: 'The enrolment site, stage by stage',
  readChapter: 'Read the chapter',
  chapterPlace: (number: number) => `Volume I · Chapter ${number}`,
  inChinese: 'There are more checklists in Chinese',
};
export type PracticeLocale = Locale;
