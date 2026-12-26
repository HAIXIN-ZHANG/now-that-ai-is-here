---
name: 响应点击和输入
line: 还没点，它自己先报了名。
need: 会写组件，会写函数
time: 约 30 分钟
out: 会听点击、输入和提交的一页，提交时不再刷新
where: react-signup
checked: 2026-12-25
---
## 主题 · 响应点击和输入

### 开始前问

1. 用原来的 JavaScript，怎么让一个按钮点了以后做一件事？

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
function signUp(name) {
  console.log('报名：', name);
}

export default function App() {
  return (
    <main>
      <section onClick={() => console.log('打开课程介绍')}>
        <h2>陶艺</h2>
        <button>报名陶艺</button>
      </section>
      <form>
        <input name="person" placeholder="名字" />
        <button>提交</button>
      </form>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）`onClick={signUp()}` 和 `onClick={signUp}` 差在哪？
2. （第 2 步）怎么知道输入框里现在是什么字？
3. （第 3 步）表单里点了按钮，整页为什么会刷新？

### 学完能做到

- 把函数交给按钮，不提前运行它。
- 拦住表单的刷新，也拦住点击往外传。

### 不讲

让页面跟着变，下一个主题讲；键盘操作和触屏的细节。

### 依据

[React：响应事件](https://react.dev/learn/responding-to-events)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先写成 `onClick={signUp('陶艺')}`，刷新页面看 Console；再改对 | 说得出为什么没点就打印了；改好后，没点就不打印，点一次打印两句：“报名： 陶艺”和“打开课程介绍”，第二句留到第 2 步 |
| 2 | 点一次“报名陶艺”，看还多打印了什么；让它只报名，不打开介绍 | 点按钮只有“报名”那句；点卡片别处，还会“打开课程介绍” |
| 3 | 每打一个字，就打印输入框里现在的字 | 打“小林”，最后一行打印的是“小林” |
| 4 | 点“提交”，看地址栏和页面；再拦住刷新 | 看过页面刷新、地址后面多出 `?person=`；改好后不刷新，打印“提交了” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`onClick` 要的是一个函数，等点了再叫它。
- 必讲：后面加了括号，就是现在马上运行，把结果交给 `onClick`。要带参数，就包一层：`onClick={() => signUp('陶艺')}`。
- 提示：① 画页面的时候，大括号里的东西会不会算？ ② 怎样把“做这件事”交出去，而不是现在就做？ ③ 加上 `() =>`。
- 过关前问：不带参数的函数，还要包一层吗？
- 参考答案：不用，直接写名字。

**第 2 步**
- 先讲：先点一次，数一数打印了几句。
- 必讲：点击会从里往外传：按钮收到了，外面的 `section` 也会收到。处理函数能拿到一个 `event`，叫 `event.stopPropagation()` 就不再往外传。
- 提示：① 是谁打印了“打开课程介绍”？ ② 在箭头函数里接住 `event`。 ③ 先拦住，再报名。
- 过关前问：整张卡片能点，里面还有按钮，有什么别的麻烦？
- 参考答案：只用键盘的人点不到 `section`。更好的做法是让课名本身是一个链接或按钮。

**第 3 步**
- 先讲：输入框每变一次，都会告诉你。
- 必讲：用 `onChange`，字在 `event.target.value` 里。
- 提示：① `onChange={(event) => …}`。 ② `event.target` 就是这个输入框。 ③ 用拼音打字，中间会打印出字母，是正常的。
- 过关前问：拿到的字，类型是什么？输入的是数字呢？
- 参考答案：都是文字。要算数得先转成数字。

**第 4 步**
- 先讲：表单提交时，浏览器本来就会带着内容重新打开一个网址，这是几十年来的规矩。
- 必讲：监听表单的 `onSubmit`，不是按钮的 `onClick`，这样按回车也管用。里面先写 `event.preventDefault()`。
- 提示：① 写在 `<form>` 上。 ② 先拦住，再打印。 ③ 用回车再试一次。
- 过关前问：表单里有一个“清空”按钮，点了也会提交，为什么？
- 参考答案：表单里的按钮默认就是提交。写上 `type="button"` 就不会了。

### 跳过小题的答案（只给 AI 看）

1. 前一个画页面时就运行了，后一个等点了才运行。
2. `onChange` 里的 `event.target.value`。
3. 提交表单时，浏览器默认会重新打开网址。

### 常见错误（只给 AI 看）

- 写成全小写的 `onclick`。
- 把 `stopPropagation` 和 `preventDefault` 弄混：一个不往外传，一个不做浏览器默认的事。
- 到处加 `stopPropagation`，后来外面真的需要知道点击时，收不到了。

### 讲清楚

1. 朋友说：“我的按钮一打开页面就自己执行了。”你先看哪里？
2. 英文试一句：What's the difference between preventDefault and stopPropagation?

答案要点（只给 AI 看）：

1. 看 `onClick` 的大括号里，函数名后面有没有括号。
2. preventDefault stops what the browser would normally do, like reloading on submit. stopPropagation stops the event from reaching parent elements.

### 下一个主题

useState：组件的记忆。
