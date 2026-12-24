---
name: 读报错和调试
line: 一屏红字，其实只有两行要看。
need: 会写函数、对象和数组
time: 约 2–3 小时
out: 修好的程序，和自己的一页排查笔记
checked: 2026-12-23
---
## 主题 · 读报错和调试

给对方一段有三个毛病的代码，请对方自己找出来。两个会报错，一个不报错但结果不对。

### 开始前问

1. 会用 Node.js 运行一个文件吗？
2. 上次看到报错，你是怎么处理的？

### 跳过小题

1. 一屏报错，先看哪两处？
2. `Cannot read properties of undefined` 在说什么？
3. 程序不报错，结果却不对，怎么查？

### 学完能做到

- 从报错里找出类型、那句话、文件和行号。
- 先说猜测，再用一次小试验验证。
- 用 `console.log` 和断点（breakpoint）看中间的值。

### 必讲

- （第 1 步）读的顺序：错误类型和那句话 → 自己写的文件的第一处行号 → 再看是谁调用了它。`node:internal` 开头的行先不看。
- （第 3 步）报错的那行是出事的地方，不一定是写错的地方。
- （第 2 步）固定五步：重现 → 读报错 → 说猜测 → 只改一处 → 再运行。
- （第 4 步）不报错不等于对，要拿结果和“应该是什么”比。

### 不讲

自动化测试、性能分析、浏览器调试。

### 依据

- MDN：[查找并解决 JavaScript 代码的错误](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Scripting/What_went_wrong)、[JavaScript 错误参考](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Errors)
- VS Code：[Node.js 调试](https://code.visualstudio.com/docs/nodejs/nodejs-debugging)

### 练习代码

原样给对方，存成 `debug.js`。只说“里面有三个毛病”，不说在哪。

```js
const courses = [
  { id: 1, name: 'Git 入门', seats: 2, signed: ['Ann'] },
  { id: 2, name: 'SQL 入门', seats: 1, signed: ['Bo'] },
];

function findCourse(id) {
  return cuorses.find((course) => course.id === id);
}

function signUp(courseId, name) {
  const course = findCourse(courseId);
  if (course.signed.length > course.seats) {
    return '满员';
  }
  course.signed.push(name);
  return '报名成功';
}

console.log(signUp(1, 'Cat')); // 应该是：报名成功
console.log(signUp(2, 'Dan')); // 应该是：满员
console.log(signUp(9, 'Eve')); // 应该是：找不到这门课
```

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，把整段报错贴回来，圈出类型、那句话、文件和行号 | 四样都指对，还没开始改 |
| 2 | 先说猜测，再修第一个毛病 | 重新运行，第一个报错没了，换成了新的 |
| 3 | 读第二个报错。行号指着 `signUp`，请对方查出 `course` 为什么是空的 | 能说出值是从哪里来的，修好后第三行打印“找不到这门课” |
| 4 | 对照注释，找出结果不对的那一行。用 `console.log` 打印比较前的两个数 | 说得出错在哪个符号，三行结果都对 |
| 5 | 把第 4 步的毛病放回去，用 VS Code 断点停在 `if` 那行，看 `course` 里的值 | 截图或说出停下时两个数各是多少 |
| 6 | 对方自己在代码里埋一个错，隔十分钟再按五步找出来 | 写下五步各做了什么，存成排查笔记 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：报错分三段：出错的文件和行号、错误类型和那句话、一层层是谁叫了谁（stack trace）。
- 提示：① 找结尾是 `Error:` 的那行。② 找自己的文件名 `debug.js`。③ 文件名后面第一个数是行号，第二个是第几个字符。
- 过关前问：下面一长串 `node:internal`，现在要看吗？为什么？

**第 2 步**
- 先讲：`is not defined` 是说，这个名字从来没出现过。
- 提示：① 报错里的名字，和上面声明的名字，逐个字母比。② 在 VS Code 里双击 `courses`，看哪些地方会一起变亮。③ 哪一处没亮？
- 过关前问：你改了一处，屏幕上的变化和你猜的一样吗？

**第 3 步**
- 先讲：`Cannot read properties of undefined (reading 'signed')` 要倒着读：想取 `signed`，可是点号前面的东西是 `undefined`。
- 提示：① 点号前面是谁？② 它的值从哪个函数来？③ 用编号 9 去找，`find` 会给什么？
- 过关前问：为什么前两次调用没事，第三次才出事？
- 对方用 `?.` 盖过去时，请对方运行，看第三行打印什么，再对照注释。

**第 4 步**
- 先讲：没有红字，也可能是错的。这类错最难发现，因为没人提醒你。
- 提示：① 哪一行的输出和注释不一样？② 在 `if` 前面打印已报名人数和名额。③ 两个数都是 1，`1 > 1` 是什么？
- 过关前问：名额刚好用完，叫不叫满员？你会用哪个数去试这种边界？

**第 5 步**
- 先讲：断点让程序停在某一行，好让你慢慢看。
- 提示：① 点行号左边，出现红点。② 按 F5，环境选 Node.js。③ 停下来后，鼠标放在 `course` 上，或者看左边的变量栏。
- 过关前问：和 `console.log` 比，断点什么时候更省事？（想一次看很多值，又不想反复改代码的时候。）

**第 6 步**
- 先讲：给自己出题，也是在练习怎么记笔记。
- 笔记格式：看到什么 → 猜是什么 → 怎么验证 → 结果 → 下次先看哪里。
- 过关前问：五步里，你最容易跳过哪一步？

### 三个毛病（只给 AI 看）

1. `cuorses` 拼错了，报 `ReferenceError: cuorses is not defined`。
2. 找不到课时 `course` 是 `undefined`，报 `TypeError: Cannot read properties of undefined (reading 'signed')`。要在用之前判断。
3. `>` 应该是 `>=`，否则满员了还能再报一个，不会报错。

修好第 1 个以后，屏幕先打印两行“报名成功”，再报第 2 个错。第二行就是第 3 个毛病的线索。对方没注意到，就在第 4 步再问。

### 常见错误（只给 AI 看）

- 一次改好几处，不知道是哪处起了作用。
- 用 `course?.signed` 把报错盖住，结果继续往下走。要问：找不到课时，用户应该看到什么？
- 把整段代码贴给 AI 要答案。请对方先说猜测。

### 讲清楚

1. 第二个报错指着 `signUp` 里的一行，为什么真正的原因在别处？
2. 为什么一次只改一处？
3. 英文试一句：Tell me how you found a bug. What did you check first?

答案要点（只给 AI 看）：1. 值是 `findCourse` 给的，用的时候才出事。2. 同时改几处，就分不清是哪处修好的，也可能带进新错。3. 按重现、读报错、猜测、验证的顺序讲，用刚才的真事。
