---
name: Design token：颜色、字号和间距
line: 13、14、15、16，四种字号挤在一页，谁也说不清为什么。
need: 会用 CSS 变量
time: 约 35 分钟
out: 一份 token 清单，和一个不再随手写数字的页面
where: react-signup
checked: 2026-12-26
---
## 讲解

搬沙发，墙上磕掉一块漆。去油漆店买一小罐补上。

“要什么颜色？”

“白的。”

店员转过身，后面整整一面墙，都是白的。

### 都是白的

新建一个空文件夹，存成 `wall.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>补墙</title>
<style>
  body { margin: 24px; font-family: system-ui, sans-serif; }
  .wall { padding: 40px; background: #f4f1ea; }
  .patch { width: 120px; padding: 20px; background: #f1f1ee; }
</style>
<div class="wall">
  <div class="patch">补的这块</div>
</div>
</html>
```

单看哪个都是白的。补上去，就是一块补丁。

写页面也这样。第一个人要个浅灰，写了 `#f4f1ea`。过一个月，另一个人也要那个浅灰，凭眼睛调了一个。再过一个月，页面上有五种，谁也不是故意的。

### 罐子上有个名字

后来在电表箱的门后面，找到了装修师傅留的一张纸：客厅，燕麦白。

有这三个字就够了。去店里，一报，就是那一罐。

在 `<style>` 里加上第一行，再把两处颜色换掉：

```css
:root { --oat: #f4f1ea; }
body { margin: 24px; font-family: system-ui, sans-serif; }
.wall { padding: 40px; background: var(--oat); }
.patch { width: 120px; padding: 20px; background: var(--oat); }
```

补丁不见了，只剩几个字。

给一个定下来的值起个名字，大家都用名字，不再各写各的，这叫 design token。中文里常常直接说 token。`token` 有点像信物，拿着它去，对得上。

它和普通的 CSS 变量，写法上没有两样。差别在用的人：变量是我自己图方便，token 是大家说好的。

将来全屋想换成冷一点的白，改第一行就好。也因为这样，改之前要想一想，这罐漆还刷在哪些地方。

### 货架上只摆几罐

起名字还不是最省事的地方。最省事的是，能选的变少了。

油漆店有四十种白，你站在那儿要想半个钟头。电表箱后面的纸上只有三种，想五秒钟。

间距也一样。按钮离标题多远？能写的数从 1 到 100，随便哪个都说得过去，于是十个人写出十个。要是只有四档：

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 16px;
  --space-4: 32px;
}
```

挨得很近，近，平常，远。眼睛一扫就知道是哪一档。每一档都是前一档的两倍，中间没有 17 和 18 来捣乱，那种差别，摆在一起也看不出来，只会让人写的时候犹豫。

是不是一定要两倍，四档还是六档，没有规定。原则只有一条：相邻的两档，一眼看得出不一样。看不出，就是多了一档。

字号同理。一页上通常也就那么几种大小，标题，小标题，正文，角落里的小字。

### 少写一个字母

名字也会写错。把补丁那行的 `--oat` 写成 `--ota`，刷新看看。

补丁还是看不见，一切正常。你要是没盯着看，就过去了。其实那块没有刷漆，露出来的是后面的墙。换成一个地方，后面不是墙，是张照片，就会发现字飘在照片上。

`var(--ota)` 找不到，浏览器不报错，也不提醒，那一条当作没写。想看，在“检查”里选中它，看 Computed 里的 `background-color`，写着 `rgba(0, 0, 0, 0)`，意思是全透明，什么也没有。

看完改回来。

### 纸要放在找得到的地方

那张纸为什么贴在电表箱后面？师傅觉得那儿最保险。于是搬家以前，谁也不知道有它。

token 也要有个大家都知道的地方，通常是单独一个文件。写颜色之前，先去看一眼有没有。没有的，也不急着加，先试试最近的那一罐。

真的都不行，再添上去，添的时候跟人说一声。悄悄写一个 `#f1f1ee`，墙上就又多一块补丁了。

## 主题 · Design token：颜色、字号和间距

### 开始前问

1. 写样式时，要留一点空，你写几像素？这个数是怎么来的？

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
import './ui.css';

export default function App() {
  return (
    <main>
      <h1>周末课程</h1>
      <p className="notice">这周六停电，数学改到周日。</p>
      <section className="card">
        <h2>英语</h2>
        <p>周六 10:00，还剩 3 位</p>
        <button>报名</button>
      </section>
      <section className="card">
        <h2>数学</h2>
        <p>周日 14:00，还剩 5 位</p>
        <button>报名</button>
      </section>
    </main>
  );
}
```

`src/ui.css`：

```css
body { margin: 0; padding: 23px; font-family: system-ui, sans-serif; background: #ffffff; color: #1c2733; }
h1 { margin: 0 0 18px; font-size: 27px; }
.notice { padding: 14px 16px; font-size: 14px; background: #eaf1f8; color: #1d5a94; }
.card { margin-bottom: 15px; padding: 17px; border: 1px solid #c9d3dd; }
.card h2 { margin: 0 0 7px; font-size: 19px; color: #1f5a96; }
.card p { margin: 0 0 13px; font-size: 15px; color: #55636f; }
.card button { padding: 11px 18px; font-size: 16px; background: #1e5b99; color: #ffffff; border: 0; }
```

### 跳过小题

1. （第 1 步）差一像素的两个间距，留着有什么坏处？
2. （第 2 步）间距只给四档，不够用了怎么办？
3. （第 4 步）怎么确认页面里没有漏掉的数字？

### 学完能做到

- 把一页里随手写的值，收成几档有名字的 token。
- 换上 token，再用搜索证明没有漏。

### 不讲

按用途起名和深色模式，下一个主题会做；字体怎么挑；把 token 导出给别的平台。

### 依据

[Design Tokens 规范](https://www.designtokens.org/TR/2025.10/format/)、[MDN：使用 CSS 自定义属性](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 数一数 `ui.css` 里有几种颜色、字号和间距 | 数出五种字号、九种间距、三个几乎一样的蓝 |
| 2 | 各收成几档，写进新文件 `src/tokens.css` | 字号最多四档，间距最多四档，深蓝只剩一个；每一档说得出给谁用 |
| 3 | 在 `App.jsx` 里引入它，把 `ui.css` 里的值都换成 `var(…)` | 页面和原来差不多；说得出哪几处动了一两像素 |
| 4 | 搜一遍有没有漏，再改一个 token 看看 | `ui.css` 里搜不到 `#`，`px` 只剩边框那一处；改一个间距，几处一起变 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：页面看着没坏，值却是一个一个随手写的。先数，不评好坏。
- 必讲：在终端里敲 `grep -oE '[0-9]+px' src/ui.css | sort | uniq -c`，会列出每个像素值出现几次。这里字号和间距混在一起，要对着文件分开。颜色把 `[0-9]+px` 换成 `#[0-9a-f]+` 再跑一次。
- 提示：① 字号只看 `font-size`。 ② 间距看 `margin` 和 `padding`，0 不算。 ③ 三个深蓝并排放在一起，看得出差别吗？
- 过关前问：15 和 16 像素的间距，用户看得出来吗？那坏处在哪？
- 参考答案：多半看不出来。坏处在写的人：下一个人不知道该抄哪个，于是又多一个 17。

**第 2 步**
- 先讲：Design token 就是给一个设计决定起的名字。重点不在名字，在于能选的只有这几档。
- 必讲：间距常用 4 或 8 的倍数，档和档之间一眼看得出差别。字号用 `rem`，用户在浏览器里调大字时会跟着变，16 像素是 `1rem`。
- 提示：① 写法是 `:root { --space-1: 8px; }`。 ② 间距试试 8、12、16、24，原来的数各归到最近的一档。 ③ 字号可以叫 `--font-small`、`--font-body`、`--font-title`、`--font-page`；颜色先照长相叫，比如 `--blue-600`，数字越大越深。
- 过关前问：为什么不把九种间距原样起九个名字？
- 参考答案：那只是给乱的值贴了标签，写的人还是不知道该选哪个。
- 几档、各是多少，没有标准答案。他说得出理由就行，不用和提示一样。

**第 3 步**
- 先讲：先换一种，看一眼页面，再换下一种，错了好找。
- 必讲：在 `App.jsx` 最上面加 `import './tokens.css';`。漏了它，`var(…)` 找不到值，那一条就不生效，也不报错。
- 提示：① 顺序可以是颜色、字号、间距。 ② 想对照，就先截一张原来的图。 ③ 边框的 `1px` 只有一处，留着就行。
- 过关前问：页面里有一处，真的需要 20 像素，四档里没有，怎么办？
- 参考答案：先试 16 和 24，多半有一个行。真的都不行，又不止一处要，再和大家商量加一档，不偷偷写 20。

**第 4 步**
- 先讲：眼睛会漏，搜索不会。
- 必讲：`grep -n '#' src/ui.css` 应该什么也不出；`grep -n 'px' src/ui.css` 只剩 `1px` 的边框。
- 提示：① 搜出来的，看它该归哪一档。 ② 把 `--space-3` 临时改成 `32px`，看几处跟着变。 ③ 看完改回来。
- 过关前问：token 改一处，全站都变，这是好处，也是什么？
- 参考答案：也是风险。改之前要知道哪些地方在用，改完要都看一眼。

### 跳过小题的答案（只给 AI 看）

1. 写的人不知道该用哪个，值会越来越多。
2. 先试相邻的两档；真有好几处要，再商量加一档。
3. 搜 `#` 和 `px`，不靠眼睛。

### 常见错误（只给 AI 看）

- 名字写成 `--space-16px`，以后值一改，名字就成了假话。
- 名字拼错，比如 `--sapce-2`，那一条悄悄不生效。在“检查”里看，间距会是 0。
- 字号全用 `px`，用户调大浏览器的字，页面不动。

### 讲清楚

1. 给不写代码的人讲：为什么能选的少一些，反而做得快？
2. 英文试一句：What is a design token?

答案要点（只给 AI 看）：

1. 每次少做一个小决定，几个人做出来也一样，要改也只改一处。
2. It's a named design decision, like a colour or a spacing step. Everyone uses the name, so we can change the value in one place.

### 下一个主题

语义化的 token 和深色模式。
