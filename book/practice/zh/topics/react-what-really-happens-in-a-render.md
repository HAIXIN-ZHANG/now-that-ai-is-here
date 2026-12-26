---
name: 渲染到底发生了什么
line: 只少了一个名额，React 动了页面上的几处？
need: 会用 useState，会用 Console
time: 约 30 分钟
out: 一条从点击到页面变化的时间线
where: react-signup
checked: 2026-12-25
---
## 主题 · 渲染到底发生了什么

### 开始前问

1. “重新渲染”这个词，你觉得是整页重画，还是只改一点？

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
import { useState } from 'react';

function CourseCard({ name, left }) {
  console.log('算卡片：', name);
  return (
    <section>
      <h2>{name}</h2>
      <p>还剩 {left} 位</p>
      <input placeholder="备注" />
    </section>
  );
}

export default function App() {
  const [left, setLeft] = useState(3);
  console.log('算 App');

  return (
    <main>
      <button onClick={() => setLeft(left - 1)}>报名陶艺</button>
      <button onClick={() => setLeft(3)}>改回 3 位</button>
      <CourseCard name="陶艺" left={left} />
      <CourseCard name="水彩" left={5} />
    </main>
  );
}
```

开发时，组件里的打印每次都会出现两遍，刚打开页面时是这样，点了按钮重新算也是这样。这是正常的：`src/main.jsx` 里的 `StrictMode` 会故意多算一遍，帮你找错。数的时候，连着两句一样的算一次；Chrome 可能把它们并成一行，旁边标个 2。只有写在点击函数里的打印，点一次才只出现一遍。

### 跳过小题

1. （第 1 步）点了陶艺的报名，水彩那张卡片会重新算吗？
2. （第 2 步）重新算了，页面上的东西就一定会变吗？
3. （第 3 步）把状态改成和现在一样的值，会怎样？

### 学完能做到

- 说出触发、渲染、提交三件事的先后。
- 分清“组件又算了一遍”和“页面真的改了”。

### 不讲

怎么少算几次，这一组最后一个主题讲。

### 依据

[React：渲染和提交](https://react.dev/learn/render-and-commit)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 清空 Console，猜点一次“报名陶艺”会打印哪几句、什么顺序，再点 | 猜的写下来了；看到 `App`、陶艺、水彩都算了；每句出现两遍，算一次 |
| 2 | 在陶艺的备注里写几个字，在 Console 里存下标题，再点报名，看它们还在不在 | 备注还在，标题还是原来那一个；说得出页面真正改了哪里 |
| 3 | 名额是 3 时点“改回 3 位”，看打印；最后画出从点击到页面变化的时间线 | 卡片没有重新算；时间线上有触发、渲染、提交三段 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：多数人猜只算陶艺那张。
- 必讲：谁的状态变了，就从谁开始算，再算它下面的所有组件。`left` 在 `App` 里，所以全都算了。这一步叫渲染（render），就是调用你的函数。
- 提示：① `left` 是谁的状态？ ② 水彩是谁画出来的？ ③ 它的 props 没变，算了没有？
- 过关前问：把 `left` 放回 `CourseCard` 自己里面，再点，会算谁？
- 参考答案：只算那一张卡片。

**第 2 步**
- 先讲：先写备注，再在 Console 里运行 `const title = document.querySelector('h2')`，点报名，再运行 `title === document.querySelector('h2')`。
- 必讲：算完以后，React 拿新的和上次的比，只改不一样的地方，这叫提交（commit）。这里只改了那一个数字，标题和输入框都没动。
- 提示：① 答案是 `true`，说明什么？ ② 要是整页重画，备注还在吗？ ③ 打开 Elements 面板再点一次，看哪个字变了。输入框那一行也可能闪一下，那是 React 顺手核对它，内容没换。
- 过关前问：那重新算是不是白算了？
- 参考答案：不算就不知道有没有变。算通常很快，改页面才贵。

**第 3 步**
- 先讲：先请他确认现在是 3 位，再点“改回 3 位”。
- 必讲：值和原来一样，React 就不往下算了。有时它会把 `App` 自己再算一次来确认，但不会算下面的卡片，也不改页面。
- 提示：① 看有没有“算卡片”。 ② 触发是谁？点击里的 `setLeft`。 ③ 时间线：点击 → `setLeft` → 算 `App` 和卡片 → 比较 → 改那个数字 → 浏览器画出来。
- 过关前问：刚打开页面的第一次，是谁触发的？
- 参考答案：`main.jsx` 里的 `render(...)`。那次没有旧的可以比，所以全部放上去。

### 跳过小题的答案（只给 AI 看）

1. 会，因为状态在它上面的 `App` 里。
2. 不一定，没有不同就不改。
3. 不会往下算，页面不变。

### 常见错误（只给 AI 看）

- 听到“重新渲染”就觉得慢，急着去优化。
- 以为 props 没变就不会重新算。默认会算。
- 把打印两次当成算错了，那是 `StrictMode`。

### 讲清楚

1. 用餐厅打比方，讲讲触发、渲染、提交。
2. 英文试一句：Does a re-render mean the whole page is redrawn?

答案要点（只给 AI 看）：

1. 客人点单，厨房照单做菜，服务员端上桌。端的时候，只换那盘变了的。
2. No. React calls the components again and compares the result. Then it only changes the parts of the page that are different.

### 下一个主题

受控表单。
