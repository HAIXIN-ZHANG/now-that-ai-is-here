---
name: useReducer：状态变复杂以后
line: 报名失败了，按钮却永远写着“正在送”。
need: 会用 useState，会做受控表单
time: 约 40 分钟
out: 一个能单独测试的 reducer，和一张不会卡住的报名表
where: react-signup
checked: 2026-12-25
---
## 讲解

乒乓球台边上坐着一位裁判，手边一块翻分牌。

球落了地，两边谁也不去碰那块牌。裁判喊一声，翻一张。喊“左边得分”，他就去看：几比几了，到没到十一分，是不是差两分，这一局完没完。

要是让打球的人自己翻呢？一个人记得加分，忘了看是不是打完了。另一个人在十一比三以后，又给自己加了一分。

### 一件事，牵着好几个数

一个组件里状态多了，也会这样。每个按钮各改几个 `useState`，每处都得记得改全。

不如请一位裁判。所有的规矩写在一个函数里，它收下现在的比分和刚才发生的事，交回新的比分。先不管页面，存成 `referee.mjs`，敲 `node referee.mjs`：

```js
const start = { left: 0, right: 0, over: false };

function referee(score, action) {
  if (action.type === 'again') return start;
  if (action.type !== 'point') {
    throw new Error(`没听懂：${action.type}`);
  }
  if (score.over) return score;

  const next = { ...score };
  next[action.side] += 1;
  const { left, right } = next;
  const enough = Math.max(left, right) >= 11;
  next.over = enough && Math.abs(left - right) >= 2;
  return next;
}

let score = { left: 10, right: 10, over: false };
for (const side of ['left', 'right', 'left', 'left', 'left']) {
  score = referee(score, { type: 'point', side });
  console.log(score.left, score.right, score.over);
}
```

打印出来：

```text
11 10 false
11 11 false
12 11 false
13 11 true
13 11 true
```

最后一声“左边得分”，牌没有翻，这一局已经完了。这条规矩只写了一次，不管是谁、从哪颗按钮喊的，都逃不过去。

这样的函数叫 reducer。递给它的那张小条子，`{ type: 'point', side: 'left' }`，叫动作（action）。`type` 是发生了什么，后面想带什么就带什么。

它也是一台老实的秤：同样的比分、同样的动作，永远得到同样的结果，不去改递进来的那一份，也不在里面发请求。

### 请到球台边上来

新建 `src/Match.jsx`，先把上面的 `start` 和 `referee` 贴进去，再接上这段：

```jsx
import { useReducer } from 'react';

export default function Match() {
  const [score, dispatch] = useReducer(referee, start);
  const shout = (side) => dispatch({ type: 'point', side });

  return (
    <main>
      <p>{score.left} 比 {score.right}</p>
      {score.over && <p>这一局打完了</p>}
      <button onClick={() => shout('left')}>左边得分</button>
      <button onClick={() => shout('right')}>右边得分</button>
      <button onClick={() => dispatch({ type: 'again' })}>
        再来一局
      </button>
    </main>
  );
}
```

照旧，在 `react-signup` 里把 `main.jsx` 的 `./App.jsx` 换成 `./Match.jsx`，看完换回来。

`useReducer` 交回两样东西。`score` 是现在的比分。`dispatch` 是喊一声的那张嘴，你喊什么，React 就拿着它和现在的比分去找 `referee`，把交回来的当成新状态，重新画。

按钮那几行不知道什么是十一分，也不知道什么叫差两分。它们只说发生了什么。

### 喊发生了什么，别喊怎么翻

动作的名字，值得想一想。

| 这样喊 | 不如这样喊 |
|---|---|
| `set_left`，带上 11 | `point`，带上 `left` |
| `set_over`，带上 `true` | 不用喊，裁判自己看得出来 |
| `set_score_and_over` | `again` |

左边那种，球员已经在心里把牌翻好了，裁判只是照着念，那还不如用 `useState`。

喊成右边那样，还有一个好处。哪天比分不对，把喊过的话一句句打印出来，就像看回放，看得见是哪一声以后歪的。

## 主题 · useReducer：状态变复杂以后

### 开始前问

1. 一个表单从填写到报上，中间会经过哪几个阶段？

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

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。名字写“坏”会失败，别的都会成功。

```jsx
import { useState } from 'react';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function send(name) {
  await wait(1000);
  if (name === '坏') throw new Error('没送到');
}

export default function App() {
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    try {
      await send(name);
      setSending(false);
      setDone(true);
    } catch (problem) {
      setError(problem.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      <button disabled={sending}>{sending ? '正在送' : '报名'}</button>
      {error && <p>{error}</p>}
      {done && <p>{name}，报上了</p>}
    </form>
  );
}
```

### 跳过小题

1. （第 1 步）四个状态分开记，为什么容易出现说不通的组合？
2. （第 2 步）reducer 收到什么，返回什么？
3. （第 4 步）只有一个开关的组件，要用 `useReducer` 吗？

### 学完能做到

- 把“发生了什么”和“状态怎么变”分开写。
- 不打开网页，就能测状态的变化。

### 不讲

Redux、Zustand、`useActionState`。

### 依据

[React：把状态逻辑搬进 reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer)、[React：useReducer](https://react.dev/reference/react/useReducer)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 名字写“坏”，点报名，找出错在哪；再列出这张表会发生的四件事 | 说得出 `catch` 里漏了哪一句；写下打字、提交、成功、失败 |
| 2 | 新建 `src/signupReducer.js`，写好开始的状态和四件事各怎么变 | 每件事都返回一份新的状态，不认识的事会报错 |
| 3 | 新建 `src/try-reducer.js`，不开网页，用 `node` 走一遍先失败、再成功 | 打印出每一步的状态；失败以后回到能填的样子 |
| 4 | 在 `App.jsx` 里换成 `useReducer`，再试“坏”和“小林” | 失败以后按钮能再点；改了名字，错误提示就没了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他找，不急着改。
- 必讲：四个 `useState` 各管各的，每件事都要记得改好几个。漏了一个，就出现“又在送、又有错误”这种说不通的样子。
- 提示：① 失败以后，`sending` 是什么？ ② 哪一行该把它改回来？ ③ 成功以后再改名字，“报上了”还在不在？
- 过关前问：补上那一句不就好了，为什么还要换写法？
- 参考答案：这么小的表，补上就行。阶段再多几个，每处都要记得改全，迟早又漏。这次是借它练写法。

**第 2 步**
- 先讲：组件只说“发生了什么”，怎么变都写在一个函数里。
- 必讲：reducer 收两样：现在的状态和一个动作（action），返回下一个状态。`status` 只会是 `'editing'`、`'sending'`、`'done'` 里的一个。它要纯粹：不改旧的，不发请求。
- 提示：① 开始：`{ name: '', status: 'editing', error: '' }`。 ② 用 `switch (action.type)`，类型叫 `'typed'`、`'submitted'`、`'succeeded'`、`'failed'`。 ③ 每一条都 `return { ...state, … }`，最后的 `default` 抛出错误。
- 过关前问：为什么不认识的动作要报错？
- 参考答案：多半是名字拼错了。悄悄什么都不做，会找很久。

**第 3 步**
- 先讲：它只是一个普通函数，用不着浏览器。
- 必讲：准备一串动作，从开始的状态起，一个个交给它，每次打印。
- 提示：① 引入时写全 `'./signupReducer.js'`。 ② 用 `for … of`，每次 `state = signupReducer(state, action)`。 ③ 在 `react-signup` 里运行 `node src/try-reducer.js`。
- 过关前问：这样测，比在网页上点好在哪？
- 参考答案：快，每次都一样，很难点出来的情况也能直接测。

**第 4 步**
- 先讲：换的只是记状态的办法，界面差不多不动。
- 必讲：`const [state, dispatch] = useReducer(signupReducer, start);`，要变就 `dispatch({ type: 'submitted' })`。发请求还是写在提交函数里，成功和失败各说一声。
- 提示：① 打字：`dispatch({ type: 'typed', name: event.target.value })`。 ② 按钮看 `state.status === 'sending'`。 ③ 失败时把 `message` 一起带上。
- 过关前问：什么时候用 `useState` 就够？
- 参考答案：状态少、变法简单时。几个状态总是一起变，或者变法很多，再用 reducer。

### 跳过小题的答案（只给 AI 看）

1. 几个真假可以随便组合，有的组合根本不该出现。
2. 收到现在的状态和动作，返回下一个状态。
3. 不用。

### 常见错误（只给 AI 看）

- 在 reducer 里写 `state.name = …`。
- 动作起名叫 `setName`、`setError`，只是换了个样子的 `useState`。写发生了什么，不写要改什么。
- 在 reducer 里发请求。

### 讲清楚

1. 用前台登记簿打比方，讲讲动作和 reducer。
2. 英文试一句：When do you reach for useReducer?

答案要点（只给 AI 看）：

1. 每个人只来说一声发生了什么，由登记的人照同一本规矩改簿子，出了错，也只用查这一处。
2. When several pieces of state change together or there are many ways to update them. It keeps the logic in one place, and I can test it without the UI.

### 下一个主题

Context：不用一层层传。
