---
name: npm scripts 和 npx
line: 一长串命令没人记得住，给它起个名字。
need: 看得懂 package.json，装过包
time: 约 30 分钟
out: 三条有名字的命令，其中一条检查不过就不往下走
checked: 2026-12-25
---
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
- 必讲：`npx` 先在项目里找，没有才去网上下载，下载前会问一句。写进 `scripts` 里的命令，会自己去 `.bin` 里找，不用写 `npx`。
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
