---
name: 从 Figma 到代码，怎么对上
line: 设计说圆角改了，开发说早就改了，两个人说的不是同一个圆角。
need: 会用 CSS 变量
time: 约 40 分钟
out: 一张对照表、一段改对的样式，和一份要问设计师的问题
where: react-signup
checked: 2026-12-26
---
## 讲解

窗帘挂上去，短了五厘米。

订的人说，我量过，两米四。做的人说，我也量过，两米四。

都没说谎。一个从杆子量起，一个从挂钩底下量起。

### 二百，是从哪儿到哪儿

设计图上，一张卡片写着宽 200，里面留 20 的空。照着写，新建一个空文件夹，存成 `curtain.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>窗帘</title>
<style>
  body { margin: 24px; font-family: system-ui, sans-serif; }
  .card { width: 200px; padding: 20px; background: #e4ebe0; }
  h2 { margin: 0; font-size: 20px; line-height: 1.5; }
</style>
<div class="card"><h2>亚麻</h2></div>
<pre></pre>
<script>
  const size = (what) => {
    const box = document.querySelector(what).getBoundingClientRect();
    return what + ' 宽 ' + box.width + '，高 ' + box.height;
  };
  document.querySelector('pre').textContent =
    size('.card') + '\n' + size('h2');
</script>
</html>
```

页面上写着：

```text
.card 宽 240，高 70
h2 宽 200，高 30
```

图上 200，这里 240。没有人写错数。CSS 的 `width`，平常只量里面的内容，两边的空另算。图上量的是整张卡片，从边到边。

加一行 `* { box-sizing: border-box; }`，就是跟浏览器说好，都从杆子量起。刷新，卡片宽 200，`h2` 变成 160。

很多项目开头都有这么一行，不过别默认它一定在。

### 字的上下，还有看不见的布

再看 `h2`。字号是 20，它却有 30 高。因为行高写了 1.5，字的上下各垫了一截，看不见，也占地方。

图上标着“标题和下面那行字，隔 8”。是从字的脚底量，还是从那截看不见的边量？差着好几个像素。有人拿尺子在截图上比，比出来 13，就在代码里写 13，下一个人改了行高，又不对了。

所以别量图，去读数。在 Figma 里点中那一层，右边写着它的宽高、字号、行高和间距。这边在“检查”里点中同一样东西，看 Computed。两列数字摆在一起，一项一项对。截图放大了看，只看得出“好像不太对”，看不出是哪儿不对。

### 说同一种布

对数字，只管得了今天这一版。

过一阵，设计的人说，把主色调深一点。图上那个颜色叫 `color/linen`，代码里叫 `--main-bg-2`。这边的人得先猜，他说的是哪一个。猜对九次，第十次窗帘就短了。

两边起同一个名字，这种事少一大半。写法可以不同，图上用斜线分开，CSS 变量的名字里不能直接写斜线，换成短横，`--color-linen`，一看就知道是同一匹布。

### 图上的窗，都是晴天

设计图上，窗帘总是刚熨过的，太阳正好。标题不多不少，刚好一行。

真的挂起来，才有别的事：布名叫“比利时水洗做旧亚麻混纺”，屏幕只有手机那么宽，这种布卖完了。图上没有，不等于不会发生，多半是还没人想到。

碰到了，别闷头自己定，也别只丢一句“这个没画”。先想一个办法，连办法一起问过去：“卖完的，我打算把颜色变浅，再写上‘缺货’，行吗？”人家回一个“行”就够了，你也不用坐着等。

### 谁的尺子算数

对出一处不一样，手很容易就去改代码。先停一下。

也许上个礼拜，两个人在走廊里说好了改成 6，代码改了，图还没改。这时候你把代码改回 8，那两个人下次在走廊里碰见，会说些什么？

## 主题 · 从 Figma 到代码，怎么对上

### 开始前问

1. 拿到一张设计图，你先看什么？有没有做完才发现图上没画的？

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

不用有 Figma 账号，下面这张表就当是设计师写的说明。有自己的设计稿的，做完可以拿一张卡片再练一遍。

| 哪里 | Figma 里的变量名 | 值 |
|---|---|---|
| 卡片里面四周的空 | `space/4` | 16 |
| 课名和时间、时间和按钮之间 | `space/2` | 8 |
| 课名的字号 | `font/title` | 20 |
| 时间的颜色 | `color/text-quiet` | #55636f |
| 按钮的高 | `size/control` | 44 |
| 按钮的圆角 | `radius/control` | 8 |
| 按钮的底色 | `color/action` | #1f5a96 |

`src/App.jsx`：

```jsx
import './ui.css';

const courses = [
  { id: 'c1', name: '英语', when: '周六 10:00', left: 3 },
  { id: 'c2', name: '数学', when: '周日 14:00', left: 5 },
];

export default function App() {
  return (
    <main>
      {courses.map((course) => (
        <section className="card" key={course.id}>
          <h2>{course.name}</h2>
          <p>{course.when}，还剩 {course.left} 位</p>
          <button>报名</button>
        </section>
      ))}
    </main>
  );
}
```

`src/ui.css`：

```css
:root {
  --primary: #1d6fa5;
  --gray: #55636f;
}
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; color: #1c2733; }
main { display: flex; gap: 16px; }
.card { flex: 1; padding: 18px; border: 1px solid #c9d3dd; border-radius: 8px; }
.card h2 { margin: 0; font-size: 19px; }
.card p { margin: 10px 0; font-size: 14px; color: var(--gray); }
.card button { width: 100%; height: 40px; border: 0; border-radius: 6px; background: var(--primary); color: #ffffff; font: inherit; }
```

### 跳过小题

1. （第 1 步）图上圆角是 8，代码里是 6，先改哪边？
2. （第 2 步）Figma 里叫 `color/action`，代码里叫 `--primary`，有什么麻烦？
3. （第 3 步）设计图只画了还有名额的卡片，满员时你怎么办？

### 学完能做到

- 把设计稿和代码一项一项对出来，不靠眼睛猜。
- 列出图上没画的情况，带着建议去问设计师。

### 不讲

怎么用 Figma 画图、Figma 的收费和席位、自动把设计稿变成代码。

### 依据

[Figma：变量](https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma)、[Figma：变量的集合和代码写法](https://help.figma.com/hc/en-us/articles/15145852043927-Create-and-manage-variables-and-collections)、[Figma：右边的属性栏](https://help.figma.com/hc/en-us/articles/360039832014-Design-prototype-and-explore-layer-properties-in-the-right-sidebar)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照设计说明，一项一项和 `ui.css` 对，写成一张表 | 七项都对过，找出六处不一样，每处写着两边的值 |
| 2 | 让代码里的名字和 Figma 一样，再把值改对 | `ui.css` 里没有 `--primary`；七项在“检查”里都和说明一样 |
| 3 | 用很长的课名、0 个名额和手机宽度试，列出图上没画的 | 至少四个问题，每个都带着自己的建议 |
| 4 | 设计师说圆角改成 4：改掉，再写一条改动说明 | 只改了一处，按钮就变了；说明里有改了什么、为什么、影响哪里 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：放大了用眼睛比，既累又不准。对的是值，不是感觉。
- 必讲：表有三列：哪里、设计的值、代码的值。真的设计稿里，点中一层，右边会写它的值和变量名。先不改，先对完。
- 提示：① 课名和时间之间，看 `.card p` 的 `margin`。 ② 按钮的底色，要顺着 `--primary` 去找。 ③ 有一项其实是对的，别漏记。
- 过关前问：代码和设计不一样，一定是代码错了吗？
- 参考答案：不一定。可能是商量过才改的，设计稿没跟上。先问，别悄悄改。

六处不一样是：卡片的空 18 和 16、上下的空 10 和 8、课名 19 和 20、按钮高 40 和 44、圆角 6 和 8、底色 `#1d6fa5` 和 `#1f5a96`。时间的颜色是对的，只是名字不一样。

**第 2 步**
- 先讲：值会一直变，名字对上了，以后才对得快。
- 必讲：两边用同一套名字，只差写法：Figma 里用斜线分组，`color/action`，代码里换成 `--color-action`。Figma 的变量还能记下它在网页代码里叫什么，设计师填好，开发的人就不用猜。
- 提示：① 先只改名字，页面不该有变化。 ② 再改值，一项一项来。 ③ 改完在“检查”里点中按钮，看 Computed 里的高、圆角和底色。
- 过关前问：两边的名字不一样，写一张对照表行不行？
- 参考答案：能救急。可是表要有人一直更新，忘了一次就没人信了。能改成一样，就改成一样。

**第 3 步**
- 先讲：设计稿画的是最好看的那一刻，真的内容什么样都有。
- 必讲：看到没画的，不自己悄悄定，也不只丢一句“这个没画”。带着建议问，对方好回。
- 提示：① 把课名“英语”改成 `给完全没有基础的人的周末英语体验课`，`left` 改成 `0`。 ② 在“检查”里把宽度调到 375，看两张卡片。 ③ 再想想：鼠标放上去、键盘走到、正在提交、深色模式。
- 过关前问：把“按钮悬停没画，怎么办？”这句，改成设计师好回答的问法。
- 参考答案：像这样：“悬停没画，我打算用深一档的蓝，和别的按钮一样，可以吗？”
- 试的时候会看到：两张卡片挤在一起，长课名那张的按钮被推得很低，两个按钮不在一条线上；0 个名额时，按钮还写着“报名”。

**第 4 步**
- 先讲：设计会一直改。要紧的是改了以后，两边都知道。
- 必讲：先改有名字的那一处，再看哪些地方跟着变。写一条改动说明，三句话：改了什么、为什么、影响哪里。以后有人问“圆角怎么变了”，翻得到。
- 提示：① 改 `--radius-control`，看几个按钮。 ② 写成“按钮圆角 8 改成 4；和新的输入框一致；报名页和我的报名都会变”。 ③ 发给谁看？设计师和用到按钮的人。
- 过关前问：要是当初按钮的圆角都写死成 `6px`，这次要改多久？
- 参考答案：要搜出所有的 `6px`，再一个一个想它是不是按钮的圆角，漏一个就又不一样了。

### 跳过小题的答案（只给 AI 看）

1. 先问，弄清哪边是最新的决定，再改另一边。
2. 每次对都要先翻译一遍，改动容易对错地方。
3. 先想一个办法，再带着它去问设计师。

### 常见错误（只给 AI 看）

- 照着截图量像素，截图缩放过，量出来的都不准。
- 把自动给出的样式代码整段粘进来，全是写死的数字。
- 设计稿上字是 20，就把高度也写死，字一多就切掉了。

### 讲清楚

1. 设计师说“还原度不够”，你会怎样让这句话变得可以做？
2. 英文试一句：How do you keep designs and code in sync?

答案要点（只给 AI 看）：

1. 请对方点出是哪几处，把两边的值列出来，再说哪边是最新的。对的是值，不是感觉。
2. We use the same token names in Figma and in code, so a change has one place to go. I compare values, not screenshots, and we write a short note for every change.

### 下一个主题

去下一组《无障碍》，让不用鼠标、看不清屏幕的人也能报名。做过的，直接去《前端测试》。
