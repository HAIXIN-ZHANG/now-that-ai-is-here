---
name: ES Modules 和 CommonJS
line: 有的代码写 import，有的写 require，混在一起就报错。
need: 会用 import 和 export，看得懂 package.json
time: 约 30 分钟
out: 一个从 require 改成 import 的小项目
checked: 2026-12-25
---
## 主题 · ES Modules 和 CommonJS

### 开始前问

1. 抄来的代码里见过 `require` 吗？放进自己的项目，跑起来了吗？

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

请对方新建一个文件夹 `modules-signup`，用 VS Code 打开，建好三个文件。

`package.json`：

```json
{
  "name": "modules-signup",
  "private": true,
  "type": "module"
}
```

`seats.cjs`，一段旧代码：

```js
function seatsLeft(course) {
  return course.seats - course.signed;
}

module.exports = { seatsLeft };
```

`main.js`，从旧教程里抄来的：

```js
const { seatsLeft } = require('./seats.cjs');

console.log('还剩', seatsLeft({ seats: 10, signed: 3 }), '位');
```

### 跳过小题

1. （第 1 步）同一个 `.js` 文件，Node.js 怎么知道该用哪一种读法？
2. （第 2 步）`import` 能不能引入一个 `.cjs` 文件？
3. （第 3 步）用 `import` 引自己的文件，后面的 `.js` 能省吗？

### 学完能做到

- 看到 `require is not defined`，知道去看哪一行设置。
- 把一个小文件从旧写法改成新写法。

### 不讲

同时发布两种写法的包、`exports` 设置、动态 `import()`。

### 依据

[Node.js：怎么判断用哪种模块](https://nodejs.org/api/packages.html#determining-module-system)、[Node.js：ES Modules](https://nodejs.org/api/esm.html)、[Node.js：CommonJS](https://nodejs.org/api/modules.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `node main.js`，读报错的两句话；不改代码，只改文件名让它跑起来 | 说得出是哪个文件里的哪一项，让它按新写法来读；改成 `main.cjs` 后显示“还剩 7 位” |
| 2 | 把名字改回 `main.js`，这次改代码，用 `import` 引入那段旧代码 | 显示“还剩 7 位”，`seats.cjs` 一个字没动 |
| 3 | 把旧代码也改成新写法，文件改叫 `seats.js`；先故意不写 `.js`，看报错 | 看过 `ERR_MODULE_NOT_FOUND`；补上以后能跑，项目里没有 `require` 了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：JavaScript 有两套分文件的写法。Node.js 早年自己定的一套叫 CommonJS，用 `require`；后来语言自己有了一套，叫 ES Modules，用 `import`，浏览器也认。
- 必讲：看哪一套，先看后缀：`.cjs` 是旧的，`.mjs` 是新的。`.js` 就去看最近的 `package.json` 里的 `type`。
- 提示：① 报错第二句说了 `package.json` 里的哪一项？ ② 它也写了改名的办法。 ③ 改名以后，运行的命令也要跟着改。
- 过关前问：把 `type` 改成 `commonjs`，也能跑，为什么不这么做？
- 参考答案：能跑，但整个文件夹的 `.js` 都换了读法，别的文件可能就坏了。为一个文件，不动全部。

**第 2 步**
- 先讲：旧代码不用一次改完，新写法能直接引旧的。
- 必讲：`import { seatsLeft } from './seats.cjs';`。
- 提示：① 只换第一行。 ② 大括号里的名字不变。 ③ `require(...)` 换成 `from '...'`。
- 过关前问：反过来，旧写法的文件能引新写法的吗？
- 参考答案：Node.js 22.12 以后多数可以直接 `require`，更早的不行。碰到时先看版本。

**第 3 步**
- 先讲：这一步只说要求，先让他自己写。
- 必讲：`module.exports = { … }` 换成在函数前面写 `export`。引自己的文件，要写全后缀。引装来的包，不用写。
- 提示：① 先改 `seats` 的最后一行。 ② 故意写成 `'./seats'` 跑一次。 ③ 报错里那个名字，少了什么？
- 过关前问：在 Vite 之类的项目里，不写后缀也能用，为什么这里不行？
- 参考答案：那是打包工具替你去找的。Node.js 自己不猜。

### 跳过小题的答案（只给 AI 看）

1. 看最近的 `package.json` 里的 `type`。
2. 能。
3. 在 Node.js 里不能省。

### 常见错误（只给 AI 看）

- AI 给的代码里，一个文件同时有 `import` 和 `require`。请它统一成项目用的那一种。
- 换成新写法后，`__dirname` 说没有定义。新写法里用 `import.meta.dirname`。
- `package.json` 里没写 `type`，新的 Node.js 会自己猜，有时能跑，有时给一条提醒。写明白最省事。

### 讲清楚

1. 新项目你用哪一套，为什么？
2. 英文试一句：How does Node.js decide if a file is an ES module?

答案要点（只给 AI 看）：

1. ES Modules。它是语言自己的写法，浏览器和 Node.js 都认，新的包也多用它。
2. It looks at the extension first: `.mjs` or `.cjs`. For `.js` files it checks the `type` field in the nearest package.json.

### 下一个主题

Vite 做了什么：开发和构建。
