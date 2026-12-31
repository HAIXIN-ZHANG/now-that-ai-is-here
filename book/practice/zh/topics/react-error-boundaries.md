---
name: 错误边界
line: 一门课少了老师的名字，整页都白了。
need: 会写组件，会用 children 和 key
time: 约 30 分钟
out: 坏了一张卡片，别的还照常能用的一页
where: react-signup
checked: 2026-12-25
---
## 讲解

电热水壶、烤箱、电饭锅，一起开。

啪。

厨房黑了。客厅的灯还亮着，电视里的人还在说话，冰箱在另一路上，也没停。

墙上的配电箱里，一排开关，掉下来一个，写着“厨房”。

### 没有配电箱的房子

React 的页面，默认是整间屋子接在一根线上。一个组件在画的时候抛出错误，又没有人接着，React 就把整个页面都拿掉，只剩一片白。好好的客厅，也跟着黑了。

它是故意的。画到一半坏掉的东西，它不知道哪些还能信，宁可什么都不给你看。

想让坏掉的只是厨房，就得自己装开关。这种开关叫错误边界（error boundary）：

```jsx
import { Component, useState } from 'react';

class Breaker extends Component {
  state = { off: false };

  static getDerivedStateFromError() {
    return { off: true };
  }

  render() {
    if (!this.state.off) return this.props.children;
    return (
      <p>
        {this.props.room}跳闸了
        <button onClick={() => this.setState({ off: false })}>
          推上去
        </button>
      </p>
    );
  }
}

function Room({ name }) {
  const [plugs, setPlugs] = useState(0);
  if (plugs > 2) throw new Error(`${name}插太多了`);
  return (
    <p>
      {name}，插着 {plugs} 样
      <button onClick={() => setPlugs(plugs + 1)}>再插一样</button>
    </p>
  );
}

export default function House() {
  return (
    <main>
      <Breaker room="厨房"><Room name="厨房" /></Breaker>
      <Breaker room="客厅"><Room name="客厅" /></Breaker>
    </main>
  );
}
```

在 `react-signup` 里存成 `src/House.jsx`，`main.jsx` 的 `./App.jsx` 换成它，看完换回来。没有项目的先读，练习开头会建。

先给客厅插一样。再给厨房连插三样，第三下，厨房那一行变成“厨房跳闸了”，客厅照旧，还插着 1 样。Console 里会有红字，那是真的出了错，React 照样记给你看。

### 这个写法有点老

`class`、`extends`、`this`，和平时写的组件不一样。React 接错误的本事，到现在还只开给类组件，所以一个项目里总会有这么一个，写好以后就不大动它。认两处就行：

- `getDerivedStateFromError`：底下出错了，React 来叫它，它说“那就把状态改成跳闸”。
- `render`：没跳闸，照常把里面的东西摆出来；跳了，摆别的。

不想自己写，也有现成的包，叫 `react-error-boundary`，做的是同一件事。

### 推上去，不等于修好了

按一下“推上去”，厨房回来了，插着 0 样。

跳闸的时候，坏掉的那个 `Room` 已经被拿走了，推上去是换一个新的，从头开始。要是出错的原因还在，比如服务器给的数据就是坏的，推上去，马上又掉下来。

所以给人一颗“再试一次”，得看是哪种错。一时的，有用。数据坏了的，按一百下也一样。

### 装在哪里

装几个，没有定数，照着房间来想。这一块坏了，别的还有用吗？有用，就给它单独装一个。旁边的推荐列表坏了，不该连累正在填的单子。单子要是少了一半，倒不如整张都说“暂时填不了”。

### 它看不见的地方

配电箱只管画的时候出的错。它自己坏了，也管不了自己，那要靠再上面的一个。

那么，页面早就画好了，人按下一颗按钮，这时候才出的错，算不算“画的时候”？开关会不会掉下来？练习第三步，去按一下。

## 主题 · 错误边界

### 开始前问

1. 打开一个网站，整页是白的，你会等，还是走？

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

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。

```jsx
const courses = [
  { id: 'c1', name: '英语', teacher: { name: '阿May' } },
  { id: 'c2', name: '数学', teacher: null },
  { id: 'c3', name: '物理', teacher: { name: '小周' } },
];

function CourseCard({ course }) {
  function signUp() {
    throw new Error('报名的时候坏了');
  }

  return (
    <section>
      <h2>{course.name}</h2>
      <p>老师：{course.teacher.name}</p>
      <button onClick={signUp}>报名</button>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>课程报名</h1>
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </main>
  );
}
```

再新建 `src/ErrorBoundary.jsx`，照抄，第 2 步才用。它是一个类组件，写法和平时不同，看得懂大概就行：

```jsx
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.log('记下来：', error.message);
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}
```

### 跳过小题

1. （第 1 步）一个小组件在画的时候出错，没人接住，页面会怎样？
2. （第 2 步）边界包得大一点好，还是小一点好？
3. （第 3 步）点击函数里出的错，边界接得住吗？

### 学完能做到

- 用错误边界把坏掉的范围缩小。
- 说得出哪几种错它接不住，要自己接。

### 不讲

把错误送到监控服务、`Suspense`。

### 依据

[React：用错误边界接住错误](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开页面，从 Console 找出是哪个组件、哪一项坏了，先不修 | 说得出是 `CourseCard`，数学的 `teacher` 是 `null` |
| 2 | 用 `ErrorBoundary` 包住每张卡片，坏了就显示“这门课暂时显示不了” | 英语和物理照常，只有数学那里是提示 |
| 3 | 点英语的“报名”，看边界有没有接住；自己接住它，在卡片里说一声 | 改之后页面上看得到“报名的时候坏了”，卡片还在 |
| 4 | 把数学课真正的问题修好：没有老师时显示“老师待定”，改好后刷新页面 | 三张卡片都正常，边界还留着 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：页面是空的，去看 Console。
- 必讲：画的时候出错，又没人接，React 会把整页拿掉。它觉得显示错的东西，比什么都不显示更糟，比如把钱转给了错的人。
- 提示：① 红字里说读谁的什么？ ② 下面还有一句说出了组件的名字。 ③ 三门课里，谁的老师不一样？
- 过关前问：为什么另外两张好的也没了？
- 参考答案：错误一路往上传，直到最顶上都没人接，就整个拿掉了。

**第 2 步**
- 先讲：错误边界像保险丝，坏的那一路断开，别的灯还亮着。
- 必讲：它接住下面的组件画的时候出的错，换成 `fallback` 显示。目前要写成类组件，也有人用现成的包 `react-error-boundary`。
- 提示：① 包在 `map` 里面，每张一个。 ② `key` 要写在最外面那层，也就是边界上。 ③ `fallback={<p>…</p>}`。
- 过关前问：只在最外面包一个，行不行？
- 参考答案：比没有好，不会全白，但坏一张还是全都看不到。通常最外面一个，重要的几块再各包一个。

**第 3 步**
- 先讲：先点，看页面和 Console。
- 必讲：边界只管画的时候。点击里的错、等一会儿才发生的错，它都接不住，页面还在，但人不知道没报上。要自己 `try … catch`，再用状态显示出来。
- 提示：① 页面有没有变？Console 有没有红字？ ② 在 `signUp` 里包一层。 ③ `catch` 里存下要说的话，在卡片里显示。
- 过关前问：为什么点击里出错，页面不用整个拿掉？
- 参考答案：页面早就画好了，点击出错，不影响已经画出来的东西。

**第 4 步**
- 先讲：边界是兜底，不是修好了。
- 必讲：没有老师是正常的情况，应该当成一种样子来写，不该靠出错来处理。
- 提示：① 先看有没有老师。 ② `course.teacher ? … : …`，或者 `course.teacher?.name ?? '老师待定'`。 ③ 边界不要删。
- 过关前问：修好以后，边界还有什么用？
- 参考答案：下次是另一个你没想到的错。

### 跳过小题的答案（只给 AI 看）

1. 整页都没了。
2. 看情况，最外面一个，重要的几块各一个。
3. 接不住。

### 常见错误（只给 AI 看）

- 接住了就当没事，不记下来，错一直在，没人知道。
- 提示里写一串英文的错误原文给用户看。
- 每个小组件都包一层，代码里全是边界。

### 讲清楚

1. 给不写代码的人讲：为什么一个小错会让整页变白，你做了什么？
2. 英文试一句：What doesn't an error boundary catch?

答案要点（只给 AI 看）：

1. 电路里一处短路，没有分开的保险丝，全屋都停电。我给每一块装了自己的保险丝。
2. Errors in event handlers, in async code like timers, and during server rendering. I handle those with try/catch and show a message.

### 下一个主题

用 TypeScript 写组件。
