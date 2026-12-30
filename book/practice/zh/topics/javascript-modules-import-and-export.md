---
name: 模块：import 和 export
line: 一个文件三百行，找一条规矩要翻半天。
need: 会写函数
time: 约 25 分钟
out: 两个分工清楚的文件
checked: 2026-12-24
---
## 讲解

巷口有家卤肉店。玻璃柜里摆着牛腱、鸡爪、豆干，指哪样，切哪样。

有人问，那锅卤水卖不卖？老板笑了笑，接着切。

卤水每天都在用，每一样东西里都有它。它就是不在柜子里。

### 柜子里的，才卖

一个文件就是一家店，叫模块（module）。里面写的东西，默认都在后厨。前面加上 `export`，才算摆进了柜子。

新建一个文件夹，里面放两个文件。先是 `shop.mjs`：

```js not-run
const bag = 1;

export const beef = 60;

export function price(each, jin) {
  return each * jin + bag;
}
```

再是 `main.mjs`，去店里拿两样东西：

```js not-run
import { beef, price } from './shop.mjs';

console.log(price(beef, 2));
```

运行 `node main.mjs`，打印的是：

```text
121
```

两斤牛腱，每斤六十，外加一块钱的袋子。`main.mjs` 里没有提过袋子，也不知道有袋子，可是 `price` 在自己店里照样用得着它。哪天袋子涨到两块，只改 `shop.mjs` 一行，来买的人不用改。

反过来说，摆进柜子的就不好随便改了。`beef` 改个名字，每个来拿过它的文件都得跟着改。所以少摆一点，手脚就松一点。

### 去哪家，拿哪样

`import` 那一行说了两件事。

大括号里是**拿哪样**，名字要和店里写的一模一样。和自己这边的撞了名，可以当场换一个：`import { price as beefPrice } from './shop.mjs'`。

后面引号里是**去哪家**：

- `'./shop.mjs'`，点加斜杠，从现在这个文件所在的地方算起。`'../shop.mjs'` 是往上一层。
- `'node:fs'`，Node.js 自己带的。
- `'express'`，光秃秃一个名字，是用 npm 装来的包。

自己写的文件，在 Node.js 里要连后缀写全。有的项目里看着没写，那是打包工具替他们补上了。

你也会碰到不带大括号的：`import Button from './button.jsx'`。这种店只有一样招牌，写的是 `export default`，来的人爱管它叫什么都行。看别人的代码认得就好；自己写，用带名字的，名字对不上它会马上告诉你。

### 开门那一下，只有一次

把 `shop.mjs` 最上面加一句 `console.log('开门');`，再新建一个 `lunch.mjs`：

```js not-run
import { beef } from './shop.mjs';

console.log('午饭也买牛腱', beef);
```

然后在 `main.mjs` 的第一行添上 `import './lunch.mjs';`，让两个文件都去这家店。运行 `node main.mjs`：

```text
开门
午饭也买牛腱 60
121
```

去了两次，门只开了一次。一个文件头一回被 `import` 的时候，从头到尾跑一遍，往后谁再来，拿到的都是同一份。

这里有两件事要当心。一是写在函数外面的代码，别人一 `import` 它就跑。在文件底下留了几行试验，比如真的发了一封邮件，来拿一个小函数的人，会顺便把邮件也发了。二是大家拿到的是同一份，店里要是放着一个会变的数组，这边加一样，那边也看得见。

### 从哪儿下剪刀

三百行的文件，不是剪成三个一百行就好了。

试试这么看：要改价钱，得打开几个文件？要改页面上的字，又得打开几个？一件事只动一个文件，剪对了地方。要是每回都得三个文件一起打开，它们本来就是一件事，还不如放在一起。

给文件起名字的时候也看得出来。叫 `price.mjs`，知道里面有什么。叫 `utils.mjs`、`helpers.mjs`，过半年再看，什么都在里面。

### 拿不到货

| 看到的 | 多半是 |
|---|---|
| `Cannot use import statement outside a module` | 没有把这个文件当成模块。在网页里，要写 `<script type="module">`；在 Node.js 里，常见于旧一点的版本，或者 `package.json` 里写着 `"type": "commonjs"`，文件名用 `.mjs` 就没有这回事。 |
| `Assignment to constant variable.` | 想改 `import` 进来的东西。拿来的只能看，要改，请店里 `export` 一个函数来改。 |
| `Cannot access 'beef' before initialization` | 两个文件互相 `import`，这边要用的时候，那边还没跑到。把两家都要的那样，挪到第三个文件里。 |
| 双击打开网页，Console 说被 CORS 拦了 | 模块不肯从 `file:` 开头的地址读。用一个小服务器来开这个页面。 |

## 主题 · 模块：import 和 export

### 开始前问

1. 你写过最长的一个文件有多少行？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`courses.mjs`：

```js
export const courses = [
  { name: '英语', seats: 2, signed: ['小林'] },
  { name: '数学', seats: 1, signed: ['阿明'] },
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
