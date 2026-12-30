---
name: 几个项目放在一起：pnpm workspaces，同一份规矩只写一处
line: 网上买的学生票三十元，到了门口，机器说差五元。
need: 会用 npm 装包、跑测试，会开 Git 分支、提交
time: 约 60 分钟
out: 一个装一次就都能跑的仓库，一个两边共用的包，和六个新测试
where: alley-together
checked: 2026-12-31
---
## 讲解

奶奶有一个本子，记着酱油汁怎么调。

你搬出去住的那年，拿手机一页一页抄了一份。糖两勺，酱油四勺，抄得很仔细。

三年以后她来你家，尝了一口，说，咸了。

“我照你的本子做的。”

“那个我早改了，”她说，“酱油现在是三勺。”

### 抄过来的那一天，是一样的

两份一样的东西，从抄完的那一刻起，就开始各过各的。

代码也是。网站里有一段算法，另一个程序也要用，最快的办法是整个文件复制过去。那天两边一模一样，测试都过。后来有人改了一边，那一边的测试也跟着改，还是都过。

没有谁写错。每一份都跟自己的测试对得上，只是没有一个测试，同时看着两份。

### 放在同一个架子上

最简单的办法是别抄。你家的本子上只写一行：酱油汁，看奶奶那本。

可是那一本在她家，隔着两小时的车。所以先要把两本放到同一个架子上。

几个项目放进同一个仓库，用一个文件告诉 pnpm，这几个文件夹是一家的，这就叫 **workspace**。装一次，几个项目就都装好了。共用的那一段，自己也成了一个小小的包，有名字，谁要用，就在自己的 `package.json` 里写上它。

pnpm 不会复制一份给你。它在 `node_modules` 里放的是一个路标，顺着走过去，就是原来那一本。那边改一个字，这边翻开就是新的，不用重新装。

### 改了一样，要尝几道

```js
const uses = {
  红烧肉: ['酱油汁'],
  凉面: ['酱油汁', '黄瓜'],
  绿豆汤: ['绿豆'],
};

const changed = '酱油汁';
const dishes = Object.keys(uses);
const again = dishes.filter((dish) => uses[dish].includes(changed));

console.log('重新尝一口：', again.join('、'));
console.log('不用管：', dishes.filter((dish) => !again.includes(dish)).join('、'));
```

打印出来：

```text
重新尝一口： 红烧肉、凉面
不用管： 绿豆汤
```

这也是共用的代价。改自己抄的那份，咸了只咸自己这一锅。改奶奶那本，今晚两家的饭桌上都是新味道。

所以谁用了谁，要写清楚。写清楚了，机器才数得出来，这次要尝哪几道。

### 不是每样都要共用

你家的本子上还有一页，番茄炒蛋，糖先放。奶奶家的那一页写着，不放糖。

这两页长得很像，只差一行。有人会想把它们也合成一页，加一句“如果在孙子家”。

不用。它们不是一份菜谱抄了两遍，是两家人，各自爱吃的味道。

那天晚上你把四勺改成了三勺。奶奶说，还是咸。她从包里拿出自己带来的酱油。

## 主题 · 几个项目放在一起：pnpm workspaces，同一份规矩只写一处

### 开始前问

1. 你们的代码是一个项目一个仓库，还是几个项目放一起？
2. 有没有哪一段，是从别的项目复制过来的？
3. 用的是 Mac 还是 Windows？终端里 `pnpm -v` 说什么？

### 起始代码

`alley-together` 是巷尾电影院的两个程序，电影院和人都是编的。`web` 是网站，写着票价；`door` 是门口扫票的机器。它们已经在同一个仓库里，可是各装各的，各写各的。今天的票：

```text
CIN-25  网上三十，门口三十五

小棠（前台）：学生票，网上写三十，到门口一扫，机器说三十五，叫人补五元。
昨天补了四个，今天有一个不肯补，后面排了一长串。

小棠：还有一位老人家，周二来的，网上写二十，机器说十五。他说你们是不是算错了。

阿杰：可是两边的测试都是绿的，我刚跑过。

老板：网上写的是对的。学生三十，周二每张少十元，再少也要二十。

做完的样子：
- 同一张票，网上和门口一个价，有测试看着
- 票价只写在一个地方，改一次，两边都变
- 装一次，一条命令，全部测完
- 改了一处，说得出哪几个项目要跟着测
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `alley-together` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-cin-25.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-together';
const branch = 'cin-25';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\n什么都没动');
  process.exit(1);
};

if (!existsSync(root)) {
  mkdirSync(root);
  git(['init', '-q', '-b', branch]);
  git(['config', 'user.name', '我']);
  git(['config', 'user.email', 'practice@example.com']);
  git(['config', 'commit.gpgsign', 'false']);
  git(['config', 'core.autocrlf', 'false']);
} else {
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# alley-together')) stop('这里的 alley-together 不是这一组的项目');
  if (git(['branch', '--list', branch])) stop('已经有 ' + branch + ' 这条分支了，进去接着做：git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('alley-together 里有没提交的改动，先提交，或者用 git restore 还原：\n' + left);
  git(['switch', '-q', '--orphan', branch]);
}

const names = [];
const put = (name, text) => {
  mkdirSync(dirname(at(name)), { recursive: true });
  writeFileSync(at(name), text);
  names.push(name);
};
const change = (name, from, to) => put(name, readFileSync(at(name), 'utf8').replace(from, () => to));
const commit = (who, date, ...message) => {
  const time = date + 'T17:40:00+08:00';
  const email = { 阿杰: 'jie', 小棠: 'tang' }[who] ?? 'practice';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
.next/
next-env.d.ts
*.tsbuildinfo
.env
`);
put('README.md', `# alley-together

巷尾电影院的两个程序，放在一起：

- web：网站，写着票价
- door：门口扫票的机器，扫一张，说这张票该是多少钱
`);
const tsconfig = (more) => JSON.stringify({
  compilerOptions: {
    target: 'ES2023', lib: ['dom', 'dom.iterable', 'esnext'], types: ['node'], strict: true, noEmit: true, skipLibCheck: true,
    module: 'esnext', moduleResolution: 'bundler', isolatedModules: true, allowImportingTsExtensions: true, ...more,
  },
}, null, 2) + '\n';
put('web/package.json', JSON.stringify({
  name: 'web', private: true, type: 'module',
  scripts: { dev: 'next dev', build: 'next build', start: 'next start', test: 'node --test "test/*.test.ts"' },
  dependencies: { next: '~16.4.6', react: '^19.3.1', 'react-dom': '^19.3.1' },
  devDependencies: { '@types/node': '^24.19.2', '@types/react': '^19.3.0', '@types/react-dom': '^19.3.0', typescript: '^6.0.3' },
}, null, 2) + '\n');
put('web/tsconfig.json', JSON.stringify({
  ...JSON.parse(tsconfig({ esModuleInterop: true, resolveJsonModule: true, jsx: 'react-jsx', incremental: true, allowJs: true, plugins: [{ name: 'next' }] })),
  include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts', '.next/dev/types/**/*.ts'],
  exclude: ['node_modules'],
}, null, 2) + '\n');
put('web/next.config.ts', `import type { NextConfig } from 'next';

const config: NextConfig = {
  // 用 AI 工具开 dev 的时候，别自己多写一个 AGENTS.md
  agentRules: false,
};
export default config;
`);
put('web/app/layout.tsx', `import type { ReactNode } from 'react';

export const metadata = { title: '巷尾电影院' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
`);
put('web/app/page.tsx', `import { days, priceOf, whos } from '../lib/prices.ts';

export default function Home() {
  return (
    <main>
      <h1>票价</h1>
      <ul>
        {days.flatMap((day) => whos.map((who) => <li key={day + who}>{\`\${who}，\${day}：\${priceOf(who, day)} 元\`}</li>))}
      </ul>
    </main>
  );
}
`);
const prices = `export const whos = ['大人', '学生', '老人'] as const;
export const days = ['平日', '周二'] as const;
export type Who = (typeof whos)[number];
export type Day = (typeof days)[number];

const usual: Record<Who, number> = { 大人: 45, 学生: 35, 老人: 25 };

// 周二每张少十元
export const priceOf = (who: Who, day: Day) => usual[who] - (day === '周二' ? 10 : 0);
`;
const priceTest = (from, student) => `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { priceOf } from '${from}';

test('平日的票价', () => {
  assert.deepEqual([priceOf('大人', '平日'), priceOf('学生', '平日')], [45, ${student}]);
});

test('周二少十元', () => {
  assert.equal(priceOf('大人', '周二'), 35);
});
`;
put('web/lib/prices.ts', prices);
put('web/test/prices.test.ts', priceTest('../lib/prices.ts', 35));
put('door/package.json', JSON.stringify({
  name: 'door', private: true, type: 'module',
  scripts: { start: 'node index.ts', test: 'node --test "test/*.test.ts"' },
  devDependencies: { '@types/node': '^24.19.2', typescript: '^5.9.3' },
}, null, 2) + '\n');
put('door/tsconfig.json', tsconfig({}));
put('door/prices.ts', prices);
put('door/index.ts', `// 扮门口那台机器：node door/index.ts 学生 平日
import { type Day, days, priceOf, type Who, whos } from './prices.ts';

const [who, day] = process.argv.slice(2);
if (!whos.includes(who as Who) || !days.includes(day as Day)) {
  console.log('不认识这张票。这样问：node door/index.ts 学生 平日');
  process.exit(1);
}
console.log(\`\${who}，\${day}：\${priceOf(who as Who, day as Day)} 元\`);
`);
put('door/test/prices.test.ts', priceTest('../prices.ts', 35));
commit('阿杰', '2026-12-08', '门口的机器也要算票价，从网站那边抄了一份过来');
change('web/lib/prices.ts', '学生: 35', '学生: 30');
change('web/lib/prices.ts', `// 周二每张少十元
export const priceOf = (who: Who, day: Day) => usual[who] - (day === '周二' ? 10 : 0);`, `// 周二每张少十元，再少也要二十
export const priceOf = (who: Who, day: Day) => Math.max(20, usual[who] - (day === '周二' ? 10 : 0));`);
put('web/test/prices.test.ts', priceTest('../lib/prices.ts', 30));
commit('阿杰', '2026-12-15', '学生票改成 30 元，周二最低 20 元');
console.log('好了，进去看看：cd ' + root + '，现在在 ' + branch + ' 分支上');
```

运行 `node make-cin-25.mjs`。没有 `alley-together`，它就造一个；已经有的，它在里面另起一条分支 `cin-25`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的网站还开着，先停掉。

然后 `cd alley-together`。先不用装东西，直接问：

```text
node door/index.ts 学生 平日
node --test "web/test/*.test.ts" "door/test/*.test.ts"
```

第二条应该 4 个全绿。Node 要 24 或更新，它能直接跑这些 `.ts` 文件。

第 2 步要用 pnpm。没有的话，`npm install -g pnpm@10.24.0`，不花钱。写这个主题的时候用的就是这一版，更新的版本有些说法不一样。它要联网下载，大头是 Next.js，三百多 MB，以前用 pnpm 装过同一版的，就直接拿来用。

### 跳过小题

1. （第 1 步）两边的测试都是绿的，为什么价钱不一样？
2. （第 2 步）`pnpm-workspace.yaml` 里写的是什么？
3. （第 3 步）`"@alley/prices": "workspace:*"` 里，`workspace:` 那几个字省掉会怎么样？

### 学完能做到

- 用 pnpm 把几个项目放进一个 workspace，装一次，一条命令测全部。
- 把共用的规矩抽成一个包，两边都从它那里拿。
- 改了一处，数得出要跟着测哪几个；也说得出什么不该抽。

### 不讲

npm、pnpm 和 yarn 差在哪里（看“npm、pnpm 和 yarn 有什么不同”）、把包发布到网上、Turborepo 和 Nx 这类工具、怎么把其中一个项目单独做成镜像、几个仓库合成一个时怎么保留历史。

### 依据

[pnpm：Workspace](https://pnpm.io/workspaces)、[pnpm：Filtering](https://pnpm.io/filtering)、[pnpm：Catalogs](https://pnpm.io/catalogs)、[Next.js：transpilePackages](https://nextjs.org/docs/app/api-reference/config/next-config-js/transpilePackages)、[Node.js：直接跑 TypeScript](https://nodejs.org/api/typescript.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把六种票都问一遍门口的机器，对一对 `web/lib/prices.ts` 和 `door/prices.ts`，看提交记录 | 说得出哪三种不一样，是哪一次提交开始不一样的，为什么测试没有红 |
| 2 | 开分支 `fix-25`。写最外层的 `package.json` 和 `pnpm-workspace.yaml`，装一次；再写一个同时看着两边的测试 | `pnpm test` 一条命令跑完全部；新的 6 个里 3 个是红的 |
| 3 | 把票价搬进 `packages/prices`，两边都从它拿，旧的两份删掉 | 6 个全绿；全仓库里“学生: 30”只剩一处 |
| 4 | 改一下价钱，不重新装，看两边是不是都变了；用 `--filter` 数一数要测哪几个；再还原，写合并说明，回阿杰的评论 | 说得出改票价和改网页标题，数出来的为什么不一样 |

### 每步怎么带（只给 AI 看）

`make-cin-25.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：先别装，也别改。三种不一样：学生平日 30 和 35，学生周二 20 和 25，老人周二 20 和 15。
- `git log --oneline` 只有两条：第一条抄了一份，第二条只改了网站那边。`git show --stat HEAD` 看得到，动的都在 `web` 里。
- 提示：① `diff web/lib/prices.ts door/prices.ts`，Windows 可以用编辑器对比两个文件。 ② 门口的测试里，学生票写的是多少？ ③ 有没有哪个测试，同时提到两边？
- 过关前问：阿杰改网站那天，有什么能提醒他，门口还有一份？
- 参考答案：那天什么都没有。抄过来的文件不会说自己是抄的，只能靠人记得。写一句注释有一点用，第一条提交里也写了，可是没有人会翻回去看。

**第 2 步**
- 先讲：先放在一起，再写一个会红的测试，这一步不修价钱。
- 最外层的 `package.json` 只管叫大家干活，不放代码，写上 `private`，免得哪天被发布出去。`packageManager` 写明用哪一版 pnpm，几个人装出来才一样。
- `pnpm-workspace.yaml` 里列出哪几个文件夹是一家的，`packages/*` 先写上，下一步用。
- 必讲：两边的 TypeScript 版本本来不一样，网站 6，门口 5。把版本写进 `catalog`，两边的 `package.json` 都写 `"catalog:"`，以后升级只改一行。用 `pnpm ls -r typescript --depth 0` 看，两个都是 6 了。
- `pnpm -r test` 是每个项目各跑各的。最外层再加一个测试，把打好的网站开起来，拿网页上写的，对机器说的。
- `pnpm-lock.yaml` 只有最外层一份，要提交。
- 提示：① 测试里网站要先打包，所以 `test` 写成三段，用 `&&` 接起来。 ② 要是 3917 这个门牌有人用了，换一个。
- 过关前问：这个测试为什么去看网页和机器说的话，不直接比两个 `prices.ts`？
- 参考答案：客人看到的是网页和机器。文件一样，也可能有一边没有用它。

**第 3 步**
- 先讲：一个包，最少只要一个文件夹、一个 `package.json`、一个文件。
- `"exports": "./prices.ts"`，别人写 `from '@alley/prices'`，拿到的就是它。名字前面的 `@alley/` 是自己家的姓，一看就知道不是网上装来的。
- 两边都写 `"@alley/prices": "workspace:*"`，再 `pnpm install`。
- 必讲：`workspace:` 的意思是只许用自己家里的。写成 `"^1.0.0"`，它会去网上找一个同名的。找不到还好，要是真有人用这个名字发布过一个，装进来的就是陌生人的代码。
- 用 `git mv` 搬，记录里看得出是同一个文件。旧的测试也搬过去，再补一个“再少也要二十”。
- 提示：① 两边 `import` 的那一行都要改。 ② `ls -l door/node_modules/@alley`，看得到是一个路标，指着 `packages/prices`。 ③ 忘了在 `door/package.json` 里写，会看到 `ERR_MODULE_NOT_FOUND`，pnpm 不让你用没有写明的东西。
- Next.js 不用另外设置，它自己会处理 workspace 里的 TypeScript 包。
- 过关前问：网站那边原来的 `lib/prices.ts`，要不要留一个空壳，转手再递出去？
- 参考答案：这里只有一处在用，不留。要是有几十个地方引用它，可以先留着，慢慢改，写明哪天删。

**第 4 步**
- 先讲：把学生改成 28，什么都不装，直接再问门口的机器，已经是 28。这就是路标和复制的差别。网站要重新打包才会变。
- 数一数：`pnpm --filter "...[HEAD]" ls --depth -1`，列出改动过的，和用到它们的。改了票价，三个都在；还原，只改网页上的标题，只有 `web`。
- 必讲：前面的三个点是“谁用了我”，放在后面是“我用了谁”。`[HEAD]` 是跟上一次提交比，在自动检查里常常写成跟主分支比。外面要加引号。
- 改 `package.json`、`pnpm-lock.yaml` 这些最外层的东西，影响谁不好数，老实全测。
- 你扮阿杰，留一条：“既然放在一起了，以后凡是两边长得差不多的，都抽成包吧，按钮、日期怎么写、出错怎么说，全抽。”
- 必讲：对了一半。票价该抽，因为它本来就是一件事，不一样就是错。按钮和说话不一定：网站对着客人，门口的机器对着赶时间的小棠，今天像，明天就各改各的，硬合在一起，会长出一堆“如果是门口”。先问一句：两边不一样的时候，算不算出错？算，就抽；不算，就让它们各写各的。
- 过关前问：共用的票价改错了，两边一起错，是不是还不如抄两份？
- 参考答案：是会一起错，所以它的测试要写得更认真，改它要多一个人看。可是一起错，马上有人发现，改一处就好；一边错，像这次一样，吵了两天才知道。

### 跳过小题的答案（只给 AI 看）

1. 每边的测试只看自己那一份，网站的写着 30，门口的写着 35，各自都对得上。
2. 哪几个文件夹是一家的，里面每个都有自己的 `package.json`；还可以写大家共用的版本。
3. pnpm 会去网上找同名的包，可能找不到，也可能装进来一个别人发布的。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。最外层的 `package.json`：

```json
{
  "name": "alley-together",
  "private": true,
  "packageManager": "pnpm@10.24.0",
  "scripts": {
    "test": "pnpm -r test && pnpm --filter web build && node --test \"test/*.test.ts\""
  }
}
```

`pnpm-workspace.yaml`：

```yaml
packages:
  - web
  - door
  - packages/*

# 几个项目都要用的，版本只写在这里
catalog:
  '@types/node': ^24.19.2
  typescript: ^6.0.3
```

`packages/prices/package.json`：

```json
{
  "name": "@alley/prices",
  "private": true,
  "type": "module",
  "exports": "./prices.ts",
  "scripts": {
    "test": "node --test \"test/*.test.ts\""
  }
}
```

`packages/prices/prices.ts` 是原来 `web/lib/prices.ts` 那一份，一个字不改。`packages/prices/test/prices.test.ts`：

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { priceOf } from '../prices.ts';

test('平日的票价', () => {
  assert.deepEqual([priceOf('大人', '平日'), priceOf('学生', '平日')], [45, 30]);
});

test('周二少十元', () => {
  assert.equal(priceOf('大人', '周二'), 35);
});

test('再少也要二十', () => {
  assert.equal(priceOf('老人', '周二'), 20);
});
```

`web/package.json`：

```json
{
  "name": "web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "@alley/prices": "workspace:*",
    "next": "~16.4.6",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@types/node": "catalog:",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "typescript": "catalog:"
  }
}
```

`door/package.json`：

```json
{
  "name": "door",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node index.ts"
  },
  "dependencies": {
    "@alley/prices": "workspace:*"
  },
  "devDependencies": {
    "@types/node": "catalog:",
    "typescript": "catalog:"
  }
}
```

`web/app/page.tsx` 和 `door/index.ts` 里，只把引用票价的那一行改成 `from '@alley/prices'`。

`test/together.test.ts`：

```ts
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { before, test } from 'node:test';

// 把打好的网站开起来，看网页上写的票价
let page = '';
before(async () => {
  const port = '3917';
  const site = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', port], { cwd: 'web', stdio: 'ignore' });
  site.unref();
  process.on('exit', () => { site.kill(); });
  for (let i = 0; i < 100 && !page; i += 1) {
    page = await fetch('http://localhost:' + port).then((res) => res.text(), () => '');
    if (!page) await new Promise((done) => setTimeout(done, 100));
  }
});

for (const day of ['平日', '周二']) {
  for (const who of ['大人', '学生', '老人']) {
    test(who + '，' + day + '：网上和门口一个价', () => {
      const door = execFileSync(process.execPath, ['door/index.ts', who, day], { encoding: 'utf8' }).trim();
      const web = new RegExp(who + '，' + day + '：\\d+ 元').exec(page)?.[0];
      assert.equal(door, web);
    });
  }
}
```

回阿杰：“票价抽了，因为两边不一样就是错。按钮和说话的那些先不抽，网站和门口本来就该不一样。以后要抽，先问一句：不一样的时候，算不算出错？”

### 常见错误（只给 AI 看）

- 只把门口那份改成 30，没有加测试，下次还会漏。
- 建一个 `packages/shared`，什么都往里放，半年以后谁都不敢动它。
- 在 `door` 里写 `../packages/prices/prices.ts` 直接去拿。跑得通，可是谁用了谁，机器数不出来了。
- 每个项目里还留着自己的 `package-lock.json`。
- 用了 `workspace:*`，忘了提交 `pnpm-lock.yaml`。

### 讲清楚

1. 用一分钟讲给小棠听：为什么网上和门口会差五元，以后为什么不会了？
2. 英文试一句：When should code be shared between two apps in a monorepo?

答案要点（只给 AI 看）：

1. 以前票价写了两份，网上改了，门口那份没有人记得；现在只有一份，两边都看它，还有一个检查，每次都拿两边的价钱对一对。不说“仓库”也讲得通。
2. I share it when a difference between the two apps would be a bug, like prices or validation rules. I put it in a small package, declare it with the workspace protocol, and test it carefully because a mistake reaches everyone. If two pieces only look alike today, like buttons or messages for different users, I leave them apart. Because each app declares what it uses, the tool can tell me which ones to test after a change.

### 下一个主题

票价一样了。小棠把两块屏幕放在一起看，问，为什么一个是蓝的，一个也是蓝的，可是不是同一个蓝？
