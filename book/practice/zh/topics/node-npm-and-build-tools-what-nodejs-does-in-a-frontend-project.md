---
name: Node.js 在前端项目里干什么
line: 做的是网页，为什么要先装一个 Node.js？
need: 会写一点 JavaScript，会在终端里运行一个文件
time: 约 25 分钟
out: 一个在两边都能跑的小文件，和一张“谁在哪里跑”的表
checked: 2026-12-25
---
## 主题 · Node.js 在前端项目里干什么

### 开始前问

1. 用户打开你的网页，需要先装 Node.js 吗？

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

请对方新建一个文件夹 `where-signup`，用 VS Code 打开，建好两个文件。

`index.html`：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <title>课程报名</title>
  </head>
  <body>
    <h1>课程报名</h1>
    <script src="where.js"></script>
  </body>
</html>
```

`where.js`：

```js
console.log('网页标题：', document.title);
console.log('Node.js 版本：', process.version);
```

两种运行办法：在终端里 `node where.js`；双击 `index.html`，用浏览器打开，在开发者工具的 Console 里看。

### 跳过小题

1. （第 1 步）`document` 在 Node.js 里有没有？为什么？
2. （第 2 步）怎样先看一眼有没有某样东西，再去用它？
3. （第 3 步）TypeScript 检查、打包、装包，这三件事在谁的电脑上做？

### 学完能做到

- 说清浏览器和 Node.js 各能做什么。
- 看到 `document is not defined`，知道是代码跑错了地方。

### 不讲

用 Node.js 写后端、服务器渲染、Deno 和 Bun。

### 依据

[Node.js：和浏览器有什么不同](https://nodejs.org/learn/getting-started/differences-between-nodejs-and-the-browser)、[Node.js 简介](https://nodejs.org/learn/getting-started/introduction-to-nodejs)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 两种办法各运行一次 `where.js`，把看到的抄下来 | 终端停在第一行，浏览器停在第二行；说得出各缺了什么 |
| 2 | 改成两边都能跑：在 Node.js 里说版本，在浏览器里说网页标题 | 两边都没有报错，各说各的那一句 |
| 3 | 填一张五行的表：装包、检查类型、打包、点“报名”按钮、显示还剩几位，各在谁的电脑上、由谁来跑 | 五行都填了；说得出哪几行用户不需要 Node.js |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：JavaScript 是一门语言，要有个东西来运行它。浏览器是一个，Node.js 是另一个。
- 必讲：语言一样，身边的东西不一样。浏览器给了 `document`，因为它手里有一张网页；Node.js 给了 `process`，因为它是电脑上的一个程序。
- 提示：① 终端里的报错说的是哪个名字？ ② 浏览器要打开 Console 才看得到。 ③ 两边停下的那一行一样吗？
- 过关前问：终端里为什么没有打印第二行？
- 参考答案：第一行就出错停下了，走不到第二行。

**第 2 步**
- 先讲：要在两边都跑，就得先看一眼自己在哪。
- 必讲：直接写 `if (document)`，在 Node.js 里照样报错，因为这个名字根本没有。`typeof document === 'undefined'` 才安全。
- 提示：① 先想清楚：有 `document` 说明在哪里？ ② 用 `if … else …`。 ③ 每一边只用它自己有的东西。
- 过关前问：`console.log` 为什么两边都有？
- 参考答案：两边都各自做了一个，只是一个显示在终端，一个显示在 Console。

**第 3 步**
- 先讲：前端项目里，有一部分代码是给用户的，另一部分是帮你干活的工具。
- 必讲：装包、检查、打包这些工具，都是用 JavaScript 或配合 Node.js 写成的程序，在你的电脑上，或者在自动检查的服务器上跑。用户拿到的，是做好以后的网页文件。
- 提示：① 先问：这件事在网页发出去之前做，还是之后做？ ② 点按钮的时候，你的电脑可能关着。 ③ 之前做的，用 Node.js；之后做的，用浏览器。
- 过关前问：那用 Node.js 写的后端呢，它算哪一边？
- 参考答案：第三个地方：服务器。那里也要装 Node.js，用户还是不用装。

### 跳过小题的答案（只给 AI 看）

1. 没有。Node.js 手里没有网页。
2. `typeof 名字 === 'undefined'`。
3. 写代码的人那里，或者自动检查的服务器上。用户不做。

### 常见错误（只给 AI 看）

- 照着网上的代码，把 `document.querySelector` 放进 `node` 里跑。
- 以为 Node.js 是一门语言，或者一个框架。
- 在浏览器的代码里想读电脑上的文件。浏览器故意不给，不然随便一个网页都能翻你的文件。

### 讲清楚

1. 不写代码的朋友问：“你做网页，装 Node.js 干什么？”你怎么说？
2. 英文试一句：Why does a frontend project need Node.js?

答案要点（只给 AI 看）：

1. 它替我运行那些做网页的工具，像厨房里的炉子。端给客人的是菜，客人不用买炉子。
2. The tools that install packages, check the code and build the site run on Node.js. The finished page runs in the browser, so users don't need it.

### 下一个主题

Node.js 版本：Current、LTS 和停止维护。
