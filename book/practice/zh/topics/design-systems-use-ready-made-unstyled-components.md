---
name: 用现成的无样式组件
line: 自己写的菜单，鼠标点着挺好，方向键按下去，什么也没有。
need: 会写 React 组件，会用 npm 装东西
time: 约 45 分钟
out: 一个键盘能用、长得像自己网站的“更多”菜单
where: react-signup
checked: 2026-12-26
---
## 讲解

想自己做一只挂钟。

木板锯圆，砂纸磨过，画上十二个数字，三点那儿画了只猫。机芯是买的，巴掌大一个黑盒子，背面装一节电池。

没有人觉得，这只钟不是你做的。

### 看得见的，和背面的

猫是你的，准不准，是机芯的。

网页上有些东西，也是这样。一个点开的小窗，看着就是一块白底，几行字。背面有一堆事：按 Esc 要关，点别处要关，要压在别的东西上面，别被切掉半边。

这些有的浏览器就自带。新建一个空文件夹，存成 `clock.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>挂钟</title>
<style>
  body { margin: 40px; font-family: system-ui, sans-serif; }
  .box { height: 40px; overflow: hidden; }
</style>
<div class="box">
  <button popovertarget="back">看背面</button>
  <div id="back" popover>一节 5 号电池，去年十月换的。</div>
</div>
</html>
```

点“看背面”，小窗出来了。按 Esc，关了。再点开，点一下空白的地方，也关了。外面那个 `.box` 只有 40 像素高，还写着多出来的要切掉，小窗照样完整，它被放到了最上面一层。

一行 JavaScript 都没写。

### 猫还是你画

它自带的样子很素，一圈黑边，摆在正中间。在 `</style>` 前面加上：

```css
#back {
  padding: 24px; border: 0; border-radius: 16px;
  background: #22403a; color: #f6efe0;
}
#back::backdrop { background: rgb(0 0 0 / 0.4); }
```

样子全换了，Esc 照样关。

只管怎么动，不管长什么样，这样的东西叫无样式组件（unstyled），也叫 headless，没有头的。黑盒子当然没有脸，脸是你的事。

### 指针装在哪根轴上

浏览器自带的只有几样。要一个能按上下键选的菜单，能边打字边筛的单子，就得去装别人做好的机芯，比如 [Base UI](https://base-ui.com/react/overview/quick-start)。

机芯背面看着复杂，正面只露出几根轴，等你把指针插上去。无样式的组件也会露出这么几处：现在开着没有，停在哪一项，都写在标签的属性上，常常是 `data-` 开头的。你的样式照着属性写，它转到哪儿，样子就跟到哪儿。

所以装上以后的第一件事，不是写样式，是打开“检查”，一边按方向键，一边看哪个属性在动。

### 自己绕一个机芯

也可以全都自己写。菜单嘛，点一下出来，再点一下回去，十行。

十行的那种，用鼠标的人觉得没问题。然后有人按方向键，有人按 Esc，有人选完了，再按 Tab，跑到了页面最上面。补一样，再补一样，补到第五样的时候，会想起机芯十五块一个。

还有些你听不见。读屏软件要知道这是个菜单，有几项，现在在第几项。这些不出声，也不报错，只有用到的人知道。

自己绕一个，拿来弄懂它怎么走，很值得。挂到客厅墙上那只，用买的。

### 也不是样样都要买

墙上要的只是个日历，就别去买机芯。五个城市里选一个，`<select>` 自带，手机上还会弹出系统的转盘。问一句“确定吗”，有 `<dialog>`。先翻翻家里有什么。

真要买，先看几样：最近还有没有人在修，写没写清楚键盘怎么用，装上以后网页要重多少。

装好也别走开。对着钟站一分钟，按一遍 Tab、Esc、方向键。机芯是好的，指针插歪了，它一样不准。

## 主题 · 用现成的无样式组件

### 开始前问

1. 一个点开的下拉菜单，你觉得要写多久？除了打开和关上，还要管什么？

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

function MoreMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="menu">
      <button className="trigger" onClick={() => setOpen(!open)}>更多</button>
      {open && (
        <div className="popup">
          <div className="item" onClick={() => console.log('改时间')}>改时间</div>
          <div className="item" onClick={() => console.log('加一个人')}>加一个人</div>
          <div className="item" onClick={() => console.log('取消报名')}>取消报名</div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <main>
      <h1>我的报名</h1>
      <p>英语，周六 10:00</p>
      <MoreMenu />
      <p><a href="#help">上课前要知道</a></p>
    </main>
  );
}
```

`src/ui.css`：

```css
:root { --page: #ffffff; --text: #1c2733; --line: #75828e; --hover: #eaf1f8; --action: #1f5a96; }
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: var(--page); color: var(--text); }
.menu { position: relative; }
.trigger { min-height: 44px; padding: 0 20px; border: 1px solid var(--line); border-radius: 8px; background: var(--page); color: var(--action); font: inherit; }
.popup { padding: 8px; border: 1px solid var(--line); border-radius: 8px; background: var(--page); }
.menu .popup { position: absolute; top: 52px; left: 0; }
.item { padding: 12px 16px; border-radius: 4px; }
.item:hover { background: var(--hover); }
```

### 跳过小题

1. （第 1 步）菜单打开以后，按 Esc、点别处、按方向键，各该发生什么？
2. （第 3 步）无样式的组件，“无样式”是什么意思？
3. （第 4 步）只是一段点一下才展开的说明，要不要装组件库？

### 学完能做到

- 说出一个菜单除了样子还要管哪些事，并用键盘查一遍。
- 用现成的无样式组件换掉自己写的，套上自己的 token。

### 不讲

自己从头写一个无障碍的菜单、带样式的组件库、子菜单。

### 依据

[W3C：菜单按钮](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)、[Base UI：开始使用](https://base-ui.com/react/overview/quick-start)、[Base UI：Menu](https://base-ui.com/react/components/menu)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 只用键盘试自己写的菜单，再点点别处，把不对的列出来 | 至少列出五条，每条写着按了什么、应该怎样、现在怎样 |
| 2 | 装 Base UI，照它的文档把菜单换掉，拿同一张单子再试一遍 | 单子上每一条都重新试过，写着现在的结果 |
| 3 | 套上自己的样式，用鼠标和方向键时都看得出停在哪一项 | 用方向键走，停着的那一项有底色；Tab 到“更多”时有焦点框 |
| 4 | 收进自己的 `MoreMenu.jsx`，再判断四件事要不要用库 | `App.jsx` 里没有 `@base-ui`；四件事各有一句理由 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先放下鼠标，用键盘试。
- 必讲：W3C 写过一个菜单该怎样：打开后焦点进到第一项，方向键上下走，回车选中，选完就关上，Esc 关上，焦点回到按钮。自己写的这个，除了打开，一条都没有。
- 提示：① Tab 到“更多”，按回车，再按向下。 ② 按 Esc，点一下标题，看关不关。 ③ 选了“加一个人”，它关了吗？再在“检查”里看，每一项是什么标签？
- 过关前问：把每一项换成 `<button>`，够了吗？
- 参考答案：能用 Tab 走到了，好一些。可是方向键、Esc、点别处关上、焦点回去，还都没有。

**第 2 步**
- 先讲：这些事很多人写过、改过很多年了。可以只借它的行为，不借它的样子。
- 必讲：在另一个终端里运行 `npm install @base-ui/react`，再 `import { Menu } from '@base-ui/react/menu';`。它是几块拼起来的：`Menu.Root` 包着 `Menu.Trigger`，和 `Menu.Portal` 里面的 `Menu.Positioner`、`Menu.Popup`、`Menu.Item`。`Portal` 会把菜单放到页面最外层，免得被别的框盖住或切掉。
- 提示：① 先请他打开“依据”里 Menu 那一页，看第一个例子的结构。 ② `className` 照旧传，三项都换成 `<Menu.Item className="item" onClick={…}>`。 ③ `open` 那个状态和外面的 `div` 都不要了，它自己管。
- 过关前问：菜单放到了页面最外层，那原来 `.menu .popup` 那条样式还管用吗？
- 参考答案：不管用了，它不在 `.menu` 里面了。位置交给 `Positioner`，那条可以删。
- 第一次用它，请照它的开始使用页，给 `#root` 加上 `isolation: isolate;`，菜单才一定在最上面。

**第 3 步**
- 先讲：无样式，是说它不带颜色和间距，样子全由你定。
- 必讲：用方向键走的时候，没有 `:hover`。它会在停着的那一项上写 `data-highlighted`，样式照着它写，鼠标和键盘就一样了：`.item[data-highlighted] { background: var(--hover); }`。
- 提示：① 打开菜单，在“检查”里看那一项，按方向键，看哪个属性在跑。 ② 旧的 `.item:hover` 可以换掉。 ③ 按钮的焦点框用 `:focus-visible`，菜单的位置写在 `Positioner` 上：`sideOffset={8}` 留出空隙；它默认和按钮居中对齐，会往左边歪出去，加 `align="start"` 就和按钮左边对齐。
- 用鼠标点开时，哪一项都没有底色，这是正常的，按一下方向键就有了。
- 过关前问：为什么不直接用一套带样式的组件库？
- 参考答案：也可以，做内部工具常这么做，更快。要长得像自己的牌子时，改别人的样式常常比自己写还累。

**第 4 步**
- 先讲：别让每一页都直接用别人的库。
- 必讲：自己包一层，只露出这个网站要的，比如 `<MoreMenu items={[…]} />`。以后换库，只改一个文件。
- 提示：① 新建 `src/MoreMenu.jsx`，每一项有名字和点了做什么。 ② 把 `@base-ui` 都留在这个文件里。 ③ 判断这四件事：从五个城市里选一个；确认要不要取消；从三百门课里边打字边找；选一个日期。先想浏览器自带的有没有。
- 过关前问：装一个库以前，你会看它什么？
- 参考答案：最近还有没有人维护，键盘和读屏软件说得清不清楚，会让页面变大多少，换掉它难不难。
- 四件事可以这样答：选城市用 `<select>`，确认用 `<dialog>`，选日期先试 `<input type="date">`，边打字边找才值得用库。说得通就算对。

### 跳过小题的答案（只给 AI 看）

1. Esc 关上，焦点回到按钮；点别处也关上；方向键上下走。
2. 只带行为和键盘操作，不带颜色和间距。
3. 不用，自带的 `<details>` 就够，键盘也能用。

### 常见错误（只给 AI 看）

- 用了库就不再试了。样式没写对，键盘走到哪还是看不出来。
- 装了一整套，只为了一个菜单。
- 照着别的版本的教程写，名字对不上。以装上的那一版的文档为准。

### 讲清楚

1. 给老板讲：菜单看着这么简单，为什么要用别人的库？
2. 英文试一句：Why would you use an unstyled component library?

答案要点（只给 AI 看）：

1. 看得见的部分简单，看不见的键盘、焦点和读屏软件难，别人已经修了很久。样子还是我们自己的。
2. It handles the hard behaviour, like keyboard control and focus, and I keep full control of the styling. I still test it with a keyboard myself.

### 下一个主题

从 Figma 到代码，怎么对上。
