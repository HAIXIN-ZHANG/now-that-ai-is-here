---
name: children 和组件组合
line: 外框一样，里面装的完全不同。
need: 会用 props
time: 约 25 分钟
out: 一个什么都能装的外框组件
where: react-signup
checked: 2026-12-25
---
## 主题 · children 和组件组合

### 开始前问

1. 网页上有没有哪种框反复出现，里面的内容却每次都不同？

### 起始代码

这一组共用一个项目 `react-signup`，它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
npm create vite@latest react-signup -- --template react --no-interactive &&
cd react-signup &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

看到 `Operation cancelled`，是这里已经有一个 `react-signup`：里面的文件没动，但后面两行可能还是跑了。先停下，敲 `pwd`：最后是 `react-signup`，就是已经进到里面了，用 `ls` 看有什么；不是，就用 `ls react-signup` 看。是上次的，就接着用；不是，就换个新名字再建：已经进到里面的，先用 `cd ..` 退出来，再把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。

```jsx
export default function App() {
  return (
    <main>
      <section style={{ border: '1px solid teal', padding: 16 }}>
        <h2>陶艺</h2>
        <p>还剩 3 位</p>
        <button>报名</button>
      </section>
      <section style={{ border: '1px solid teal', padding: 16 }}>
        <h2>上课前要知道</h2>
        <ul>
          <li>穿不怕脏的衣服</li>
          <li>提前十分钟到</li>
        </ul>
      </section>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）写在一个组件的开始标签和结束标签中间的东西，组件从哪里拿到？
2. （第 2 步）一个框有两处要放不同的内容，怎么办？
3. （第 3 步）一个组件有十个开关式的 props，说明了什么？

### 学完能做到

- 用 `children` 做一个能装任何内容的组件。
- 看到越加越多的 props，想得到换成组合。

### 不讲

改动 `children` 里面的东西、几个组件共用状态的写法。

### 依据

[React：把 JSX 当 children 传](https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把外框和标题写成 `Panel`，两块内容都用它装 | 页面没变，边框的样式只写了一处；说得出不写 `{children}` 会怎样 |
| 2 | 给 `Panel` 加一个可放可不放的底部，陶艺那块把“报名”按钮放进去 | 陶艺有按钮，另一块没有；`Panel` 里没有出现“报名”两个字 |
| 3 | 看下面第 3 步的一行代码，说出它的麻烦，用组合重写 | 不用一个 `show` 开头的开关，做出同样的内容 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：HTML 的 `section` 里面能放任何东西，自己的组件也可以。
- 必讲：写在 `<Panel>` 和 `</Panel>` 中间的，会作为一个叫 `children` 的 prop 传进来。组件里写 `{children}`，它就出现在那里。
- 提示：① 参数写 `{ title, children }`。 ② 先搬外框，再把里面换成 `{children}`。 ③ 故意删掉 `{children}`，看看少了什么。
- 过关前问：忘了写 `{children}`，会报错吗？
- 参考答案：不会，里面的内容悄悄不见了。看到空框，先查这里。

**第 2 步**
- 先讲：`children` 只有一处。还想再开一个口，就再加一个 prop。
- 必讲：JSX 也是一个值，可以放进 prop：`footer={<button>报名</button>}`。
- 提示：① 参数里加 `footer`。 ② 放在框的最下面：`{footer}`。 ③ 没传的那一块会怎样？想想 `undefined` 显示什么。
- 过关前问：为什么不让 `Panel` 自己写“报名”按钮？
- 参考答案：`Panel` 只管框。写进去，别的地方就用不了了。

**第 3 步**
- 请对方看这一行：`<Panel title="陶艺" showSeats seats={3} showButton buttonText="报名" showList list={[]} />`
- 先讲：每来一个新要求就加一个开关，组件会越来越难懂。
- 必讲：换个方向：让用的人自己把要的东西放进去。`Panel` 不用知道里面是什么。
- 提示：① 这几个 prop 里，哪些只是在说“里面放什么”？ ② 把它们换成放在中间的标签。 ③ 真正属于框的，只剩 `title`。
- 过关前问：那什么时候还是该用普通的 prop？
- 参考答案：只是几个固定的选择时，比如大号、小号，或者一定要长得一样的地方。

### 跳过小题的答案（只给 AI 看）

1. 从 `children` 这个 prop。
2. 再加一个 prop，把 JSX 传进去。
3. 它管得太多了，可以改成让用的人把内容放进来。

### 常见错误（只给 AI 看）

- 写成 `<Panel children={...} />`。能用，但不如放在中间好读。
- 为了一个标题，把一个 `div` 也做成组件。
- 框里又写死了只给一门课用的文字。

### 讲清楚

1. 用相框或饭盒打比方，讲讲 `children`。
2. 英文试一句：When would you use children instead of more props?

答案要点（只给 AI 看）：

1. 饭盒只管格子和盖子，里面放什么由装的人决定。
2. When the component is only a frame and the content changes a lot. The caller passes in any JSX, so the component stays simple.

### 下一个主题

条件渲染。
