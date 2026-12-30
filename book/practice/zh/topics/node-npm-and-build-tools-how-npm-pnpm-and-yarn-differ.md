---
name: npm、pnpm 和 yarn 有什么不同
line: 别人的项目写着 pnpm install，你只会 npm。
need: 知道锁文件是什么
time: 约 25 分钟
out: 一张命令对照表，和一次“没写进名单却能用”的亲眼所见
checked: 2026-12-25
---
## 讲解

楼道里有个 Wi-Fi，信号很好，你连了一年。

手机记着密码，你早忘了那不是自己家的。直到有天晚上，满屏都在转圈，推门一看，隔壁正往电梯里搬纸箱。

### 没登记，却一直用着

装包也会这样。你装了 `neighbour`，它自己要用 `router`，两个就一起进了你的 `node_modules`。写代码时顺手引一下 `router`，能用。

你的 `package.json` 里没有它，也没有谁来提醒。

这种包有个名字，叫幽灵依赖。它好好的时候，你看不见它。

### 把楼道搭出来

不联网，包自己拿文件夹摆。先找一块空地：

```text
$ cd ~
$ mkdir corridor && cd corridor
$ pwd
/Users/lin/corridor
```

末尾是 `corridor` 再往下，说 `File exists` 的换个名字重来：

```text
$ mkdir -p node_modules/neighbour node_modules/router
```

隔壁那家，`node_modules/neighbour/package.json`：

```json
{
  "name": "neighbour",
  "type": "module",
  "exports": "./index.js"
}
```

`node_modules/neighbour/index.js`：

```js not-run
import { wifi } from 'router';
export const evening = '邻居在看球，' + wifi;
```

那台路由器，`node_modules/router/package.json`：

```json
{
  "name": "router",
  "type": "module",
  "exports": "./index.js"
}
```

`node_modules/router/index.js`：

```js not-run
export const wifi = '信号满格';
```

最后是两个自己的文件，放在 `corridor` 里。`visit.mjs` 去敲邻居的门：

```js not-run
import { evening } from 'neighbour';
console.log(evening);
```

`phone.mjs` 不敲门，直接连：

```js not-run
import { wifi } from 'router';
console.log('我在刷视频，' + wifi);
```

```text
$ node visit.mjs
邻居在看球，信号满格
$ node phone.mjs
我在刷视频，信号满格
```

npm 平常就是这么摆的，自己要的、别人捎来的，一起放在楼道里。它图的是省事，两家都用同一台路由器，就不用各买一台。

### 路由器搬进屋

换一种摆法，把路由器放到邻居屋里去：

```text
$ mkdir node_modules/neighbour/node_modules
$ mv node_modules/router node_modules/neighbour/node_modules/
$ node visit.mjs
邻居在看球，信号满格
$ node phone.mjs
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'router' imported from …
```

邻居照样看球。Node.js 找包，先看自己屋里的 `node_modules`，没有再到外面一层去找，一层层往外走。它不会反过来，推门进别人屋里翻。

pnpm 要的就是这个结果。你登记过谁，楼道里就只有谁。它真正的摆法比这里绕一点，东西收在 `node_modules/.pnpm` 里，再用链接接过去，要紧的是，没登记的你够不着。

于是同一段代码，用 npm 装完能跑，换了 pnpm 就说找不到。先别怪 pnpm，去看看名单。

### 三个跑腿的，去同一个仓库

npm、pnpm、yarn，都照 `package.json` 去取货，平常去的也是同一个仓库。不一样的有这么几处：

- **记账。** 各写各的锁文件，谁也不看别人那本。
- **存货。** npm 给每个项目各放一份。pnpm 在电脑上存一份，几个项目都连到那儿去，十个项目用同一个包，也不占十份的地方。
- **口令。** 差几个字。yarn 还有新旧两代，细处不一样，抄命令之前，先看 `yarn --version`。

到了别人的项目里，用哪个不由你挑，人家已经挑好了。从哪儿看出来，练习里有三个文件夹，你去认。

### 敲错门的时候

| 看到的 | 先看哪儿 |
|---|---|
| `Cannot find package`，昨天还好好的 | 名单上有它吗？`npm explain 名字` 会说，它是谁带进来的。 |
| `command not found`，后面跟着 `pnpm` | 这台电脑没装 pnpm。看项目的 README 叫你怎么装，别顺手换成 npm。 |
| 装完一次，多出一个没见过的锁文件 | 跑腿的叫错了人。先不提交，拿 `git status` 看看多了什么。 |

## 主题 · npm、pnpm 和 yarn 有什么不同

### 开始前问

1. 打开过的项目里，见过 `pnpm-lock.yaml` 或 `yarn.lock` 吗？

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

要联网。请对方运行：

```bash
mkdir managers-signup &&
cd managers-signup &&
npm init -y &&
npm pkg set type=module &&
npm install react@19.0.0 react-dom@19.0.0
```

用 VS Code 打开，新建 `use.js`：

```js
import * as scheduler from 'scheduler';

console.log('用到了 scheduler：', Object.keys(scheduler).length > 0);
```

### 跳过小题

1. （第 1 步）看哪个文件，就知道一个项目用的是哪个工具？
2. （第 2 步）没写进 `package.json` 的包，为什么有时候也能 `import`？
3. （第 3 步）一个用 pnpm 的项目，你用 npm 装，会怎样？

### 学完能做到

- 进一个陌生项目，用对它的那个工具。
- 说得出 pnpm 严在哪里。

### 不讲

一个仓库放几个项目的设置、Yarn 的 Plug'n'Play、Bun。

### 依据

[pnpm：为什么要有它](https://pnpm.io/zh/motivation)、[pnpm install](https://pnpm.io/zh/cli/install)、[Yarn：开始使用](https://yarnpkg.com/getting-started)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 三个项目里各有 `package-lock.json`、`pnpm-lock.yaml`、`yarn.lock`，说出各该用哪个工具装 | 三个都对；说得出为什么不能混着用 |
| 2 | 运行 `node use.js`，再到 `package.json` 里找 `scheduler` | 程序能跑，名单里却没有它；说得出它是谁带进来的，这样用有什么险 |
| 3 | 填一张对照表：照名单装、照锁文件原样装、加一个包、加一个开发用的包、运行 `check`，三个工具各怎么写 | 五行三列都有，拿不准的到官方页面查过 |
| 4 | 选做：删掉 `node_modules` 和 `package-lock.json`，用 `npx pnpm@latest install` 装一次，再运行 `use.js` | 这次说找不到 `scheduler`；说得出 pnpm 为什么不让用 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：三个工具做的是同一件事：照 `package.json` 从同一个仓库下载包。各自写各自的锁文件。
- 必讲：锁文件是谁写的，就用谁。混着用，就有两份锁文件，两边说的版本不一样。
- 提示：① 看文件名里的字。 ② npm 的那个，名字里没有 npm。 ③ 有的项目在 `package.json` 里还写着 `packageManager`。
- 过关前问：一个项目里两份锁文件都有，怎么办？
- 参考答案：问清楚团队用哪个，看 README 和自动检查里写的，留一份，删一份。不自己猜。

**第 2 步**
- 先讲：先运行，再去找。
- 必讲：npm 把所有的包都放在 `node_modules` 最外面，别人带来的，你也拿得到。这叫幽灵依赖：能用，但名单上没有。
- 提示：① 名单里只有哪两个？ ② 用 `npm explain scheduler` 看是谁带来的。 ③ 想一想，`react-dom` 以后不用它了呢？
- 过关前问：真的要用 `scheduler`，该怎么做？
- 参考答案：自己装一次，让它写进名单。

**第 3 步**
- 先讲：先填会的那一列，再对照。
- 必讲：参考写法。照名单装：`npm install`、`pnpm install`、`yarn install`。加一个包：`npm install 名字`、`pnpm add 名字`、`yarn add 名字`。开发用的：`--save-dev`、`--save-dev`、`--dev`。运行：三个都可以写 `run check`。
- 照锁文件原样装：`npm ci`、`pnpm install --frozen-lockfile`；`yarn` 新旧版本写法不一样，新的用 `--immutable`，请他去官方页面查。
- 提示：① 加包的命令，后两个都用同一个字。 ② pnpm 在自动检查的服务器上，默认就不改锁文件。 ③ 查完把链接记在旁边。
- 过关前问：自己的新项目，用哪个？
- 参考答案：先用 npm，装 Node.js 时就有。项目多了、嫌慢嫌占地方，或者团队在用，再换 pnpm。

**第 4 步**
- 先讲：选做，`npx` 会问要不要下载 pnpm，看清名字再回答。
- 必讲：pnpm 在最外面只放名单上写了的包，所以没写的就用不了。它把下载过的包存在一个地方，几个项目共用，省空间，也快。
- 提示：① 只删这个练习文件夹里的。 ② 装完看看 `node_modules` 里有几个名字。 ③ 再运行 `node use.js`。
- 过关前问：报错了，反而是好事，为什么？
- 参考答案：它让你现在就把漏写的补上，不用等哪天别人不带了，才突然坏掉。

### 跳过小题的答案（只给 AI 看）

1. 锁文件的名字。
2. 是别的包带进来的，npm 把它也放在了最外面。
3. 会多出一份 `package-lock.json`，装的版本也可能和大家不一样。

### 常见错误（只给 AI 看）

- 照着教程敲 `yarn add`，项目里就多了一份 `yarn.lock`，还提交了。
- 以为 pnpm 有自己的包仓库。包都是同一批。
- 教程说 Node.js 自带 Corepack，新的 Node.js 从 25 起已经不带了，要用得自己装。

### 讲清楚

1. 新加入的项目用 pnpm，你只会 npm，第一天要做哪几件事？
2. 英文试一句：What's the main difference between npm and pnpm?

答案要点（只给 AI 看）：

1. 看 README 要哪个版本，装好 pnpm，用它装依赖，不碰 npm install，不提交多出来的锁文件。
2. They use the same registry. pnpm stores packages once and links them, so it saves space, and it only lets you import packages you've listed.

### 下一个主题

ES Modules 和 CommonJS。
