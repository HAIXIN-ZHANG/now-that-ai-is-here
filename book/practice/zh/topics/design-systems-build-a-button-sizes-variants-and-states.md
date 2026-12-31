---
name: 做一个 Button：大小、样式和状态
line: 只想先收藏，表单却交出去了。
need: 会写 React 组件和 props，会用 CSS 变量
time: 约 45 分钟
out: 一个有三种样式、两种大小，状态齐全的 Button
where: react-signup
checked: 2026-12-26
---
## 讲解

到了朋友家门口，按门铃。

没听见响。是坏了，还是里面响了我听不见？再按一次，会不会太急？

你站在那儿，手举着。

### 按钮要回话

新建一个空文件夹，存成 `bell.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>门铃</title>
<style>
  body { margin: 40px; font-family: system-ui, sans-serif; }
  .bell {
    min-height: 44px; padding: 0 24px; font: inherit;
    border: 2px solid #2f5d50; border-radius: 8px;
    background: #2f5d50; color: #ffffff;
  }
</style>
<button class="bell">按铃</button>
<button class="bell" disabled>按铃</button>
</html>
```

第一个，点一下，纹丝不动。第二个写了 `disabled`，根本按不了，可它和第一个长得一样。

设计图上画的，往往就是这么一个，平平静静，还没人碰过。真的按钮，一天里有好几副样子。

### 一天里的几副样子

在 `</style>` 前面加上：

```css
.bell:hover { background: #24493f; }
.bell:active { background: #17312a; }
.bell:focus-visible { outline: 3px solid #b5502b; outline-offset: 3px; }
.bell:disabled {
  background: #ffffff; color: #5b6770;
  border-style: dashed; border-color: #5b6770;
}
```

挨个试：

- **鼠标移上去**，深一点。它说，对，就是我。这是 `:hover`。
- **按住不放**，再深一点。它说，按到了。这是 `:active`。
- **按 Tab 键走过来**，外面多一圈。它说，你现在站在我门口。这是 `:focus-visible`。
- **第二个**，虚线，白底。它说，今天不行。这是 `:disabled`。

这几条的先后有讲究。按住的时候，鼠标也在上面，两条都算数，写在后面的赢。把 `:active` 挪到 `:hover` 上面，按下去就没有变化了。

手机上没有鼠标移上去这回事，手指一来就是按。所以要紧的话，别只写在 `:hover` 里。

### 还有一副，图上最常漏

里面已经在响了，人正从沙发上站起来。这段时间，门铃该是什么样？

交表单，下载，付钱，都有这么一段。这时候最怕没有动静，没动静，人就再按一次。所以要有一个“正在办”的样子，换几个字也行：正在叫人……

难的在后面：这时候再按，不该再响第二遍；用键盘的人，不能因为它换了样子，就不知道自己站在哪儿了。顺手写个 `disabled`，好像两样都解决了。是不是真的，练习里去看。

### 有的门铃要响一点

一扇门上，可能不止一个按钮。按铃，留言，报火警。三个长得一样，紧张的时候就会按错。

于是要分几种样子，代码里常叫 `variant`。它分的不是颜色，是分量：

- 最想让人按的，实心的，一块地方有一个就够。
- 也可以按的，只有一圈边。
- 按了收不回来的，用另一种颜色，字也要写明白。

要是图上出现第四种蓝，先问一句：它比哪个重，比哪个轻？答不上来，就是还没想好它是哪一种。

### 手指头有多大

大小也别随手定，给两三种，起个名字，`medium`、`small`。小的可以小，不能小到按不准。无障碍的标准里有一条，[至少 24 乘 24 像素](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)，周围够空的时候有些例外。常按的，大家多半做到 44 左右。

写 `min-height`，别写 `height`。“按铃”两个字刚刚好，哪天换成“请按这里呼叫管理员”，再把浏览器的字调大一号，写死的那种，字就从门铃里漫出来了。

## 主题 · 做一个 Button：大小、样式和状态

### 开始前问

1. 一个按钮，除了平时的样子，还会有哪些样子？

### 起始代码

这一组接着用 React 那一组的项目 `react-signup`。它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

终端说 `File exists`，是这里已经有一个 `react-signup`。后面的命令都没跑，里面的文件没动。用 `ls react-signup` 看有什么：是上次练的，就用 VS Code 打开它接着用；不是，就换个新名字，把那段里的两处 `react-signup` 都换掉。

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
      <h1>英语</h1>
      <form onSubmit={handleSubmit}>
        <label>名字 <input required /></label>
        <button>报名</button>
        <button>先收藏</button>
      </form>
      <h2>已经报的</h2>
      <p>数学，周日 14:00 <button>改时间</button> <button>取消报名</button></p>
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

只有图标的按钮、props 该开放到什么程度，下一个主题会做。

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
- 参考答案：太小，手指容易按偏。W3C 有一条要求是 24 乘 24 像素，也有例外，比如旁边留够了空。这一课的目标是：平时的按钮 44 高，小的也不低于 24。

**第 3 步**
- 先讲：平时的样子只是其中一种。设计稿常常只画了它。
- 必讲：四种都要看得出来：`:hover` 是鼠标在上面，`:active` 是正按着，`:focus-visible` 是键盘走到了，`:disabled` 是按不了。焦点框不能去掉，去掉了，用键盘的人不知道自己在哪。
- 提示：① 焦点：`outline: 3px solid var(--action); outline-offset: 2px;`。 ② 停用的不要只调淡，可以换成虚线边框。 ③ 给“改时间”临时加上 `disabled` 看看，看完去掉。
- 过关前问：用鼠标点一下，焦点框没出来，是坏了吗？
- 参考答案：没坏。`:focus-visible` 让浏览器自己判断，鼠标点按钮时一般不显示，键盘走到时才显示。

**第 4 步**
- 先讲：先用最顺手的做法：`disabled={loading}`，字换成“请稍等…”。用 Tab 走到“报名”，按回车。等它变回“报名”，先别碰鼠标，看焦点框还在不在它身上，再按一次 Tab，看从哪里接着走。请他说看到了什么。
- 必讲：按钮停用了，就可能接不住焦点。各个浏览器不完全一样，以他看到的为准；在 Chrome 里，常常是焦点框没了，提交完也不会自己回来。改用 `aria-disabled`：告诉读屏软件现在按不了，但焦点留得住。它不会真的拦住点击，要自己拦。
- 提示：① `aria-disabled={loading || undefined}`。 ② 把 `onClick` 从 `rest` 里拿出来，自己包一层：`loading` 时 `event.preventDefault()`，然后 `return`；不是就 `onClick?.(event)`。 ③ 停用的样式也要给 `.button[aria-disabled="true"]` 一份。
- 过关前问：为什么 `loading` 时要 `preventDefault()`，光 `return` 不行吗？
- 参考答案：它是提交按钮。只 `return`，自己的 `onClick` 没跑，浏览器还是会把表单交出去。
- 补一句：按钮拦住了，服务器那边还是要防重复。

### 跳过小题的答案（只给 AI 看）

1. 会提交表单，因为默认就是 `submit`。
2. 去掉焦点框，用键盘的人就不知道自己在哪。`:focus-visible` 让键盘用户看得见，鼠标点时一般不显示。
3. 按钮可能接不住焦点，焦点框没了，用键盘的人不知道自己在哪。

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
