---
name: 保留和重置状态
line: 写给英语老师的话，出现在数学老师那里。
need: 会用 key，知道状态放在哪
time: 约 30 分钟
out: 一个不会发错人、收起来也不会丢的留言框
where: react-signup
checked: 2026-12-25
---
## 讲解

推开三号会议室的门，白板上写着“第三季度一定要”，后面没有了。

上一拨人散了会，椅子推回去了，灯也关了，板子没擦。你们是来商量团建的。

React 里的组件，也有板子没擦的时候，也有不该擦却擦了的时候。

### 它认的是哪间屋子

组件的状态，不是装在你写的那行 `<Board />` 里，是 React 替它收着的。下一次画页面，React 拿新旧两份来对：**同一个位置上，还是同一种组件，就当是原来那个**，状态接着用。换了一种，就把旧的整个拆掉，从头搭一个新的。

一间一间地看：

```jsx
import { useState } from 'react';

function Board() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={(event) => setText(event.target.value)}
    />
  );
}

export default function Office() {
  const [big, setBig] = useState(false);

  return (
    <main>
      <button onClick={() => setBig(!big)}>换一间</button>
      {big
        ? <section><Board /></section>
        : <div><Board /></div>}
    </main>
  );
}
```

在板子上写几个字，按“换一间”，字没了。再换回来，还是没了。

两边都是 `<Board />`，可一个住在 `<section>` 里，一个住在 `<div>` 里。React 从外往里对，对到 `<div>` 变成了 `<section>`，屋子不同，里面的不用再看，整间拆掉。

想看就存成 `react-signup` 的 `src/Office.jsx`，`main.jsx` 里的 `./App.jsx` 换成 `./Office.jsx`，看完换回来。项目没建过的，练习开头会建。

### 只刷了墙，板子还在

换成只改样子，不换屋子：

```jsx
export default function Office() {
  const [big, setBig] = useState(false);

  return (
    <main>
      <button onClick={() => setBig(!big)}>换一间</button>
      <div style={{ padding: big ? 40 : 8 }}>
        <Board />
      </div>
    </main>
  );
}
```

用它换掉上面那个 `Office`，再写几个字，再按，屋子宽了，字还在。`<div>` 还是那个 `<div>`，变的只是 `padding`。

所以两种样子差得不多的时候，别写成两大块再用问号挑，写一块，把不同的地方挑着变。

### 空椅子也占着位置

那要是在 `Board` 前面，多出一行时有时无的提示呢？

```jsx
<main>
  {big && <p>这间有投影仪</p>}
  <Board />
</main>
```

提示出现，提示消失，板子上的字都在。`big` 是 `false` 的时候，那儿什么也没画，可它还占着第一把椅子，`Board` 一直坐在第二把上。

位置是按写在代码里的先后数的，不是按屏幕上看见的数。

### 该擦的时候

反过来的麻烦更常见。同一间屋子，同一块板子，换了一拨人进来，上一拨的字还在，因为 React 觉得什么都没换，只是换了几个 props。

想让它知道“这是另一拨人了”，得给它一张名牌。这张名牌你在列表里见过，练习第二步把它挂到一个不是列表的地方去。

### 进门前看一眼

所以写到“这一块要换”的时候，心里可以过一遍：换了以后，这个位置上还是同一种组件吗？

还是，字就留着。不是，字就没了。想要的和这个相反，就动手：该留的，把字搬到外面，放在一个不会被拿掉的组件里；该擦的，给它名牌。

有一种情形会把人弄糊涂，每打一个字，光标就跳出来，好像有人在你写字的时候不停地换白板。练习最后一步放了一个这样的，去看看是谁在换。

## 主题 · 保留和重置状态

### 开始前问

1. 聊天软件里，写到一半换了一个人，再换回来，你希望那半句还在吗？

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
import { useState } from 'react';

const courses = [
  { id: 'c1', name: '英语' },
  { id: 'c2', name: '数学' },
];

function Note({ course }) {
  const [text, setText] = useState('');

  return (
    <label>
      给{course.name}老师留言{' '}
      <input value={text} onChange={(event) => setText(event.target.value)} />
    </label>
  );
}

export default function App() {
  const [course, setCourse] = useState(courses[0]);
  const [show, setShow] = useState(true);

  return (
    <main>
      {courses.map((item) => (
        <button key={item.id} onClick={() => setCourse(item)}>{item.name}</button>
      ))}
      <button onClick={() => setShow(!show)}>{show ? '收起留言' : '写留言'}</button>
      {show && <Note course={course} />}
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）换了 `course`，`Note` 里的字为什么还在？
2. （第 2 步）怎样告诉 React “这是另一个了，从头来”？
3. （第 3 步）组件从页面上拿掉，它的状态还在吗？

### 学完能做到

- 说得出 React 按什么来决定状态留不留。
- 用 `key` 主动清空一个组件。

### 不讲

藏起来又保留状态的 `Activity`、把草稿存进浏览器。

### 依据

[React：保留和重置状态](https://react.dev/learn/preserving-and-resetting-state)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 给英语老师写“我左手写字”，再点“数学”，看输入框 | 字还在，标签却换成了数学老师；说得出原因 |
| 2 | 加一个 `key`，让换课就清空 | 换到数学是空的；换回英语也是空的 |
| 3 | 改成换课、收起都不丢，每门课各记各的 | 写给英语老师的字，换到数学看不到，换回来、收起再打开都还在 |
| 4 | 看下面第 4 步的写法，试着打几个字，说出为什么打一个就断 | 说得出组件为什么不能写在另一个组件里面 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：这种错很要紧，话会发给不对的人。
- 必讲：React 看的是位置和种类：同一个位置，还是 `Note`，就当是同一个，状态留着，只是换了 props。
- 提示：① 换课前后，页面这个位置上是什么组件？ ② 换掉的只是哪一个 prop？ ③ `text` 是谁记着的？
- 过关前问：在换课的按钮里把字清掉，行不行？
- 参考答案：字在 `Note` 里，按钮在 `App` 里，够不到。

**第 2 步**
- 先讲：`key` 不只用在列表里。
- 必讲：`<Note key={course.id} course={course} />`。名牌变了，React 就当是另一个，旧的拿掉，新的从头开始。
- 提示：① 名牌该用什么，才会跟着课变？ ② 加在 `App` 里用 `Note` 的地方。 ③ 换回英语，字也没了，想想为什么。
- 过关前问：换回英语，为什么也是空的？
- 参考答案：第一次那个已经拿掉了，记忆也跟着没了，这是新的一个。

**第 3 步**
- 先讲：想留住，就不能放在会被拿掉的组件里。
- 必讲：搬到 `App`，用一个对象记：`{ c1: '…', c2: '…' }`，按课的 `id` 取和存。`Note` 只收 `text` 和 `onChange`。
- 提示：① `const [notes, setNotes] = useState({});`。 ② 取：`notes[course.id] ?? ''`。 ③ 存：`setNotes({ ...notes, [course.id]: text })`。
- 过关前问：现在还要那个 `key` 吗？
- 参考答案：不用了，`Note` 自己什么都不记。

**第 4 步**
- 先请对方留一份做好的。`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src`，看有没有 `App-notes.jsx`：有，就换个没用过的名字，后面两处都用它。敲 `cp src/App.jsx src/App-notes.jsx`，再敲一次 `ls src`，看到新文件了，才把 `App.jsx` 整个换成这段试试。看完用 `cp src/App-notes.jsx src/App.jsx` 换回来：

```jsx
import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');

  function Note() {
    return <input value={text} onChange={(event) => setText(event.target.value)} />;
  }

  return <Note />;
}
```

- 先讲：先试着连打三个字。
- 必讲：`App` 每算一次，都造出一个新的 `Note` 函数。种类不同了，React 就拿掉旧的、放上新的，光标也就没了。
- 提示：① 打了一个字以后，光标还在吗？ ② 打字改了谁的状态？谁会重新算？ ③ `Note` 写在哪里，才只有一个？
- 过关前问：怎么改？
- 参考答案：把 `Note` 搬到外面，要用的东西用 props 传。

### 跳过小题的答案（只给 AI 看）

1. 同一个位置、同一种组件，React 当成同一个。
2. 给它一个会变的 `key`。
3. 不在了。

### 常见错误（只给 AI 看）

- 用 `useEffect` 盯着 `course`，变了就清空。会先闪一下旧的，不如用 `key`。
- 拿 `key` 来强制刷新，掩盖别的错。
- 以为 `{show && <Note />}` 只是藏起来。它是真的拿掉了。

### 讲清楚

1. 用酒店房间打比方，讲讲位置、种类和 `key`。
2. 英文试一句：How can you reset a component's state?

答案要点（只给 AI 看）：

1. 同一间房、同一个登记名，行李就留着。换了登记名，就算同一间房，也要清空再住。
2. Give it a different key. React then treats it as a new component, so its state starts from the beginning.

### 下一个主题

useRef 和操作 DOM。
