---
name: useState：组件的记忆
line: 数字明明减了，页面上还是 3。
need: 会响应点击
time: 约 30 分钟
out: 两张各记各的名额的卡片
where: react-signup
checked: 2026-12-25
---
## 主题 · useState：组件的记忆

### 开始前问

1. 函数里的变量，函数跑完以后还在吗？

### 起始代码

这一组共用一个项目 `react-signup`，它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
npm create vite@latest react-signup -- --template react --no-interactive &&
cd react-signup &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

看到 `Operation cancelled`，是这里已经有一个 `react-signup`：里面的文件没动，但后面两行可能还是跑了。先停下，敲 `pwd`：最后是 `react-signup`，就是已经进到里面了，用 `ls` 看有什么；不是，就用 `ls react-signup` 看。是上次的，就接着用；不是，就换个新名字再建：已经进到里面的，先用 `cd ..` 退出来，再把那段里的两处 `react-signup` 都换掉。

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
      <CourseCard name="陶艺" />
      <CourseCard name="水彩" />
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
| 1 | 点两次陶艺的“报名”，比一比 Console 和页面 | 说得出变量变了，页面为什么没变 |
| 2 | 换成 `useState`，删掉 `signUp` 里那句 `console.log`，点了页面就少一位 | 陶艺从 3 变成 2，不用刷新 |
| 3 | 点陶艺，看水彩；名额到 0 时按钮不能点 | 水彩还是 3；陶艺点到 0 就点不动了 |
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
- 先讲：先猜水彩会不会跟着变。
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
