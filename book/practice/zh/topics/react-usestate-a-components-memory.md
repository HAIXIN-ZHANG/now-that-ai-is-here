---
name: useState：组件的记忆
line: 数字明明减了，页面上还是 3。
need: 会响应点击
time: 约 30 分钟
out: 两张各记各的名额的卡片
where: react-signup
checked: 2026-12-25
---
## 讲解

酒店的枕头太高，你把它换成沙发上的靠垫，又把台灯挪到床头。

出去一趟回来，房间收拾过了。枕头又是那个枕头，台灯又在桌上。第二天再换，再回来，还是一样。

第三天你给前台打了个电话：417，要矮一点的枕头。从那以后，不管收拾几次，床上放的都是矮枕头。

### 每次都从头收拾一遍

组件是一个函数。React 每画一次页面，就把它从头到尾跑一遍，像收拾房间，每次都照着同一张单子来。

你在函数里写的普通变量，就是自己挪的那盏台灯。这一趟里它在床头，下一趟，第一行又把它放回了桌上。

想让一样东西留下来，得告诉前台。React 里打这个电话，用 `useState`：

```jsx
import { useState } from 'react';

export default function Room() {
  const [pillow, setPillow] = useState('高枕头');
  console.log('收拾房间，放上', pillow);

  return (
    <main>
      <h1>417 房：{pillow}</h1>
      <button onClick={() => setPillow('矮枕头')}>
        打给前台
      </button>
    </main>
  );
}
```

存成 `react-signup` 里的 `src/Room.jsx`，把 `main.jsx` 里的 `./App.jsx` 换成 `./Room.jsx`，看完换回来。还没有项目的，练习开头会带你建。

打开是“417 房：高枕头”。点一下按钮，变成“417 房：矮枕头”，没有刷新。

### 两样东西，一个看，一个改

`useState` 交回一个数组，里面正好两样，用方括号拆开：

- `pillow`，前台现在记着的是什么。
- `setPillow`，打电话用的。你告诉它新的，它记下来，然后叫人再收拾一次。

名字都是你起的，习惯是 `某某` 配 `set某某`。前台记着的这样东西，叫状态（state）。

一通电话，办了两件事，记下，和重来一遍。只改变量，两件都没有。练习的第一步，页面和 Console 会各说各的，你来断这桩案子。

### “高枕头”只说了一次

再看一眼 Console：

```text
收拾房间，放上 高枕头
收拾房间，放上 高枕头
收拾房间，放上 矮枕头
收拾房间，放上 矮枕头
```

点按钮以后，函数确实又从头跑了，`useState('高枕头')` 那一行也又跑了，拿到的却是“矮枕头”。括号里的是入住那天的安排，只在头一回算数。往后前台翻的是自己的本子，不再看它。

每句印了两遍，不用慌。Vite 建的项目外面包了一层 `StrictMode`，开发的时候故意多收拾一次，看你的单子经不经得起重来。正式上线后只有一遍。

### 什么该告诉前台

不是每样东西都要打电话。问两句：它会变吗？变了以后，页面要不要跟着变？

- 房号 417，住进来就没变过，写成普通的 `const` 就行。
- “矮枕头”三个字一共几个字，能从枕头算出来，用的时候再算，不用另记一份。
- 用户点开了哪一页，输入框里打了什么，购物车里有几样，这些要记。

记下来的东西也只在这个页面里。刷新一次，等于退了房再住进来，又是高枕头。要留得更久，得存到 `localStorage` 或者服务器上。

### 电话打不通

| 看到的 | 多半是 |
|---|---|
| 点了，数据变了，页面没变 | 改的是变量自己，没有叫 `setPillow`。 |
| `setPillow is not a function` | 拆的时候用了大括号。`useState` 给的是数组，要用方括号。 |
| `Too many re-renders` | 写成了 `onClick={setPillow('矮枕头')}`。没等人点就打了电话，一打就重来，一重来又打。 |
| `useState is not defined` | 最上面少了 `import { useState } from 'react';`。 |
| 刷新就没了 | 它本来就只记在这一页里。 |

## 主题 · useState：组件的记忆

### 开始前问

1. 函数里的变量，函数跑完以后还在吗？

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
function CourseCard({ name }) {
  let left = 3;

  function signUp() {
    left = left - 1;
    console.log(name, '还剩', left);
  }

  return (
    <section>
      <h2>{name}</h2>
      <p>还剩 {left} 位</p>
      <button onClick={signUp}>报名</button>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <CourseCard name="英语" />
      <CourseCard name="数学" />
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）改了普通变量，页面为什么不变？
2. （第 2 步）`useState` 给你的两样东西，各做什么？
3. （第 4 步）`useState` 能不能写在 `if` 里面？

### 学完能做到

- 用 `useState` 让组件记住会变的东西。
- 说得出普通变量缺了哪两样本事。

### 不讲

改完马上读还是旧的、连续改几次，接下来两个主题讲。

### 依据

[React：状态是组件的记忆](https://react.dev/learn/state-a-components-memory)、[React：Hook 的规则](https://react.dev/reference/rules/rules-of-hooks)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点两次英语的“报名”，比一比 Console 和页面 | 说得出变量变了，页面为什么没变 |
| 2 | 换成 `useState`，删掉 `signUp` 里那句 `console.log`，点了页面就少一位 | 英语从 3 变成 2，不用刷新 |
| 3 | 点英语那张，看数学那张；名额到 0 时按钮不能点 | 数学还是 3；英语点到 0 就点不动了 |
| 4 | 故意在 `if (left < 3)` 里再写一个 `useState`，保存、刷新，再点一次看报错，然后改回来 | 看过 `Rendered more hooks`；说得出 Hook 要写在哪里 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：Console 说还剩 1，页面说还剩 3，两边都没撒谎。
- 必讲：普通变量缺两样：一是改了它，React 不知道要重新画；二是就算重新画，函数从头跑，它又变回 3。
- 提示：① 页面上的 3，是什么时候算出来的？ ② 点了以后，组件又跑了一遍吗？ ③ 要是又跑一遍，第一行会做什么？
- 过关前问：那把变量放到组件外面，行吗？
- 参考答案：不行。React 还是不知道要重新画，而且两张卡片会共用一个数。

**第 2 步**
- 先讲：状态（state）就是组件的记忆。改了它，React 就重新画。
- 必讲：`const [left, setLeft] = useState(3);`，前一个是现在的值，后一个用来改。3 只在第一次用。要改就叫 `setLeft(...)`，不直接给 `left` 赋值。
- 提示：① 从 `react` 里引入 `useState`。 ② 换掉 `let left = 3`。 ③ 点的时候 `setLeft(left - 1)`。
- 那句 `console.log` 要先删掉：留着的话，页面是 2，它却说还剩 3。为什么，下一个主题讲。
- 过关前问：组件又跑一遍，`useState(3)` 也又跑一遍，为什么没有变回 3？
- 参考答案：React 替这个组件记着，后面几次会把记住的值给回来，不看那个 3。

**第 3 步**
- 先讲：先猜数学那张会不会跟着变。
- 必讲：每放一个 `<CourseCard />`，就有一份自己的记忆，互不相干。
- 提示：① 按钮加 `disabled`。 ② 条件是 `left === 0`。 ③ 两张卡片各点几次看看。
- 过关前问：页面顶上想显示“一共还剩几位”，现在做得到吗？
- 参考答案：做不到，数在两张卡片各自手里。要把状态往上放，后面讲。

**第 4 步**
- 先讲：先照做，看它为什么不让。还没点页面就空了，是名额已经小于 3 了，刷新一下再点。
- 必讲：`use` 开头的函数叫 Hook。React 靠顺序认它们：第一个是名额，第二个是备注。放进 `if`，顺序就会变。所以只写在组件最上面，不放进 `if`、循环或点击函数里。
- 提示：① 第一次画的时候有几个 `useState`？ ② 点了一次以后有几个？ ③ 想按条件用，就先写好，再在后面判断。
- 过关前问：在提前 `return` 的后面写 `useState`，行不行？
- 参考答案：也不行，有时跑到、有时跑不到，顺序还是会变。

### 跳过小题的答案（只给 AI 看）

1. React 不知道要重新画。
2. 一个是现在的值，一个是改它的函数。
3. 不能。

### 常见错误（只给 AI 看）

- 直接写 `left = left - 1`。
- 少写了方括号，写成 `const left = useState(3)`。
- 什么都放进状态。不会变的，或者能从别的东西算出来的，不用放。

### 讲清楚

1. 状态和 props 有什么不同？
2. 英文试一句：Why can't I just use a normal variable?

答案要点（只给 AI 看）：

1. props 是别人给的，只看不改；状态是自己记的，会变。
2. Changing a normal variable doesn't tell React to render again, and its value is lost on the next render. State does both.

### 下一个主题

状态是一张快照。
