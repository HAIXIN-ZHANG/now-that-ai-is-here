---
name: 条件渲染
line: 没人排队，页面上却冒出一个 0。
need: 会用 props
time: 约 25 分钟
out: 一张会按情况变样的课程卡片
where: react-signup
checked: 2026-12-25
---
## 主题 · 条件渲染

### 开始前问

1. 一门课可能有哪几种情况？页面该各显示什么？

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
function CourseCard({ name, left, waiting, cancelled }) {
  return (
    <section>
      <h2>{name}</h2>
      <p>还剩 {left} 位</p>
      {waiting && <p>{waiting} 人在排队</p>}
      <button>报名</button>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <CourseCard name="陶艺" left={3} waiting={0} cancelled={false} />
      <CourseCard name="水彩" left={0} waiting={2} cancelled={false} />
      <CourseCard name="摄影" left={5} waiting={0} cancelled={true} />
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）JSX 的大括号里不能写 `if`，二选一用什么？
2. （第 2 步）`{waiting && <p>…</p>}`，`waiting` 是 0 时显示什么？
3. （第 3 步）整张卡片都不一样时，在哪里判断最清楚？

### 学完能做到

- 在三种写法里挑合适的一种。
- 避开 `&&` 前面是数字的坑。

### 不讲

用 CSS 隐藏、按网址显示不同的页面。

### 依据

[React：条件渲染](https://react.dev/learn/conditional-rendering)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 没有名额时，把“还剩 0 位”换成“已满”，按钮换成“排队” | 水彩显示“已满”和“排队”，另外两张没变 |
| 2 | 找出陶艺和摄影卡片上那个 0 是从哪来的，改好 | 没人排队的卡片上不再有 0，水彩还显示“2 人在排队” |
| 3 | 取消了的课，只显示课名和“这一期取消了” | 摄影没有名额也没有按钮；判断只写了一次 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：大括号里要的是一个值，`条件 ? 甲 : 乙` 正好算出一个。
- 必讲：二选一用 `? :`。两边可以是文字，也可以是一段 JSX。
- 提示：① 条件是 `left === 0`。 ② 名额那一行，“还剩 3 位”可以用模板字符串写。 ③ 按钮里的字也用一样的办法。
- 过关前问：三种以上的情况，还一层层套下去吗？
- 参考答案：不套。在 `return` 上面用 `if` 先算好，再放进去，好读得多。

**第 2 步**
- 先讲：先请对方找，不说答案。
- 必讲：`甲 && 乙`，甲不成立时，得到的是甲自己。甲是 `false`，什么都不显示；甲是数字 0，就把 0 显示出来。前面要放真正的真假：`waiting > 0 &&`。
- 提示：① 哪几张卡片有 0？它们的什么数是 0？ ② 在 Console 里试 `0 && '你好'`，得到什么？ ③ 把前面改成一个比较。
- 过关前问：前面是空的文字 `''`，会显示东西吗？
- 参考答案：看不到东西，因为空文字没有内容。但习惯上还是写成比较，不用每次去想。

**第 3 步**
- 先讲：每一行都判断一次“取消了没有”，会很乱。
- 必讲：在最前面写 `if (cancelled) return …;`，后面就只管正常的情况。什么都不想显示，就返回 `null`。
- 提示：① 写在正常的 `return` 上面。 ② 只留课名和一句话。 ③ 下面的都不用动。
- 过关前问：在 `CourseCard` 里返回 `null`，和在 `App` 里不放这张卡片，哪个好？
- 参考答案：多数时候在外面决定更清楚，看 `App` 就知道有没有。返回 `null` 会让人找半天。

### 跳过小题的答案（只给 AI 看）

1. `条件 ? 甲 : 乙`。
2. 显示 0。
3. 在组件最前面，用 `if` 提前返回。

### 常见错误（只给 AI 看）

- 用 `courses.length && …`，列表是空的时候冒出 0。
- 套了三层 `? :`。
- 只把按钮藏起来就当成不许报名。服务器那边还要再检查。

### 讲清楚

1. `if`、`? :`、`&&` 三种写法，你各在什么时候用？
2. 英文试一句：Why did my page show a zero?

答案要点（只给 AI 看）：

1. 整块不同用 `if` 提前返回，二选一用 `? :`，有或者没有用 `&&`，前面放真假。
2. Because `0 && something` gives 0, and React renders numbers. Compare it first, like `count > 0 && something`.

### 下一个主题

渲染列表和 key。
