---
name: 自定义 Hook
line: 同样的十几行，两个组件里各有一份。
need: 会用 useState 和 useEffect
time: 约 35 分钟
out: 两个自己写的 Hook，组件短了一大半
where: react-signup
checked: 2026-12-25
---
## 讲解

有一种结，一拉就开。

小时候有人教过你：绕一圈，留个耳朵，再绕，穿过去，拉紧。后来你用它系鞋带，系垃圾袋，系过一次窗帘。绳子每回都不一样，手上的动作没变过。

教你的那个人，给你的不是一根绳子。

### 把手法单独拿出来

写了几个组件以后，会发现有些地方长得很像。不是界面像，是里面记东西、改东西的那几行像。

界面一样，就做成组件。手法一样，就做成自己的 Hook：

```jsx
import { useState } from 'react';

function useKnot() {
  const [loops, setLoops] = useState(0);
  const tie = () => setLoops((n) => n + 1);
  const untie = () => setLoops(0);

  let look = '松着';
  if (loops === 1) look = '活结';
  if (loops > 1) look = '死结';

  return { look, tie, untie };
}

function Shoe() {
  const { look, tie, untie } = useKnot();
  return (
    <p>
      鞋带{look}
      <button onClick={tie}>系鞋带</button>
      <button onClick={untie}>脱鞋</button>
    </p>
  );
}

function RubbishBag() {
  const { look, tie } = useKnot();
  return <button onClick={tie}>垃圾袋：{look}</button>;
}

export default function Hallway() {
  return (
    <main>
      <Shoe />
      <RubbishBag />
    </main>
  );
}
```

存成 `react-signup` 里的 `src/Hallway.jsx`，`main.jsx` 里把 `./App.jsx` 换成 `./Hallway.jsx`，看完换回来。没建过项目的，练习开头有。

`useKnot` 就是一个普通的函数，没有在哪里登记过。特别的只有一点，它里面叫了 `useState`。

鞋和垃圾袋长得一点不像，一个有两颗按钮，一个自己就是按钮。它们也没有各写一遍“一圈是活结，两圈是死结”。哪天想改成三圈才算死结，只改一行。

### 绳子还是各人的

鞋带系了两道，成了死结，垃圾袋还松着。

`useKnot()` 每叫一次，里面的 `useState` 就重新要了一份记性。它们共用的是做法，记着的东西各是各的。要是真想让两边看见同一个数，得用前面说过的办法，把状态搬到上面去。

### 交回来什么，由你定

`useState` 交回来一个数组，是因为只有两样，名字让用的人自己起。东西多了，就交一个对象，像上面那样，用哪几样，拿哪几样，垃圾袋就没有要 `untie`。

交回来的东西，最好让人不用知道里面。`Shoe` 看到的是“鞋带现在什么样、怎么系、怎么解”，不知道底下记的是圈数。给它一个 `setLoops`，它就得先搞懂几圈算什么。

### 为什么非得叫 use

名字不是装饰。Hook 有两条规矩：只在组件或者别的 Hook 里叫，而且要写在最上面，不放进 `if`、循环和点击函数。React 靠每次叫的次序，来认哪份记性是谁的，次序一乱，就拿错了。

`use` 开头，是在告诉读代码的人和检查工具：这里面有 Hook，照那两条规矩来。

### 搬错了的手法

两个地方长得差不多，先停下来看看，是真的同一件事，还是碰巧像。碰巧像的，硬搬到一起，以后改鞋带，垃圾袋就散了。

还有一种：`useHallway()`，把整个玄关的事都塞进去，交回来十几样东西。那不是手法，只是换个地方放杂物。

搬完要是冒出一句 `Invalid hook call`，去找找是不是在点击函数里，或者组件外面，叫了某个 `use` 开头的。

## 主题 · 自定义 Hook

### 开始前问

1. 两个组件要用同一段逻辑，但长得完全不同，你会怎么办？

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
import { useEffect, useState } from 'react';

function StatusBar() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  return <p>{online ? '网络正常' : '断网了'}</p>;
}

function SignUpButton() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  return <button disabled={!online}>{online ? '报名' : '等网络回来'}</button>;
}

function NoteBox({ label }) {
  const [text, setText] = useState('');

  return (
    <label>
      {label} <input value={text} onChange={(event) => setText(event.target.value)} />
    </label>
  );
}

export default function App() {
  return (
    <main>
      <StatusBar />
      <SignUpButton />
      <p><NoteBox label="名字" /></p>
      <p><NoteBox label="备注" /></p>
    </main>
  );
}
```

想看断网的样子：开发者工具的 Network 里，把 No throttling 换成 Offline，看完换回来。

### 跳过小题

1. （第 1 步）自定义 Hook 的名字有什么规矩？
2. （第 2 步）两个组件用同一个 Hook，会共用同一份状态吗？
3. （第 3 步）什么样的函数，不该叫成 Hook？

### 学完能做到

- 把重复的状态逻辑搬进一个 `use` 开头的函数。
- 说得出 Hook 共用的是做法，不是数据。

### 不讲

发布给别人用的 Hook、`useSyncExternalStore`。

### 依据

[React：用自定义 Hook 复用逻辑](https://react.dev/learn/reusing-logic-with-custom-hooks)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 找出两个组件里重复的部分，搬进 `useOnline()` | 监听断网的代码只剩一份；换成 Offline，两处都变 |
| 2 | 写一个 `useSavedText(key)`，让名字和备注刷新以后还在 | 名字写“小林”，刷新还在；备注还是空的，两个没有串 |
| 3 | 看下面第 3 步的三个函数，哪个该叫 Hook，哪个不该 | 三个都有答案，说得出判断的办法 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：组件复用的是界面，这次要复用的是“怎么知道有没有网”。
- 必讲：自定义 Hook 就是一个普通函数，里面用了别的 Hook，名字用 `use` 加大写字母开头。它返回组件要用的东西，这里是 `online`。
- 提示：① 两边一模一样的是哪几行？ ② 原样搬进 `function useOnline()`。 ③ 最后 `return online;`，组件里写 `const online = useOnline();`。
- 过关前问：名字不用 `use` 开头，能不能跑？
- 参考答案：能跑，但检查工具认不出它，写在 `if` 里也不会提醒你。

**第 2 步**
- 先讲：先说想要的用法：`const [text, setText] = useSavedText('signup-name');`，和 `useState` 很像。
- 必讲：开始时从 `localStorage` 读一次，改的时候两边都写。读的那句写成函数：`useState(() => localStorage.getItem(key) ?? '')`，这样只在第一次读。
- 提示：① 写一个 `save(next)`，先改状态，再存。 ② 返回 `[text, save]`。 ③ 每个输入框存在不同的名字下面。给 `NoteBox` 加一个 prop，比如 `saveAs="signup-name"`，再写 `useSavedText(saveAs)`。这个 prop 不能叫 `key`，React 把它留给自己用，组件里收不到。
- 过关前问：名字和备注用的是同一个 Hook，为什么字没有串在一起？
- 参考答案：每叫一次 Hook，就有一份自己的状态。要是连存的名字也写成一样，刷新后就会读到同一份。
- 补一句：这台电脑上谁打开都看得到，不要存密码和证件号。

**第 3 步**
- 请对方看：① `getLeft(course)`，返回名额减已报。② `getTimer()`，里面用了 `useState` 和 `useEffect`。③ `useFormatDate(date)`，里面只是把日期变成文字。
- 先讲：先自己分。
- 必讲：里面用了 Hook，就该叫 `use…`；没用，就起普通的名字。普通函数哪里都能叫，Hook 只能写在组件或别的 Hook 的最上面。
- 提示：① 一个个看里面用了什么。 ② 名字骗人的有几个？ ③ 给它们改个名。
- 过关前问：只在一个组件里用一次的逻辑，要不要搬出来？
- 参考答案：不急。它挡着你看清这个组件，或者有第二处要用时，再搬。

### 跳过小题的答案（只给 AI 看）

1. `use` 开头，后面接大写字母。
2. 不会，各有各的。
3. 里面没有用到别的 Hook 的。

### 常见错误（只给 AI 看）

- 想用自定义 Hook 来共用数据。那要靠状态提升或 Context。
- 做一个 `useEverything`，返回十几样东西。
- 只包了一行 `useState`，多绕了一道，没有省事。

### 讲清楚

1. 用菜谱和菜打比方，讲讲共用做法和共用数据的不同。
2. 英文试一句：What is a custom hook?

答案要点（只给 AI 看）：

1. 两家用同一张菜谱，各做各的一盘，你吃掉你的，我的还在。
2. It's a function that starts with use and calls other hooks. It lets components share stateful logic, but each call has its own state.

### 下一个主题

useReducer：状态变复杂以后。
