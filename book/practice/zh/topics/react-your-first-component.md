---
name: 第一个组件
line: 三张一样的课程卡片，写一遍就够。
need: 会写 JavaScript 的函数，会在终端里运行命令
time: 约 30 分钟
out: 一个写一次、用三次的课程卡片
where: react-signup
checked: 2026-12-25
---
## 讲解

楼里要停水。管理员写了一张告示，复印十二份，从一楼贴到十二楼，贴完发现日子写错了，是周四，不是周三。

他揣着一支红笔又爬了一遍。七楼那张贴在消火栓后面，漏了。于是七楼的人周三接了两桶水，周四早上对着水龙头发愣。

网页上的十二张告示，很多就是这么来的：写好一段 HTML，复制，粘贴，再粘贴。

### 只写一张，贴很多次

React 换了个办法。告示只写一份，起个名字，要贴的地方写名字就行：

```jsx
function Notice() {
  return (
    <section>
      <h2>停水通知</h2>
      <p>周四上午九点到十一点</p>
    </section>
  );
}

export default function Building() {
  return (
    <main>
      <h1>三号楼</h1>
      <Notice />
      <Notice />
    </main>
  );
}
```

`Notice` 是一个普通的 JavaScript 函数，只不过它交回来的不是数字，也不是文字，是一块界面。这种函数就叫组件（component）。

`Building` 也是一个组件，它交回来的那一块里，有一个标题，还有两处写着“这儿放一张 `Notice`”。组件里可以再放组件，一整个页面就是这么一层套一层拼起来的。

日子又改了呢？改那一行，两张一起变。消火栓后面也变。

这一篇先看就好，练习会带你把项目建起来。建好以后想跑它，就在 `src` 里存成 `Notice.jsx`，再把 `main.jsx` 里的 `./App.jsx` 换成 `./Notice.jsx`，看完换回来。

### 送到页面上的，还是普通标签

用浏览器的“检查”去看，找不到 `Notice` 这个标签：

```html
<main>
  <h1>三号楼</h1>
  <section>
    <h2>停水通知</h2>
    <p>周四上午九点到十一点</p>
  </section>
  <section>
    <h2>停水通知</h2>
    <p>周四上午九点到十一点</p>
  </section>
</main>
```

浏览器从来不知道有 `Notice` 这回事。React 看到 `<Notice />`，就去叫那个函数，把它交回来的那一块放在原地。放到最后，剩下的都是浏览器认得的标签。

所以两边的名字得分得开。`section`、`h2` 是浏览器自己的，小写开头；你起的，大写开头。要是把 `Notice` 写成 `notice` 会怎样，练习里亲眼看一次，比记住这句话管用。

还有一点不习惯：函数是你写的，却不是你叫的。代码里没有 `Notice()`，只有 `<Notice />`。什么时候叫、叫几次，归 React 管。

### return 后面那个括号

`return` 后面都跟着一个圆括号，看着像是为了整齐。去掉它，换个行试试。这段是普通 JavaScript，存成 `notice.mjs`，敲 `node notice.mjs`：

```js
function notice() {
  return
  '停水通知';
}
console.log(notice());
```

打印出来：

```text
undefined
```

JavaScript 有个好心的毛病，看到 `return` 后面这一行空着，就替你补了一个分号。函数空着手回来了，下面那句“停水通知”谁也没读到。

括号就是告诉它：话还没说完，往下看。组件一般都有好几行，所以几乎总要写上。

### 贴了，却没看见

页面上那一块空着，Console 里也没有红字，先看 `return` 那一行。后面要是直接换了行，又没有圆括号，JavaScript 当你说完了，组件就空着手回来。

要是有红字，它通常说得很具体。`Notice is not defined`，是找不到这个名字，拼错了，或者写在别的文件里还没引进来。`Functions are not valid as a React child`，是写成了 `{Notice}`，把函数自己递了过去，该写 `<Notice />`。

都没有，只是改了字，页面不动，那就低头看看：文件存了吗？终端里 `npm run dev` 还在跑吗？这两样，做了很多年的人也常忘。

## 主题 · 第一个组件

### 开始前问

1. 写网页时，有没有把同一段 HTML 复制好几遍？后来要改，怎么改的？

### 起始代码

这是一个新项目，和做报名页的 `course-signup` 是两个项目，放在两个文件夹里，互不影响。先敲 `pwd`，还在 `course-signup` 里，就用 `cd ..` 退出来。再敲 `node -v`，要 22.12 以上；没有或太旧，先从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`。然后运行这段，用 VS Code 打开 `react-signup`。后面的 React 主题都接着用它：

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

终端说 `File exists`，是这里已经有一个 `react-signup`。后面的命令都没跑，里面的文件没动。用 `ls react-signup` 看有什么：是上次练的，就用 VS Code 打开它接着用；不是，就换个新名字，把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

把 `src/App.jsx` 整个换成下面这样。重做这个主题、里面有想留的，先在 VS Code 里再开一个终端，敲 `ls src` 看哪些名字用过了，抄成一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`：

```jsx
export default function App() {
  return (
    <main>
      <h1>课程报名</h1>
      <section>
        <h2>英语</h2>
        <p>还剩 3 位</p>
      </section>
      <section>
        <h2>英语</h2>
        <p>还剩 3 位</p>
      </section>
      <section>
        <h2>英语</h2>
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
