---
name: HTML 和 CSS
line: 从空白文件开始，做出一张手机上也好读的课程页。
need: 学完起步
time: 约 10 小时
out: 一个放在 GitHub 上的课程页
checked: 2026-12-23
---
## 主题 · HTML 和 CSS：做出课程页

做的是“课程报名系统”里的课程页，单独放一个新文件夹。一场课名额有限，以后可以查看、报名、取消。
这里只做“看得见课”这一步。

### 开始前问

1. 变量、函数、循环、HTML，哪些用过？
2. 这几天大约能花几小时？

### 跳过小题

1. 能点的东西为什么用 `<button>`，不用 `<div>`？
2. 手机上出现横向滚动条，你怎么找出是谁撑宽的？
3. TypeScript 能不能保证从网上取来的数据一定是对的？

### 学完能做到

- 用语义化的 HTML 写出一个课程页。
- 用 CSS 让它在手机和电脑上都好看、好读。
- 用 TypeScript 定义“一场课”的类型，并用数据生成页面。
- 只用键盘走完页面。

### 必讲

- （第 1 步）HTML 管内容和含义，CSS 管样子，JavaScript 管变化。
- （第 2 步）先写手机的样子，再照顾宽屏。
- （第 5 步）能点的用 `<button>`，去别的页面用 `<a>`。
- （第 3 步）类型只在写代码和构建时检查，运行时已经没有了。
- （第 3 步）页面上的文字用 `textContent` 放进去，不拼 `innerHTML`。

### 不讲

React、后端、数据库、部署、CSS 框架。

### 依据

- MDN：[使用 HTML 构建 Web](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Structuring_content)、[响应式设计](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/CSS_layout/Responsive_Design)、[DOM 脚本简介](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Scripting/DOM_scripting)、[无障碍](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Accessibility)
- TypeScript：[Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- Vite：[上手指南](https://vite.dev/guide/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 0 | 装 [Node.js](https://nodejs.org/en/download) 当前的 LTS 版。运行 `npm create vite@latest course-page -- --template vanilla-ts`，再按屏幕提示装依赖、运行 `npm run dev` | 浏览器打开本地地址能看到页面 |
| 1 | 删掉模板示例，用 HTML 手写一场课：名称、时间、地点、剩余名额 | 关掉样式后，读起来顺序仍然清楚 |
| 2 | 加 CSS，做成卡片 | 浏览器宽度调到 360px，不出现横向滚动条 |
| 3 | 定义 `Course` 类型，写三场课的数据，用代码生成三张卡片 | 改数据，页面跟着变；把名额写成文字，`npm run build` 会报错 |
| 4 | 处理满员：名额为 0 的课要能看出来 | 有文字说明，不只靠颜色 |
| 5 | 每张卡片加“查看详情”，点开显示课程介绍 | 只用 Tab 和回车能打开、能看出焦点在哪 |
| 6 | 把代码提交到自己新建的 GitHub 仓库，写三行 README | 换个浏览器打开仓库页能看到代码和说明 |

### 每步怎么带（只给 AI 看）

**第 0 步**
- 先讲：Vite 负责在本地打开页面，改了代码马上能看到。`npm install` 下载要用的代码，放进 `node_modules/`。`course-page` 是新文件夹，和做报名页的 `course-signup` 分开。它说文件夹里已经有东西，就选取消，换个名字。
- 提示：① 先敲 `node -v`，版本太旧就装新的 LTS。② 建好后要先 `cd course-page`。③ 终端里会打出本地地址，照着打开。
- 过关前问：`npm run dev` 实际运行了什么？去 `package.json` 的 `scripts` 里找。

**第 1 步**
- 先讲：先想内容，再想样子。标题用标题标签，时间用 `<time>`，一场课用 `<article>`。
- 提示：① 把一场课大声念一遍，念的顺序就是写的顺序。② 整页只有一个 `<h1>`。③ 课程名用 `<h2>`。
- 过关前问：为什么不全用 `<div>`？（读屏软件和搜索引擎靠标签知道哪里是标题、哪里是按钮。）

**第 2 步**
- 先讲：盒子由内容、内边距、边框、外边距组成。`box-sizing: border-box` 让宽度把内边距和边框算进去。
- 提示：① 先写手机的样子。② 不要写死宽度，用 `max-width`。③ 出现横向滚动条，就在开发者工具里逐个选元素，看谁超出去了。
- 过关前问：课程名很长、没有空格时，卡片会怎样？

**第 3 步**
- 先讲：类型是对数据的约定，写代码时就能提醒你。它在运行时已经不在了，所以管不了从网上来的数据。
- 提示：① `type Course = { … }`，再写 `const courses: Course[]`。② 用循环和 `document.createElement` 生成卡片，文字用 `textContent`。③ `querySelector` 可能找不到，TypeScript 会提醒你先判断。
- 过关前问：`npm run dev` 能打开，`npm run build` 却报类型错，为什么？（开发时只转换代码，不检查类型；`build` 会先运行 `tsc`。）

**第 4 步**
- 先讲：有人分不清颜色，有人用读屏软件，所以要有文字。
- 提示：① 名额是 0，还是小于等于 0？② 文字写“已满”。③ 不能报名时，按钮该消失、变灰，还是换一句话？请对方选，并说理由。
- 过关前问：剩 1 个和剩 10 个，要不要显示得不一样？

**第 5 步**
- 先讲：能点的用 `<button>`，键盘和读屏软件自动就能用。
- 提示：① 最简单的办法是 `<details>` 和 `<summary>`，自带键盘操作。② 自己做按钮，就用 `aria-expanded` 说明开还是关。③ 不要去掉焦点的外框。
- 过关前请对方把手从鼠标上拿开，从头到尾走一遍。

**第 6 步**
- 先讲：README 写给第一次来的人：这是什么、怎么跑起来、现在能做什么。
- 提示：① Vite 模板自带 `.gitignore`，打开看看挡住了什么。② 提交前先看 `git status`。③ 忘了怎么推，回去看“Git 和 GitHub”。
- 过关前问：照着自己的 README，换个文件夹从头跑一遍，跑得起来吗？

### 产品两问

做完以后，请对方回答，并追问一次“你怎么知道”：

1. 学员打开页面，最想先知道什么？它在不在最显眼的地方？
2. 找一个人看十秒，对方说得出哪场课、什么时间、还能不能报吗？

### 讲清楚

请对方不看资料，用自己的话回答：

1. `const` 和 `let` 有什么区别？
2. TypeScript 的类型检查挡得住哪类错？挡不住哪类？举个自己项目里的例子。
3. 为什么可点击的东西用 `<button>`，而不是给 `<div>` 绑点击事件？

答案要点（只给 AI 看）：1. `const` 不能重新赋值，但对象里面还能改；`let` 可以重新赋值。2. 挡得住写错属性名、类型不对；挡不住算错名额，也挡不住接口给了错的数据。3. `<button>` 自带键盘操作和“我是按钮”的说明，`<div>` 都没有。

### 结束时

把“学完能做到”四条列给对方自己对照，再给进度卡。
