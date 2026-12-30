---
name: 不报错但结果不对，怎么查
line: 该列出两门有位子的课，它偏偏列了一门超员的。
need: 会用 `map`、`filter` 和 console.log
time: 约 35 分钟
out: 一套能反复用的查法，和一个守着它的小检查
checked: 2026-12-25
---
## 讲解

蛋糕出炉，个子长得很好，颜色也漂亮。切一块，咸的。

烤箱一声没吭。一百八十度，四十分钟，它该做的全做了，问它也没用。得往回想，是在哪一步，糖变成了盐。

### 先用笔算一遍

停车场收费，一小时 4 块，不满一小时按一小时算。每张小票写着车号和停了几分钟。存成 `park.mjs`，运行 `node park.mjs`：

```js
const slips = `A12,45
B07,80
C31,120
D05,10`;

const read = (text) => text.split('\n').map((line) => {
  const [car, minutes] = line.split(',');
  return { car, minutes: Number(minutes) };
});
const toHours = (cars) => cars.map((c) => ({ ...c, hours: Math.round(c.minutes / 60) }));
const toFee = (cars) => cars.map((c) => ({ ...c, fee: c.hours * 4 }));
const total = (cars) => cars.reduce((sum, c) => sum + c.fee, 0);

console.log(total(toFee(toHours(read(slips)))));
```

打印出来：

```text
16
```

16 块，看着很像那么回事。先别看代码，拿笔照着规矩算：45 分钟按 1 小时，80 分钟按 2，120 分钟是 2，10 分钟按 1，一共 6 小时，24 块。

写下来：应该 24，实际 16。没有红字，线索就只有这一行。顺序也要紧，先算好再去读代码，不然读着读着，会觉得它说得也有道理。

### 四张票，留一张

十几行里藏着一个毛病，看得人眼花。先把数据变少，一次只留一张票，再运行：

| 只留 | 应该 | 实际 |
|---|---|---|
| `A12,45` | 4 | 4 |
| `C31,120` | 8 | 8 |
| `D05,10` | 4 | 0 |

停了十分钟，一分钱没收。这下好找多了，只有一行数据，每一步都能在心里跑一遍。

头两张票也在提醒一件事：有毛病的程序，照样算得对一部分。要是只拿它们来试，你会以为它是好的。挑例子，专挑靠边的，停了几分钟的，刚过一小时的，正好整点的。

### 从中间尝一口

程序有四步：读小票，换成小时，算钱，加起来。蛋糕要是能重来，你会在进烤箱之前尝一口面糊。这里也一样，不用从头看到尾，先看中间。小票还是只留 `D05,10`，把最后一行换成：

```js not-run
console.log(toHours(read(slips)));
```

它说：

```text
[ { car: 'D05', minutes: 10, hours: 0 } ]
```

分钟是对的，小时已经错了。读小票那一步没事，后面两步还没轮到，也没事。看了一眼，四步里只剩一步。

中间要是对的，就往后半段去找。每看一眼扔掉一半，十六步的程序，看四眼就剩一步。从头一行一行往下打印，也找得到，就是得有耐心。

再看那一步，`Math.round` 是四舍五入。10 分钟是 0.17 小时，被它舍成了 0。80 分钟是 1.33，被舍成了 1。45 分钟碰巧进到 1，所以一直没露馅。

### 在它变坏的地方修

有个省事的修法：最后总价不够，补上 8 块。今天的四张票就对了，明天来了第五张，又不对。

小时是在 `toHours` 里算坏的，就在那里改，`Math.round` 换成 `Math.ceil`，有零头就往上进。后面要是还有谁用到小时，也跟着对了。

一次只改一处，改完就跑。没用，就先退回去，再试下一个念头。同时改三处，结果对了，你也不知道该谢谁。

### 留个人在这儿看着

修好了，把刚才那张十分钟的票留下来，请它以后每次都算一遍：

```js
import assert from 'node:assert/strict';

const read = (text) => text.split('\n').map((line) => {
  const [car, minutes] = line.split(',');
  return { car, minutes: Number(minutes) };
});
const toHours = (cars) => cars.map((c) => ({ ...c, hours: Math.ceil(c.minutes / 60) }));
const toFee = (cars) => cars.map((c) => ({ ...c, fee: c.hours * 4 }));
const total = (cars) => cars.reduce((sum, c) => sum + c.fee, 0);
const pay = (slips) => total(toFee(toHours(read(slips))));

assert.equal(pay('D05,10'), 4);
assert.equal(pay('E09,60'), 4);
assert.equal(pay('E09,61'), 8);
console.log(pay('A12,45\nB07,80\nC31,120\nD05,10'));
```

打印出来：

```text
24
```

`assert.equal` 比左右两边，一样就不出声，不一样就停下来报错。把 `ceil` 改回 `round` 试试，它马上说：

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

0 !== 4
```

原来不吭声的毛病，这回有红字了。

右边那个数，要照着规矩自己算。从程序的输出里抄一个过来，它就永远点头。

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
