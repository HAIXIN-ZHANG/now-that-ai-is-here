---
name: ES Modules 和 CommonJS
line: 有的代码写 import，有的写 require，混在一起就报错。
need: 会用 import 和 export，看得懂 package.json
time: 约 30 分钟
out: 一个从 require 改成 import 的小项目
checked: 2026-12-25
---
## 讲解

落地珀斯，租了一辆车。出停车场要右转，你一拨，雨刷刮了起来。

天上一滴雨都没有。

车没坏，拨杆也没装反。这辆车的转向灯在右手边，你的手还在国内。

### 同一个动作，两套规矩

JavaScript 分文件，也有两套规矩。

Node.js 出来得早，那时候语言自己还没有分文件的写法，它就自己定了一套，叫 CommonJS。过了几年，语言有了正式的一套，叫 ES Modules，浏览器认的也是这一套。旧的已经写了太多，拆不掉，两套就一起用到今天。

| 要做的事 | CommonJS | ES Modules |
|---|---|---|
| 交出去 | `module.exports = …` | `export …` |
| 拿进来 | `require('…')` | `import … from '…'` |

单看都不难。麻烦的是，两种文件都叫 `.js`，光看名字，看不出该靠左还是靠右。

### 路牌立在文件夹里

找一块空地，摆两座城：

```text
$ cd ~
$ mkdir roads && cd roads
$ pwd
/Users/lin/roads
```

末尾是 `roads` 再往下，说 `File exists` 的换个名字重来：

```text
$ mkdir perth shanghai
```

`perth/package.json`：

```json
{ "type": "module" }
```

`shanghai/package.json`：

```json
{ "type": "commonjs" }
```

再写一个 `perth/seat.js`，坐进车里，看看手边有什么：

```js not-run
console.log(typeof require, typeof module);
```

一个字不改，抄一份到另一座城，两边各跑一次：

```text
$ cp perth/seat.js shanghai/seat.js
$ node perth/seat.js
undefined undefined
$ node shanghai/seat.js
function object
```

同一个文件，换个文件夹，手边的东西就变了。`require` 和 `module` 不是到哪儿都有的，是旧规矩那边的车才配的。

路牌就是 `package.json` 里的 `type`。Node.js 从文件自己待的地方往上找，碰到的第一个 `package.json` 说了算。

### 雨刷刮起来的时候

存一个 `perth/lever.js`，用旧写法：

```js not-run
module.exports = { light: '转向灯' };
```

```text
$ node perth/lever.js
ReferenceError: module is not defined in ES module scope
```

它说的是“这边没有 `module`”，不是说你写错了字。下面还跟着一长句，讲它凭什么把这个文件当成新写法，又给了一条出路。平常大家看到头一行就去搜了，这回把那句读完。

反过来，在旧规矩的城里写 `import`，存成 `shanghai/turn.js`：

```js not-run
import { light } from './lever.js';
console.log(light);
```

```text
$ node shanghai/turn.js
SyntaxError: Cannot use import statement outside a module
```

两句报错，说的是同一件事：拨杆在另一边。这时候别急着改代码，先看路牌。

### 还有一处不顺手

`require` 是一个普通的函数，写在 `if` 里、写在半路上，都行，跑到那儿才去拿。

`import` 那几行要写在最外层。文件还没开始跑，要谁、从哪儿拿，就已经查过一遍了。写到 `if` 里，它连第一行都不肯跑。

规矩是严了一点，换来的是，打包的工具光看这几行，就知道哪些代码没人用，可以不带。

两边也不是老死不相往来。新写法的文件，能引旧写法的，旧城里的东西不用一夜搬空。怎么引，练习里动手试。

### 路上常见的几句

| 报错里的字 | 在说什么 |
|---|---|
| `require is not defined` | 这个文件照新写法读，你用了旧的拨杆。 |
| `Cannot use import statement` | 反过来，它被当成旧写法了。去看 `type`。 |
| `__dirname is not defined` | 也是旧车才有的。新写法里是 `import.meta.dirname`。 |
| 一个文件里两种都有 | 多半是从两处抄来拼的。挑一种，跟着项目走。 |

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
