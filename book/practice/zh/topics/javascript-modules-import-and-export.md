---
name: 模块：import 和 export
line: 一个文件三百行，找一条规矩要翻半天。
need: 会写函数
time: 约 25 分钟
out: 两个分工清楚的文件
checked: 2026-12-24
---
## 主题 · 模块：import 和 export

### 开始前问

1. 你写过最长的一个文件有多少行？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`courses.mjs`：

```js
export const courses = [
  { name: '陶艺', seats: 2, signed: ['小林'] },
  { name: '水彩', seats: 1, signed: ['阿明'] },
];
```

`main.mjs`：

```js
import { courses } from './courses.mjs';
console.log(courses.length);
```

运行：`node main.mjs`

### 跳过小题

1. （第 1 步）别的文件要用这里的东西，这里要写什么？
2. （第 2 步）`import` 时写错了名字，会怎样？
3. （第 3 步）哪些东西该放在一起？

### 学完能做到

- 把一个文件拆成两个，照样能跑。
- 看懂找不到文件、找不到名字这两种报错。

### 不讲

`require`、打包工具、动态导入。

### 依据

[MDN：JavaScript 模块](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Modules)、[MDN：import](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/import)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 去掉 `courses` 前面的 `export` 再运行，看报错，然后改回来 | 见过报错，说得出它在抱怨什么 |
| 2 | 故意写错两次：名字写成 `course`；路径写成 `'courses.mjs'`，少了 `./` | 两个报错都见过，分得出哪个是名字错，哪个是路径错 |
| 3 | 新建 `rules.mjs`，放一个 `seatsLeft` 函数，在 `main.mjs` 里用它打印每门课剩几个 | 打印 1 和 0，`main.mjs` 里没有减法 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：每个文件是一个模块（module），里面的东西默认只给自己用。写了 `export`，别人才拿得到。
- 提示：① 先运行一次，应该打印 2。 ② 去掉一个词就行，其他不动。 ③ 找报错里的 `export named`。
- 过关前问：没写 `export` 的变量，别的文件能不能看到？
- 参考答案：不能，这样改它时，不用担心别处在用。

**第 2 步**
- 先讲：路径从当前这个文件算起。
- 必讲：自己写的文件，路径以 `./` 或 `../` 开头，在 Node.js 里还要写后缀。
- 提示：① 一次只弄错一处。 ② 名字错，报错里有 `export named`。 ③ 路径错，会说 `Cannot find package`，因为它以为你要用别人的包。
- 过关前问：什么时候可以不写 `./`？
- 参考答案：用 Node.js 自带的，或者装来的包，例如 `'node:fs'`。

**第 3 步**
- 先讲：数据一个文件，规矩一个文件，用的人再一个文件。这一步只说要求。
- 必讲：会一起改的放在一起，不为了拆而拆。
- 提示：① 函数前面写 `export`。 ② `main.mjs` 要有两行 `import`。 ③ 循环还在 `main.mjs`。
- 过关前问：`rules.mjs` 需要知道有哪几门课吗？
- 参考答案：不需要，课是调用时交进来的，所以它也能用在别处。

### 跳过小题的答案（只给 AI 看）

1. `export`。
2. 程序一行都不跑，直接报 `does not provide an export named`。
3. 会因为同一个原因一起改的。

### 常见错误（只给 AI 看）

- 文件用了 `.js` 后缀，不同设置下表现不一样。这里统一用 `.mjs`。
- 两个文件互相 `import`，有时会拿到还没准备好的东西。先想想能不能放到第三个文件里。

### 讲清楚

1. 英文试一句：Why do you split code into modules?

答案要点（只给 AI 看）：

1. Each file has one job, so it is easier to find, change and test.
