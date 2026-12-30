---
name: 语义化的 token 和深色模式
line: 把白色改成深色，页面黑了，按钮上的字也看不清了。
need: 会用 CSS 变量，会用 useState
time: 约 45 分钟
out: 一个能选浅色、深色和跟随系统，刷新也记得住的页面
where: react-signup
checked: 2026-12-26
---
## 讲解

楼里每户门后都贴着一张条子：水管坏了，找老周。

去年冬天，老周退休了。

### 三十户，三十张条子

物业挨家挨户去换。换到二十几户，累了，漏了四家。那四家的水管，偏偏就在那个月坏了。

条子上该写的，其实不是老周。该写“水管坏了，找值班的”。值班的是谁，在楼下大堂写一处。老周退休，改那一处，三十张条子一张也不用动。

写颜色也有这回事。新建一个空文件夹，存成 `note.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>条子</title>
<style>
  :root {
    --cream: #fbf7ee;
    --ink: #22303c;
    --rust: #9a3f1d;

    --paper: var(--cream);
    --writing: var(--ink);
    --urgent: var(--rust);
  }
  body {
    margin: 0; padding: 24px; font-family: system-ui, sans-serif;
    background: var(--paper); color: var(--writing);
  }
  strong { color: var(--urgent); }
</style>
<p>水管坏了，<strong>先关总阀</strong>，再找值班的。</p>
</html>
```

上面三个名字，说的是这是什么颜色：奶油，墨水，铁锈。下面三个，说的是它在这儿干什么：纸，字，要紧的话。

第一种叫原始的（primitive）token，是人名。第二种叫语义化的（semantic）token，是差事。页面里的样式，只认差事，不认人。

### 夜里换一班人

有了这一层，深色模式就是换班。白天“纸”由奶油来当，夜里换一个深的。

把 `:root` 那一段换成：

```css
:root {
  color-scheme: light dark;
  --cream: #fbf7ee;
  --ink: #22303c;
  --rust: #9a3f1d;
  --night: #1b242c;
  --moon: #e6ebef;
  --peach: #f0a988;

  --paper: light-dark(var(--cream), var(--night));
  --writing: light-dark(var(--ink), var(--moon));
  --urgent: light-dark(var(--rust), var(--peach));
}
```

`body` 和 `strong` 一个字没改。把电脑调成深色外观，再调回来，两班人自己交接。

`light-dark()` 括号里两个，前一个是白班，后一个是夜班。它自己不看天色，看的是第一行 `color-scheme`。那一行说，这个页面白天夜里都有人值。删掉它试试，夜里来的还是白班那位。

2024 年以后的主流浏览器都认得 `light-dark()`。要照顾更老的，就用 `@media (prefers-color-scheme: dark)`，在里面把那三样差事重新派一遍，道理没变。

### 夜班不是白班关了灯

要紧的话为什么不能还用铁锈色？算一算。文字和底色差多少，有个数，叫对比度，普通大小的字至少要 4.5：

| 谁写在谁上面 | 对比度 |
|---|---|
| 铁锈在奶油上 | 6.33 |
| 铁锈在夜色上 | 2.32 |
| 桃色在夜色上 | 8.04 |

铁锈白天干得挺好，到了夜里，自己也黑乎乎的，谁也看不见他。所以夜里那个“要紧的话”，得找个亮的来。

也不是把颜色全部反过来就行。每一对都要重新看一遍：字和它底下的那块，是不是还分得开。

### 只是碰巧是同一个人

小楼里，修水管的和收快递的，可能都是老周。条子要不要合成一张，“有事找老周”？

先别合。今天碰巧是一个人，明天收快递的换成了小何，修水管的还是老周，合起来的那张就两头都不对。名字多两个，不要钱。

反过来，也别给每一处都单独起一个，`--third-paragraph-second-line`，那又成了三十张条子。拿不准的时候问一句：以后要变，这两处是一定一起变，还是可能分开？

### 有人就爱夜里那一班

还有的人，电脑是浅色的，偏偏看你这页想要深的。那就得有个地方让他自己选，还得记住他选过。

这件事比看上去多一个弯：明明记住了，刷新的时候，还是先白一下，才变深。怎么让它不闪，练习里会碰上。

## 主题 · 语义化的 token 和深色模式

### 开始前问

1. 你用的 App 里，深色模式可以怎么选？有没有“跟随系统”？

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

先看 `src/App.jsx`、`src/tokens.css` 和 `src/ui.css`，后两个可能还没有。里面有自己写的、想留的，就各抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`，看到新文件了再换。换了以后页面没变，就看 `src/main.jsx` 里引的是不是 `./App.jsx`。

再打开 `src/main.jsx`，把 `import './index.css'` 那一行删掉，已经没有就不用管。那是自带的样式，留着会混进来。然后照下面写，没有的文件就新建。

`src/App.jsx`：

```jsx
import './tokens.css';
import './ui.css';

export default function App() {
  return (
    <main>
      <h1>周末课程</h1>
      <section className="card">
        <h2>英语</h2>
        <p className="quiet">周六 10:00，还剩 3 位</p>
        <p><label>备注 <input /></label></p>
        <button>报名</button>
      </section>
    </main>
  );
}
```

`src/tokens.css`：

```css
:root {
  --white: #ffffff;
  --grey-100: #f2f5f8;
  --grey-300: #c9d3dd;
  --grey-600: #55636f;
  --grey-800: #2a3846;
  --grey-900: #1c2733;
  --blue-300: #8fbce6;
  --blue-600: #1f5a96;
}
```

`src/ui.css`：

```css
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: var(--white); color: var(--grey-900); }
h1 { color: var(--blue-600); }
.card { margin-bottom: 16px; padding: 16px; background: var(--grey-100); border: 1px solid var(--grey-300); }
.quiet { color: var(--grey-600); }
.card button { padding: 12px 16px; font-size: 1rem; background: var(--blue-600); color: var(--white); border: 0; }
```

### 跳过小题

1. （第 1 步）页面底色和按钮上的字都用了 `--white`，做深色时会出什么事？
2. （第 2 步）`--blue-600` 和 `--action`，组件里该用哪个？
3. （第 4 步）选了深色，刷新时先白一下再变黑，为什么？

### 学完能做到

- 把 token 分成两层：一层说是什么颜色，一层说用在哪。
- 做出跟随系统、浅色、深色三个选择，刷新不闪。

### 不讲

高对比度模式、好几个品牌各一套颜色、服务器渲染时怎么记住选择。

### 依据

[MDN：light-dark()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark)、[MDN：color-scheme](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Properties/color-scheme)、[W3C：对比度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把 `--white` 改成 `#1c2733` 试试，看哪里坏了，再改回来 | 说得出为什么一改就坏：一个名字管了两种用处 |
| 2 | 加一层说用处的 token，`ui.css` 只用这一层，样子先不变 | `ui.css` 里搜不到 `--white`、`--grey` 和 `--blue` |
| 3 | 用 `light-dark()` 给每个用处配两个颜色，查对比度 | 系统切到深色，整页连输入框都变深；四处文字对比度都到 4.5 |
| 4 | 加一个三选一的开关，记住选择，刷新不闪 | 系统是浅色、选了深色，刷新后一直是深的；选回“跟随系统”又跟着系统走 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：最省事的想法：深色模式，就是把白的改成黑的。先试试。
- 必讲：页面底色变深了，可是标题还是深蓝，卡片还是浅的；按钮上的字也用 `--white`，成了深蓝底上的深字，看不清了。`--white` 说的是颜色，不是用处，两种用处被绑在了一起。
- 提示：① 哪些地方用了 `--white`？ ② 深色模式里，它们该是同一个颜色吗？ ③ 看完改回 `#ffffff`。
- 过关前问：那给深色模式另写一份 `ui.css`，行不行？
- 参考答案：能用，但以后每改一处都要改两份，迟早漏一份。

**第 2 步**
- 先讲：再加一层，专门说用在哪。组件只认这一层。
- 必讲：上一层叫原始的（primitive）token，新的这层叫语义化的（semantic）token：`--page: var(--white);`、`--on-action: var(--white);`。值一样，名字两个，以后才能分开变。
- 提示：① 页面里有几种用处：页面底、卡片底、线、正文、次要的字、标题、按钮底、按钮上的字。 ② 都写在 `tokens.css` 的同一个 `:root` 里。 ③ 用 `grep -nE 'white|grey|blue' src/ui.css` 查有没有漏。
- 过关前问：标题和按钮现在是同一个蓝，要不要共用一个 `--action`？
- 参考答案：分开更稳。它们只是现在碰巧一样，深色时标题和按钮不一定要同一个。

**第 3 步**
- 先讲：深色模式只改这一层：同一个用处，换一个颜色。
- 必讲：先在 `:root` 里写 `color-scheme: light dark;`，再写 `--page: light-dark(var(--white), var(--grey-900));`，前一个给浅色，后一个给深色，浏览器自己挑。没有 `color-scheme`，它永远用前一个；有了它，输入框和滚动条也会跟着变。
- 提示：① 在“检查”里按 Ctrl 或 Command 加 Shift 加 P，打 `dark`，选模拟 `prefers-color-scheme: dark`。 ② 深底上，蓝色要用浅的 `--blue-300`，按钮上的字就换成深的。 ③ 卡片比页面底稍亮一点，用 `--grey-800`。
- 过关前问：深色模式里，按钮还用原来的深蓝行不行？
- 参考答案：深蓝在深底上不显眼。换成浅蓝，上面的字也要一起换成深色，再查一次对比度。
- 四处文字是：标题、课名、“周六 10:00”那行、按钮上的字。选中那段字，在“检查”里点 `color` 前面的小方块，会显示对比度。

**第 4 步**
- 先讲：有人系统是浅的，偏偏这个网站想看深的。所以要三个选择，不是两个。
- 必讲：选择写在 `<html>` 上：`document.documentElement.dataset.theme = next;`。CSS 里加两行：`:root[data-theme='light'] { color-scheme: light; }`，深色同样写一行。`light-dark()` 跟着 `color-scheme` 走，颜色一个都不用再写。选“跟随系统”就两行都不中，回到原来的样子。
- 提示：① 用一个 `<select>`，值是 `system`、`light`、`dark`；选的时候做三件事：更新状态、写 `localStorage`、改 `dataset`。 ② 状态的开头从 `localStorage` 里读，没有就是 `'system'`。 ③ 刷新后又变回去，是因为 `dataset` 还没人写。在 `index.html` 的 `<head>` 里加一小段：`<script>document.documentElement.dataset.theme = localStorage.getItem('theme') ?? 'system';</script>`。
- 过关前问：为什么这一小段要放在 `<head>` 里，不放在 React 组件里？
- 参考答案：React 要等代码下载完才跑，页面会先按浅色画一下，再变深。放在 `<head>` 里，画之前就定好了。

### 跳过小题的答案（只给 AI 看）

1. 两处一起变深，按钮上的字就看不清了。
2. `--action`。组件只说用处，颜色由 token 那一层决定。
3. 选择是等 React 跑起来才写上去的，之前先按浅色画了一次。

### 常见错误（只给 AI 看）

- 忘了写 `color-scheme`，`light-dark()` 一直是浅色的那个。
- 组件里还留着一处 `--grey-600`，深色时那一处看不清。
- 只做了浅色和深色两个选择，选过一次就再也回不到“跟随系统”。

### 讲清楚

1. 用戏里的角色和演员打比方，讲讲两层 token。
2. 英文试一句：Why do you need semantic tokens for dark mode?

答案要点（只给 AI 看）：

1. 组件只写“主角”，浅色场由一位演员来演，深色场换一位，剧本不用改。
2. Components use names that describe a role, like page or action. In dark mode I only change which colour each role points to, and no component changes.

### 下一个主题

做一个 Button：大小、样式和状态。
