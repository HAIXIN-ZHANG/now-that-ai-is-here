---
name: 渲染列表和 key
line: 给英语课写的备注，自己跑到编程课那里去了。
need: 会用数组的 map，会用 props
time: 约 30 分钟
out: 一个加了新课也不会把备注弄乱的列表
where: react-signup
checked: 2026-12-25
---
## 讲解

干洗店里挂着一圈衣服，七八件黑大衣，看着一模一样。

你把纸条递过去，店员看一眼，按下按钮，架子转起来，衣服一件件从你面前过。停下，取下来的就是你那件。领口别着个小布条，号码和你手里的一样。

没有人记它挂在第几个。架子一转，第几个早就乱了。

### 一份名单，一排衣服

```jsx
const rack = [
  { no: 'A17', what: '黑大衣' },
  { no: 'A18', what: '黑大衣' },
  { no: 'B02', what: '羊毛毯' },
];

export default function Shop() {
  return (
    <ul>
      {rack.map((item) => (
        <li key={item.no}>{item.what}</li>
      ))}
    </ul>
  );
}
```

`rack` 是三条数据，页面上是三行。`map` 一条一条拿起来，每条换成一个 `<li>`，换完是一个装着三块界面的数组。React 见到数组，就挨个摆出来。

往 `rack` 里再添一条，页面就多一行，画的那几行代码不用动。

存成 `src/Rack.jsx`，`main.jsx` 里的 `./App.jsx` 换成 `./Rack.jsx`，就能看到，看完换回来。用的是练习里的 `react-signup`，还没有的可以先读。

### 那张布条，是给 React 看的

`key={item.no}` 不会出现在页面上，“检查”里也找不到。它只有一个用处。

假设 A17 取走了，名单从三条变成两条。React 手里有新旧两份，要弄清楚架子上该动哪几件。它按布条对：A18，新名单里还有，不动；B02，还有，不动；A17 不见了，取下来。三件衣服，只碰了一件。

要是没有布条呢？两件都叫“黑大衣”，光看样子，分不出走的是哪一件。它只好按第几个来对。衣架前头又挂上一件，你写的备注还跟着哪一件？

没有布条，页面照样出得来，Console 会提醒：

```text
Each child in a list should have a unique "key" prop.
```

### 布条上写什么

- **写数据自己的编号。** 订单号、用户编号、网址，它跟着这一条走，换了位置也还是它。
- **同一个架子上不重样。** 隔壁店里也有一件 A17，没关系，那是另一个数组。
- **别上就不再换。** 衣服进门的时候写好，别等到取的时候才写。

数据里没有编号怎么办？在它**产生**的那一刻给一个，比如用户点了“添加”，就用浏览器自带的 `crypto.randomUUID()` 生成一串，存进这一条里。

布条别在最外面那层，也就是 `map` 直接交出来的那个标签上。别在里层的扣子上，架子转的时候看不到。

### 别的几件小事

`map` 前面还可以接 `filter`，先挑再画，原来的名单不受影响。

要按价钱排，记得 `sort` 会动原来那份。用 `toSorted`，它给一份新的。

名单可能是空的，这时页面上就一片空白，看的人会以为坏了。先看一眼 `rack.length === 0`，是的话，放一句“今天没有要取的衣服”。

### 架子空着

| 看到的 | 多半是 |
|---|---|
| 一行也没有，也不报错 | 箭头函数用了大括号，却没写 `return`。每一条都换成了 `undefined`。 |
| `rack.map is not a function` | 来的不是数组。打印出来看看，可能数组还包在里面一层，比如 `rack.items`。 |
| `Cannot read properties of undefined (reading 'map')` | 数据还没到，或者名字拼错了。 |
| `Encountered two children with the same key` | 两条数据的编号一样。先查数据是不是重复添了一次。 |

## 主题 · 渲染列表和 key

### 开始前问

1. 数组的 `map` 做什么？给它三个，还你几个？

### 起始代码

这一组共用一个项目 `react-signup`，它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

终端说 `File exists`，是这里已经有一个 `react-signup`。后面的命令都没跑，里面的文件没动。用 `ls react-signup` 看有什么：是上次练的，就用 VS Code 打开它接着用；不是，就换个新名字，把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。`useState` 后面才讲，这次先当它是一个会让页面更新的名单，照抄就行：

```jsx
import { useState } from 'react';

const start = [
  { id: 'c1', name: '英语', left: 3 },
  { id: 'c2', name: '数学', left: 0 },
  { id: 'c3', name: '物理', left: 5 },
];

export default function App() {
  const [courses, setCourses] = useState(start);

  function addFirst() {
    setCourses([{ id: 'c4', name: '编程', left: 8 }, ...courses]);
  }

  return (
    <main>
      <button onClick={addFirst}>在最前面加一门编程课</button>
      <ul>
        <li>英语，还剩 3 位</li>
      </ul>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）怎么把一个数组变成一排 `<li>`？
2. （第 2 步）`key` 用数组的序号，什么时候会出事？
3. （第 3 步）`key` 应该从哪里来？

### 学完能做到

- 用 `map` 把数据变成列表。
- 说得出 `key` 是给谁看的，为什么要稳定。

### 不讲

几千行的长列表、拖动排序。

### 依据

[React：渲染列表](https://react.dev/learn/rendering-lists)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `courses` 画出全部三门课，每行后面加一个 `<input placeholder="备注" />` | 三行都来自数据；看到 Console 里关于 `key` 的警告 |
| 2 | 用序号当 `key`，警告没了；给英语课写上备注，再点“加一门编程课” | 亲眼看到备注跑到了编程那一行，说得出为什么 |
| 3 | 换成课程自己的 `id`，刷新页面，写上备注，再加一次编程课 | 备注还在英语那一行，Console 没有警告 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：给 React 一个装着 JSX 的数组，它就一个个画出来。`map` 正好把一门课变成一行。
- 必讲：写法是 `{courses.map((course) => (<li>…</li>))}`。用了圆括号就自动返回，用了大括号就要自己写 `return`。
- 提示：① 外面是 `<ul>`，里面是大括号。 ② 每一行里用 `course.name`。 ③ 列表是空的，先查有没有返回。
- 过关前问：只想显示有名额的课，在哪里加一步？
- 参考答案：`map` 之前先 `filter`。

**第 2 步**
- 先讲：请他先照网上常见的办法写：`map((course, index) => <li key={index}>`。
- 必讲：`key` 是给 React 认人用的名牌。名单变了，它靠名牌判断谁是谁。用序号，新来的编程课拿到 0 号，React 就以为它是原来的英语课，输入框和里面的字都留给了它。
- 提示：① 加之前，英语课是几号？ ② 加之后，0 号是谁？ ③ React 只认号，不认名字。
- 过关前问：警告都没了，问题还在，说明什么？
- 参考答案：警告只查有没有 `key`，不查 `key` 对不对。

**第 3 步**
- 先讲：名牌要跟着人走，不跟着座位走。
- 必讲：用数据自带的 `id`。同一个列表里不能重复，也不能每次都变。
- 提示：① `key={course.id}`。 ② 写在 `map` 直接返回的那一层。 ③ 刷新页面，重做一遍，编程课只加一次。加两次就有两个 `c4`，又会冒出新的警告。
- 过关前问：用 `key={Math.random()}` 行吗？
- 参考答案：不行。每次都是新名牌，React 会全部拆掉重做，写的字没了，也慢。

### 跳过小题的答案（只给 AI 看）

1. 用 `map`，每一项返回一个 `<li>`。
2. 名单会加在中间、删除或重新排序，而且每一行里有自己的东西时。
3. 数据自带的、不会变的编号。

### 常见错误（只给 AI 看）

- `key` 写在里面的元素上，外面那层没写。
- 在组件里想读 `props.key`，读不到。要用就另外传一个 `id`。
- 数据没有编号，就在画的时候现生成。应该在数据产生的时候就给它。

### 讲清楚

1. 用名牌或号码牌打比方，讲讲 `key`。
2. 英文试一句：Why is the array index a bad key?

答案要点（只给 AI 看）：

1. 按座位发号，有人插队，号就给错了人。按人发名牌，坐哪里都认得。
2. If items are added, removed or sorted, the index points to a different item. Then React mixes up their state.

### 下一个主题

组件要保持纯粹。
