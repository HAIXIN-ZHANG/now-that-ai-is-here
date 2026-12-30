---
name: Tailwind CSS：类名要整个写出来，颜色只定一次
line: 删掉一个没有人用的文件，标签上的颜色全没了。
need: 会一点 CSS，写过 React 组件，会开 Git 分支、提交
time: 约 60 分钟
out: 两块颜色一致、手机上也好用的屏，和三个新测试
where: alley-screens
checked: 2026-12-31
---
## 讲解

你走不开，请室友下班顺路去超市。

单子发过去：牛奶，鸡蛋，黑米。他站在货架前，一样一样照着拿，拿得很快。

有一回你写的是：牛奶，和上次一样的那种米。

他拿回来一盒牛奶。

“米呢？”

“架子上没有叫这个的。”

### 他只认字

以前写样式，要先给东西起个名字，叫“卡片”，叫“大按钮”，再去另一个文件里写卡片长什么样。

Tailwind 换了个办法。它给每一样小事都起好了名字：`p-4` 是留一点边，`rounded-lg` 是圆角，`text-white` 是白字。你直接写在标签上，不用跑去另一个文件，也不用想名字。

这样的名字有成千上万个，不能全送给客人。所以打包的时候，它把你的文件从头看一遍，看到哪个名字，就把哪个的样式拿出来，没有看到的，不拿。

它看的方式，跟室友一样。它不运行你的代码，也不猜你的意思，只看上面写了什么字。

```js
const shelf = ['牛奶', '鸡蛋', '白米', '黑米'];
const shop = (list) => shelf.filter((thing) => list.includes(thing)).join('、');

console.log('写一半：', shop('牛奶，${颜色}米'));
console.log('写完整：', shop('牛奶，黑米'));
```

打印出来：

```text
写一半： 牛奶
写完整： 牛奶、黑米
```

你心里知道 `${颜色}` 后来会变成“黑”。可是他去超市的时候，单子上还没有这个字。

最麻烦的是，它不会告诉你少拿了。没有报错，也没有红线，回到家，才发现没有米。

### 有时候它又拿对了

有一阵子，米总是拿得对。

后来才知道，你每次拍单子，都拍到了冰箱门，门上还贴着一张旧的，上面写着：黑米。他把两张都看了。

有一天你收拾厨房，把那张旧的撕了。

Tailwind 看的，也不只是你手上这个文件，项目里别的文件它也看。有时候颜色是对的，只因为另一个文件里正好写着那个名字。哪天那个文件删了，颜色就没了。

### 颜色只定一次

单子上还有一样，你写的是“蓝色的垃圾袋”。他今天拿回来深一点的，下次拿回来浅一点的，都是蓝的，套在两个桶上，放在一起，就看出来了。

所以这家人后来定了一个词，叫“我们家的蓝”，写在单子最上面，哪个牌子，哪个号。下面都只写这个词。想换，改最上面那一行。

在 Tailwind 里，最上面那一行写在 `@theme` 里。写了 `--color-brand`，就多出来 `bg-brand`、`text-brand` 这些名字，别的地方只用它们。

室友现在很会买东西了。只是有一次，单子上写着“随便买点水果”，他空着手回来，说，没有叫随便的。

## 主题 · Tailwind CSS：类名要整个写出来，颜色只定一次

### 开始前问

1. 平时样式写在哪里，CSS 文件、组件里，还是已经在用 Tailwind？
2. 上一篇的两个程序做过吗？这一篇用一个新的文件夹，没做过也不要紧。
3. 用的是 Mac 还是 Windows？

### 起始代码

`alley-screens` 是巷尾电影院的两块屏，一块在门厅，客人看今晚放什么，一块在前台，小棠用。电影院、片子和人都是编的，按钮按下去也不会真的卖票。今天的票：

```text
CIN-28  两块屏放在一起，不像一家的

小棠（前台）：夜场和老人场那两个小标签，礼拜三还是有颜色的，礼拜五就没有了。
谁都没有动过标签。

小棠：我把手机放在屏幕旁边看，我这块的蓝，和门厅那块的蓝，不是同一个蓝。

李先生：手机上打开，三部片子挤成三条，“买票”两个字都断成两行了。

阿杰：我礼拜五只删了一个没有人用的文件，搜过了，哪里都没有引用它。

做完的样子：
- 三种标签的颜色回来，删哪个没用的文件都不会再丢
- 两块屏的按钮是同一个蓝，想换，只改一处
- 手机上片子排成一列，大屏上还是三列
- 用键盘按 Tab，看得出现在停在哪个按钮上
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `alley-screens` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-cin-28.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-screens';
const branch = 'cin-28';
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
put('README.md', `# alley-screens

巷尾电影院的两块屏：

- 门厅的大屏，index.html，客人看今晚放什么
- 前台的小屏，desk.html，小棠用

\`npm install\`，然后 \`npm run dev\`，打开它说的网址；前台那块在后面加 /desk.html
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
  build: { rolldownOptions: { input: ['index.html', 'desk.html'] } },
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
put('index.html', html('今晚放什么 · 巷尾电影院', 'lobby-main'));
put('desk.html', html('前台 · 巷尾电影院', 'desk-main'));
const main = (name) => `import { createRoot } from 'react-dom/client';
import './app.css';
import { ${name} } from './${name}.tsx';

createRoot(document.getElementById('root')!).render(<${name} />);
`;
put('src/lobby-main.tsx', main('Lobby'));
put('src/desk-main.tsx', main('Desk'));
put('src/films.ts', `export type Kind = '普通' | '夜场' | '老人场';
export type Film = { id: number; title: string; when: string; kind: Kind; left: number };

export const films: Film[] = [
  { id: 1, title: '借来的雨伞', when: '14:00', kind: '老人场', left: 31 },
  { id: 2, title: '第二个路灯', when: '19:30', kind: '普通', left: 12 },
  { id: 3, title: '夜班公交', when: '22:15', kind: '夜场', left: 6 },
];
`);
put('test/look.ts', `import { readdirSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// 把一块屏画成 HTML，不开浏览器
export async function draw(name: 'Lobby' | 'Desk') {
  const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  try {
    return renderToStaticMarkup(createElement((await vite.ssrLoadModule('/src/' + name + '.tsx'))[name]));
  } finally {
    await vite.close();
  }
}

// 打好的样式表
export const css = () => readdirSync('dist/assets').filter((name) => name.endsWith('.css')).map((name) => readFileSync('dist/assets/' + name, 'utf8')).join('');

// 网页里某一种标签上写的类名，不写标签就是全部
export const classes = (page: string, tag = '[a-z0-9]+') =>
  [...page.matchAll(new RegExp('<' + tag + '\\\\b[^>]*? class="([^"]*)"', 'g'))].flatMap((found) => found[1].replaceAll('&amp;', '&').split(/\\s+/).filter(Boolean));

// 一个类名在样式表里说了什么，没有就是 null
export function ruleOf(sheet: string, name: string) {
  const selector = '.' + name.replace(/[^\\w-]/g, (letter) => '\\\\' + letter);
  for (let from = sheet.indexOf(selector); from >= 0; from = sheet.indexOf(selector, from + 1)) {
    const next = sheet[from + selector.length];
    if (!/[\\w\\\\-]/.test(next)) return sheet.slice(sheet.indexOf('{', from) + 1, sheet.indexOf('}', from));
  }
  return null;
}
`);

put('src/app.css', `@import "tailwindcss";
`);
put('src/Tag.tsx', `import type { Kind } from './films.ts';

const color: Record<Kind, string> = { 普通: 'slate', 夜场: 'violet', 老人场: 'amber' };

export function Tag({ kind }: { kind: Kind }) {
  return <span className={\`rounded-full px-2 py-0.5 text-sm bg-\${color[kind]}-100 text-\${color[kind]}-800\`}>{kind}</span>;
}
`);
put('src/Colors.tsx', `// 挑颜色的时候用的，哪里都没有引用它
export const Colors = () => (
  <>
    <p className="bg-slate-100 text-slate-800">普通</p>
    <p className="bg-violet-100 text-violet-800">夜场</p>
    <p className="bg-amber-100 text-amber-800">老人场</p>
  </>
);
`);
put('src/Lobby.tsx', `import { films } from './films.ts';
import { Tag } from './Tag.tsx';

export function Lobby() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold">今晚放什么</h1>
      <ul className="mt-6 grid grid-cols-3 gap-[13px]">
        {films.map((film) => (
          <li key={film.id} className="rounded-xl border border-slate-200 p-[18px]">
            <Tag kind={film.kind} />
            <h2 className="mt-2 text-xl font-semibold">{film.title}</h2>
            <p className="text-slate-600">{film.when}，还有 {film.left} 个位子</p>
            <button className="mt-4 w-full rounded-lg bg-[#2563eb] px-4 py-2 text-white outline-none hover:bg-[#1d4ed8]">买票</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
`);
put('src/Desk.tsx', `import { films } from './films.ts';
import { Tag } from './Tag.tsx';

export function Desk() {
  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-xl font-bold">前台</h1>
      <ul className="mt-4 divide-y divide-slate-200">
        {films.map((film) => (
          <li key={film.id} className="flex items-center gap-3 py-3">
            <span className="w-14 text-slate-600">{film.when}</span>
            <span className="flex-1 font-semibold">{film.title}</span>
            <Tag kind={film.kind} />
            <button className="rounded-md bg-[#1e4fd6] px-4 py-2 text-white outline-none hover:bg-[#1e40af]">卖一张</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
`);
put('test/look.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { draw } from './look.ts';

test('两块屏上都有三部片子', async () => {
  for (const name of ['Lobby', 'Desk'] as const) {
    const page = await draw(name);
    for (const title of ['借来的雨伞', '第二个路灯', '夜班公交']) assert.ok(page.includes(title), name + ' 没有' + title);
  }
});
`);
commit('阿杰', '2026-12-16', '两块屏换成 Tailwind');
git(['rm', '-q', 'src/Colors.tsx']);
commit('阿杰', '2026-12-18', '删掉没有人用的 Colors.tsx');
console.log('好了，进去看看：cd ' + root + '，现在在 ' + branch + ' 分支上');
```

运行 `node make-cin-28.mjs`。没有 `alley-screens`，它就造一个；已经有的，它在里面另起一条分支 `cin-28`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的网站还开着，先停掉。

然后 `cd alley-screens`，`npm install`，要联网，不花钱，装好在 Mac 上量过，是 90 MB 左右。`npm test` 会先打包，再看打好的样式，几秒就好，应该 1 个全绿。

`npm run dev` 开着，打开它说的网址，是门厅那块；后面加 `/desk.html`，是前台那块。

### 跳过小题

1. （第 1 步）`Colors.tsx` 没有人引用，为什么删了它，标签的颜色会没有？
2. （第 2 步）`bg-${color}-100`，运行的时候拼出来是对的，为什么没有样式？
3. （第 3 步）`grid-cols-3` 和 `sm:grid-cols-3` 差在哪里？

### 学完能做到

- 说得出 Tailwind 是怎么决定拿哪些样式的，看到拼出来的类名会停一下。
- 把颜色放进 `@theme`，重复的一长串收进组件里。
- 先写手机的样子，再写宽一点的时候怎么变；键盘停在哪里看得见。

### 不讲

Flexbox 和 Grid 本身（看“Flexbox：排成一行”和“Grid：排成网格”）、深色模式、动画、从旧版 Tailwind 升上来、和别的写法比哪个好。

### 依据

[Tailwind：怎么找到类名](https://tailwindcss.com/docs/detecting-classes-in-source-files)、[@theme](https://tailwindcss.com/docs/theme)、[重复了怎么办](https://tailwindcss.com/docs/styling-with-utility-classes)、[手机和大屏](https://tailwindcss.com/docs/responsive-design)、[和 Vite 一起用](https://tailwindcss.com/docs/installation/using-vite)

写这个主题的时候用的是 Tailwind CSS 4.3。版本 3 的设置写在 `tailwind.config.js` 里，跟这里不一样，网上搜到的说法先看是哪一版。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看提交记录，在礼拜五的前后各打包一次，在 `dist` 的样式表里搜 `bg-violet-100` | 说得出那个没有人用的文件，原来帮了什么忙 |
| 2 | 开分支 `fix-28`。先写一个测试：网页上写了的类名，样式表里都要有；再改 `Tag.tsx` | 测试从红到绿；三种标签都有颜色 |
| 3 | 再写两个测试：两块屏的按钮同一个底色；手机上排成一列。颜色放进 `@theme`，按钮收成一个组件，改门厅的排法 | 测试 4 个全绿；改 `--color-brand` 一处，两块屏一起变 |
| 4 | 在浏览器里走一遍：375 宽、大屏、只用键盘；写合并说明，回阿杰的评论 | 三种都看过，说得出各看到了什么 |

### 每步怎么带（只给 AI 看）

`make-cin-28.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：阿杰没有说错，那个文件确实没有人引用。先别急着把它放回去。
- `git log --oneline`，最上面一条就是礼拜五。看前一次：`git switch --detach HEAD~1`，`npx vite build`，在 `dist/assets` 里那个 `.css` 文件搜 `bg-violet-100`，有；`git switch cin-28`，再打包一次，没有了。
- 提示：① `git show HEAD`，删掉的文件里写着哪些字？ ② `Tag.tsx` 里，有没有哪个地方完整地写着 `bg-violet-100`？ ③ 打包和测试，有没有哪一个说过一句不对？
- 过关前问：那把 `Colors.tsx` 放回去，写一句“别删”，行不行？
- 参考答案：今天能好。可是加第四种标签的人，不会知道还要来这里写一遍，下次还是悄悄地没有颜色。

**第 2 步**
- 先讲：先让它会红。样式少了不报错，所以要自己写一个会报错的。
- `test/look.ts` 已经写好：`draw` 把一块屏画成 HTML，`classes` 拿出类名，`ruleOf` 去样式表里找。
- 测试红的时候，会列出六个名字，`bg-amber-100`、`text-amber-800` 这些。
- 必讲：Tailwind 只看字，不运行代码。所以把“哪一种标签”对到“整串类名”，不要对到半个颜色名。
- 必讲：它连测试文件和说明文字也会看。测试里要是写了 `'bg-violet-100'`，那几个字自己就会让样式出现，测试就白写了。所以这里的测试从画出来的网页里拿名字，自己一个也不写。
- 提示：① `Record<Kind, string>` 留着，少写一种，`npm run check` 会说。 ② 颜色真的什么都可能，比如客人自己选的，用 `style`，不要拼类名。
- 过关前问：还有什么写法，看着像完整的，其实也是拼的？
- 参考答案：`'text-' + size`，模板字符串里带变量的，从接口拿回来的类名。一样的办法：在代码里搜不到整个名字的，它也找不到。

**第 3 步**
- 先讲：两个测试一起写，都会红。按钮那个比的是算出来的底色，不管类名叫什么。
- 门厅写的是 `bg-[#2563eb]`，前台写的是 `bg-[#1e4fd6]`。方括号里可以写任何值，救急好用，用多了，每个人都有自己的蓝。
- `src/app.css` 里写 `@theme`，两样：`--color-brand` 和鼠标放上去深一点的 `--color-brand-strong`。然后 `bg-brand`、`hover:bg-brand-strong` 就有了。
- 按钮两块屏都用，收成 `Button.tsx`。必讲：它不收 `className`，只收 `wide`。要是谁都能从外面塞一个 `bg-red-600` 进来，两个底色都在标签上，赢的是样式表里排在后面的，跟你写的先后没有关系。看过打好的样式表，`bg-red-600` 排在 `bg-brand` 后面，所以两种写法都是红的。
- 手机：不带前缀的，是什么时候都算数的，`sm:` 的意思是够宽了才算，不是“在小屏上”。所以先写一列，再写 `sm:grid-cols-3`。
- `outline-none` 拿掉了键盘停在哪里的那一圈。换成 `focus-visible:outline-2` 这一组。
- 提示：① `gap-[13px]`、`p-[18px]` 换成现成的 `gap-3`、`p-4`，差一两个点，没有人看得出来，以后不用猜。 ② `<button>` 写上 `type="button"`，放进表单里才不会乱交。
- 过关前问：明天老板说，按钮换成绿的，改几个地方？
- 参考答案：`app.css` 里两行。名字叫 `brand`，不叫 `blue`，就是为了这一天。

**第 4 步**
- 先讲：测试看不出好不好看，这一步用眼睛。
- 375 宽：三张卡一列，按钮一整行。大屏：三列。键盘：按 Tab，按钮外面有一圈，两块屏都看。
- 你扮阿杰，留一条：“标签上一长串，谁看得懂。我写一个 `.card`，用 `@apply` 把那一串收到 CSS 里，标签上就干净了，以后都这么写。”
- 必讲：对了一半。同一长串抄了三遍，是该收起来。可是收进 `.card`，又回到起名字、两个文件来回跑、不敢删的日子。已经在用组件的项目，收进组件里更合适，连里面的结构也一起收了。只有一个标签、又到处用的小东西，写成一个类也说得过去，官方的说明里就有这样的例子。
- 过关前问：门厅的卡片，要不要也抽成一个组件？
- 参考答案：现在只有一个地方在用，它在 `map` 里已经只写了一遍，不抽。前台那块也要用卡片的时候再说。

### 跳过小题的答案（只给 AI 看）

1. Tailwind 把项目里的文件都当文字看，不管有没有人引用。那几个类名只在那个文件里完整地出现过，删了，它就找不到了。
2. 打包的时候它只看到 `bg-${color}-100` 这几个字，没有这个名字，就没有做样式；运行时拼对了，样式表里也没有。
3. 前一个什么时候都是三列，手机上也是；后一个只在屏幕够宽的时候才是三列。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/app.css`：

```css
@import "tailwindcss";

@theme {
  --color-brand: #1d4ed8;
  --color-brand-strong: #1e3a8a;
}
```

`src/Tag.tsx`：

```tsx
import type { Kind } from './films.ts';

// 类名要整个写出来。Tailwind 只看字，不会替我们拼
const look: Record<Kind, string> = {
  普通: 'bg-slate-100 text-slate-800',
  夜场: 'bg-violet-100 text-violet-800',
  老人场: 'bg-amber-100 text-amber-800',
};

export function Tag({ kind }: { kind: Kind }) {
  return <span className={'rounded-full px-2 py-0.5 text-sm ' + look[kind]}>{kind}</span>;
}
```

`src/Button.tsx`：

```tsx
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'button'>, 'className'> & { wide?: boolean };

export function Button({ wide = false, ...rest }: Props) {
  return (
    <button
      type="button"
      className={'rounded-lg bg-brand px-4 py-2 text-white hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand' + (wide ? ' w-full' : '')}
      {...rest}
    />
  );
}
```

`src/Lobby.tsx`：

```tsx
import { Button } from './Button.tsx';
import { films } from './films.ts';
import { Tag } from './Tag.tsx';

export function Lobby() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold">今晚放什么</h1>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {films.map((film) => (
          <li key={film.id} className="rounded-xl border border-slate-200 p-4">
            <Tag kind={film.kind} />
            <h2 className="mt-2 text-xl font-semibold">{film.title}</h2>
            <p className="text-slate-600">{film.when}，还有 {film.left} 个位子</p>
            <div className="mt-4"><Button wide>买票</Button></div>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

`src/Desk.tsx`：

```tsx
import { Button } from './Button.tsx';
import { films } from './films.ts';
import { Tag } from './Tag.tsx';

export function Desk() {
  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-xl font-bold">前台</h1>
      <ul className="mt-4 divide-y divide-slate-200">
        {films.map((film) => (
          <li key={film.id} className="flex items-center gap-3 py-3">
            <span className="w-14 text-slate-600">{film.when}</span>
            <span className="flex-1 font-semibold">{film.title}</span>
            <Tag kind={film.kind} />
            <Button>卖一张</Button>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

`test/look.test.ts`：

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classes, css, draw, ruleOf } from './look.ts';

test('两块屏上都有三部片子', async () => {
  for (const name of ['Lobby', 'Desk'] as const) {
    const page = await draw(name);
    for (const title of ['借来的雨伞', '第二个路灯', '夜班公交']) assert.ok(page.includes(title), name + ' 没有' + title);
  }
});

test('网页上写了的类名，样式表里都有', async () => {
  const sheet = css();
  const missing = new Set((await draw('Lobby') + await draw('Desk')).match(/class="[^"]*"/g)!.flatMap((all) => classes('<p ' + all)).filter((name) => ruleOf(sheet, name) === null));
  assert.deepEqual([...missing], []);
});

test('两块屏的按钮，是同一个底色', async () => {
  const background = async (name: 'Lobby' | 'Desk') => {
    const rules = classes(await draw(name), 'button').map((one) => ruleOf(css(), one) ?? '');
    return new Set(rules.flatMap((rule) => /(?:^|;)background-color:([^;]+)/.exec(rule)?.[1] ?? []));
  };
  const lobby = await background('Lobby');
  assert.ok(lobby.size > 0, '门厅的按钮没有底色');
  assert.deepEqual(await background('Desk'), lobby);
});

test('手机上，门厅的片子排成一列', async () => {
  // 前面没有 sm: 这种话的，是手机上就算数的
  const always = classes(await draw('Lobby'), 'ul').filter((one) => !one.includes(':')).map((one) => ruleOf(css(), one) ?? '');
  assert.ok(!always.some((rule) => rule.includes('grid-template-columns')), '手机上也分了列');
});
```

回阿杰：“一长串抄来抄去，这个我也不喜欢，按钮已经收成 `Button` 了，两块屏都用它。`.card` 先不写，收进组件，结构和样式在一个地方，删的时候也敢删。还有，那个文件你没有删错，是标签不该靠它。”

### 常见错误（只给 AI 看）

- 把 `Colors.tsx` 放回去，加一句“别删”。
- 在测试或者注释里写出完整的类名，样式回来了，以为修好了。
- 以为 `sm:` 是“小屏的时候”，手机和大屏正好反过来。
- 颜色放进 `@theme`，名字叫 `--color-blue-button`，换成绿色那天很尴尬。
- 为了好看去掉 `outline`，没有补上别的。

### 讲清楚

1. 用一分钟讲给小棠听：没有人动过标签，颜色怎么会没有？
2. 英文试一句：Why shouldn't you build Tailwind class names from variables?

答案要点（只给 AI 看）：

1. 做样式的工具会先看一遍我们写了哪些颜色，写了的才带上。标签的颜色没有写全，是靠旁边一个旧文件碰巧写着，旧文件一扔，就不带了；现在写在标签自己那里。不说“打包”也讲得通。
2. Tailwind scans the source files as plain text at build time and only generates CSS for class names it can see in full. It never runs the code, so a name built from a variable isn't there to find, and nothing warns you. I map each variant to a complete string of classes instead, and I keep shared colours in the theme so there's one place to change them.

### 下一个主题

小棠想要一个小窗，问一句“确定退票吗”。阿杰做了一个。按 Esc，关不掉。
