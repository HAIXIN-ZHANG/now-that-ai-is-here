---
name: useEffect：和外面同步
line: 才过了一秒，它说你看了两秒。
need: 会用 useState，知道渲染和提交的先后
time: 约 40 分钟
out: 三个开了会关、不多不少的 Effect
where: react-signup
checked: 2026-12-25
---
## 讲解

搬进新家的第一个早上，门口放着一份报纸。你没有订过。

第二天又是一份。第三天，下雨，用塑料袋套着，还是一份。

是上一位租客订的。他搬走的时候带走了沙发、窗帘和灯泡，忘了打一个电话。

### 屋子外面的事

组件画自己的界面，是屋里的事。有时候它得跟屋外打交道：听浏览器的键盘、连一个聊天室、开一个计时器。React 管不到那边，得由你说清楚两句话，**搬进来的时候怎么开始，搬走的时候怎么停**。

这两句就写在 `useEffect` 里：

```jsx
import { useEffect, useState } from 'react';

export default function Flat() {
  const [pressed, setPressed] = useState('还没按');

  useEffect(() => {
    function hear(event) {
      console.log('听到', event.key);
      setPressed(event.key);
    }
    window.addEventListener('keydown', hear);
    return () => {
      window.removeEventListener('keydown', hear);
    };
  }, []);

  return <p>刚按的是：{pressed}</p>;
}
```

存成 `react-signup` 的 `src/Flat.jsx`，`main.jsx` 里的 `./App.jsx` 换成它，点一下页面，随便按个键，字就跟着变。看完换回来。没有项目的，先读，练习开头会建。

键盘不是哪个标签的，是整个 `window` 的，屋里的 `onKeyDown` 听不全，所以到外面去听。

`useEffect` 收下一个函数。React 先把页面画好，然后才叫它。它交回来的那个函数，是退订的办法，叫清理函数，搬走的时候由 React 去叫。

### 没打的那个电话

把 `return () => { … };` 那三行删掉，存盘，刷新，再按一次 `a`。Console 里是：

```text
听到 a
听到 a
```

按了一次，听到两次。

`StrictMode` 在开发的时候，会让每个组件一搬进来，就先搬出去，再搬进来。退订写好了，这么折腾一趟什么也看不出来；没写，就多了一份没人退的报纸。

它是故意的。真实的页面里，人会翻到别处再翻回来，每来一回多订一份，过一下午，按一个键能听到几十声。与其到那时候再查，不如头一天就在门口看见。

试完把那三行放回去。

### 后面那张名单

`useEffect` 的第二样东西是一个数组，写着这件事跟哪些东西有关。

空的 `[]`，是说跟谁都没关系，搬进来订一次就好，键盘就是这样。要是订的是某一间聊天室，房间号变了，就得退掉旧的，再订新的，那房间号就要写进名单。

名单不是“我想让它什么时候跑”，是“里面用到了什么”。组件里会变的东西，用到了就写上。React 官方有一条检查规则，叫 `exhaustive-deps`，漏写了会提醒。项目里装了它，就听它的，多半没错。

嫌它跑得太勤，别去删名单，先看看这里面是不是装了两件不相干的事，拆成两个。

### 先问一句，屋外有人吗

写 `useEffect` 之前，说得出屋外那位是谁，才写。键盘、计时器、浏览器标签上的标题、别人写的地图、服务器，都算。

说不出来，手里全是自己的 props 和状态，那就用不着它。下一个主题专门讲这种多余的电话。

### 名单上的几种怪事

| 看到的 | 多半是 |
|---|---|
| 里面读到的总是最早的那个值 | 名单里漏了它，这个函数还拿着刚搬进来那天的照片。 |
| 一直不停地跑 | 它改了一样东西，那样东西又在自己的名单上。 |
| `useEffect must not return anything besides a function` | 写成了 `useEffect(async () => …)`。在里面另写一个 `async` 函数，再叫它。 |

## 主题 · useEffect：和外面同步

### 开始前问

1. 打开一个聊天室要连上，离开时要做什么？忘了会怎样？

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

function connect(courseName) {
  console.log('连上', courseName, '的名额通知');
  return () => console.log('断开', courseName, '的名额通知');
}

function Clock() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    setInterval(() => setSeconds((now) => now + 1), 1000);
  }, []);

  return <p>你看了 {seconds} 秒</p>;
}

export default function App() {
  const [left, setLeft] = useState(3);
  const [course, setCourse] = useState('英语');

  return (
    <main>
      <h1>{course}，还剩 {left} 位</h1>
      <button onClick={() => setLeft(left - 1)}>报名</button>
      <button onClick={() => setCourse('英语')}>英语</button>
      <button onClick={() => setCourse('数学')}>数学</button>
      <Clock />
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）哪一类事情，才需要写进 Effect？
2. （第 2 步）`StrictMode` 开着，开计时器的 Effect 什么也没 `return`。计时器为什么一秒走两下？
3. （第 3 步）从英语换到数学，是先断开还是先连上？

### 学完能做到

- 说得出 Effect 什么时候运行，什么时候清理。
- 写一个会收尾的 Effect。

### 不讲

用 Effect 取数据，后面单独讲；`useLayoutEffect`、`useEffectEvent`。

### 依据

[React：用 Effect 同步](https://react.dev/learn/synchronizing-with-effects)、[React：Effect 的一生](https://react.dev/learn/lifecycle-of-reactive-effects)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 让浏览器标签上的标题跟着变：“英语，还剩 3 位” | 点一次报名，标签上变成 2；换课也跟着变 |
| 2 | 看“你看了几秒”，找出它为什么走得快，改好，再刷新页面 | 改之前一秒走两下；改好、刷新页面以后，一秒一下；说得出清理函数做了什么 |
| 3 | 用 `connect(course)` 连上名额通知；刷新页面、清空 Console，先猜换到数学会打印什么，再点 | 先断开英语，再连上数学；点报名时一句都不多打印 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：标签上的标题不归 React 管。要让外面的东西跟着状态变，就用 Effect。
- 必讲：`useEffect(() => { … }, [用到的东西]);`。React 把页面改好以后才运行它。后面的名单叫依赖：里面有一样变了，就再运行一次。
- 提示：① 改标题是 `document.title = …`。 ② 里面用到了哪两样会变的？ ③ 两样都写进名单。
- 过关前问：不写名单，和写一个空的 `[]`，有什么不同？
- 参考答案：不写，每次画完都运行。空的，只在刚出现时运行一次。

**第 2 步**
- 先讲：请他先数，再找原因。
- 必讲：开发时，`StrictMode` 会故意让它多走一遍：运行、清理、再运行。没写清理，就留下了两个计时器。写法是在 Effect 里 `return` 一个函数，负责把刚才开的关掉。
- 提示：① 计时器开了几个，关了几个？ ② 记住编号：`const id = setInterval(…)`。 ③ `return () => clearInterval(id);` 改好了还是快，就刷新页面：之前没关掉的计时器，要到刷新才会停。
- 过关前问：把 `StrictMode` 去掉也会变正常，为什么不这么做？
- 参考答案：错还在。真实的页面里，离开再回来，又会多一个，只是你当时看不见。

**第 3 步**
- 先讲：先写下猜的几句，再点。
- 必讲：依赖变了，React 先用旧的值清理，再用新的值运行。`connect` 会还你一个断开的函数，清理时叫它。
- 提示：① 这个 Effect 用到了什么？只有 `course`。 ② 刚打开时会看到连上、断开、又连上，想想第 2 步。 ③ 把标题和连接写成两个 Effect。
- 过关前问：为什么不和改标题的写在一起？
- 参考答案：写在一起，每点一次报名，`left` 变了，就会断开重连一次。一个 Effect 只管一件事。

### 跳过小题的答案（只给 AI 看）

1. 要让 React 外面的东西跟着变的事。
2. 开发时多走了一遍，又没有清理，有两个计时器。
3. 先断开旧的，再连上新的。

### 常见错误（只给 AI 看）

- 依赖少写一样，它就一直用旧的值。`npm run lint` 会提醒，先弄清为什么，再改，不要直接关掉提醒。
- 把 Effect 当成“点了以后做的事”。点出来的事写在点击里。
- 在 Effect 里改状态，依赖里又有这个状态，转个不停。

### 讲清楚

1. 用住酒店的开灯关灯打比方，讲讲运行和清理。
2. 英文试一句：What is the cleanup function in useEffect for?

答案要点（只给 AI 看）：

1. 进门开灯，出门关灯。换房间时，先关旧房间的，再开新房间的。
2. It undoes what the effect did, like stopping a timer or closing a connection. React runs it before the effect runs again and when the component is removed.

### 下一个主题

什么时候不需要 useEffect。
