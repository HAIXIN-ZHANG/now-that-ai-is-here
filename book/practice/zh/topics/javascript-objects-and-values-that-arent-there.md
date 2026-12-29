---
name: 对象，和取不到值的时候
line: 老师还没定，页面就打不开了。
need: 会用数组和循环
time: 约 25 分钟
out: 一门课的完整记录，缺了老师也不崩
where: js-practice
checked: 2026-12-24
---
## 讲解

搬到新家，第一件拆出来的是烧水壶。挺好。第二件也是烧水壶。

两只壶长得一样，楼上的邻居正在找其中一只。你翻出搬家那天的记录，看见一行 `['K7', 4, 'Lee', 'upstairs']`。这个 4，是四公斤，还是四楼？

### 给每样东西贴上自己的名字

把记录改写一下。下面每段都能单独存进 `box.mjs`，用 `node box.mjs` 运行。

```js
const box = {
  code: 'K7',
  kg: 4,
  owner: { surname: 'Lee', floor: 'upstairs' }
};
console.log(box.kg, box.owner.surname);
box.kg = 5;
box.delivered = true;
console.log(box.code, box.kg, box.delivered);
```

打印出来：

```text
4 Lee
K7 5 true
```

这一对大括号圈起来的，就是一个对象（object）。里面一项一项叫属性，冒号前面是属性名，后面是值。`kg: 4` 写得很省事，省得你明年搬家再猜一次。`owner` 的值又是一个对象，可以把姓氏和住处收在一起。

读的时候从左往右。`box.owner` 先取出物主的那份记录，再往下走一步，`.surname` 拿到姓。两个点各走了一步，中间没有任何地方需要记住姓氏排第几。把 `kg` 那行挪到最下面，照样能取到 4，别忘了把逗号也安排好。

后面两个等号各管一件事。重称一次，改写原有的 `kg`。把壶送回去，添上原来没有的 `delivered`。从头到尾 `box` 都指着这一个对象，所以这里用 `const` 没有妨碍。

### 报错说的是姓，丢的却是整个人

另一只壶的箱子上没写物主。先只走一步。

```js
const box = { code: 'K8' };
console.log(box.owner);
```

打印出来：

```text
undefined
```

箱子在，上面没有 `owner` 这项。取出来是 `undefined`。你接着要是问 `box.owner.surname` 呢？把上一段最后一行换成 `console.log(box.owner.surname);`，试一次。程序会在第二个点号这里停下来。Node 报的 `TypeError` 里有一句 `Cannot read properties of undefined (reading 'surname')`。

读报错的时候，最容易盯着括号里的 `surname`，赶紧查姓氏拼对了没有。可它说的是，正要读姓氏的时候，手里这份东西居然是 `undefined`。把最后那个点和它后面的字暂时遮住，看看左边剩什么。刚才打印过，`box.owner` 已经没值了。

假如箱子上写了住处，单单没写姓，也会这样吗？

```js
const box = { code: 'K9', owner: { floor: 'upstairs' } };
console.log(box.owner.surname);
```

打印出来：

```text
undefined
```

这回第二个点左边有个对象，所以读得下去。它只是答不上姓什么。两只壶都不知道姓，程序能走到的地方却不同。

### 哪一层可以空着

要打印一张待认领清单。物主暂时不知道，允许先记箱号。物主知道了，姓氏也有可能没记。这两种都先印个问号。

```js
const boxes = [
  { code: 'K7', owner: { surname: 'Lee' } },
  { code: 'K8' },
  { code: 'K9', owner: { floor: 'upstairs' } }
];
for (const box of boxes) {
  console.log(box.code, box.owner?.surname ?? '?');
}
```

打印出来：

```text
K7 Lee
K8 ?
K9 ?
```

`?.` 叫可选链。读到 `owner`，发现它是 `null` 或 `undefined`，就在这里停下这条链，交回 `undefined`，不再往下问姓。拿到的是对象，就照常取属性。`??` 接在后面，左边没有值（`null` 或 `undefined`）才用问号。若有人填的是空字符串，纸上还会空着，得另想办法检查。

那干脆每一步都写 `?.` 好了？试着把 `owner` 拼成 `owenr`。整张清单全是问号，程序却客客气气地跑完了。连刚才已经送回楼上的那只壶，也重新等人认领。

这份清单里，每一项都该是个箱子，所以开头仍然用 `box.owner`。哪天连箱子都没有，最好让人早点发现。

## 主题 · 对象，和取不到值的时候

### 开始前问

1. 一门课要记哪几样？先说说看。

### 起始代码

请对方用 VS Code 打开用户文件夹里的 `js-practice`：没有就新建，有就先用 `ls` 看一眼里面，再接着用。跟着报名页做的，这些小文件不要放进 `course-signup`，也不用接到网页上；网页要用的，“DOM 是什么，怎么找到和修改元素”那个主题里会另外写。

照下面建好文件：

`course.mjs`：

```js
const course = { id: 1, name: '英语', seats: 10 };
console.log(course.name);
```

运行：`node course.mjs`

### 跳过小题

1. （第 1 步）怎么取对象里的课名？怎么改名额？
2. （第 2 步）`Cannot read properties of undefined (reading 'name')` 在说什么？
3. （第 3 步）`?.` 和 `??` 各做什么？

### 学完能做到

- 用对象表示一件有好几个特点的东西。
- 读懂“从 undefined 上取值”的报错，知道往哪找。

### 不讲

class、原型、`this`。

### 依据

[MDN：使用对象](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Working_with_objects)、[MDN：可选链 ?.](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Optional_chaining)、[MDN：空值合并 ??](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 给这门课加上老师 `{ name: '王老师' }`，打印老师的名字，再把名额改成 8 | 看到“王老师”，再打印整门课，名额是 8 |
| 2 | 再写一门没有老师的课，先打印 `course2.teacher`，再打印 `course2.teacher.name` | 见过 `undefined`，也见过那个 `TypeError`，说得出是哪个点号出的事 |
| 3 | 没有老师时，打印“老师待定” | 两门课都能打印，一门是“王老师”，一门是“老师待定” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：对象（object）把一件东西的几个特点放在一起，每个特点有名字。
- 提示：① `teacher: { name: '王老师' }`，和前一项用逗号隔开。 ② 一层一层取：`course.teacher.name`。 ③ 改：`course.seats = 8`。
- 过关前问：为什么不用数组 `[1, '英语', 10]` 存一门课？
- 参考答案：要记住第几个是什么，换了顺序就错。对象有名字，看得懂。

**第 2 步**
- 先讲：先猜这两行各会怎样，再运行。
- 必讲：取一个没有的特点，得到 `undefined`；再从 `undefined` 往下取，就报错。
- 提示：① 第一行不会报错。 ② 报错里的 `reading 'name'`，说的是它正要取什么。 ③ 所以出问题的是它前面那个。
- 过关前问：看到 `reading 'seats'`，你先去查什么？
- 参考答案：查点 `.seats` 前面的那个变量，为什么是空的。

**第 3 步**
- 先讲：有些东西本来就可能没有，那就提前想好没有时怎么办。
- 必讲：`?.` 只用在真的可能没有的地方。到处都加，会把真的错误藏起来。
- 提示：① `course2.teacher?.name` 会得到什么？ ② `??` 后面写后备的话。 ③ `course.teacher?.name ?? '老师待定'`
- 过关前问：课名也要写成 `course.name ?? '未命名'` 吗？
- 参考答案：不一定。课名本来就该有，没有就说明数据坏了，该早点发现。

### 跳过小题的答案（只给 AI 看）

1. `course.name`；`course.seats = 8`。
2. 点号前面那个东西是 `undefined`，从它身上取不到 `name`。
3. `?.` 前面没有就停下，给 `undefined`；`??` 在没有时换上后备的值。

### 常见错误（只给 AI 看）

- 两项之间漏了逗号，会看到 `Unexpected identifier`。
- 特点的名字拼错了，不会报错，只会得到 `undefined`。

### 讲清楚

1. 英文试一句：What does "Cannot read properties of undefined" mean?

答案要点（只给 AI 看）：

1. The thing before the dot is undefined, so I check where that value should have come from.

### 下一个主题

函数：参数和返回值。
