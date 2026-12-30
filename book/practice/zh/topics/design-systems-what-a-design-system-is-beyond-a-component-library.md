---
name: Design System 是什么，和组件库有什么不同
line: 三个人做了三个报名按钮，都说自己那个是对的。
need: 会写简单的 React 组件和 CSS
time: 约 35 分钟
out: 一张按钮清点表，和一份“先做哪三件”的小计划
where: react-signup
checked: 2026-12-26
---
## 讲解

楼里换了新门。每一层都一样，同一个厂，同一种把手。

第二天，三楼还是有人撞上去了。

二楼的门是推的，三楼的门是拉的。

### 一样的零件，还是撞上了

新建一个空文件夹，存成 `doors.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>两层楼</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 24px; }
  .ask { width: 260px; padding: 16px; border: 1px solid #75828e; }
  .ask + .ask { margin-top: 16px; }
  button { min-height: 44px; padding: 0 20px; font: inherit; }
</style>
<div class="ask">
  <p>退出之前，要保存吗？</p>
  <button>保存</button> <button>不保存</button>
</div>
<div class="ask">
  <p>关掉之前，要保存吗？</p>
  <button>不保存</button> <button>保存</button>
</div>
</html>
```

四个按钮，高矮、字体、圆角，一模一样，用的是同一份样式。上面那个框，左边是保存。下面那个框，左边是不保存。

用熟了第一个的人，到了第二个，手比眼睛快。写了一下午的东西，没了。

按钮没有错。错的是没人说过，保存该放在哪边。

### 门厂不管门装在哪

一个文件夹，里面有做好的 `Button`、`Dialog`、`Input`，拿来就能用，这叫组件库（component library）。相当于门厂送来的一车门。

它省掉了很多事。原来每人自己钉一扇，有的朝左，有的漏风，现在都从车上搬。

可是车上没有写：

- 办公室的门往里开，逃生的门往外开，为什么。
- 卫生间不要用玻璃门。
- 三楼想要一扇蓝色的，去问谁。

把这些也定下来，写下来，连同那车门一起，才叫 Design System，设计系统。

### 四样东西

拆开看，大约是四样：

- **值。** 门漆用哪种灰，把手离地多高。写成代码，就是颜色、间距、字号。
- **组件。** 那一车门。
- **说明。** 什么地方用哪一种，什么地方千万别用，为什么。
- **约定。** 谁能改，改了怎么让大家知道。

前两样看得见，截得了图，所以大家一说起来，说的都是它们。后两样是字，常常没人写，撞上去的，多半是在这儿。

刚才那个框，要补的就是一句话：保存一律在左边。再跟一句理由，不然半年以后来个新人，觉得右边更好看，又挪过去了。

放左放右，其实都行。两边都有人这么做，也都用得好好的。要紧的是，整栋楼一个样。

### 不用先盖一座大楼

网上能翻到不少大公司的设计系统，几百页，几十个组件，图画得漂漂亮亮。看完容易觉得，自己也得先做这么一套，才能开工。

那是几百个人撞了好几年，一条一条记下来的。两个人的小网站，没有那么多门。

先走一圈，看看人在哪儿撞过。同一件事，出现了三种样子的，挑出来，定一种，把理由写上。做完这一件，就已经是个很小的设计系统了，写在一张纸上也算。

剩下的，等下一个人撞上了再说。

### 门也会改

有一天，消防的人来了，说三楼的门得往外开。

如果每扇门都是自己钉的，要一扇一扇去看。如果都是从车上搬的，改一处，全楼跟着变。跟着变是好事，也得跟人说一声，不然第二天早上，又是一片“咚”。

所以第四样最容易忘，也最像人和人之间的事：改了，告诉大家。

## 主题 · Design System 是什么，和组件库有什么不同

### 开始前问

1. 在同一个 App 里，见过两个长得不一样、做的却是同一件事的按钮吗？当时怎么想的？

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

function signUp(name) {
  console.log('报名：' + name);
}

export default function App() {
  return (
    <main>
      <h1>周末课程</h1>
      <h2>英语</h2>
      <button className="btn-a" onClick={() => signUp('英语')}>报名</button>
      <h2>数学</h2>
      <button className="btn-b" onClick={() => signUp('数学')}>立即报名</button>
      <h2>物理</h2>
      <div className="btn-c" onClick={() => signUp('物理')}>我要参加</div>
    </main>
  );
}
```

`src/ui.css`：

```css
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; }

.btn-a { background: #1f5a96; color: #ffffff; border: 0; border-radius: 4px; padding: 12px 20px; font-size: 16px; }
.btn-a:hover { background: #17466f; }

.btn-b { background: #1d6fa5; color: #ffffff; border: 0; border-radius: 8px; padding: 8px 14px; font-size: 14px; outline: none; }

.btn-c { display: inline-block; background: #1f5a96; color: #ffffff; border-radius: 20px; padding: 12px 20px; font-size: 16px; }
```

### 跳过小题

1. （第 1 步）除了颜色和大小，两个按钮还可能差在哪？
2. （第 2 步）只有一套组件，没有别的，算不算 Design System？
3. （第 3 步）一份按钮说明里，除了长相，还该写什么？

### 学完能做到

- 清点一个页面里各做各的地方，说出每一处会让谁为难。
- 分清值、组件、说明和约定，为小团队挑出先做的几件。

### 不讲

怎么写 token 和组件，后面的主题会做；怎么说服公司立项。

### 依据

[GOV.UK：按钮](https://design-system.service.gov.uk/components/button/)、[Carbon Design System](https://carbondesignsystem.com/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用鼠标、键盘和“检查”看三个按钮，把不同的地方列成一张表 | 表里至少有五处不同，其中至少两处是截图看不出来的 |
| 2 | 把“以后统一”要定的事，分成值、组件、说明、约定四堆 | 每堆至少两件；说得出只有组件时还缺什么 |
| 3 | 打开 GOV.UK 的按钮页，找出这四堆各在哪 | 说得出一条“什么时候别用”，和一条自己原来没想到的 |
| 4 | 课程网站只有两个人做，写下先做哪三件、先不做哪三件 | 每一件都有一句理由，理由说到了谁会用 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先不改代码，当一回验货的人。
- 必讲：长相的不同一眼看得见，用起来的不同要动手才知道。用 Tab 键走一遍：第一个有框，第二个停在上面却看不出来，第三个根本走不到。
- 提示：① 先看颜色、大小、圆角和字。 ② 鼠标放上去，哪个有反应？ ③ 在“检查”里看，第三个是 `button` 吗？第二个的样式里，有没有把什么去掉？
- 过关前问：第三个按钮，用鼠标的人觉得没问题，谁会用不了？
- 参考答案：用键盘和读屏软件的人。它是 `div`，走不到，也不会被念成按钮。

**第 2 步**
- 先讲：统一不是只挑一个最好看的。
- 必讲：四堆是：值，比如用哪个蓝、圆角几；组件，做好的 `Button`；说明，什么时候用、什么时候别用；约定，谁能改、改了怎么告诉大家。组件库多半只有第二堆，Design System 是四堆合起来。
- 提示：① “按钮的蓝是哪个”放哪堆？ ② “一页只放一个主要按钮”呢？ ③ “我想加一种绿色按钮”，该找谁？
- 过关前问：只给同事一个 `Button` 组件，半年以后可能会怎样？
- 参考答案：有人不知道有它，有人不知道该用哪种，有人改不动就又自己写一个，最后还是各做各的。

**第 3 步**
- 先讲：看一份真的在用的。GOV.UK 是英国政府网站用的，写得很直白，全部公开。
- 必讲：好的说明会写理由。看它的 disabled 按钮那一段：它劝人能不用就不用，因为看不清，也容易让人糊涂。
- 提示：① 页面上有样子、代码，还有哪些段落？ ② 找 `avoid` 和 `do not`。 ③ 再看它怎么讲警告按钮，只靠红色够不够？
- 过关前问：它为什么说一页不要放好几个主要按钮？
- 参考答案：都重要就都不重要了，人不知道下一步该按哪个。
- 英文看着吃力，就请他先自己猜一段的意思，再帮他对。

**第 4 步**
- 先讲：大公司那套，是很多人用了很多年长出来的。两个人的网站不用照搬。
- 必讲：先挑反复出现、现在又乱的。没有人在用的，先不做。
- 提示：① 课程网站里，哪样东西每一页都有？ ② 哪些不统一，用户已经会糊涂？ ③ 日历、表格这些，现在有几个页面要？
- 过关前问：什么时候该往里面加一个新组件？
- 参考答案：同样的东西真的出现了两三次，而且要求差不多的时候。只用一次的，留在那一页里。

### 跳过小题的答案（只给 AI 看）

1. 键盘走不走得到，有没有焦点框，鼠标放上去、按下、停用时的样子。
2. 只能算组件库，还缺说明和约定，值也可能没有统一。
3. 什么时候用、什么时候别用、键盘怎么用，还有理由。

### 常见错误（只给 AI 看）

- 清点表里只写了颜色和大小，没有动手试。
- 一上来就列了三十个组件，一个也没人等着用。
- 把“做得好看”当成目标。

### 讲清楚

1. 用厨房打比方，讲讲 Design System 和组件库差在哪。
2. 英文试一句：What is the difference between a component library and a design system?

答案要点（只给 AI 看）：

1. 组件库是切好的菜，Design System 还有菜谱、什么时候上哪道菜，和改菜谱要问谁。
2. A component library gives you ready-made parts. A design system also has the shared values, the guidance on when to use each part, and a way to agree on changes.

### 下一个主题

Design token：颜色、字号和间距。
