---
name: 引用和复制：为什么改一个，两个都变
line: 只改了草稿，正式的那份也变了。
need: 会用对象和数组
time: 约 30 分钟
out: 一个不会弄坏别人数据的函数
checked: 2026-12-24
---
## 主题 · 引用和复制：为什么改一个，两个都变

### 开始前问

1. 把一个对象交给函数，函数改了它，外面的会变吗？先猜。

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`copy.mjs`：

```js
const course = { name: '陶艺', seats: 10, signed: ['小林'] };
const draft = course;
draft.seats = 20;
console.log(course.seats, draft.seats);
```

运行：`node copy.mjs`

### 跳过小题

1. （第 1 步）`const draft = course` 复制了一份吗？
2. （第 2 步）`{ ...course }` 把里面的数组也复制了吗？
3. （第 3 步）怎样加一个人，又不动原来的名单？

### 学完能做到

- 看出两个名字是不是指着同一份。
- 改之前先复制，不影响别人手里的。

### 不讲

`structuredClone` 的细节、不可变数据的库。

### 依据

[MDN：展开语法](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Spread_syntax)、[MDN：Object](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Object)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先猜会打印什么，再运行，然后画一张图：两个名字，几个对象 | 见过 `20 20`，图上只有一个对象 |
| 2 | 用 `{ ...course }` 复制一份再改名额；然后往复制品的 `signed` 里 `push` 一个人 | 名额只变了一边，名单却两边都变了，说得出为什么 |
| 3 | 自己写 `addStudent(course, name)`：给回一门加了人的新课，原来那门不变 | 调用以后，新课有两个人，原来的还是一个人 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：对象和数组存在一个地方，变量里记的是“去哪里找”，这叫引用（reference）。
- 必讲：`=` 不会复制对象，只是多了一个名字。
- 提示：① 图上先画对象，再画两个名字。 ② 箭头从名字指向对象。 ③ 改的时候，改的是哪一样？
- 过关前问：换成数字：`let a = 1; let b = a; b = 2;`，`a` 会变吗？
- 参考答案：不会。数字这样的基本类型，存的就是值本身。

**第 2 步**
- 先讲：三个点叫展开（spread），把里面的东西一样样拿出来，放进新的对象。
- 必讲：展开只复制一层，里面的对象和数组还是共用的。
- 提示：① `const draft = { ...course };` ② 先看名额，再看 `signed`。 ③ 图上要多画一个对象，但数组还是一个。
- 过关前问：怎样让名单也分开？
- 参考答案：给复制品一个新的数组：`{ ...course, signed: [...course.signed] }`。

**第 3 步**
- 先讲：这一步只说要求。这种写法以后在 React 里天天用。
- 必讲：改别人交进来的对象，外面的人不会知道，出了错很难找。
- 提示：① 给回的是一个新对象。 ② 名单也要是新的。 ③ `return { ...course, signed: [...course.signed, name] };`
- 过关前问：里面写 `course.signed.push(name)`，结果看着也对，为什么不好？
- 参考答案：它改了外面那份，别的地方正在用的名单也跟着变了。

### 跳过小题的答案（只给 AI 看）

1. 没有，两个名字指着同一个对象。
2. 没有，只复制最外面一层，里面的数组还是同一个。
3. `[...signed, name]`，得到一个新的数组。

### 常见错误（只给 AI 看）

- 以为 `const` 的对象里面不能改。`const` 只是名字不能换指向。
- 用 `===` 比两个长得一样的对象，得到 `false`，因为不是同一个。

### 讲清楚

1. 英文试一句：Why did changing the copy change the original?

答案要点（只给 AI 看）：

1. Because both names pointed to the same object. I need to make a new object first, and copy the inner array too.
