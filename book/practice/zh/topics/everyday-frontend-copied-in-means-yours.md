---
name: shadcn/ui：抄进来的代码，就是你的
line: 问一句“确定吗”的小窗，按 Esc 关不掉，按“取消”，票也没有取消。
need: 写过 React 组件，见过 Tailwind 的类名，会开 Git 分支、提交；电脑上有 Chrome
time: 约 60 分钟
out: 一个只用键盘也好用的确认窗，和放在自己项目里、改过两处的组件
where: alley-screens
checked: 2026-12-31
---
## 讲解

朋友有一条裙子，你也想要一条。

有两个办法。一个是去她买的那家店，买一条一样的。一个是她有纸样，你铺上薄纸描一份，回家自己做。

买最省事，店里改了版，你去买，就是新的。可是你想短一点，得跟店里说，店里说，只有这个长度。

### 描回来就是你的

做网页，要用别人写好的按钮、小窗、下拉框，平常是去店里买：装一个包，拿来用。包放在 `node_modules` 里，里面的东西不好改，只能照它留的口子，一点一点跟它说。

shadcn/ui 是描纸样。你说要一个按钮，它就把按钮的源码，放进你自己的 `src` 里。没有哪个包叫“按钮”，那几十行就是你的，想短一点，打开文件，改。

不过拉链还是买的。小窗怎么开、键盘怎么走，这些又难又看不见的，放在另外的包里，照样装，照样升级。拉链不好用，厂家会换新的；裙子长了短了，得你自己来。

### 她的纸样也会改

过了半年，她发现缝份留一厘米太窄，洗几次就脱线，在自己的纸样上放宽了。缝份，就是缝线外面多留的那条边。

你描的那份不会自己动。

```js
const hers = { 裙长: 70, 缝份: 1, 口袋深: 14 };
const mine = { ...hers };

mine.裙长 = 58; // 我喜欢短一点
hers.缝份 = 1.5; // 她后来改的，一厘米容易脱线

for (const name of Object.keys(mine)) {
  if (mine[name] !== hers[name]) console.log(name + '：我 ' + mine[name] + ' 厘米，她 ' + hers[name] + ' 厘米');
}
```

打印出来：

```text
裙长：我 58 厘米，她 70 厘米
缝份：我 1 厘米，她 1.5 厘米
```

两样都不一样。缝份是她改好了一个毛病，你多半也要跟着改。裙长是你自己要的，不用动。哪样是哪样，打印出来的这两行不会说，得你自己一样一样看。

这就是描纸样的代价。去店里买的人，不用操这个心。

### 先看懂，再下剪刀

纸样上写着怎么裁，怎么缝，没有写布要先下一次水。她觉得这个不用说。你做好了，洗一次，短了三厘米。

抄来的组件也一样，看着什么都有，有一两样是留给你自己做的。源码就在手边，用之前读一遍，几分钟的事。

裙子做好，你穿着去见她。她先翻开裙边看了一眼，说，你这个是老的。

## 主题 · shadcn/ui：抄进来的代码，就是你的

### 开始前问

1. 平时写按钮、小窗，是自己写，还是用现成的？
2. 只用键盘操作过一个网页吗，Tab、Enter、Esc 这几个？
3. 用的是 Mac 还是 Windows？电脑上有 Chrome 吗？测试要用它，会在后台自己开、自己关。

### 起始代码

`alley-screens` 是巷尾电影院前台的退票屏，小棠用。上一个主题的文件夹要是还在，换个地方放，这里会新做一个。电影院、票和人都是编的，按下去也不会真的退钱。今天的票：

```text
CIN-31  退票之前问一句的那个小窗，让人按错

小棠（前台）：李先生说要取消，我就按了“取消”。窗关了，票没有退。
他在外面等了十分钟，回来问我钱呢。

小棠：我平常关东西都按 Esc，这个关不掉。

老板：小棠不在，我用键盘按。窗还开着，按到第三下 Tab，
跑到后面周阿姨那一行去了。

小棠：平板上，那两个按钮又小又挨着，我点错过。

阿杰：窗是我写的，三十行。我再加一段听 Esc 的？

做完的样子：
- 按 Esc 能关，票还在；关上以后，键盘回到刚才那个按钮
- 窗开着的时候，按 Tab 走不到后面去
- 看得出退的是谁的哪张票，退多少钱；没有叫“取消”的按钮
- 窗里的按钮有 44 高，“退票”还是我们家的蓝
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `alley-screens` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-cin-31.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-screens';
const branch = 'cin-31';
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
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# alley-screens')) stop('这里的 alley-screens 不是这一组的项目');
  if (git(['branch', '--list', branch])) stop('已经有 ' + branch + ' 这条分支了，进去接着做：git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('alley-screens 里有没提交的改动，先提交，或者用 git restore 还原：\n' + left);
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
  if (names.length) git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
dist/
*.tsbuildinfo
.env
`);
put('package.json', JSON.stringify({
  name: 'alley-screens', private: true, type: 'module',
  scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview', check: 'tsc', test: 'vite build --logLevel warn && node --test "test/*.test.ts"' },
  dependencies: { react: '^19.3.1', 'react-dom': '^19.3.1' },
  devDependencies: {
    '@tailwindcss/vite': '^4.3.5', '@types/node': '^24.19.2', '@types/react': '^19.3.0', '@types/react-dom': '^19.3.0',
    tailwindcss: '^4.3.5', typescript: '^6.0.3', vite: '^8.4.6',
  },
}, null, 2) + '\n');
put('tsconfig.json', JSON.stringify({
  compilerOptions: {
    target: 'ES2023', lib: ['dom', 'dom.iterable', 'esnext'], types: ['node', 'vite/client'], strict: true, noEmit: true, skipLibCheck: true,
    module: 'esnext', moduleResolution: 'bundler', isolatedModules: true, jsx: 'react-jsx', allowImportingTsExtensions: true,
  },
  include: ['src', 'test', 'vite.config.ts'],
}, null, 2) + '\n');
put('vite.config.ts', `import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss()],
});
`);
const html = (title, entry) => `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/${entry}.tsx"></script>
  </body>
</html>
`;
const main = (name) => `import { createRoot } from 'react-dom/client';
import './app.css';
import { ${name} } from './${name}.tsx';

createRoot(document.getElementById('root')!).render(<${name} />);
`;

put('README.md', `# alley-screens

巷尾电影院前台的退票屏，小棠用

\`npm install\`，然后 \`npm run dev\`，打开它说的网址
`);
// @/ 就是 src/，shadcn 放进来的文件都这么写
change('tsconfig.json', '"allowImportingTsExtensions": true', '"allowImportingTsExtensions": true,\n    "paths": {\n      "@/*": [\n        "./src/*"\n      ]\n    }');
put('vite.config.ts', `import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
`);
put('index.html', html('退票 · 巷尾电影院', 'main'));
put('src/main.tsx', main('Refunds'));
put('src/app.css', `@import "tailwindcss";

@theme {
  --color-brand: #1d4ed8;
}
`);
put('src/Refunds.tsx', `import { useState } from 'react';
import { RefundDialog } from './RefundDialog.tsx';

export type Ticket = { id: number; who: string; film: string; when: string; seats: number; paid: number; refunded: boolean };

const today: Ticket[] = [
  { id: 1, who: '李先生', film: '第二个路灯', when: '19:30', seats: 2, paid: 90, refunded: false },
  { id: 2, who: '周阿姨', film: '借来的雨伞', when: '14:00', seats: 1, paid: 30, refunded: false },
  { id: 3, who: '小满', film: '夜班公交', when: '22:15', seats: 3, paid: 135, refunded: false },
];

export function Refunds() {
  const [tickets, setTickets] = useState(today);
  const refund = (id: number) => setTickets((all) => all.map((one) => (one.id === id ? { ...one, refunded: true } : one)));

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold">退票</h1>
      <ul className="mt-4 divide-y divide-slate-200">
        {tickets.map((ticket) => (
          <li key={ticket.id} className="flex items-center gap-4 py-4">
            <div className="grow">
              <p className="font-semibold">{ticket.who}</p>
              <p className="text-slate-600">{ticket.film}，{ticket.when}，{ticket.seats} 张</p>
            </div>
            {ticket.refunded ? <p>已经退了</p> : <RefundDialog ticket={ticket} onRefund={() => refund(ticket.id)} />}
          </li>
        ))}
      </ul>
    </main>
  );
}
`);
put('src/RefundDialog.tsx', `import { useState } from 'react';
import type { Ticket } from './Refunds.tsx';

export function RefundDialog({ ticket, onRefund }: { ticket: Ticket; onRefund: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="rounded-lg bg-brand px-4 py-3 font-semibold text-white" onClick={() => setOpen(true)}>退票</button>
      {open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40">
          <div className="w-72 rounded-xl bg-white p-6">
            <p className="text-lg font-semibold">确定吗？</p>
            <p className="mt-1 text-slate-600">{ticket.film}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="rounded-lg border border-slate-300 px-3 py-1" onClick={() => setOpen(false)}>取消</button>
              <button type="button" className="rounded-lg bg-brand px-3 py-1 text-white" onClick={() => { onRefund(); setOpen(false); }}>退掉</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
`);
put('test/browser.ts', `// 用这台电脑上的 Chrome，在后台打开打好的网页，像人一样点和按键
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const places: Record<string, string> = {
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
};
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const keys = { Escape: 27, Tab: 9, Enter: 13 };

export async function openBrowser() {
  const site = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4174', '--strictPort'], { stdio: 'ignore' });
  const home = mkdtempSync(join(tmpdir(), 'alley-'));
  // Chrome 装在别的地方，就在前面写 CHROME=它的位置
  const chrome = spawn(process.env.CHROME ?? places[process.platform] ?? 'google-chrome',
    ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--user-data-dir=' + home, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise<string>((found, failed) => {
    let said = '';
    chrome.once('error', failed);
    chrome.stderr.on('data', (part) => {
      said += part;
      const url = /ws:\\S+/.exec(said)?.[0];
      if (url) found(url);
    });
  });
  const line = new WebSocket(address);
  await new Promise((done) => line.addEventListener('open', done, { once: true }));
  let count = 0;
  const waiting = new Map<number, (result: any) => void>();
  line.addEventListener('message', ({ data }) => {
    const { id, result } = JSON.parse(data);
    waiting.get(id)?.(result);
    waiting.delete(id);
  });
  let sessionId: string | undefined;
  const send = (method: string, params = {}) => new Promise<any>((done) => {
    waiting.set((count += 1), done);
    line.send(JSON.stringify({ id: count, method, params, sessionId }));
  });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  sessionId = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;

  // 在网页里算一句话，把结果拿回来
  const ask = async (what: string) => (await send('Runtime.evaluate', { expression: what, returnByValue: true })).result.value;
  return {
    ask,
    async visit() {
      for (let i = 0; i < 50 && !(await fetch('http://localhost:4174').catch(() => null)); i += 1) await wait(100);
      await send('Page.navigate', { url: 'http://localhost:4174/' });
      for (let i = 0; i < 50 && !(await ask('document.querySelectorAll("button").length')); i += 1) await wait(100);
    },
    async click(text: string) {
      const spot = await ask(\`(() => {
        const box = [...document.querySelectorAll('button')].find((one) => one.textContent.trim() === '\${text}')?.getBoundingClientRect();
        return box && { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      })()\`);
      if (!spot) throw new Error('没有找到按钮：' + text);
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, ...spot, button: 'left', clickCount: 1 });
      await wait(300);
    },
    async press(key: keyof typeof keys) {
      const what = { key, code: key, windowsVirtualKeyCode: keys[key], ...(key === 'Enter' && { text: '\\r' }) };
      await send('Input.dispatchKeyEvent', { type: 'keyDown', ...what });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', ...what });
      await wait(300);
    },
    async close() {
      const gone = new Promise((done) => chrome.once('exit', done));
      line.close();
      chrome.kill();
      site.kill();
      await gone;
      rmSync(home, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}
`);
put('test/refund.test.ts', `import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { openBrowser } from './browser.ts';

let page: Awaited<ReturnType<typeof openBrowser>>;
before(async () => { page = await openBrowser(); });
after(() => page.close());
beforeEach(() => page.visit());

// 窗开着的时候，网页上才有“退掉”这个按钮
const opened = () => page.ask('[...document.querySelectorAll("button")].some((one) => one.textContent.trim() === "退掉")');

test('退掉一张，写着已经退了，窗也关上', async () => {
  await page.click('退票');
  assert.equal(await opened(), true);
  await page.click('退掉');
  assert.match(await page.ask('document.querySelector("li").innerText'), /已经退了/);
  assert.equal(await opened(), false);
});
`);
commit('阿杰', '2026-12-18', '退票之前问一句');
console.log('好了，进去看看：cd ' + root + '，现在在 ' + branch + ' 分支上');
```

运行 `node make-cin-31.mjs`。没有 `alley-screens`，它就造一个；已经有的，它在里面另起一条分支 `cin-31`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的网站还开着，先停掉。

然后 `cd alley-screens`，`npm install`，要联网，不花钱。第 2 步还要再装几样，全部装好在 Mac 上量过，是 240 MB 左右。`npm test` 会先打包，再在后台开一个 Chrome，真的去点，应该 1 个全绿。

### 跳过小题

1. （第 1 步）按 Esc 没有反应，是哪一行代码写错了？
2. （第 2 步）取回来的文件，为什么先原样提交一次，再动手改？
3. （第 3 步）按钮不够高，改 `button.tsx`，和在小窗里给两个按钮各写一个类名，差在哪里？

### 学完能做到

- 用 `shadcn` 取一个组件，说得出哪些成了自己的代码，哪些还是装来的包。
- 说得出一个确认窗，除了看得见，还要做到哪几样，并且用键盘试出来。
- 改自己手里的组件，再对照原来的，决定要不要跟着更新。

### 不讲

从零写一个无样式的小窗（看“用现成的无样式组件”）、焦点的道理（看“焦点该去哪里”）、深色模式、表单和下拉框、做一套自己的组件给别人取。

### 依据

[shadcn/ui 是什么](https://ui.shadcn.com/docs)、[在 Vite 里装](https://ui.shadcn.com/docs/installation/vite)、[命令](https://ui.shadcn.com/docs/cli)、[颜色](https://ui.shadcn.com/docs/theming)、[Alert Dialog](https://ui.shadcn.com/docs/components/base/alert-dialog)、[底下那一层：Base UI](https://base-ui.com/react/components/alert-dialog)、[确认窗该怎么做](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/)、[按钮多大才点得准](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)

写这个主题的时候用的是 shadcn 4.24，底下选的是 Base UI。命令写了版本，可是组件的源码是当天从网上取的，和下面有一点不一样，以取到的为准。网上很多旧文章，底下用的是 Radix，写法有几处不同。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | `npm run dev`，手离开鼠标，只用键盘退一张票；再读 `RefundDialog.tsx` | 列得出这个窗少做了哪几样 |
| 2 | 开分支 `fix-31`，取 `button` 和 `alert-dialog`，看它动了哪些文件，原样提交一次 | 说得出哪些是自己的代码，哪些是装来的包 |
| 3 | 先写五个测试，再换掉小窗；颜色和按钮高度，改在自己的文件里 | 测试 6 个全绿；`npm run check` 没有话说 |
| 4 | 用 `--diff` 看自己和原来差在哪里；在浏览器里用键盘走一遍；写合并说明，回阿杰的评论 | 说得出以后要更新，怎么做 |

### 每步怎么带（只给 AI 看）

`make-cin-31.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：先别改，用键盘走一遍，把票上的几样都亲手碰到。
- 走法：Tab 到李先生的“退票”，Enter，窗开了；再按 Tab 三下，看停在哪里；按 Esc。
- 提示：① 窗开的那一下，键盘停在哪里？ ② 浏览器怎么知道这个 `div` 是一扇窗？ ③ 眼睛看不见的人，听得到窗开了吗？
- 过关前问：阿杰说再加一段听 Esc 的，票上的几样，能好几样？
- 参考答案：只有 Esc 那一样会好。还有键盘进窗、不跑出去、关上回原处、告诉读屏软件这是一扇窗。每样都不难，合起来就不少，还要在各种浏览器里试，这一层适合用别人试过很多遍的。

**第 2 步**
- 先讲：两条命令，都会改文件，跑之前先保证没有没提交的改动。
- 第一条 `npx shadcn@4.24.1 init -t vite -b base -p nova`，第二条 `npx shadcn@4.24.1 add alert-dialog`。第一次用 `npx`，会问要不要装，答 y。
- `init` 要项目里已经有 `@/` 这个写法，起始代码里配好了，在 `tsconfig.json` 和 `vite.config.ts`，自己的项目没有的，它会说。
- 跑完请他看 `git status` 和 `git diff package.json src/app.css`，自己说多了什么。
- 必讲：`src/components/ui` 里的，是自己的代码，进 Git，自己改。`package.json` 里多出来的 `@base-ui/react`，是装来的包，管开关和键盘；还有图标、字体和几个小工具。`src/app.css` 多了一大段颜色。
- 提示：① `alert-dialog.tsx` 里，哪几个是从 `@base-ui/react` 来的？ ② 我们自己定的 `--color-brand` 还在吗？ ③ 只有一个小窗，值不值得多装这么多？
- 过关前问：第三个提示，你怎么答？
- 参考答案：只为这一个，浏览器自带的 `<dialog>` 也做得到大半，不用装什么。要是接下来还有下拉框、日期、菜单，就值得。这次照票做，把理由写进合并说明。

**第 3 步**
- 先讲：先写测试。测试里的 `page` 是真的 Chrome：`click` 是按钮上的字，`press` 是按键，`ask` 是在网页里算一句话。
- 五个测试都会红，除了真的毛病，还有一个原因：旧的窗没有说自己是窗，测试用 `[role=alertdialog]` 找不到它。
- 窗用现成的几块拼：`AlertDialogTrigger` 用 `render={<Button />}` 变成我们的按钮，标题写进 `AlertDialogTitle`，读屏软件开窗的时候会念它。
- 必讲文字：退票这件事本身就叫“取消”，按钮再叫“取消”，谁也分不清。按钮上写会发生什么：“退掉”“先不退”。标题写清楚是谁的哪张。
- 换好以后，`npm test` 和 `npm run build` 会先打出几十段提醒，开头是 `[MODULE_LEVEL_DIRECTIVE]`，说 `@base-ui/react` 里的 `"use client"` 打包以后可能不保留。这是提醒，不是错。那句话是写给服务器组件看的，这里没有服务器组件，用不上它，往下翻，看最后的测试结果。
- 换好以后，应该只剩按钮高度那个还红，是 32。打开 `button.tsx`，把 `default` 那一行的 `h-8` 改成 `h-11`，两边的 `px-2.5` 改成 `px-4`。`cva` 就是一张表，哪种样子对哪一串类名。
- 颜色：`src/app.css` 的 `:root` 里，`--primary` 现在是黑的，改成 `var(--color-brand)`，用到它的地方一起变。这一样测试没有查，用眼睛看。
- 提示：① 改的是 `:root` 里那一行，`.dark` 里还有一行同名的，今天不用动。 ② 窗一开，键盘停在“先不退”上，想一想为什么这样好。
- 过关前问：打开 `alert-dialog.tsx`，`AlertDialogAction` 和 `AlertDialogCancel` 差在哪里？那“退掉”以后，窗是谁关的？
- 参考答案：`Cancel` 包着关窗的那一块，`Action` 只是一个普通按钮，不会关窗。现在关得上，是因为退掉以后，那一行换成了“已经退了”，窗跟着一起没有了。试过让窗留在那里，点了“退掉”，它就一直开着。以后真的要等银行回话，就自己用 `open` 和 `onOpenChange` 管，成了再关，没有成就在窗里说。

**第 4 步**
- 先讲：`npx shadcn@4.24.1 add button --diff`，只看，不动文件。
- 现在看到的，应该只有自己改的那一行。以后过了几个月再看，会混着两种：自己改的，和人家后来改的。
- 你扮阿杰，留一条：“`components/ui` 是人家的，你改了 `button.tsx`，下回一更新就盖掉了。应该别动它，要高一点，在外面写 `className`。”
- 必讲：对了一半。用 `--overwrite` 更新，是会盖掉。可是它不会自己更新，没有人跑命令，它一辈子不变。取回来就是为了改的，全站的按钮都该高一点，就改这一处；只有这一个地方特别，才在外面写。更新的时候先看 `--diff`，要的那几行拿过来。
- 必讲：反过来也要记住，人家修好了一个毛病，不会有人来通知我们。底下的 `@base-ui/react` 还是包，照平常升级。
- 在浏览器里再用键盘退一张票，这次按 Enter 选“退掉”，然后按一下 Tab。
- 过关前问：退掉以后，键盘停在哪里？这样好不好？
- 参考答案：“退票”那个按钮没有了，它没有地方回，落在整个网页上。再按一下 Tab，在 Chrome 里接着到了周阿姨那一行，别的浏览器没有试过。今天的票没有要求这一样。想多做一步，可以让它去下一行的按钮，或者停在“已经退了”那句话上。要写进合并说明，别当作没有看见。

### 跳过小题的答案（只给 AI 看）

1. 没有哪一行写错，是没有人写过。浏览器只看到一个 `div`，不知道它是窗，Esc 当然不管它。
2. 原样的那次提交是一条线，线以后改的都是我们自己的，`git diff` 一看就清楚；混在一起提交，几百行里找不出自己改了哪两处。
3. 前一个是全站的按钮都变，以后新写的也对；后一个只管这两个，下一个窗又要再写一遍，还会有人忘。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/RefundDialog.tsx`：

```tsx
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { Ticket } from './Refunds.tsx';

export function RefundDialog({ ticket, onRefund }: { ticket: Ticket; onRefund: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button />}>退票</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>退{ticket.who}的《{ticket.film}》？</AlertDialogTitle>
          <AlertDialogDescription>
            {ticket.when}，{ticket.seats} 张，{ticket.paid} 块，退回付钱的那张卡。退了以后，位子马上就能卖给别人。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>先不退</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onRefund}>退掉</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```

另外两处改动，都在取回来的文件里：

```diff
--- src/app.css，:root 里
-  --primary: oklch(0.205 0 0);
+  --primary: var(--color-brand);
--- src/components/ui/button.tsx，size 的 default
-          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
+          "h-11 gap-1.5 px-4 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
```

`test/refund.test.ts`：

```ts
import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { openBrowser } from './browser.ts';

let page: Awaited<ReturnType<typeof openBrowser>>;
before(async () => { page = await openBrowser(); });
after(() => page.close());
beforeEach(() => page.visit());

// 窗开着的时候，网页上才有“退掉”这个按钮
const opened = () => page.ask('[...document.querySelectorAll("button")].some((one) => one.textContent.trim() === "退掉")');

test('退掉一张，写着已经退了，窗也关上', async () => {
  await page.click('退票');
  assert.equal(await opened(), true);
  await page.click('退掉');
  assert.match(await page.ask('document.querySelector("li").innerText'), /已经退了/);
  assert.equal(await opened(), false);
});

test('按 Esc，窗关掉，票还在', async () => {
  await page.click('退票');
  await page.press('Escape');
  assert.equal(await opened(), false);
  assert.doesNotMatch(await page.ask('document.querySelector("li").innerText'), /已经退了/);
});

test('窗开着，按几次 Tab，都还在窗里', async () => {
  await page.click('退票');
  for (let i = 0; i < 4; i += 1) {
    await page.press('Tab');
    assert.equal(await page.ask('Boolean(document.activeElement.closest("[role=alertdialog]"))'), true, '第 ' + (i + 1) + ' 次跑到窗外去了');
  }
});

test('不退了，键盘回到刚才那个按钮', async () => {
  await page.click('退票');
  await page.press('Tab');
  await page.press('Escape');
  assert.equal(await page.ask('document.activeElement === document.querySelector("li button")'), true);
});

test('看得出退的是谁的哪张票，没有叫“取消”的按钮', async () => {
  await page.click('退票');
  const says = await page.ask('document.querySelector("[role=alertdialog]")?.innerText ?? ""');
  for (const word of ['李先生', '第二个路灯', '90 块']) assert.ok(says.includes(word), '没有说：' + word);
  assert.doesNotMatch(says, /取消/);
});

test('窗里的按钮有 44 高，手指点得准', async () => {
  await page.click('退票');
  const heights: number[] = await page.ask('[...document.querySelectorAll("[role=alertdialog] button")].map((one) => one.offsetHeight)');
  assert.equal(heights.length, 2);
  assert.ok(Math.min(...heights) >= 44, '现在是 ' + heights.join('、'));
});
```

`src/components/ui/alert-dialog.tsx`、`src/lib/utils.ts` 和 `components.json`，取回来是什么样就是什么样，一起提交。

回阿杰：“你说的盖掉，是真的，所以更新之前先看 `--diff`。可是它放进我们 `src` 里，就是让我们改的，全站的按钮都高一点，改一处就好。你那三十行没有白写，什么时候该问一句，是你先想到的。”

### 常见错误（只给 AI 看）

- 没有提交就跑 `init`，跑完分不清哪些是它改的。
- 手机上看着对了，就算做完，没有按过一次 Tab。
- 每个用到按钮的地方都写一遍 `className="h-11"`。
- 照旧文章写 `asChild`，那是底下用 Radix 的写法，这里用 `render`。
- 以为 `AlertDialogAction` 会自己关窗。
- 自己另外开着一个网站，正好占着 4174，测试点的就是那一个。先关掉再跑。
- 说一句“点了也没关系”的小事，也弹一扇窗。退票要不回来，才值得问。

### 讲清楚

1. 用一分钟讲给小棠听：新的小窗，跟旧的差在哪里？
2. 英文试一句：What does it mean that you own the code with shadcn/ui, and what does it cost you?

答案要点（只给 AI 看）：

1. 按 Esc 就关，票还在；上面写着是谁的哪张、退多少；一个按钮叫“退掉”，一个叫“先不退”，不会再按反；按钮大了，平板上容易点中。不说组件也讲得通。
2. The CLI copies the component source into our repo, so we change it directly instead of overriding a package. The hard parts, like focus and keyboard behaviour, still come from a normal dependency, Base UI. The cost is that upstream fixes don't arrive on their own: I commit the original first, keep our edits small, and check the diff before I pull anything in.

### 下一个主题

李先生在公交车上，想看看今晚放什么。标题出来了，下面空着，他坐过了两站。
