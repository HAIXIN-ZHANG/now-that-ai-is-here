---
name: 重复渲染、memo 和 React Compiler
line: 只是写一句备注，两百个学生的名单跟着算了一遍。
need: 知道渲染和提交的先后，会用 props 传函数
time: 约 40 分钟
out: 同一页卡顿的三种治法，和自己的选择
where: react-signup
checked: 2026-12-25
---
## 主题 · 重复渲染、memo 和 React Compiler

### 开始前问

1. 有没有遇到过打字跟不上手的网页？你觉得是哪里慢？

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

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。每个学生故意多花一毫秒，好让你感觉得到慢：

```jsx
import { useState } from 'react';

const people = Array.from({ length: 200 }, (_, index) => `学生 ${index + 1}`);

function Person({ name }) {
  const end = performance.now() + 1;
  while (performance.now() < end);
  return <li>{name}</li>;
}

function PeopleList({ people, onPick }) {
  console.log('算了一次名单');
  return (
    <ul onClick={onPick}>
      {people.map((name) => <Person key={name} name={name} />)}
    </ul>
  );
}

export default function App() {
  const [note, setNote] = useState('');

  return (
    <main>
      <h1>课程报名</h1>
      <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="备注" />
      <PeopleList people={people} />
    </main>
  );
}
```

开发时，组件里的打印每次都会出现两遍，刚打开页面时是这样，点了按钮重新算也是这样。这是正常的：`src/main.jsx` 里的 `StrictMode` 会故意多算一遍，帮你找错。数的时候，连着两句一样的算一次；Chrome 可能把它们并成一行，旁边标个 2。只有写在点击函数里的打印，点一次才只出现一遍。

### 跳过小题

1. （第 1 步）打一个字，为什么名单也重新算？
2. （第 2 步）不用任何新工具，怎么让名单不跟着算？
3. （第 3 步）包了 `memo` 还是重新算，多半是因为什么？

### 学完能做到

- 先量，再动手，先试最简单的办法。
- 说得出 `memo` 比的是什么，React Compiler 替你做了什么。

### 不讲

几千行名单只画看得见的部分、`useTransition` 和 `useDeferredValue`。

### 依据

[React：memo](https://react.dev/reference/react/memo)、[React Compiler 简介](https://react.dev/learn/react-compiler/introduction)、[React Compiler 安装](https://react.dev/learn/react-compiler/installation)、[plugin-react：React Compiler](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在备注里连打几个字，看 Console 里多了几句“算了一次名单” | 感觉到卡；说得出打一个字，名单为什么也算 |
| 2 | 不用新工具：把备注和它的状态搬进自己的小组件 | 再打字，一句“算了一次名单”都没有，也不卡了 |
| 3 | 换回起始代码，改用 `memo`；再给名单传一个 `onPick` 函数，看它又怎么了，修好 | 看过 `memo` 失灵；说得出原因，修好后再打字，一句新的“算了一次名单”都没有 |
| 4 | 照官方页面装上 React Compiler，去掉 `memo` 和 `useCallback`，再试一次；装不了的，只读懂设置 | 说得出它省掉了哪些手写的代码；装了的，再打字，一句新的“算了一次名单”都没有 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：重新算不是错，通常快到没感觉。这次是名单真的慢。
- 必讲：备注的状态在 `App` 里，每打一个字，`App` 重新算，下面的名单跟着算，虽然它什么都没变。
- 提示：① 清空 Console，只打一个英文字母。用拼音打汉字，每个字母都算一次。 ② 谁的状态变了？ ③ 名单是谁画出来的？
- 过关前问：怎么证明慢的是名单，不是输入框？
- 参考答案：把名单先拿掉再打字，就不卡了。也可以用 Profiler 看。

**第 2 步**
- 先讲：先想状态放在哪，再想别的。
- 必讲：状态放得离用它的地方越近，跟着算的就越少。写一个 `NoteBox`，把输入框和状态一起搬进去。
- 提示：① 除了输入框，还有谁用到 `note`？ ② 都没有，就一起搬走。 ③ `App` 里就没有 `useState` 了。
- 过关前问：要是标题也要显示备注，这招还行吗？
- 参考答案：不行了，状态得留在 `App` 里，那就看下一步。

**第 3 步**
- 先讲：先留一份第 2 步做好的：在另开的终端里敲 `ls src`，挑一个没用过的名字，比如 `cp src/App.jsx src/App-box.jsx`，再敲一次 `ls src`，看到新文件了，再换回起始代码，包上 `memo`，确认管用，再弄坏它。
- 必讲：`const PeopleList = memo(function PeopleList(…) { … });`。上面重新算时，它先比 props，每样都是同一个，就不算。直接写 `onPick={() => …}`，每次都是一个新的函数，比出来总是不同。用 `useCallback` 让函数保持同一个。
- 提示：① 先不传 `onPick`，打字试试。 ② 加上 `onPick={() => console.log('点了名单')}`，再打。 ③ `const pick = useCallback(() => console.log('点了名单'), []);`
- 过关前问：传一个当场写的对象 `style={{ … }}`，会不会也失灵？
- 参考答案：会，一样每次都是新的。可以写在组件外面，或者用 `useMemo`。

**第 4 步**
- 先讲：上一步的活又细又容易漏。React Compiler 在打包时替你做：看懂代码，自动记住没变的部分。
- 必讲：先打开官方安装页，照 Vite 那一段做，以页面为准。写这份时的装法是 `npm install --save-dev @rolldown/plugin-babel @babel/core babel-plugin-react-compiler`；安装时提醒 Node 版本不合适（`EBADENGINE`），就先换成现在的 LTS 版。装好再改 `vite.config.js`：

```js
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```

- 提示：① 改了设置，要重新启动 `npm run dev`。 ② 先把第 3 步做好的也抄一份，再换回没有 `memo` 和 `useCallback` 的写法，留着当场写的 `onPick`。 ③ 装了 React Developer Tools 的，组件名字旁边会有 Memo 的标记。
- 过关前问：有了它，是不是就不用管状态放在哪了？
- 参考答案：还是要管。它省的是手写的 `memo`，组件写得不纯粹，它可能就跳过或出怪事。旧项目里已有的 `memo` 也不用急着删，先看官方说明。

### 跳过小题的答案（只给 AI 看）

1. 状态在上面的 `App` 里，下面都跟着算。
2. 把状态搬到只用它的小组件里。
3. 每次都传了新的函数或对象。

### 常见错误（只给 AI 看）

- 还没量过，就给每个组件都包 `memo`。
- `useCallback` 的依赖漏写，函数一直用旧的值。
- 拿 `memo` 来保证“只算一次”。它只是为了快，React 随时可以再算。

### 讲清楚

1. 同事说：“页面卡，全都加上 `memo` 吧。”你怎么回？
2. 英文试一句：How would you fix a slow React page?

答案要点（只给 AI 看）：

1. 先录一段，看是谁慢。再看状态能不能放低一点，还不行，才在那一个上用 `memo`，或者开 React Compiler。
2. I measure first with the Profiler. Then I try moving state closer to where it's used. If that's not enough, I use memo on the slow part or turn on React Compiler.

### 下一个主题

去下一组《React 项目常用的东西》，给页面加上网址。
