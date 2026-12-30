---
name: map、filter、find
line: 从一串课里，挑出你要的那几门。
need: 会写函数，会用数组和对象
time: 约 30 分钟
out: 三行就能说清的“挑课”
checked: 2026-12-24
---
## 讲解

手机里有四千张照片。你在相册的搜索框里打了一个“猫”，眼前剩下三百来张。

照片没有少。清掉那个字，四千张又都回来了。

它也不是先建一个空相册，再一张一张往里拖。你只说了要什么。

### 要哪些：filter

照片多了看不清，拿四张来试。存成 `album.mjs`，敲 `node album.mjs`：

```js
const photos = [
  { what: '猫', year: 2024 },
  { what: '面', year: 2025 },
  { what: '猫', year: 2026 },
  { what: '海', year: 2026 },
];
const cats = photos.filter((p) => p.what === '猫');
console.log(cats);
console.log(photos.length);
```

打印出来：

```text
[ { what: '猫', year: 2024 }, { what: '猫', year: 2026 } ]
4
```

`filter` 的括号里，交进去的是一个函数。它自己从头走到尾，每拿起一张，就叫一次这个函数，问：这张要不要？

`(p) => p.what === '猫'` 就是你的回答办法。`p` 是手上这一张，名字随便起；箭头后面算出真，就留下，算出假，就跳过。箭头函数是函数的短写法，只有一句的时候，`return` 都省了。

循环、空数组、`push`，都不用写了。它们还在，只是换它来做。

### 每张都换个样子：map

接着上面，给每张照片写一行小字：

```js continues
const notes = photos.map((p) => `${p.year} 年，${p.what}`);
console.log(notes);
```

打印出来：

```text
[ '2024 年，猫', '2025 年，面', '2026 年，猫', '2026 年，海' ]
```

也是一张一张拿起来，叫一次你的函数。不同的是，这回它问的是：这张变成什么？你交回什么，它就在那个位置上放什么。进去四张，出来四行，一定一样多。

两样可以接着写，先挑，再变：

```js continues
const years = photos
  .filter((p) => p.what === '猫')
  .map((p) => p.year);
console.log(years);
```

打印出来：

```text
[ 2024, 2026 ]
```

### 只要一张：find

```js continues
const first = photos.find((p) => p.year === 2026);
const dog = photos.find((p) => p.what === '狗');
console.log(first);
console.log(dog);
```

打印出来：

```text
{ what: '猫', year: 2026 }
undefined
```

2026 年的有两张，它碰到头一张就停了，后面的不看。交回来的就是那一张照片，不是装着一张照片的数组，所以能直接写 `first.what`。

没有狗，它交回 `undefined`。这时再写 `dog.year`，程序就会停在那儿。用 `find`，得先想好找不到怎么说。

### 先把话说清楚，再挑

拿不准用哪个，就把要的东西用中文说一遍，看最后落在哪个词上：

| 你说的是 | 用 | 拿到的是 |
|---|---|---|
| 每一张都要，**变成**…… | `map` | 数组，一样多 |
| **凡是**……的，都留下 | `filter` | 数组，可能是空的 |
| 找到**那一张** | `find` | 一张，或者 `undefined` |
| **有没有**……的 | `some` | `true` 或 `false` |
| 对每一张**做件事**，不要结果 | `for…of` | 什么也没有 |

最后一行是提醒。只想把每张打印出来，用 `map` 也跑得动，可它会认认真真排出一列 `undefined` 给你，看代码的人也会找，这列东西后来用在哪儿了。

### 加了一对大括号，猫不见了

```js
const photos = [{ what: '猫' }, { what: '面' }];
const cats = photos.filter((p) => {
  p.what === '猫';
});
console.log(cats);
```

打印出来：

```text
[]
```

只比刚才多一对大括号。有了它，箭头函数就不再替你 `return`，里面的比较算完了，没有人交出来。`filter` 每次都没听到“要”，就一张也没留。

补上 `return` 就好，或者把大括号拿掉。

有一种情况大括号非有不可，就是想变出一个对象。那得再套一层圆括号，好让程序知道这是对象，不是函数的身子：`(p) => ({ name: p.what })`。

### 名单是新的，照片还是那几张

这三个都不改原来的数组。可是要留心，新数组里装的，还是原来的那几个对象：

```js
const photos = [{ what: '猫' }, { what: '面' }];
const cats = photos.filter((p) => p.what === '猫');
cats[0].what = '老虎';
console.log(photos[0]);
```

打印出来：

```text
{ what: '老虎' }
```

就像从搜索结果里点开一张照片，改了它的名字，回到全部照片里，它也是新名字。要改，就用 `map` 变出新的：`cats.map((p) => ({ ...p, what: '老虎' }))`。

## 主题 · map、filter、find

### 开始前问

1. 从三门课里挑出还有名额的，你现在会怎么写？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`pick.mjs`：

```js
const courses = [
  { id: 1, name: '英语', left: 3 },
  { id: 2, name: '数学', left: 0 },
  { id: 3, name: '编程', left: 5 },
];
```

运行：`node pick.mjs`

### 跳过小题

1. （第 1 步）`map` 给回来的数组，有几项？
2. （第 2 步）`filter` 里的函数要返回什么？
3. （第 3 步）`find` 找不到时给什么？

### 学完能做到

- 看到要求，选得出用哪一个。
- `find` 找不到时，程序不崩。

### 不讲

`reduce`、`sort`、链式写很长。

### 依据

[MDN：map](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/map)、[MDN：filter](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)、[MDN：find](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/find)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `map` 得到一串课名 | 打印 `['英语', '数学', '编程']` |
| 2 | 用 `filter` 留下还有名额的课，再得到它们的名字 | 打印 `['英语', '编程']`，原来的 `courses` 还是三门 |
| 3 | 写 `findCourse(id)`：找到就说课名，找不到就说“找不到这门课” | 试过 2 和 99，都不报错 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`map` 把每一项交给你的函数，把返回的东西排成新的一列。箭头函数 `(course) => course.name`，就是把 `course` 变成它的名字。
- 必讲：这三个方法都给回新的结果，不改原来的数组。
- 提示：① 先说一句话：每门课，变成什么？ ② `courses.map((course) => …)` ③ 前面用 `const names =` 接住。
- 过关前问：箭头后面加了大括号，却没写 `return`，会得到什么？
- 参考答案：三个 `undefined`。有大括号，就要自己写 `return`。

**第 2 步**
- 先讲：`filter` 问每一项一个问题，回答真的留下。
- 提示：① 问题是什么？写成会得到真或假的一句。 ② `course.left > 0` ③ 留下以后，再接上一步的 `map`。
- 过关前问：一门都没有时，`filter` 给回什么？
- 参考答案：一个空数组，不是 `undefined`，所以还能接着循环。

**第 3 步**
- 先讲：`find` 只给第一项符合的，给的是那一项，不是数组。
- 必讲：`find` 找不到给 `undefined`，用之前先判断。
- 提示：① `courses.find((course) => course.id === id)` ② 先不判断，直接取 `.name`，看看 99 会怎样。 ③ 再加 `if (!course)`。
- 过关前问：网址里的编号是文字 `'2'`，直接拿来找，找得到吗？
- 参考答案：找不到，`===` 不换类型。要先用 `Number` 转。

### 跳过小题的答案（只给 AI 看）

1. 和原来一样多，每一项都换成了新的样子。
2. 真或假，真的留下。
3. `undefined`，用之前要判断。

### 常见错误（只给 AI 看）

- 要一门课，却用了 `filter`，拿到的是只有一项的数组。
- 箭头函数写了大括号，忘了 `return`。

### 讲清楚

1. “把每门课变成一张卡片”，用哪个？“满员的有哪些”呢？
2. 英文试一句：What does find return when nothing matches?

答案要点（只给 AI 看）：

1. `map`；`filter`。
2. It returns undefined, so I check for that before I use the result.
