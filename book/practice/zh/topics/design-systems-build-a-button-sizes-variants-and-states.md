---
name: 做一个 Button：大小、样式和状态
line: 只想先收藏，表单却交出去了。
need: 会写 React 组件和 props，会用 CSS 变量
time: 约 45 分钟
out: 一个有三种样式、两种大小，状态齐全的 Button
checked: 2026-12-26
---
## 主题 · 做一个 Button：大小、样式和状态

### 开始前问

1. 一个按钮，除了平时的样子，还会有哪些样子？

### 起始代码

这一组接着用 React 那一组的项目 `react-signup`。它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
npm create vite@latest react-signup -- --template react --no-interactive &&
cd react-signup &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

看到 `Operation cancelled`，是这里已经有一个 `react-signup`：里面的文件没动，但后面两行可能还是跑了。先停下，敲 `pwd`：最后是 `react-signup`，就是已经进到里面了，用 `ls` 看有什么；不是，就用 `ls react-signup` 看。是上次的，就接着用；不是，就换个新名字再建：已经进到里面的，先用 `cd ..` 退出来，再把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

先看 `src/App.jsx` 和 `src/ui.css`，后一个可能还没有。里面有自己写的、想留的，就各抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`，看到新文件了再换。换了以后页面没变，就看 `src/main.jsx` 里引的是不是 `./App.jsx`。

再打开 `src/main.jsx`，把 `import './index.css'` 那一行删掉，已经没有就不用管。那是自带的样式，留着会混进来。然后照下面写，没有的文件就新建。

`src/App.jsx`：

```jsx
import { useState } from 'react';
import './ui.css';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    await wait(2000);
    setSending(false);
    console.log('报上了');
  }

  return (
    <main>
      <h1>陶艺</h1>
      <form onSubmit={handleSubmit}>
        <label>名字 <input required /></label>
        <button>报名</button>
        <button>先收藏</button>
      </form>
      <h2>已经报的</h2>
      <p>水彩，周日 14:00 <button>改时间</button> <button>取消报名</button></p>
    </main>
  );
}
```

`src/ui.css`：

```css
:root {
  --page: #ffffff;
  --text: #1c2733;
  --line: #75828e;
  --action: #1f5a96;
  --action-strong: #17466f;
  --danger: #a3282c;
  --danger-strong: #7d1d20;
  --on-action: #ffffff;
}
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: var(--page); color: var(--text); }
```

### 跳过小题

1. （第 1 步）表单里的 `<button>`，不写 `type`，点了会怎样？
2. （第 3 步）为什么用 `:focus-visible`，不用 `outline: none`？
3. （第 4 步）正在提交时，按钮加上 `disabled`，用键盘的人会遇到什么？

### 学完能做到

- 做一个 Button，样式和大小各从几个固定的选择里挑。
- 把悬停、按下、焦点、停用和加载五种状态都做出来。

### 不讲

只有图标的按钮、长得像按钮的链接、props 该开放到什么程度，下一个主题会做。

### 依据

[MDN：button](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Elements/button)、[MDN：:focus-visible](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Selectors/:focus-visible)、[W3C：目标大小](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 填好名字，点“先收藏”，等两秒看 Console；写 `Button`，默认不提交，再换掉四个按钮 | 点“先收藏”，Console 里不再出现“报上了”；点“报名”还会 |
| 2 | 加 `variant` 和 `size`，样式写进 `Button.css` | “报名”是主要的，“先收藏”和“改时间”是次要的，“取消报名”是危险的；下面两个小一号 |
| 3 | 做悬停、按下、键盘焦点和停用 | 用鼠标、Tab 键各走一遍都看得出在哪；停用的样子一眼看得出按不了 |
| 4 | 加 `loading`；先用 `disabled` 做，看焦点去了哪，再改 | 提交时按钮写着请稍等，连按回车只报一次，焦点还在它身上 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：四个按钮长得一样，“先收藏”还会把表单交出去。先看见这个毛病。
- 必讲：表单里的 `<button>` 不写 `type`，就是 `submit`。组件里把默认改成 `button`，要提交的那个自己写明 `type="submit"`。
- 提示：① 新建 `src/Button.jsx`，`export function Button({ type = 'button', children, ...rest })`。 ② 里面是 `<button {...rest} type={type}>{children}</button>`。 ③ `...rest` 把没列出来的都收着，原样交给里面的 `button`，`onClick` 才不会丢。
- 过关前问：为什么不让 `submit` 当默认？
- 参考答案：忘了写的时候，“什么都不发生”比“偷偷交出去”好发现，也不会出事。

**第 2 步**
- 先讲：样式不是随便选颜色，是说这个按钮有多要紧。
- 必讲：`variant` 是 `primary`、`secondary`、`danger` 三选一，`size` 是 `medium`、`small` 二选一，都有默认值。拼成类名：`` `button button-${variant} button-${size}` ``。共同的写在 `.button`，不同的各写各的。
- 提示：① 样子是：主要的，实心蓝；次要的，白底加边框；危险的，实心红。颜色 `ui.css` 里都起好名字了。 ② `font: inherit` 让按钮的字跟着页面走。 ③ 高度用 `min-height`，不用 `height`，字多了才撑得开。
- 过关前问：小的按钮，能不能做成 20 像素高？
- 参考答案：太小，手指按不准。W3C 的最低要求是 24 乘 24 像素，手机上常用的按钮做到 44 更稳。

**第 3 步**
- 先讲：平时的样子只是其中一种。设计稿常常只画了它。
- 必讲：四种都要看得出来：`:hover` 是鼠标在上面，`:active` 是正按着，`:focus-visible` 是键盘走到了，`:disabled` 是按不了。焦点框不能去掉，去掉了，用键盘的人不知道自己在哪。
- 提示：① 焦点：`outline: 3px solid var(--action); outline-offset: 2px;`。 ② 停用的不要只调淡，可以换成虚线边框。 ③ 给“改时间”临时加上 `disabled` 看看，看完去掉。
- 过关前问：用鼠标点一下，焦点框没出来，是坏了吗？
- 参考答案：没坏。`:focus-visible` 让浏览器自己判断，鼠标点按钮时一般不显示，键盘走到时才显示。

**第 4 步**
- 先讲：先用最顺手的做法：`disabled={loading}`，字换成“请稍等…”。用 Tab 走到“报名”，按回车，马上在 Console 里敲 `document.activeElement`，两秒内要敲完；来不及就把 `wait(2000)` 改成 `wait(8000)`。
- 必讲：按钮一停用，焦点就掉到了 `body` 上，提交完也不会自己回来。改用 `aria-disabled`：告诉读屏软件现在按不了，但焦点留得住。它不会真的拦住点击，要自己拦。
- 提示：① `aria-disabled={loading || undefined}`。 ② 把 `onClick` 从 `rest` 里拿出来，自己包一层：`loading` 时 `event.preventDefault()`，然后 `return`；不是就 `onClick?.(event)`。 ③ 停用的样式也要给 `.button[aria-disabled="true"]` 一份。
- 过关前问：为什么 `loading` 时要 `preventDefault()`，光 `return` 不行吗？
- 参考答案：它是提交按钮。只 `return`，自己的 `onClick` 没跑，浏览器还是会把表单交出去。
- 补一句：按钮拦住了，服务器那边还是要防重复。

### 跳过小题的答案（只给 AI 看）

1. 会提交表单，因为默认就是 `submit`。
2. 去掉焦点框，用键盘的人就不知道自己在哪。`:focus-visible` 让键盘用户看得见，鼠标点时一般不显示。
3. 焦点会从按钮上掉下来，回到整页。

### 常见错误（只给 AI 看）

- `{...rest}` 写在最后面，外面传的 `className` 把自己的盖掉了。
- 只做了悬停。手机上没有悬停，用手机的人什么也看不到。
- 加载时字变长，把旁边的按钮挤走，人手一快就按错了。可以给它留够宽度。

### 讲清楚

1. 设计稿上只有一个蓝色按钮，你会追着问哪几件事？
2. 英文试一句：What states does a button need?

答案要点（只给 AI 看）：

1. 悬停、按下、键盘焦点、停用、加载时什么样，字很长时怎么办，什么时候用次要的那种。
2. Default, hover, active, keyboard focus, disabled and loading. While it's loading I keep the focus on it and ignore extra clicks.

### 下一个主题

组件的 props 怎么设计。
