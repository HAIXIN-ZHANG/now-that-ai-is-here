---
name: 第一个组件
line: 三张一样的课程卡片，写一遍就够。
need: 会写 JavaScript 的函数，会在终端里运行命令
time: 约 30 分钟
out: 一个写一次、用三次的课程卡片
where: react-signup
checked: 2026-12-25
---
## 主题 · 第一个组件

### 开始前问

1. 写网页时，有没有把同一段 HTML 复制好几遍？后来要改，怎么改的？

### 起始代码

这是一个新项目，和做报名页的 `course-signup` 是两个项目，放在两个文件夹里，互不影响。先敲 `pwd`，还在 `course-signup` 里，就用 `cd ..` 退出来。再敲 `node -v`，要 22.12 以上；没有或太旧，先从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`。然后运行这段，用 VS Code 打开 `react-signup`。后面的 React 主题都接着用它：

```bash
npm create vite@latest react-signup -- --template react --no-interactive &&
cd react-signup &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

看到 `Operation cancelled`，是这里已经有一个 `react-signup`：里面的文件没动，但后面两行可能还是跑了。先停下，敲 `pwd`：最后是 `react-signup`，就是已经进到里面了，用 `ls` 看有什么；不是，就用 `ls react-signup` 看。是上次的，就接着用；不是，就换个新名字再建：已经进到里面的，先用 `cd ..` 退出来，再把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

把 `src/App.jsx` 整个换成下面这样。重做这个主题、里面有想留的，先在 VS Code 里再开一个终端，敲 `ls src` 看哪些名字用过了，抄成一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`：

```jsx
export default function App() {
  return (
    <main>
      <h1>课程报名</h1>
      <section>
        <h2>陶艺</h2>
        <p>还剩 3 位</p>
      </section>
      <section>
        <h2>陶艺</h2>
        <p>还剩 3 位</p>
      </section>
      <section>
        <h2>陶艺</h2>
        <p>还剩 3 位</p>
      </section>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）网页上的内容，是从哪个文件开始画出来的？
2. （第 2 步）组件的名字，第一个字母有什么要求？为什么？
3. （第 3 步）组件放到另一个文件里，要写哪两个词才能用？

### 学完能做到

- 说得出一个组件就是一个返回界面的函数。
- 把重复的一块拆成组件，放进自己的文件。

### 不讲

卡片显示不同的课，后面的主题讲；类组件、服务器组件。

### 依据

[React：第一个组件](https://react.dev/learn/your-first-component)、[React：导入和导出组件](https://react.dev/learn/importing-and-exporting-components)、[Vite：开始](https://cn.vite.dev/guide/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开 `index.html`、`src/main.jsx`、`src/App.jsx`，说出它们怎么接上；再改大标题，看页面 | 说得出 `App` 被画进了哪个元素；页面跟着变了 |
| 2 | 把一张卡片写成 `CourseCard` 组件，用三次；再把名字改成小写开头，看会怎样 | 页面还是三张卡片，代码里只有一份；看过小写时卡片不见了，并改了回来 |
| 3 | 把 `CourseCard` 搬到 `src/CourseCard.jsx`，在 `App.jsx` 里引入 | 页面没变；改一个字，三张卡片一起变 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：React 的页面是一个个组件（component）拼起来的。组件就是一个函数，返回一块界面。
- 必讲：`index.html` 里有一个空的 `<div id="root">`。`main.jsx` 找到它，把 `App` 画进去。
- 提示：① 在 `index.html` 里找 `root`。 ② 在 `main.jsx` 里找 `getElementById`。 ③ 它后面画的是谁？
- 过关前问：右键看网页源代码，为什么找不到“课程报名”？
- 参考答案：送来的网页里只有空的 `root`，内容是 JavaScript 运行以后才画上去的。

**第 2 步**
- 先讲：组件写好以后，像一个自己发明的标签那样用。
- 必讲：写法是 `function CourseCard() { return ( … ); }`，用的时候写 `<CourseCard />`。名字第一个字母要大写，小写的会被当成普通的 HTML 标签。
- 提示：① 函数写在 `App` 的外面。 ② 把一个 `section` 剪进 `return`。 ③ 改成小写时，看 Console 里的 `incorrect casing`。
- 过关前问：为什么不把 `CourseCard` 写在 `App` 的里面？
- 参考答案：那样 `App` 每算一次，都会造出一个新的 `CourseCard`，后面会出怪问题。组件都写在最外层。

**第 3 步**
- 先讲：先自己试，这就是平时的 `export` 和 `import`。
- 必讲：一个文件只有一个主要的组件时，用 `export default`。引入时要写对相对路径。
- 提示：① 新文件里写 `export default function CourseCard()`。 ② 引入写在最上面。 ③ 路径是 `'./CourseCard.jsx'`。
- 过关前问：什么时候值得拆成一个新组件？
- 参考答案：同样的一块出现好几次，或者一块已经长到看不清在做什么。不是越碎越好。

### 跳过小题的答案（只给 AI 看）

1. `src/main.jsx`，它把 `App` 画进 `root`。
2. 要大写。小写的会被当成 HTML 标签。
3. 写的那边 `export`，用的那边 `import`。

### 常见错误（只给 AI 看）

- `return` 后面直接换行，没有括号，什么都没返回。
- 写成 `CourseCard()` 来调用。要写 `<CourseCard />`，让 React 去调用。
- 改了文件没保存，以为没有用。

### 讲清楚

1. 会写 HTML 的朋友问：“组件和复制粘贴一段 HTML 有什么不一样？”你怎么说？
2. 英文试一句：What is a React component?

答案要点（只给 AI 看）：

1. 复制的有三份，要改三次，漏一份就不一样了。组件只有一份，用几次都行，改一处全都变。
2. It's a JavaScript function that returns a piece of UI. You write it once and use it like a tag.

### 下一个主题

JSX 的规则。
