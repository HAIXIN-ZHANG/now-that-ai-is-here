---
name: useRef 和操作 DOM
line: 倒数开始了，按“停”没反应。
need: 会用 useState，会响应点击
time: 约 30 分钟
out: 会自己跳到输入框、也停得下来的一页
where: react-signup
checked: 2026-12-25
---
## 讲解

外套口袋里有什么？

一把钥匙。一张停车票，皱了。半包纸巾。出门、进门、坐下、站起来，它们都在。没有人看得见，你也不会每摸一次口袋，就跟屋里的人宣布一回。

React 的组件也有口袋，叫 ref。

### 放进去，不用告诉谁

```jsx
import { useRef, useState } from 'react';

export default function Coat() {
  const coins = useRef(0);
  const [shown, setShown] = useState(0);

  return (
    <main>
      <p>桌上摆着 {shown} 枚</p>
      <button onClick={() => { coins.current += 1; }}>
        塞一枚进口袋
      </button>
      <button onClick={() => setShown(coins.current)}>
        掏出来数数
      </button>
    </main>
  );
}
```

`useRef(0)` 交给你一个小盒子，里面只有一格，叫 `current`。

按三下“塞一枚”，页面上还是 0，什么动静也没有。再按“掏出来数数”，变成 3。三枚一直在口袋里，只是没有人知道。

存成 `react-signup` 里的 `src/Coat.jsx`，`main.jsx` 里把 `./App.jsx` 换成 `./Coat.jsx`，看完换回来。没建过项目的，练习开头会建。

放在一起比，就清楚了：

| | 重新画以后还在吗 | 改了它，页面跟着变吗 |
|---|---|---|
| 普通变量 | 不在，又从头来 | 不变 |
| 状态 | 在 | 变 |
| ref | 在 | 不变 |

要给人看的，放状态。只有自己办事时要用的，放口袋。

### 口袋里放一把钥匙

它最常装的，是页面上一个真的元素。

平时你只说页面该是什么样子，React 去动手，你碰不到真的标签。可有些事说不成样子，只能去找它本人：让光标进到某个框里，滚到某一行，播放一段声音，或者打开一个对话框。

```jsx
import { useRef } from 'react';

export default function Door() {
  const box = useRef(null);

  return (
    <main>
      <button onClick={() => box.current.showModal()}>
        翻翻口袋
      </button>
      <dialog ref={box}>
        <p>钥匙、停车票、半包纸巾</p>
        <button onClick={() => box.current.close()}>
          放回去
        </button>
      </dialog>
    </main>
  );
}
```

`<dialog>` 是浏览器自带的对话框，`showModal()` 是它自己的本事，得当面叫它。

`ref={box}` 的意思是：画好以后，把这个元素放进 `box` 的那一格。拿掉的时候，React 会再把那一格清空。按下按钮时，`box.current` 就是那个真的 `<dialog>`。这段存成 `Pocket.jsx`，跑法一样。

### 什么时候伸手

页面画好以后，React 才把元素放进口袋。在点击函数里掏，那时候早就画好了，一定有。早一点，组件还在画的时候就去掏，会摸到什么？练习第一步会问。

拿到了真的元素，能做的事很多，忍住点。叫它聚焦、滚动、播放，都没问题。别用它去改字、删掉里面的标签，那一片归 React 管，两个人一起搬同一张桌子，总有一个要摔。

自己写的组件里面那个输入框，外面怎么拿到？钥匙得有人往里递，练习第二步就是这个。

### 摸了个空

`Cannot read properties of null (reading 'showModal')`，这句话迟早会碰到。它是说，`current` 里什么也没有。

先看标签上有没有写 `ref={box}`，忘了写，就没有人往口袋里放东西。写了，再看是什么时候掏的，那个元素这会儿画出来了没有。放在 `&&` 后面、现在不成立的，也算没画出来。

和它长得很像的一句是 `box.showModal is not a function`。这回口袋里有东西，只是你叫的是口袋，不是里面那把钥匙，少写了 `.current`。

## 主题 · useRef 和操作 DOM

### 开始前问

1. 用原来的 JavaScript，怎么让光标跳进一个输入框？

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

function TextBox({ label }) {
  return (
    <label>
      {label} <input />
    </label>
  );
}

export default function App() {
  const [seconds, setSeconds] = useState(10);

  function start() {
    setInterval(() => setSeconds((now) => now - 1), 1000);
  }

  function stop() {}

  return (
    <main>
      <p><label>名字 <input /></label></p>
      <p><TextBox label="手机" /></p>
      <button>去填名字</button>
      <button>去填手机</button>
      <h2>名额替你留 {seconds} 秒</h2>
      <button onClick={start}>开始</button>
      <button onClick={stop}>停</button>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）React 里怎么拿到页面上真的那个输入框？
2. （第 2 步）输入框在自己写的组件里面，外面怎么拿到它？
3. （第 3 步）计时器的编号，放进状态还是放进 ref？

### 学完能做到

- 用 ref 让输入框得到光标。
- 分清哪些该放状态，哪些该放 ref。

### 不讲

自己画图表、接入别的界面库、`useImperativeHandle`。

### 依据

[React：用 ref 操作 DOM](https://react.dev/learn/manipulating-the-dom-with-refs)、[React：用 ref 记东西](https://react.dev/learn/referencing-values-with-refs)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点“去填名字”，光标跳进名字的输入框 | 点完直接打字，字进了名字那一栏 |
| 2 | 点“去填手机”，光标跳进 `TextBox` 里面的输入框 | 手机那一栏也能直接打字 |
| 3 | 点两次“开始”，看它怎么跑；再让“停”管用，点几次开始都只倒数一份，改好后刷新页面再试 | 改之前每秒跳两下；改好、刷新页面以后，点两次也是每秒一下，按停就停 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：平时你只说页面该是什么样，不用碰真的元素。但“让光标过去”说不成样子，只能去叫它一声。
- 必讲：`const nameRef = useRef(null);`，写在输入框上：`<input ref={nameRef} />`。画好以后，`nameRef.current` 就是那个真的输入框。
- 提示：① 从 `react` 引入 `useRef`。 ② 在按钮的点击里用它。 ③ `nameRef.current.focus()`。
- 过关前问：把 `nameRef.current.focus()` 直接写在组件里、不放进点击，会怎样？
- 参考答案：第一次算的时候输入框还没有，`current` 是 `null`，会报错。画的时候不读也不改 ref。

**第 2 步**
- 先讲：先请他照样写 `<TextBox ref={phoneRef} />`，看行不行。
- 必讲：`TextBox` 收到了一个叫 `ref` 的 prop，但它没有往下交。让它收下 `ref`，再写到里面的 `<input>` 上。
- 提示：① 参数里加 `ref`。 ② 写成 `<input ref={ref} />`。 ③ 外面和第 1 步一样用。
- 过关前问：旧代码里有一个 `forwardRef`，是做什么的？
- 参考答案：React 19 以前，`ref` 不能当普通的 prop 传，要用它包一层。新代码不用了，看到要认得。

**第 3 步**
- 先讲：先点两次“开始”，数一数一秒跳几下。
- 必讲：`setInterval` 会还你一个编号，要用它才能停。编号要在几次画之间留着，但页面上不显示，改了也不用重新画，所以放 ref：`timerRef.current = setInterval(…)`。
- 提示：① 停：`clearInterval(timerRef.current)`。 ② 开始之前，先停掉上一个。 ③ 用普通变量行吗？重新算一次它还在吗？
- 过关前问：`seconds` 能不能也放 ref？
- 参考答案：不能，它要显示在页面上。改 ref，页面不会变。
- 补一句：这页要是会被关掉，计时器也得跟着停，下一个主题讲。

### 跳过小题的答案（只给 AI 看）

1. 用 `useRef`，把它写在元素的 `ref` 上。
2. 组件收下 `ref` 这个 prop，写到里面的输入框上。
3. 放 ref，它不用显示。

### 常见错误（只给 AI 看）

- 忘了 `.current`。
- 用 ref 直接改 React 管着的文字，下次重新画，又被盖掉，或者出错。
- 什么都用 `document.querySelector`。页面上有两个一样的组件时，就找错了。

### 讲清楚

1. 状态和 ref 都能记东西，怎么选？
2. 英文试一句：When would you use a ref instead of state?

答案要点（只给 AI 看）：

1. 变了以后页面要跟着变，用状态。只是自己记一下，或者要拿到真的元素，用 ref。
2. When I need to remember something that doesn't affect what's on screen, like a timer ID, or when I need the real DOM element, like for focus.

### 下一个主题

useEffect：和外面同步。
