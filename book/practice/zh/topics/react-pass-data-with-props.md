---
name: 用 props 传数据
line: 三张卡片都写着陶艺，怎么让它们各写各的？
need: 会写组件，会用大括号
time: 约 25 分钟
out: 同一个组件显示出三门不同的课
where: react-signup
checked: 2026-12-25
---
## 主题 · 用 props 传数据

### 开始前问

1. 一个函数每次想得到不同的结果，靠什么？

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
function CourseCard() {
  return (
    <section>
      <h2>陶艺</h2>
      <p>还剩 3 位</p>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>课程报名</h1>
      <CourseCard />
      <CourseCard />
      <CourseCard />
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）`left="3"` 和 `left={3}` 有什么不同？
2. （第 2 步）没有传 `left`，怎么给它一个默认的？
3. （第 3 步）组件能不能改自己收到的 props？

### 学完能做到

- 给组件传文字、数字和对象。
- 说得出为什么 props 只看不改。

### 不讲

`children`，下一个主题讲；让卡片能点，后面讲。

### 依据

[React：给组件传 props](https://react.dev/learn/passing-props-to-a-component)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 让 `CourseCard` 收下 `name` 和 `left`，显示陶艺 3 位、水彩 5 位、摄影 1 位 | 三张卡片各不相同，`CourseCard` 只有一份 |
| 2 | 加一行“再来一位候补：几位”，算 `left + 1`；把水彩写成 `left="3"`，摄影不传 `left` | 看到水彩显示 31，说得出原因；摄影没传，显示默认的 0 |
| 3 | 换一种写法收 `props`，在里面写 `props.left = props.left - 1`，看报错 | 看过 `Cannot assign to read only property`；改成另外算一个新的变量 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：props 就是组件的参数。用的人写在标签上，组件从参数里拿。
- 必讲：写 `<CourseCard name="陶艺" left={3} />`，收的时候写 `function CourseCard({ name, left })`。这里的大括号是把对象拆开。
- 提示：① 先改函数的参数。 ② 再把写死的字换成大括号。 ③ 最后在三个标签上写各自的值。
- 过关前问：所有的 props 其实装在几个参数里？
- 参考答案：一个对象里。`{ name, left }` 只是当场拆开。

**第 2 步**
- 先讲：先猜水彩那行会显示几，再看。
- 必讲：引号里的是文字，`"3" + 1` 是把字接起来，成了 `31`。数字、真假、对象都要用大括号。默认值写在拆开的地方：`left = 0`。
- 提示：① 引号和大括号，哪个是数字？ ② 默认值只在没传的时候用。 ③ 传了 `null` 算不算没传，试一下。
- 过关前问：默认值写 `left = 0`，会不会让人误会？
- 参考答案：可能会，让人以为满了。忘了传，最好早点发现，后面用 TypeScript 可以查出来。

**第 3 步**
- 先讲：先改，看它让不让。
- 必讲：数据从上往下走，谁给的由谁来改。组件自己改了收到的东西，上面那位并不知道，两边就对不上了。
- 提示：① 参数写成 `props`，用 `props.left`。 ② 看报错里的 read only。 ③ 想显示减一以后的数，另起一个名字：`const next = left - 1`。
- 过关前问：点“报名”以后要少一位，这个数该归谁管？
- 参考答案：归会变的那一方，用状态来记，后面讲。props 只负责把它传下来。

### 跳过小题的答案（只给 AI 看）

1. 一个是文字，一个是数字。
2. 拆开参数时写 `left = 0`。
3. 不能，只看不改。

### 常见错误（只给 AI 看）

- 参数写成 `(name, left)`，少了大括号，`name` 变成了整个 props 对象。
- 传的时候叫 `seatsLeft`，收的时候叫 `left`，页面空着也不报错。
- props 是对象时，直接改里面的一项。这样改不会报错，但错得更难找。

### 讲清楚

1. 用函数的参数打比方，讲讲 props 是什么。
2. 英文试一句：Can a component change its own props?

答案要点（只给 AI 看）：

1. 函数写一遍，传不同的参数得到不同的结果。组件写一遍，传不同的 props 得到不同的界面。
2. No, props are read-only. If something needs to change, the parent keeps it in state and passes the new value down.

### 下一个主题

children 和组件组合。
