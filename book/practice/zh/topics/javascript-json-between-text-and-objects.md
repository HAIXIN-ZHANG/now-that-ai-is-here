---
name: JSON：文字和对象互相转换
line: 程序之间传来传去的，其实是一段文字。
need: 会用对象和数组，会接住错误
time: 约 25 分钟
out: 一段存得进去、也读得回来的课程数据
checked: 2026-12-24
---
## 讲解

两位老朋友，一个住哈尔滨，一个住昆明，寄信下棋，下了两年。

棋盘从来没有寄过。信纸上只有一行字：炮二平五。那边照着，在自己的棋盘上挪一步，想两天，回一行字：马8进7。

程序之间也是这么来往的。对象是棋盘，待在各自的内存里，搬不走。走在路上的，只能是字。

### 把棋盘写成字

这几段都可以单独存进 `chess.mjs`，用 `node chess.mjs` 跑：

```js
const board = { move: '炮二平五', step: 1 };
const letter = JSON.stringify(board);
console.log(letter);
console.log(typeof letter);
```

打印出来：

```text
{"move":"炮二平五","step":1}
string
```

`letter` 长得很像对象，可它是一段文字，和“你好”是一类东西。它遵守的那套写法，叫 JSON。

起头两个字母是 JavaScript 的意思，因为样子是从那儿来的。现在谁都用它，Python、Java、手机里的 App，都读得懂。存进文件，存进 `localStorage`，寄给服务器，都得先变成这样。

### 照着字，再摆一盘

```js
const letter = '{"move":"马8进7","step":2}';
const board = JSON.parse(letter);
console.log(board.move);
console.log(board.step + 1);
```

打印出来：

```text
马8进7
3
```

`JSON.parse` 读一遍字，照着摆出一个真的对象来。这才能用点号去取，`step` 也重新成了数字，加一是 3，不是 21。

看见一段东西，不确定是哪一种，就打印 `typeof`。是 `string`，还没摆；是 `object`，摆好了。

### 写错一笔，整封信都读不了

棋谱有棋谱的规矩，JSON 的比 JavaScript 还严。名字和文字，都要用双引号；最后一项后面，不能多一个逗号；也不能写注释。

它不会挑读得懂的先读。有一处不对，整段都不认。三封坏掉的信，看看它怎么说：

```js
const letters = [
  '{"move":"车一平二","step"',
  '<html>找不到这一页</html>',
  '',
];
for (const letter of letters) {
  try {
    JSON.parse(letter);
  } catch (error) {
    console.log(error.message);
  }
}
```

打印出来：

```text
Expected ':' after property name in JSON at position 21 (line 1 column 22)
Unexpected token '<', "<html>找不到这一页</html>" is not valid JSON
Unexpected end of JSON input
```

第一封寄到一半断了，`position` 说的是读到第几个字读不下去。第二封根本不是棋谱，是一张网页，多半是服务器那边报错，回了一页说明。第三封是个空信封。

都不是你写错的，可你的程序会因此停下。所以凡是外面来的字，文件里的，网上的，别人粘贴的，读的时候都放进 `try`，读不了就说读不了。自己刚用 `stringify` 写出来的，倒不用这么小心。

### 有些东西，写不成字

棋谱上没法写“他落子之前叹了口气”。JSON 也一样，它只认六种东西：文字、数字、真假、`null`、数组、对象。别的放进去，它不声张：

```js
const board = {
  wait: NaN,
  taken: new Map([['炮', 2]]),
  seen: new Set(['车']),
};
console.log(JSON.stringify(board));
```

打印出来：

```text
{"wait":null,"taken":{},"seen":{}}
```

`NaN` 成了 `null`。`Map` 和 `Set` 里明明装着东西，寄出去成了两个空盒子。没有一句报错。那边打开信，只会觉得你什么也没吃掉。

还有几样会不见，或者变样，比如日期。练习里先猜，再试。

要寄 `Map`，先自己换成它认得的：`Object.fromEntries(taken)`。要寄 `Set`，`[...seen]`。

### 只写该寄的

`stringify` 很老实，对象里有什么写什么。拿一整个用户去寄，密码、住址也都在信里。先挑，再写：

```js
const user = { name: '阿禾', city: '昆明', pin: '0000' };
const { name, city } = user;
console.log(JSON.stringify({ name, city }, null, 2));
```

打印出来：

```text
{
  "name": "阿禾",
  "city": "昆明"
}
```

后面那个 `2`，是每层往里缩两格，给人看的时候用。寄给程序不用加，它不嫌挤。

### 摆不出来的时候

| 看到的 | 多半是 |
|---|---|
| `"[object Object]" is not valid JSON` | 已经是对象了，又 `parse` 了一遍；或者存的时候忘了 `stringify`。 |
| `localStorage` 里躺着 `[object Object]` | 就是上面说的后一种。里面的内容已经没了，得重新存。 |
| 取什么都是 `undefined`，又不报错 | 手里还是一段字，忘了 `parse`。 |
| `Converting circular structure to JSON` | 对象里有一格又指回它自己，写不完。只挑要的几样去写。 |
| 每个引号前面都有一条反斜杠 | 写了两遍。把一段 JSON 又当成文字 `stringify` 了一次。 |

## 主题 · JSON：文字和对象互相转换

### 开始前问

1. 见过一大段有大括号和双引号的文字吗？在哪里见的？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`json.mjs`：

```js
const course = { name: '英语', seats: 10 };
const text = JSON.stringify(course);
console.log(text);
```

运行：`node json.mjs`

### 跳过小题

1. （第 1 步）JSON 是对象，还是文字？
2. （第 2 步）JSON 里能用单引号，或者最后多一个逗号吗？
3. （第 3 步）值是 `undefined` 的那一项，转成 JSON 以后还在吗？

### 学完能做到

- 在对象和 JSON 之间来回转。
- 收到坏的 JSON 时，程序不崩。

### 不讲

自定义转换、很大的文件。

### 依据

[MDN：JSON](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/JSON)、[MDN：JSON.parse](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打印 `typeof text` 和 `text.name`；再把它变回对象，取出课名 | 看到 `string`、`undefined`，最后看到“英语” |
| 2 | 把 `{ 'name': '英语', }` 这段当成 JSON 去读，看报错，再接住它 | 接住以后打印“这段数据读不了”，程序继续；还说得出它错在哪两处 |
| 3 | 先猜再试：对象里放 `undefined`、一个函数、一个 `new Date()`，转过去再转回来，各变成什么 | 说得出哪两样不见了，哪样变成了文字 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：要存进文件、发给别的程序，就得先变成文字。JSON 是大家说好的一种写法。
- 必讲：`JSON.stringify` 变成文字，`JSON.parse` 变回来。
- 提示：① 先看 `typeof`，它是对象还是文字？ ② `const back = JSON.parse(text);` ③ 从 `back` 上取课名。
- 过关前问：`back` 和 `course` 是同一个对象吗？
- 参考答案：不是，是照着文字新做的一个，改它不影响原来的。

**第 2 步**
- 先讲：JSON 比 JavaScript 的写法更严格。
- 必讲：名字和文字都要用双引号，最后一项后面没有逗号。
- 提示：① 外面用反引号包起来：`` JSON.parse(`{ 'name': '英语', }`) ``。 ② 找报错里的 `position`，它说的是第几个字。 ③ 放进 `try…catch`。
- 过关前问：别人发来的 JSON，为什么要防着它坏？
- 参考答案：不是自己写的，可能断了一半，也可能根本是一张报错的网页。

**第 3 步**
- 先讲：JSON 只认文字、数字、真假、`null`、数组和对象。
- 必讲：日期会变成文字，读回来以后不会自动变回日期。
- 提示：① 一次放一样，看得更清楚。 ② 比较转之前和转之后有几项。 ③ 对读回来的日期用 `typeof`。
- 过关前问：名额“还没定”，想传给别人，该写 `undefined` 还是 `null`？
- 参考答案：`null`，它会留下来，对方看得出是“没有”。

### 跳过小题的答案（只给 AI 看）

1. 文字。它长得像对象，要转换以后才能取里面的东西。
2. 都不能，`JSON.parse` 会报错。
3. 不在，会被丢掉。

### 常见错误（只给 AI 看）

- 已经是对象了，又 `JSON.parse` 一次，会看到 `"[object Object]" is not valid JSON`。
- 把密码也一起转成 JSON 发出去了。发之前只挑需要的几样。

### 讲清楚

1. 英文试一句：What is JSON?

答案要点（只给 AI 看）：

1. It is a text format for data. Programs turn objects into JSON to store or send them, and parse it to get objects back.
