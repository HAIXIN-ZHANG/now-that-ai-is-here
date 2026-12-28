---
name: 不报错但结果不对，怎么查
line: 该列出两门有位子的课，它偏偏列了一门超员的。
need: 会用 `map`、`filter` 和 console.log
time: 约 35 分钟
out: 一套能反复用的查法，和一个守着它的小检查
checked: 2026-12-25
---
## 主题 · 不报错但结果不对，怎么查

### 开始前问

1. 上一次结果不对的时候，你是从哪里开始看的？

### 起始代码

请对方新建一个文件夹 `course-report`，用 VS Code 打开，照下面建好文件，原样复制：

`report.mjs`：

```js
const text = `英语,10,3
数学,6,6
编程,8,10
历史,12,2`;

export function parse(input) {
  return input.split('\n').map((line) => {
    const [name, seats, signed] = line.split(',');
    return { name, seats, signed };
  });
}

export function onlyOpen(courses) {
  return courses.filter((course) => course.seats > course.signed);
}

export function addLeft(courses) {
  return courses.map((course) => ({ name: course.name, left: course.seats - course.signed }));
}

export function toLines(courses) {
  return courses.map((course) => course.name + ' 还剩 ' + course.left);
}

console.log(toLines(addLeft(onlyOpen(parse(text)))));
```

每一行是：课名、名额、已经报名的人数。这个程序要列出还有位子的课，和各剩几个。

运行：`node report.mjs`

### 跳过小题

1. （第 1 步）为什么要先把出错的例子缩到最小？
2. （第 2 步）四步接在一起，先看哪一步后面的结果最省事？
3. （第 3 步）在哪里修，才算修在根上？

### 学完能做到

- 按“说清、缩小、对半查、修在根上、留个检查”的顺序找问题。
- 不靠到处乱改碰运气。

### 不讲

测试框架的全部、`git bisect`、性能问题。

### 依据

[MDN：查找并解决 JavaScript 代码的错误](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Scripting/What_went_wrong)、[Node.js：断言](https://nodejs.org/api/assert.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写下应该是什么、实际是什么，再把数据缩到一行也能看出不对 | 有一行数据，应该列出却没列，或者不该列却列了 |
| 2 | 在四步中间看一眼，判断坏在前半段还是后半段，再缩到一个函数 | 说得出值第一次不对，是在哪个函数里，因为什么 |
| 3 | 修好，再写两个小检查守着它 | 结果是英语 7、历史 10；把毛病放回去，检查会报错 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：没有报错时，唯一的线索就是“应该”和“实际”差在哪。
- 必讲：数据越少，越看得清。四行里能说明问题的，留一行就够。
- 提示：① 自己用笔算：哪几门还有位子，各剩几个？ ② 只留英语课那一行，运行，列出来了吗？ ③ 只留编程课那一行呢？
- 过关前问：英语课 10 个位子报了 3 个，程序说没位子。编程课 8 个报了 10 个，它说有。这两件事像是同一个毛病吗？
- 参考答案：多半是。都是在比大小，都比反了。先记下这个猜测，还没证明。

**第 2 步**
- 先讲：四步是读数据、挑有位子的、算剩几个、变成文字。不用从头看到尾，先看中间。
- 必讲：中间对，就往后找；中间不对，就往前找。每次去掉一半。看到的值也要看类型，不只看长得对不对。
- 提示：① 把第 2 步的结果打印出来，对吗？ ② 不对，就看它收到的东西：`console.log(parse(text))`。 ③ 名额旁边有没有引号？在 Node 里试一下 `'10' > '3'`。
- 过关前问：两段文字比大小，是怎么比的？
- 参考答案：从第一个字开始，一个个比。`'1'` 排在 `'3'` 前面，所以 `'10'` 比 `'3'` 小。

**第 3 步**
- 先讲：可以在比大小的地方加 `Number`，也可以在读数据的地方就变成数字。想一想哪个更好。
- 必讲：修在坏值产生的地方。只修用到它的地方，下次别处用到，还会再错一次。
- 没用过的先给他看写法：
  ```js
  import assert from 'node:assert/strict';
  assert.equal(1 + 1, 2);
  ```
  两边一样就什么都不说，不一样就报错。
- 提示：① `parse` 里写 `seats: Number(seats), signed: Number(signed)`。 ② 检查放在文件最后：`assert.deepEqual(toLines(addLeft(onlyOpen(parse('英语,10,3')))), ['英语 还剩 7']);`，比数组用 `deepEqual`。 ③ 第二个检查，用编程课那一行，应该得到 `[]`。
- 过关前问：为什么算剩几个的那一步，一直是对的？
- 参考答案：减号会把文字变成数字再算，所以把毛病藏住了。大于号两边都是文字时，不会变。

### 跳过小题的答案（只给 AI 看）

1. 要看的东西少，也能很快反复试，猜得对不对一试就知道。
2. 中间，一次去掉一半。
3. 坏的值第一次出现的地方。

### 常见错误（只给 AI 看）

- 看到打印出来是 10，就以为是数字。`console.log` 打印对象时，文字才会带引号。
- 改了几处，碰巧对了，说不出是哪一处。退回去，一处一处改。
- 检查里写的“应该”，是从程序的结果抄来的。要自己算。

### 讲清楚

1. 把刚才的查法用五句话讲给同事听。
2. 英文试一句：There is no error, but the result is wrong. Where do you start?

答案要点（只给 AI 看）：

1. 说清应该和实际；缩到一行；看中间，去掉一半；找到第一次变坏的地方，修在那里；留一个检查。
2. I write down the expected result, shrink the input, and check the middle of the process. That tells me which half to look at next.
