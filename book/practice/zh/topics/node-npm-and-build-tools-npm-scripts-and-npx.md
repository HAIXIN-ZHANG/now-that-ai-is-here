---
name: npm scripts 和 npx
line: 一长串命令没人记得住，给它起个名字。
need: 看得懂 package.json，装过包
time: 约 30 分钟
out: 三条有名字的命令，其中一条检查不过就不往下走
checked: 2026-12-25
---
## 讲解

巷子里有家面馆，去得多了，进门只要说三个字：“老样子。”

老板就知道了。细面，加蛋，多放葱。哪天他换了一种更好的细面，你照样说老样子。

### 给一长串起个短名字

找一块空地，先走进去看清楚：

```text
$ cd ~
$ mkdir noodle && cd noodle
$ pwd
/Users/lin/noodle
```

末尾是 `noodle` 就对了。说 `File exists` 的，换个名字再来一遍。下面三个文件都放在这里。

`package.json`：

```json
{
  "name": "noodle",
  "private": true,
  "type": "module",
  "scripts": {
    "usual": "node cook.js 细面 加蛋",
    "pay": "node pay.js",
    "eat": "npm run pay && npm run usual"
  }
}
```

`cook.js`，把跟在后面的话都念一遍：

```js not-run
const order = process.argv.slice(2);
console.log('来了：' + order.join('、'));
```

`pay.js`，看看给钱了没有：

```js not-run
const paid = process.argv.includes('cash');
console.log(paid ? '收到' : '还没付钱');
if (!paid) process.exitCode = 1;
```

`process.argv` 是命令拆开以后的一串字，头两个是 `node` 和文件自己，从第三个起才是你说的话。

```text
$ npm run usual

> usual
> node cook.js 细面 加蛋

来了：细面、加蛋
```

临时想多一样，跟在后面说就行，`npm run usual 多葱` 会端来细面、加蛋、多葱。要加的话要是带着横线，像 `--spicy`，npm 会以为是在跟它说，得多打一个招呼，练习里会碰上。

有几个名字太常用，可以省掉 `run`，例如 `npm start` 和 `npm test`。别的都要写。

### 点头还是摇头

一个程序结束的时候，除了印在屏幕上的字，还悄悄递出一个数字。0 是点头，别的都是摇头。紧跟着敲 `echo $?`，就能看见上一条递的是几：

```text
$ npm run pay

> pay
> node pay.js

还没付钱
$ echo $?
1
```

`process.exitCode = 1` 那一行，就是在摇头。

人看屏幕上的字，命令看这个数字。`eat` 中间的 `&&` 正是在看它，前一个点头，才做后一个：

```text
$ npm run eat

> eat
> npm run pay && npm run usual

> pay
> node pay.js

还没付钱
```

面没有端上来。没付钱，后厨就没开火。

把 `eat` 里的 `npm run pay` 改成 `npm run pay cash`，再跑，先是收到，然后面就来了。

检查代码、跑测试、打包，常常就是这样一个接一个串起来的，哪一个摇头，就停在哪一个。

### 桌上有的，先用桌上的

装在项目里的工具，直接敲名字，终端多半说 `command not found`。它们的命令放在 `node_modules/.bin` 里，不在 PATH 那张单子上。

写在 `scripts` 里的不用操心，`npm run` 的时候，会临时把那个文件夹添到单子前头。

想在终端里直接用一次，前面加 `npx`。它先看这张桌子上有没有，有就用。没有，它才出门去隔壁买。你自己在终端里敲，买之前一般会问一句；别的程序替你敲，它可能不问就买了。

问你的时候，别顺手就按回车。它买回来马上就会用，等于请一个没见过的人直接进了后厨。先看清楚它要买的是什么。

### 端错了

| 看到的 | 多半是 |
|---|---|
| `Missing script: "usal"` | 老样子说错了一个字。只敲 `npm run`，看看都有哪些。 |
| `EJSONPARSE` | 命令里又用了双引号，把前面那对截断了。里面的要写成 `\"`。 |
| 你的电脑上能跑，同事的不能 | 命令里写了只有一种系统才有的东西，例如 Mac 的 `open`。换成用 `node` 跑的小文件。 |
| `npx` 问要不要下载，可你明明装过 | 站错了文件夹，或者这个项目还没 `npm install`。 |

## 主题 · npm scripts 和 npx

### 开始前问

1. 平时跑一个项目，要敲哪几条命令？有没有哪条总要去翻笔记？

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

请对方新建一个文件夹 `scripts-signup`，用 VS Code 打开，建好三个文件。

`package.json`：

```json
{
  "name": "scripts-signup",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node list.js",
    "check": "node check.js"
  }
}
```

`list.js`：

```js
const onlyOpen = process.argv.includes('--open');
const courses = [
  { name: '英语', seats: 2 },
  { name: '数学', seats: 0 },
];

console.log(courses.filter(course => !onlyOpen || course.seats > 0));
```

`check.js`：

```js
import { readFileSync } from 'node:fs';

const text = readFileSync('list.js', 'utf8');

if (text.includes('seats: 0')) {
  console.log('有一门课的名额是 0，先别上线');
  process.exitCode = 1;
} else {
  console.log('检查通过');
}
```

### 跳过小题

1. （第 1 步）`npm start` 和 `npm run check`，为什么一个有 `run`，一个没有？
2. （第 2 步）程序怎样告诉外面“我失败了”？
3. （第 3 步）`npx prettier` 会先去哪里找 `prettier`？

### 学完能做到

- 把常用的命令写进 `scripts`，串起来，失败就停。
- 用 `npx` 跑装在项目里的工具，知道它什么时候会去下载。

### 不讲

`pre` 和 `post` 开头的脚本、同时跑几条命令、一个仓库放几个项目。

### 依据

[npm：scripts](https://docs.npmjs.com/cli/v11/using-npm/scripts)、[npm run](https://docs.npmjs.com/cli/v11/commands/npm-run)、[npx](https://docs.npmjs.com/cli/v11/commands/npx)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `npm start`，再想办法只列出还有名额的课 | 用 `npm start -- --open` 只看到英语课；说得出中间那两条横线的用处 |
| 2 | 加一条 `release`：先检查，通过了再启动；先看它停下，再改数据让它通过 | 名额是 0 时停在检查那里，没有列出课程；改好后两件事都做了 |
| 3 | 直接敲 `prettier --version`，看结果；装成开发用的，再用 `npx` 跑，最后写成 `format` 命令 | 直接敲找不到，`npx prettier --version` 能跑；`npm run format` 把文件排好了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`scripts` 左边是名字，右边是真正要敲的命令。
- 必讲：`start` 和 `test` 太常用，可以省掉 `run`，别的都要写。想把带横线的选项交给自己的程序，要先写 `--`，表示“后面的不是给 npm 的”。
- 提示：① 先不写中间那两条横线，试 `npm start --open`，看 npm 说什么。 ② 程序收到选项了吗？ ③ 中间加上 ` -- `。
- 过关前问：不写那两条横线，`--open` 去哪了？
- 参考答案：被 npm 当成给自己的，它不认识，我们的程序也没收到。

**第 2 步**
- 先讲：每个程序结束时都交一个数字，0 是成功，别的都是失败。
- 必讲：`&&` 的意思是，前面成功了才做后面的。`process.exitCode = 1` 就是告诉外面“没通过”。自动检查也是看这个数字。
- 提示：① `"release": "npm run check && npm start"`。 ② 看它有没有列出课程。 ③ 把数学的名额改成 1，再跑。
- 过关前问：把 `process.exitCode = 1` 那行删掉，会怎样？
- 参考答案：它照样打印“先别上线”，然后就上线了。只说一句没用，要交出失败的数字。

**第 3 步**
- 先讲：装在项目里的工具，直接敲名字找不到，因为它在 `node_modules/.bin` 里。
- 必讲：`npx` 先在项目里找，没有才去网上下载，在终端里下载前一般会问一句。写进 `scripts` 里的命令，会自己去 `.bin` 里找，不用写 `npx`。
- 提示：① `npm install --save-dev prettier`。 ② `npx prettier --version`。 ③ `"format": "prettier --write ."`。
- 如果对方全局装过，直接敲也会有版本号。请他看看和项目里的是不是同一版。
- 过关前问：`npx` 问你要不要下载一个包，你先看什么？
- 参考答案：看名字有没有打错。它下载完就会运行，和自己装一个陌生程序一样。

### 跳过小题的答案（只给 AI 看）

1. `start` 是最常用的几个之一，可以省掉 `run`。
2. 结束时交出一个不是 0 的数字。
3. 先在这个项目装好的里面找。

### 常见错误（只给 AI 看）

- 双引号里面又写双引号，没有写成 `\"`，JSON 就读不懂了。
- 在 `scripts` 里写只有 Mac 才有的命令，Windows 的同事跑不了。
- 把工具装成全局的，每个人的版本都不一样。

### 讲清楚

1. 为什么要把 `node check.js` 写成 `npm run check`，不是更长了吗？
2. 英文试一句：What does npx do?

答案要点（只给 AI 看）：

1. 名字不变，后面的命令可以换。新来的人和自动检查，都只用记这个名字。
2. It runs a tool from the project's installed packages. If it isn't there, npx asks before downloading it.

### 下一个主题

装别人的包之前看什么。
