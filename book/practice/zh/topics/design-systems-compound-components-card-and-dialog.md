---
name: 组合式组件：Card 和 Dialog
line: 第八个 prop 加上去，卡片还是放不下第二个按钮。
need: 会用 children、useRef 和 context
time: 约 45 分钟
out: 一套能自由拼的 Card，和一个拼得错会提醒你的 Dialog
checked: 2026-12-26
---
## 主题 · 组合式组件：Card 和 Dialog

### 开始前问

1. 搭积木和买拼好的模型，各有什么好？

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
import './ui.css';

function Card({ title, subtitle, badge, text, showButton, buttonText, onButtonClick }) {
  return (
    <section className="card">
      <h2>{title} {badge && <span className="badge">{badge}</span>}</h2>
      {subtitle && <p>{subtitle}</p>}
      {text && <p>{text}</p>}
      {showButton && <button onClick={onButtonClick}>{buttonText}</button>}
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>我的报名</h1>
      <Card title="陶艺" badge="明天" subtitle="周六 10:00" showButton buttonText="取消报名"
        onButtonClick={() => console.log('要取消陶艺')} />
      <Card title="上课前要知道" text="穿不怕脏的衣服；提前十分钟到。" />
    </main>
  );
}
```

`src/ui.css`：

```css
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; color: #1c2733; }
.card { margin-bottom: 16px; padding: 16px; border: 1px solid #75828e; border-radius: 8px; }
.card h2 { margin: 0 0 8px; font-size: 1.25rem; }
.card-footer { display: flex; gap: 8px; margin-top: 16px; }
.badge { padding: 2px 8px; border-radius: 8px; background: #eaf1f8; font-size: 0.875rem; }
dialog { padding: 24px; border: 1px solid #75828e; border-radius: 8px; }
dialog::backdrop { background: rgb(0 0 0 / 0.5); }
```

### 跳过小题

1. （第 1 步）卡片要多放一个按钮，为什么不再加一个 prop？
2. （第 3 步）“打开”按钮和弹窗内容是两个组件，它们怎么说上话？
3. （第 4 步）把 `DialogClose` 放在 `Dialog` 外面，该发生什么？

### 学完能做到

- 把一个 props 很多的组件，拆成几块能拼的。
- 用 context 让几块互相配合，并在拼错时说清楚。

### 不讲

从零写一个不用 `<dialog>` 的弹窗、动画、复杂的菜单。

### 依据

[React：用 context 深层传递](https://zh-hans.react.dev/learn/passing-data-deeply-with-context)、[React：useId](https://zh-hans.react.dev/reference/react/useId)、[MDN：dialog](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Elements/dialog)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 给陶艺卡加一个“改时间”，给“上课前要知道”换成列表，看旧 `Card` 要改几处 | 说得出每来一个要求，`Card` 自己就要改一次 |
| 2 | 拆成 `Card`、`CardTitle`、`CardFooter`，重写这两张卡 | 两张卡都放得下新内容；三个组件都只管外框和位置 |
| 3 | 用 `<dialog>` 和 context 做 `Dialog` 一套，点“取消报名”先问一句 | 键盘打开后焦点在弹窗里；按 Esc 关上，焦点回到“取消报名” |
| 4 | 把 `DialogClose` 放到 `Dialog` 外面试试，让它报一句看得懂的话 | Console 里的红字写明了该放在哪；改回来以后一切正常 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先照老办法加，体会一下难处，不用真的改完。
- 必讲：旧的 `Card` 替你想好了里面放什么：最多一个按钮，正文只能是一句话。每多一种内容，就要多一个 prop。
- 提示：① 第二个按钮，要加哪几个 prop？ ② 正文要放列表，`text` 够不够？ ③ 数一数现在有几个 prop，加完有几个。
- 过关前问：`showButton` 和 `buttonText`，只传了一个会怎样？
- 参考答案：只传 `showButton`，出来一个没有字的按钮；只传 `buttonText`，什么也不出来。都不报错。

**第 2 步**
- 先讲：换个方向：`Card` 只给框和几个位置，内容由用的人放。
- 必讲：这叫组合式组件（compound components）：几块小的，单独看没什么用，拼在一起是一件东西。每一块都收 `children`。
- 提示：① 新建 `src/Card.jsx`，写三个，都 `export`。 ② `CardFooter` 用 `ui.css` 里的 `card-footer`，标题直接用 `h2`。 ③ 角标“明天”不用新组件，放在 `CardTitle` 里就行。
- 过关前问：拆开以后，有人把 `CardFooter` 写在最上面，怎么办？
- 参考答案：这就是自由的代价。常用的样子写进说明里，给人抄；真的不能乱的地方，才收回来由组件管。

**第 3 步**
- 先讲：弹窗也是几块：打开的按钮、内容、标题、关闭的按钮。它们要一起知道是哪一个 `<dialog>`。
- 必讲：`Dialog` 自己不画东西，只用 context 往下放两样：一个 `ref`，指着 `<dialog>`；一个 `useId()` 造的编号，给标题和 `aria-labelledby` 用，读屏软件打开时就会念标题。用的人不用管它们。
- 提示：① `const DialogContext = createContext(null);`，`Dialog` 里 `return <DialogContext value={{ ref, titleId }}>{children}</DialogContext>;`。 ② `DialogTrigger` 点了 `ref.current.showModal()`，`DialogClose` 点了 `ref.current.close()`，再调用传进来的 `onClick?.()`。 ③ `DialogContent` 是 `<dialog ref={ref} aria-labelledby={titleId}>`，把“先不取消”放在前面，焦点先落在它上面。
- 过关前问：为什么编号用 `useId()`，不直接写 `id="title"`？
- 参考答案：一页里有两个弹窗时，两个 `title` 就重了，读屏软件会念错。
- 他忘了 `<dialog>` 的，提醒一句：`showModal()` 会把焦点放进去，关上时还回来，Esc 也能关，都是浏览器做的。

**第 4 步**
- 先讲：能自由拼，就一定有人拼错。先看拼错时是什么样。
- 必讲：没放在 `Dialog` 里，`useContext` 拿到的是 `null`，报的错是“不能从 null 里取 ref”，看不出哪里错了。在一个地方先查，再说人话。
- 提示：① 写一个 `useDialog()`，里面 `useContext`，是 `null` 就 `throw new Error('…要放在 <Dialog> 里面')`。 ② 几块都改用它。 ③ 看完把 `DialogClose` 放回去。
- 过关前问：直接报错，整页都白了，会不会太凶？
- 参考答案：这是写代码时的错，一写就看得见，不会带到用户那里。悄悄没反应，才会漏过去。

### 跳过小题的答案（只给 AI 看）

1. 每多一种内容就要多一个 prop，加不完。让用的人自己放进去。
2. 外面包一个 `Dialog`，用 context 把同一个 `ref` 分给它们。
3. 直接报错，说清该放在哪里。

### 常见错误（只给 AI 看）

- `Dialog` 自己画了一个 `div`，把卡片底部的排列弄乱了。它只要放 context。
- `ref` 写成了普通变量，每次重新算就没了。
- 什么都拆，一个只在一页用的小块也拆成五个组件。

### 讲清楚

1. 什么样的组件值得拆成几块，什么样的留一个就好？
2. 英文试一句：What is a compound component?

答案要点（只给 AI 看）：

1. 里面的内容每次都不同，就拆；里面固定，只有几个选择，就留一个，像按钮。
2. It's a set of small components that work together, like Dialog, DialogTrigger and DialogContent. They share state through context, so the caller just arranges them.

### 下一个主题

用 Storybook 写组件说明。
