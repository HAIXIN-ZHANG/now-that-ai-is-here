---
name: 装包：dependencies 和 devDependencies
line: 都是装，为什么有的要多写一段 --save-dev？
need: 看得懂 package.json
time: 约 30 分钟
out: 一个装了两个包、分得清用处、能重新装好的项目
checked: 2026-12-25
---
## 讲解

周末刷墙。买回来一桶灰绿色的漆，又借了一根滚筒。

刷完了，漆留在墙上，滚筒洗干净还回去。往后来家里坐的客人，看得见那桶漆，看不见那根滚筒。

### 墙、漆、滚筒

平常装包，是从网上的 npm 仓库下载。这里不下载，用两个本地的小文件夹当包，装的办法一样，也看得清楚里面有什么。

先找一块空地：

```text
$ cd ~
$ mkdir painting && cd painting
$ pwd
/Users/lin/painting
```

末尾是 `painting` 再接着敲。说 `File exists` 的，换个名字，从头再来一遍。

```text
$ mkdir wall paint roller
```

漆，两个文件。`paint/package.json`：

```json
{
  "name": "paint",
  "version": "1.0.0",
  "type": "module",
  "exports": "./index.js"
}
```

`paint/index.js`：

```js not-run
export const color = '灰绿';
```

滚筒也是两个。`roller/package.json`，里面的 `bin` 是说，它带来一条命令：

```json
{
  "name": "roller",
  "version": "1.0.0",
  "type": "module",
  "bin": "./roll.js"
}
```

`roller/roll.js`，第一行不能少，它说这个文件交给 `node` 去跑：

```js not-run
#!/usr/bin/env node
console.log('刷完了，洗滚筒');
```

最后是墙，`wall/wall.js`：

```js not-run
import { color } from 'paint';
console.log('这面墙是' + color);
```

`'paint'` 前面没有 `./`。没有的，就不是找隔壁的文件，是去一个叫 `node_modules` 的文件夹里找包。

### 漆，进第一份名单

```text
$ cd wall
$ npm init -y
$ npm pkg set type=module
$ npm install ../paint
$ node wall.js
这面墙是灰绿
```

`npm init -y` 会印出一长段，那是它替你写好的 `package.json`。装完以后再打开这个文件，末尾多了一份名单：

```json
{
  "dependencies": {
    "paint": "file:../paint"
  }
}
```

从仓库装来的，右边写的是版本号，例如 `^1.0.0`。这里是从本地来的，就写了一条路。

包住进 `node_modules`，名字记进 `package.json`。旁边还多出一个 `package-lock.json`，记得更细。

### 滚筒，进第二份

```text
$ npm install --save-dev ../roller
$ npm exec --no -- roller
刷完了，洗滚筒
```

头一句装成了，再敲第二句。

`npm exec` 是运行这个项目里装着的命令，平常多写成短的，`npx roller`。这里写长的，为的是中间那个 `--no`：屋里没有就算了，别去网上买。网上要是也有个叫 `roller` 的，那是别人家的滚筒，沾过什么漆不知道。

再去看 `package.json`，多出来的是另一份名单，叫 `devDependencies`，dev 是 development，开发的时候。

同一间屋子，两份名单。`npm` 分得清：

```text
$ npm ls
wall@1.0.0 /Users/lin/painting/wall
├── paint@1.0.0 -> ./../paint
└── roller@1.0.0 -> ./../roller

$ npm ls --omit=dev
wall@1.0.0 /Users/lin/painting/wall
└── paint@1.0.0 -> ./../paint
```

`--omit=dev` 就是“滚筒那份不算”。项目搬到服务器上去住的时候，常常只带漆，不带滚筒，装得快，占地方也小。

所以装之前问自己一句，等墙刷好了，客人坐在屋里，这样东西还在不在用？

放错了名单会怎样？先留着，练习里会真的搬一次家。

### `node_modules` 是装出来的

别人交给你一个项目，里面常常没有 `node_modules`。它又大又多，没有人把它放进 Git。照着名单，站在项目里敲一声 `npm install`，它就回来了。

也因为这样，别去改里面的文件。你在漆桶里悄悄调了个颜色，下次重装，又是原来那桶。

| 看到的 | 多半是 |
|---|---|
| `Cannot find package 'paint'` | 还没装。或者拿到项目以后，忘了先 `npm install`。 |
| 桌面上冒出一个 `node_modules` | 站错了文件夹就装了。先 `pwd`，再装。 |
| `command not found: roller` | 命令装在项目里，不在 PATH 上。先 `pwd`，再 `npm ls roller`，看见它了，用 `npm exec --no -- roller`。 |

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
