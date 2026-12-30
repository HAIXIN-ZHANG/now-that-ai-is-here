---
name: 引用和复制：为什么改一个，两个都变
line: 只改了草稿，正式的那份也变了。
need: 会用对象和数组
time: 约 30 分钟
out: 一个不会弄坏别人数据的函数
checked: 2026-12-24
---
## 讲解

你写好年夜饭的菜单，发给弟弟，请他看看。他回：“我先删两个，按自己的口味改改哈。”

过了一会儿，你打开自己那份，八个菜变成了六个。

你以为发过去的是一份文件。你发的是一个链接。

### 等号也是在发链接

想跟着试，就把代码存成 `menu.mjs`，敲 `node menu.mjs`。每一段都能单独跑，换一段，先把旧的清掉。

```js
const mine = { soup: '鸡汤', dishes: 8 };
const his = mine;
his.dishes = 6;
console.log(mine.dishes);
console.log(his === mine);
```

打印出来：

```text
6
true
```

大括号里的那份菜单，内存里只有一份。变量 `mine` 装的不是菜单本身，是“去哪儿找它”，这叫引用（reference）。`const his = mine` 抄过去的，也只是这个地址。

所以“改一个，两个都变”，说得不太准。从头到尾就没有两个，只是同一份菜单有了两个名字。

`===` 拿来比对象的时候，问的也是这个：是不是同一份。两份菜单写得一字不差，照样是两份：

```js
const a = { soup: '鸡汤', dishes: 8 };
const b = { soup: '鸡汤', dishes: 8 };
console.log(a === b);
```

打印出来：

```text
false
```

数组和对象一样，都是给地址。数字和文字不一样，给的就是那样东西本身，各拿各的。

### 函数拿到的，也是原件

想给老人备一份清淡的，写一个函数，把菜单交进去，换掉主菜：

```js
function lighter(menu) {
  menu.main = '白灼豆腐';
  return menu;
}

const mine = { main: '红烧鱼', rice: 4 };
const his = lighter(mine);
console.log(his.main, mine.main);
```

打印出来：

```text
白灼豆腐 白灼豆腐
```

看最后那行代码，`lighter(mine)` 像是在说“照着我的，给我一份清淡的”。它做的却是把你的鱼划掉了。没有报错，函数也确实交回了一份清淡的菜单。等到年三十晚上，一家人围着一盘豆腐，你才知道。

函数里面叫它 `menu`，外面叫它 `mine`，又是两个名字，一份东西。这种错难查，就难在动手的那行离出事的地方很远，中间可能隔着五个文件。

### 真要两份，得自己抄

在线文档有个按钮，叫“建立副本”。JavaScript 里是三个点，叫展开（spread）：

```js
function lighter(menu) {
  return { ...menu, main: '白灼豆腐' };
}

const mine = { main: '红烧鱼', rice: 4 };
const his = lighter(mine);
console.log(his.main, mine.main);
console.log(his === mine);
```

打印出来：

```text
白灼豆腐 红烧鱼
false
```

外面那对大括号新建了一个对象，`...menu` 把原来的每一项搬进去，后面写的 `main` 再盖掉搬来的那一个。原来那份谁也没碰。

数组也这么抄，`[...list]` 是新的一份，`[...list, '再加一样']` 是新的一份外加一项。

### 副本里面，还夹着链接

```js
const mine = {
  soup: '鸡汤',
  cold: ['皮蛋', '木耳'],
};
const his = { ...mine };
his.soup = '菌菇汤';
his.cold.pop();
console.log(mine);
```

打印出来：

```text
{ soup: '鸡汤', cold: [ '皮蛋' ] }
```

鸡汤还是鸡汤，木耳没了。

三个点只管最外面一层。`soup` 是一段文字，抄过来就是自己的。`cold` 那一格里装的本来就是一个地址，抄过来的还是那个地址，于是两份菜单共用一张凉菜单。就像文档另存了一份，里面贴的那张表格却还是联网的。

规矩是这样：要动哪一层，就从最外面一直抄到那一层。`filter` 会给一个新数组，正好用在这里：

```js
const mine = {
  soup: '鸡汤',
  cold: ['皮蛋', '木耳'],
};
const his = {
  ...mine,
  cold: mine.cold.filter((x) => x !== '木耳'),
};
console.log(his.cold, mine.cold);
```

打印出来：

```text
[ '皮蛋' ] [ '皮蛋', '木耳' ]
```

没打算动的那些层，继续共用，一点关系也没有。也有一把抄到底的办法，`structuredClone(mine)`，每一层都是新的；里面要是夹着函数，它会报错。

### 哪些动作是在原件上改

有的数组方法当场就改，有的给你一份新的，光看名字分不出来：

| 在原件上动手 | 给一份新的 |
|---|---|
| `push`、`pop`、`splice` | `[...list, x]`、`filter`、`slice` |
| `sort`、`reverse` | `toSorted`、`toReversed` |
| `menu.dishes = 6` | `{ ...menu, dishes: 6 }` |

最容易上当的是 `sort`。它既改了原件，又把原件交回给你，写成 `const sorted = list.sort()`，看着像得了一份排好的，回头一看，原来那份的次序也没了。

`const` 帮不上忙。它只保证 `mine` 这个名字不会改去指别的菜单，菜单里面的字，照样谁都能改。

碰上一份数据莫名其妙地变了，先别盯着它显示错的那一行。去找还有谁拿着同一个链接。

## 主题 · 引用和复制：为什么改一个，两个都变

### 开始前问

1. 把一个对象交给函数，函数改了它，外面的会变吗？先猜。

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`copy.mjs`：

```js
const course = { name: '英语', seats: 10, signed: ['小林'] };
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
