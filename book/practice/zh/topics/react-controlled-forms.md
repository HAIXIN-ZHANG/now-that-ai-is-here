---
name: 受控表单
line: 输入框点得进去，字却打不出来。
need: 会用 useState，会响应输入
time: 约 35 分钟
out: 一张填好才能提交、提交完会清空的报名表
where: react-signup
checked: 2026-12-25
---
## 讲解

老火车站还留着一个人工窗口。

你冲着玻璃上的小孔说：“成都，一张。”里面的人敲了几下键盘，朝外的小屏幕亮起来：承德。

屏幕上写的，从来不是你说了什么，是她敲进去了什么。你再说一遍，她改，屏幕才变成“成都”。

### 话要经过她的手

普通的输入框，字打进去就在里面，浏览器自己管着。React 里常用另一种，中间隔着那位售票员：

```jsx
import { useState } from 'react';

export default function Window3() {
  const [train, setTrain] = useState('');

  function hear(event) {
    setTrain(event.target.value.toUpperCase());
  }

  return (
    <main>
      <label>
        车次 <input value={train} onChange={hear} />
      </label>
      <p>屏幕上：{train || '请说车次'}</p>
    </main>
  );
}
```

存成 `react-signup` 的 `src/Window3.jsx`，`main.jsx` 里的 `./App.jsx` 换成它，看完换回来。项目没有的，先读着，练习开头会建。

打一个小写的 `g`，框里出来的是大写的 `G`。你按的明明是小写，中间走了一圈：

1. `onChange` 听见你打了什么。
2. `setTrain` 记下来，顺手改成了大写。
3. 组件重新跑，`value={train}` 告诉输入框该显示什么。

框里显示的，永远是状态里记的那个。这样的输入框叫受控的（controlled）。少了中间哪一环，它就会很固执，练习第一步先让你碰一次钉子。

### 她能替你理一理

隔着一个人，麻烦一点，换来几样好处。

**顺手整理。** 车次一律大写，前后的空格去掉，都可以在 `hear` 里做。不过中文要小心，用拼音打字的时候，还没选好的字母也会一个个报上来，别急着在这一刻删字、截长度。

**一处改，处处变。** 屏幕上那行字和输入框，读的是同一个 `train`。

**要清空，说一声就行。** `setTrain('')`，框就空了，不用去页面上找那个输入框。

### 要问的多了

车次、日期、姓名、座位，一样一个 `useState`，也行，就是有点长。可以放进一个对象，靠输入框的 `name` 认谁是谁：

```jsx
import { useState } from 'react';

export default function Window4() {
  const [form, setForm] = useState({ from: '', to: '' });

  function hear(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  return (
    <main>
      <input name="from" value={form.from} onChange={hear} />
      <input name="to" value={form.to} onChange={hear} />
      <p>从{form.from}到{form.to}</p>
    </main>
  );
}
```

`[name]` 外面的方括号，意思是名字要现看，来的是 `to` 就改 `to`。两个框，一个 `hear`。这段存成 `Window4.jsx`，跑法一样。

### 也有自己填单子的窗口

也可以不写 `value`，让浏览器自己管着框里的字，这叫非受控（uncontrolled）。想先填上一个默认的，写 `defaultValue`。几时用得着它，练习最后一步会问到。

挑一种，从头用到尾。同一个框，一会儿有人管，一会儿没人管，React 会在 Console 里抱怨。

### 说不进去，或者说了白说

| 看到的 | 多半是 |
|---|---|
| ``value` prop on `input` should not be null`` | 服务器给的那一项是空的，写成 `value={form.to ?? ''}`。 |
| 两个框一起变 | `name` 写成了一样的，或者读的是同一个状态。 |
| 在中间插一个字，光标跳到了最后 | 你改过它报上来的内容。要整理，可以等光标离开再做。 |

## 主题 · 受控表单

### 开始前问

1. 网上填表时，最烦的是哪一种提醒？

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
- 提示：① 给每一样建一个状态。 ② 课的开始值是“英语”。 ③ 勾选框要写 `type="checkbox"`。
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
