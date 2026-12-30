---
name: 状态放在哪：提升和共享
line: 两张卡片都报了名，上面还写着 0 门。
need: 会用 useState，会用 props，会更新数组
time: 约 35 分钟
out: 卡片和顶上的数字永远对得上的一页
where: react-signup
checked: 2026-12-25
---
## 讲解

橱柜里有三瓶没开封的酱油。

你记得没了，下班带了一瓶。同住的阿禾也记得没了，也带了一瓶。第三瓶是谁买的，两个人都说不是自己。

谁都没有记错，只是各记各的。

### 两份记性，两瓶酱油

在 React 里，每个组件的 `useState` 就是自己的记性。写两个 `<Person />`，就有两份。一个那边改成“买了”，另一个不会知道，也没有办法伸手去看。

家里后来在橱柜门上贴了一张纸，谁买了，就在上面勾一下，大家都看它：

```jsx
import { useState } from 'react';

function Person({ name, bought, onBuy }) {
  return (
    <p>
      {name}：{bought ? '酱油有了' : '该买酱油了'}
      <button onClick={onBuy}>买好了</button>
    </p>
  );
}

export default function Kitchen() {
  const [bought, setBought] = useState(false);

  return (
    <main>
      <Person
        name="你"
        bought={bought}
        onBuy={() => setBought(true)}
      />
      <Person
        name="阿禾"
        bought={bought}
        onBuy={() => setBought(true)}
      />
    </main>
  );
}
```

随便哪一个人按下“买好了”，两行一起变成“酱油有了”。存成 `react-signup` 里的 `src/Kitchen.jsx`，把 `main.jsx` 里的 `./App.jsx` 换成 `./Kitchen.jsx`，看完换回来。还没建项目的，练习开头有。

`Person` 自己什么都不记了。它看的是递下来的 `bought`，按了按钮，叫一声递下来的 `onBuy`。

把状态从两个人手里，搬到他们共同的上一层，这叫状态提升（lifting state up）。

### 搬家时，三样东西各走各的

- **记着的那一份**，搬到上面，只留一份。
- **看的**，从上往下递，`bought`。
- **改的**，也从上往下递，是一个函数，`onBuy`。

下面的人不改纸，只喊一声。真正动笔的，一直是上面那一行 `setBought(true)`。以后要多记一笔“几点买的”，也只改这一行。

递下去的名字取 `onBuy`，不取 `setBought`。直接把 `setBought` 递下去，也跑得起来，差在哪里，练习第二步会问你。

### 别一下子搬到楼顶

知道了能往上搬，容易一口气全搬到最上面那一层，图省心。那样会有两个麻烦。纸上每改一个字，从楼顶往下，每一层都要跟着重新跑一遍。而且楼顶那个组件里，记着三十件跟它没关系的事。

所以搬到**刚好够用**的那一层，就是都要看它的那几位，往上数，第一个碰头的地方。

| 谁要用它 | 放在哪里 |
|---|---|
| 只有这一个组件 | 就放在它自己里面 |
| 两个挨着的组件 | 它们共同的上一层 |
| 刷新以后也要在，或者想发给别人看 | 网址里 |
| 换一台电脑也要在 | 服务器上 |

后来不需要共用了，再搬回去，也不丢人。

### 如果又多出一瓶

搬完以后两边还是对不上，先数一数 `useState`。`Kitchen` 里有一个，`Person` 里要是还留着一个，就是搬家的时候旧屋子没清空，纸上一份，心里又一份。

要是点了没反应，也不报错，就从按钮往上走：`onClick` 接的是不是 `onBuy`，上面递下来的，是不是也叫这个名字。漏了哪一头，喊的那一声都没有人听见。

也有时候什么都没坏，只是累。为了把一样东西递到最里面，中间三层都多写了两个 props。先看能不能用 `children` 让中间几层让开，还是不行，后面有一篇讲 Context。

## 主题 · 状态放在哪：提升和共享

### 开始前问

1. 两个组件都要知道同一件事，你会让谁来记？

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
  { id: 'c1', name: '英语', about: '学会用英语点咖啡' },
  { id: 'c2', name: '数学', about: '弄懂分期付款怎么算' },
];

function CourseCard({ course }) {
  const [signed, setSigned] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <section>
      <h2>{course.name}</h2>
      {open && <p>{course.about}</p>}
      <button onClick={() => setOpen(!open)}>{open ? '收起' : '看介绍'}</button>
      <button onClick={() => setSigned(!signed)}>{signed ? '取消' : '报名'}</button>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <p>我报了 0 门课</p>
      {courses.map((course) => <CourseCard key={course.id} course={course} />)}
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）`App` 能不能直接读到卡片里的 `signed`？
2. （第 2 步）状态搬到上面以后，卡片怎样请上面改它？
3. （第 3 步）“展开了没有”也要搬上去吗？

### 学完能做到

- 找到该放状态的那个组件。
- 数据往下传，要改就往上说一声。

### 不讲

Context 和状态管理库，后面讲。

### 依据

[React：在组件之间共用状态](https://react.dev/learn/sharing-state-between-components)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点两张卡片的“报名”，看顶上的数字；画一张小图，标出谁记着什么 | 说得出顶上为什么一直是 0；图上有 `App` 和两张卡片 |
| 2 | 把“报了哪些课”搬到 `App`，存成一个 `id` 的名单，卡片只负责显示和说一声 | 卡片里没有 `signed` 这个状态了，点了还能在“报名”和“取消”之间切换 |
| 3 | 顶上显示真正的门数；再决定“展开介绍”该不该搬，说出理由 | 报两门显示 2，取消一门显示 1；`open` 还留在卡片里 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：每张卡片的记忆只有自己知道。
- 必讲：上面的组件读不到下面的状态。两边都要用，就搬到它们共同的上一层，这叫状态提升（lifting state up）。
- 提示：① 谁需要知道报没报名？ ② 这几个共同的上一层是谁？ ③ 在图上把 `signed` 圈起来，画个箭头搬上去。
- 过关前问：不搬，让卡片点的时候也通知 `App` 记一份，行不行？
- 参考答案：能跑，但同一件事记了两份，早晚有一份忘了改。

**第 2 步**
- 先讲：搬家分三件事：上面记，往下传，下面说一声。
- 必讲：`App` 里 `useState([])` 存报了的 `id`。往下传两样：`signed` 是真假，`onToggle` 是一个函数。卡片点了就叫 `onToggle`，自己不改。
- 提示：① 先写 `toggle(id)`：名单里有就用 `filter` 去掉，没有就加上。 ② 传 `signed={signedIds.includes(course.id)}`。 ③ 传 `onToggle={() => toggle(course.id)}`。
- 过关前问：卡片为什么不直接收下 `setSignedIds`？
- 参考答案：能用，但卡片就得知道名单是怎么存的。只给它一个“切换”，以后换存法，卡片不用改。

**第 3 步**
- 先讲：顶上的数字先自己做。
- 必讲：门数就是名单的长度，不另外存。“展开”只有这张卡片关心，就留在这里。放得离用它的地方越近越好，有第二个人要用时再搬。
- 提示：① `signedIds.length`。 ② 问一句：别的组件需要知道它展开了吗？ ③ 要是改成“一次只能展开一个”呢？
- 过关前问：改成“一次只能展开一个”，`open` 要不要搬？
- 参考答案：要。每张都得知道现在展开的是谁，`App` 里存一个展开的 `id`。

### 跳过小题的答案（只给 AI 看）

1. 不能。
2. 上面传一个函数下来，卡片点的时候叫它。
3. 不用，只有自己关心。

### 常见错误（只给 AI 看）

- 把 props 又抄进自己的状态：`useState(props.signed)`，之后上面变了，它不跟着变。
- 一开始就把所有状态都放在最顶上，打一个字全页都要算。
- 传的时候写成 `onToggle={toggle(course.id)}`，画的时候就运行了。

### 讲清楚

1. 用家里的公用日历打比方，讲讲为什么要把状态搬到上面。
2. 英文试一句：What does lifting state up mean?

答案要点（只给 AI 看）：

1. 每人自己记一份，总有人忘了改。大家只看墙上那一份，要改就去改那一份。
2. When two components need the same data, you move the state to their closest common parent and pass it down as props.

### 下一个主题

少存一份状态：能算出来就别存。
