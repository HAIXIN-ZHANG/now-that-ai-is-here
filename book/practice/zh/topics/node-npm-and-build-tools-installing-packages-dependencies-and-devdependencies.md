---
name: 装包：dependencies 和 devDependencies
line: 都是装，为什么有的要多写一段 --save-dev？
need: 看得懂 package.json
time: 约 30 分钟
out: 一个装了两个包、分得清用处、能重新装好的项目
checked: 2026-12-25
---
## 主题 · 装包：dependencies 和 devDependencies

### 开始前问

1. 用过别人写好的包吗？当时是怎么装的？

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

要联网。请对方运行：

```bash
mkdir pack-signup &&
cd pack-signup &&
npm init -y &&
npm pkg set type=module
```

用 VS Code 打开，新建 `number.js`：

```js
import { nanoid } from 'nanoid';

console.log('报名号：', nanoid(8));
```

`nanoid` 用来生成不重复的短编号。`prettier` 用来把代码排整齐，第 2 步会用到。

### 跳过小题

1. （第 1 步）`npm install nanoid` 会改动哪几样东西？
2. （第 2 步）排版工具该放在 `dependencies` 还是 `devDependencies`？
3. （第 3 步）`node_modules` 删掉了，怎么找回来？

### 学完能做到

- 装一个包，分清它是给程序用的，还是给写程序的人用的。
- 把 `node_modules` 删掉再装回来，不慌。

### 不讲

版本号前面的 `^`、锁文件，接下来两个主题讲；全局安装。

### 依据

[npm install](https://docs.npmjs.com/cli/v11/commands/npm-install)、[npm：dependencies 和 devDependencies](https://docs.npmjs.com/specifying-dependencies-and-devdependencies-in-a-package-json-file)、[MDN：包管理基础](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Extensions/Client-side_tools/Package_management)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先运行 `node number.js` 看报错，再装 `nanoid`，再运行 | 看过 `Cannot find package 'nanoid'`；装好后打印出一个编号；说得出多了哪三样东西 |
| 2 | 把 `prettier` 装成开发时才用的，用 `npx prettier --write number.js` 排一次 | `package.json` 里两个包在两个不同的名单里，说得出为什么 |
| 3 | 删掉 `node_modules`，先只装程序要用的，再全部装回来 | 只装程序要用的时候，`number.js` 能跑，`node_modules` 里没有 `prettier`；全装以后又有了 |
| 4 | 新建 `.gitignore`，写上 `node_modules/`，运行 `git init`，看 `git status` | 名单里没有 `node_modules`，有 `package.json` 和 `package-lock.json` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：包（package）是别人写好、发布出来的代码。`import` 的名字前面没有 `./`，就是去 `node_modules` 里找包。
- 必讲：装一个包，动了三样：`node_modules` 里是下载来的代码，`package.json` 里记下要用它，`package-lock.json` 里记下准确装了哪一版。
- 提示：① 报错说找不到谁？ ② `npm install nanoid`。 ③ 装之前和装之后的文件名单，比一比。
- 过关前问：每次运行编号都一样吗？
- 参考答案：不一样，它就是要不重复。

**第 2 步**
- 先讲：有的包程序跑起来要用，有的只在写代码时用。
- 必讲：`npm install --save-dev prettier`，也可以写成 `-D`。它会记进 `devDependencies`。问自己一句：用户用的时候，还需要它吗？
- 提示：① 命令里多写一段。 ② 打开 `package.json`，看多出来的那个名单。 ③ `npx` 是运行这个项目里装着的工具。
- 过关前问：`typescript` 和测试工具，放哪个名单？
- 参考答案：都放 `devDependencies`，它们在上线之前就把活干完了。

**第 3 步**
- 先讲：`node_modules` 是照名单装出来的，删了也能重装，所以不用怕它，也不用改里面的东西。
- 必讲：`npm install --omit=dev` 只装 `dependencies`。服务器上常这样装，少下载，也少一些没用的东西。
- 提示：① 删之前看清楚，只删这个练习文件夹里的 `node_modules`。 ② 先运行 `npm install --omit=dev`。 ③ 再运行 `npm install`。
- 过关前问：如果当初把 `nanoid` 错放进了 `devDependencies`，自己电脑上看得出来吗？
- 参考答案：看不出来，自己这里都装着。到了只装程序要用的那台服务器上，才说找不到。

**第 4 步**
- 先讲：几百兆能重装的东西，不放进 Git。
- 必讲：提交名单和锁文件，不提交 `node_modules`。
- 提示：① 文件名前面有个点。 ② 写一行就行。 ③ 已经提交过的，要先从 Git 里拿掉，忽略才管用。
- 过关前问：同事拿到代码，第一件事做什么？
- 参考答案：照名单装一遍，再运行。

### 跳过小题的答案（只给 AI 看）

1. `node_modules`、`package.json`、`package-lock.json`。
2. `devDependencies`。
3. 在项目文件夹里运行 `npm install`。

### 常见错误（只给 AI 看）

- 在错的文件夹里装，在桌面上也冒出一个 `node_modules`。先 `pwd`。
- 看到权限报错就加 `sudo`。先看是不是装错了地方，或者多写了 `-g`。
- 直接改 `node_modules` 里的代码，下次一装就没了。

### 讲清楚

1. 两个名单分开，好处是什么？
2. 英文试一句：What's the difference between dependencies and devDependencies?

答案要点（只给 AI 看）：

1. 上线时少装一堆用不着的，也让看的人知道，程序真正靠的是哪几个。
2. Dependencies are needed when the app runs. DevDependencies are only for development, like formatters, tests and TypeScript.

### 下一个主题

版本号：^ 和 ~ 是什么意思。
