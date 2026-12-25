---
name: 组件的 props 怎么设计
line: 又是主要的，又是危险的，又大又小，这到底是个什么按钮？
need: 会写带 props 的 React 组件，知道 `...rest` 是什么
time: 约 40 分钟
out: 一个不容易用错、用错了会说话的 Button
checked: 2026-12-26
---
## 主题 · 组件的 props 怎么设计

### 开始前问

1. 用别人写的组件时，哪种最让你头疼？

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

先看 `src/App.jsx`、`src/Button.jsx` 和 `src/ui.css`，后两个可能还没有。里面有自己写的、想留的，就各抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`，看到新文件了再换。换了以后页面没变，就看 `src/main.jsx` 里引的是不是 `./App.jsx`。

再打开 `src/main.jsx`，把 `import './index.css'` 那一行删掉，已经没有就不用管。那是自带的样式，留着会混进来。然后照下面写，没有的文件就新建。

`src/App.jsx`：

```jsx
import { Button } from './Button.jsx';
import './ui.css';

export default function App() {
  return (
    <main>
      <h1>周末课程</h1>
      <p>陶艺 <Button primary big text="报名" onButtonClick={() => console.log('报名：陶艺')} /></p>
      <p>水彩 <Button primary danger text="取消报名" onButtonClick={() => console.log('取消：水彩')} /></p>
      <p>摄影 <Button big small text="改时间" onClick={() => console.log('改时间：摄影')} /></p>
      <p>木工 <Button primary text="满员了" disabled onButtonClick={() => console.log('报名：木工')} /></p>
      <p>书法 <Button primary color="#e8c547" text="报名" onButtonClick={() => console.log('报名：书法')} /></p>
      <p>陶艺 <Button small icon="×" aria-label="不再显示陶艺" onButtonClick={() => console.log('不再显示')} /></p>
    </main>
  );
}
```

`src/Button.jsx`：

```jsx
export function Button({ primary, danger, big, small, color, text, icon, onButtonClick }) {
  let className = 'button';
  if (primary) className += ' button-primary';
  if (danger) className += ' button-danger';
  if (big) className += ' button-big';
  if (small) className += ' button-small';

  return (
    <button className={className} style={{ background: color }} onClick={onButtonClick}>
      {icon} {text}
    </button>
  );
}
```

`src/ui.css`：

```css
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; color: #1c2733; }
.button { min-height: 44px; padding: 0 20px; border: 1px solid #75828e; border-radius: 8px; background: #ffffff; color: #1c2733; font: inherit; }
.button-primary { background: #1f5a96; color: #ffffff; }
.button-danger { background: #a3282c; color: #ffffff; }
.button-big { min-height: 56px; font-size: 1.25rem; }
.button-small { min-height: 32px; font-size: 0.875rem; }
.button:disabled { background: #ffffff; color: #1c2733; border-style: dashed; }
```

### 跳过小题

1. （第 1 步）`<Button big small>`，会是大的还是小的？
2. （第 2 步）四个开关，一共能拼出多少种？
3. （第 3 步）给自己的 `Button` 写了 `disabled`，它一定按不了吗？

### 学完能做到

- 把互相打架的开关，换成一个有固定选择的 prop。
- 让自己的组件接得住原来标签的属性，并说得出哪些故意不开放。

### 不讲

用 TypeScript 限制可选的值、一次改动影响很多项目时怎么发版本。

### 依据

[React：给组件传 props](https://zh-hans.react.dev/learn/passing-props-to-a-component)、[React：DOM 组件的共同属性](https://zh-hans.react.dev/reference/react-dom/components/common)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 每个按钮都看一眼、点一下，记下和写的人想的不一样的地方 | 找出至少四处：打架的开关、没反应的、停用没用的、看不清的 |
| 2 | 把四个开关换成 `variant` 和 `size`，各给一个默认值 | 写不出又大又小的按钮；说得出从几种拼法减到了几种 |
| 3 | `text`、`icon` 换成 `children`，`onButtonClick` 换成 `onClick`，其余用 `...rest` 交下去 | “改时间”点了有反应，“满员了”按不了，“×”在“检查”里有名字 |
| 4 | 拿掉 `color`；写错 `variant` 时，在 Console 里说清楚 | 写 `variant="blue"`，Console 里有一句看得懂的话；说得出“我就要黄色”时怎么回 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：当一回用这个组件的同事，只看怎么写、出来是什么。
- 必讲：六个里只有第一个是对的。“取消报名”又主要又危险；“改时间”又大又小，点了没反应；“满员了”写了 `disabled` 还能点；黄底白字看不清；“×”的名字没传下去。没有一个报错。
- 提示：① 点每一个，看 Console 少了哪一句。 ② 在“检查”里看“满员了”，有 `disabled` 吗？ ③ `Button` 的参数里，有没有 `onClick`？
- 过关前问：又大又小时，为什么刚好是小的？
- 参考答案：两个类都加上了，CSS 里小的写在后面，盖住了大的。换个顺序就变了，全靠碰巧。

**第 2 步**
- 先讲：互相只能选一个的事，不该用几个开关。
- 必讲：四个开关有十六种拼法，多数没有意义。换成两个选择：`variant` 三种，`size` 三种，一共九种，每种都说得通。默认值给最常用、最不会出事的那个。
- 提示：① `variant = 'secondary'`，`size = 'medium'`。`secondary` 就是 `.button` 本来的样子，不用另写样式。 ② 类名用 `` `button button-${variant} button-${size}` ``。 ③ `App` 里一个一个改，改一个看一眼。
- 过关前问：什么时候用真假的开关反而对？
- 参考答案：真的只有是和不是，又和别的不打架的时候，比如 `disabled`、`loading`。

**第 3 步**
- 先讲：同事本来就会用 `<button>`。让他们按老习惯写就能用。
- 必讲：名字跟着原来的标签走：用 `onClick`，不另起 `onButtonClick`；字和图标放中间，用 `children`。没列出来的，`...rest` 一起交给里面的 `<button>`，`disabled`、`aria-label` 就都通了。
- 提示：① 参数写成 `{ variant = 'secondary', size = 'medium', type = 'button', children, ...rest }`。 ② `<button {...rest} type={type} className={…}>`，自己的写在后面，不会被盖掉。 ③ “×”那个，在“检查”的 Accessibility 里看名字。
- 过关前问：不用 `...rest`，一个一个列出来行不行？
- 参考答案：行，但总会漏，漏了还不报错，就像刚才的 `disabled`。

**第 4 步**
- 先讲：每开一个口，就多一种要一直照顾的用法。
- 必讲：能传任意颜色，就等于没有约定，对比度也没人管了。拿掉它，再给写错的人一句话：`if (!VARIANTS.includes(variant)) console.error('Button 没有这种 variant：' + variant);`。
- 提示：① `const VARIANTS = ['primary', 'secondary', 'danger'];`，写在组件外面。 ② 故意写一个 `variant="blue"` 试试。 ③ 书法那个，换成现有的哪一种？
- 过关前问：同事说“这次活动就要一个黄色的”，你怎么回？
- 参考答案：先问要解决什么。只用一次，就在那一页单独写，不进组件；好几处都要，再一起商量加一种，连对比度一起定好。
- 开发时这句话会出现两次，或者合成一行、旁边写着 2。这是 `StrictMode` 故意多算一遍，不是写错。

### 跳过小题的答案（只给 AI 看）

1. 看 CSS 里哪条写在后面，全靠碰巧。
2. 十六种，多数没有意义。
3. 不一定。组件没把它交给里面的 `<button>`，就不起作用。

### 常见错误（只给 AI 看）

- 旧的 prop 还留着，说是为了方便，结果两套写法一直并存。
- `{...rest}` 写在 `className` 后面，外面传一个 `className`，样子就全没了。
- 给每一处小不同都加一个 prop，最后有三十个。

### 讲清楚

1. 怎样算一个好用的组件？从用它的人那边讲。
2. 英文试一句：How do you decide on a component's props?

答案要点（只给 AI 看）：

1. 照平时的习惯写就对，写不出没意义的样子，写错了会告诉你。
2. I use one prop with fixed choices instead of several booleans, I keep the native names like onClick, and I pass the other attributes through. I only add a prop when several places really need it.

### 下一个主题

组合式组件：Card 和 Dialog。
