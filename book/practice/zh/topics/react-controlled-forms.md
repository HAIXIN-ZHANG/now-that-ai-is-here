---
name: 受控表单
line: 输入框点得进去，字却打不出来。
need: 会用 useState，会响应输入
time: 约 35 分钟
out: 一张填好才能提交、提交完会清空的报名表
where: react-signup
checked: 2026-12-25
---
## 主题 · 受控表单

### 开始前问

1. 网上填表时，最烦的是哪一种提醒？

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

export default function App() {
  const [name, setName] = useState('');

  return (
    <form>
      <h1>报名</h1>
      <label>
        名字 <input value={name} />
      </label>
      <p>你好，{name || '还没写名字'}</p>
    </form>
  );
}
```

### 跳过小题

1. （第 1 步）只写 `value={name}`，为什么打不出字？
2. （第 2 步）勾选框看的是 `value` 吗？
3. （第 3 步）“能不能提交”要不要另外存一个状态？

### 学完能做到

- 让输入框和状态保持一致。
- 做好输入、选择、勾选和提交。

### 不讲

表单库、`useActionState`、上传文件。

### 依据

[React：input](https://react.dev/reference/react-dom/components/input)、[React：用状态响应输入](https://react.dev/learn/reacting-to-input-with-state)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 试着打字，看 Console 的提醒，把它改好 | 字打得出来，下面的“你好”跟着变 |
| 2 | 加一个选课的下拉框，和一个“看过须知”的勾选框 | 两个都由状态决定，选了、勾了都看得出变化 |
| 3 | 加“提交”按钮：名字不是空的、勾了须知，才能点 | 只打空格时点不了；填好、勾上才能点 |
| 4 | 提交时不刷新，打印填的内容，再清空名字和勾选 | 打印出名字和课；清空后按钮又点不了了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：输入框里的字现在听状态的。状态一直是空的，它就一直是空的。
- 必讲：`value` 说“显示什么”，`onChange` 说“变了告诉谁”，两个要一起写。这叫受控（controlled）。
- 提示：① Console 里说少了什么？ ② 打字时要把新的字存进状态。 ③ `onChange={(event) => setName(event.target.value)}`。
- 过关前问：打一个字，到它出现在框里，中间发生了什么？
- 参考答案：`onChange` 收到新的字，存进状态，组件重新算，`value` 变成新的。

**第 2 步**
- 先讲：先让他照第 1 步的样子自己写下拉框。
- 必讲：`<select value={course} onChange={…}>`，里面放 `<option>`。勾选框看的是 `checked`，读的是 `event.target.checked`，是真假。
- 提示：① 给每一样建一个状态。 ② 课的开始值是“陶艺”。 ③ 勾选框要写 `type="checkbox"`。
- 过关前问：开始值写成 `useState()`，里面什么都没有，会怎样？
- 参考答案：开始时没人管它，打了字又有人管了，Console 会说从 uncontrolled 变成了 controlled。文字的开始值写 `''`。

**第 3 步**
- 先讲：只说要求，不给写法。
- 必讲：能不能提交，看名字和勾选就算得出来，直接算：`const ready = name.trim() !== '' && agreed;`，不另外存。
- 提示：① 空格怎么去掉？ ② 两个条件都要成立。 ③ 按钮上写 `disabled={!ready}`。
- 过关前问：按钮灰着，别人知道为什么吗？
- 参考答案：不一定。最好在旁边写清还差什么。有的做法是让人能点，点了再说明。

**第 4 步**
- 先讲：清空，就是把状态改回开始的样子。
- 必讲：写在 `<form onSubmit={…}>` 上，先 `event.preventDefault()`。
- 提示：① 打印一个对象，里面放名字和课。 ② 名字改回 `''`，勾选改回 `false`。 ③ 看按钮有没有变灰。
- 过关前问：表单只在提交时要用一次内容，也要每个字都存吗？
- 参考答案：不一定。不存也行，提交时用 `new FormData(event.target)` 一次读出来。要边打边提示、边打边算时，才用受控。

### 跳过小题的答案（只给 AI 看）

1. 状态没跟着变，显示的一直是旧的。
2. 不是，看 `checked`。
3. 不用，能算出来。

### 常见错误（只给 AI 看）

- 在 `onChange` 里写 `setName(event.value)`，少了 `target`。
- 用占位文字代替标签，一打字就不知道这一栏是什么了。
- 以为网页上检查过就够了。服务器那边还要再查一遍。

### 讲清楚

1. “受控”是谁控制谁？
2. 英文试一句：What is a controlled input?

答案要点（只给 AI 看）：

1. 状态控制输入框。框里显示的永远是状态里的字，打字只是请状态改一改。
2. It's an input whose value comes from React state. Every change updates the state, and the state decides what the input shows.

### 下一个主题

状态放在哪：提升和共享。
