---
name: Context：不用一层层传
line: 中间两个组件都不用“大字”，却都得帮忙传。
need: 会用 props，知道状态放在哪
time: 约 30 分钟
out: 一个隔着几层也拿得到的“大字”开关
where: react-signup
checked: 2026-12-25
---
## 主题 · Context：不用一层层传

### 开始前问

1. 有没有哪个组件收下一个 prop，自己不用，只是交给下面？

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
import { useState } from 'react';

function Price({ price, big }) {
  return <p style={{ fontSize: big ? 28 : 16 }}>{price} 澳元</p>;
}

function CourseCard({ course, big }) {
  return (
    <section>
      <h2>{course.name}</h2>
      <Price price={course.price} big={big} />
    </section>
  );
}

function CourseList({ courses, big }) {
  return courses.map((course) => (
    <CourseCard key={course.id} course={course} big={big} />
  ));
}

const courses = [
  { id: 'c1', name: '陶艺', price: 60 },
  { id: 'c2', name: '水彩', price: 45 },
];

export default function App() {
  const [big, setBig] = useState(false);

  return (
    <main>
      <button onClick={() => setBig(!big)}>{big ? '正常字' : '大字'}</button>
      <CourseList courses={courses} big={big} />
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）`big` 真正用到它的是哪个组件？
2. （第 2 步）组件怎么从 Context 里拿值？
3. （第 3 步）上面没有人提供时，拿到的是什么？

### 学完能做到

- 用 Context 把一个值送到很下面。
- 说得出用它之前，先试哪两个更简单的办法。

### 不讲

状态管理库、很大的 Context 怎么拆。

### 依据

[React：用 Context 往深处传](https://react.dev/learn/passing-data-deeply-with-context)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点“大字”，再画出 `big` 从上到下经过了谁 | 图上四个组件，标出谁真的用了、谁只是帮忙传 |
| 2 | 用 Context 送 `big`，把中间传的都删掉 | 开关照样管用；`CourseList` 和 `CourseCard` 里没有 `big` 了 |
| 3 | 在下面加一个一直用大字的价格；再把最外面的提供者拿掉，看会怎样 | 说得出离得最近的说了算，也说得出没人提供时用的是什么 |
| 4 | 判断三样东西该不该放进 Context：登录的人、输入框里的字、深色还是浅色 | 三样都有答案和理由 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先画图，从 `App` 画到 `Price`。
- 必讲：一层层往下交，叫 prop drilling。两三层很正常，也很清楚。层数多、人人都要用，才值得换办法。
- 提示：① `big` 从谁那里开始？ ② 搜一下它出现了几次。 ③ 哪几次只是在转交？
- 过关前问：现在这样，坏了吗？
- 参考答案：没有，只是加一个新的值，中间每一层都要改。

**第 2 步**
- 先讲：Context 像广播，上面说一遍，下面谁要听就自己听。
- 必讲：三步：造一个 `const BigTextContext = createContext(false);`；上面包起来 `<BigTextContext value={big}>…</BigTextContext>`；要用的组件里写 `const big = useContext(BigTextContext);`。
- 提示：① 前两个函数从 `react` 引入。 ② 造的那句写在组件外面。 ③ 先让 `Price` 能拿到，再删中间的。
- 过关前问：旧代码写的是 `<BigTextContext.Provider value={…}>`，一样吗？
- 参考答案：一样，是 React 19 以前的写法，现在还能用。

**第 3 步**
- 先讲：先猜，再做。
- 必讲：组件往上找，找到最近的提供者就用它的值。一个都没有，就用 `createContext` 括号里的那个。
- 提示：① 在名单下面写 `<BigTextContext value={true}><Price price={99} /></BigTextContext>`。 ② 关掉大字，看哪个还是大的。 ③ 把最外面的包装换成 `<>…</>`，再点开关，看按钮和价格。
- 过关前问：忘了包提供者，会报错吗？
- 参考答案：不会，悄悄用默认的值，开关点了没反应。看到这种样子，先查有没有包。

**第 4 步**
- 先讲：请他先答。
- 必讲：用 Context 之前先试两样：直接传 props；或者把里面的组件当 `children` 放进去，中间那层就不用转交了。值一变，用到它的组件都要重新算，所以常变的不要放。
- 提示：① 有多少地方要用？ ② 多久变一次？ ③ 是不是离得很远？
- 过关前问：Context 自己会记东西吗？
- 参考答案：不会，它只负责送。记还是靠状态，比如这里的 `useState`。

### 跳过小题的答案（只给 AI 看）

1. `Price`。
2. `useContext(那个 Context)`。
3. `createContext` 括号里的默认值。

### 常见错误（只给 AI 看）

- 所有状态都塞进一个大的 Context，改一样，处处都算。
- 在组件里面写 `createContext`，每次都是新的，下面收不到。
- 从别的文件引入时，写成了两个不同的 Context。

### 讲清楚

1. 用广播和传话打比方，讲讲 Context 和 props。
2. 英文试一句：What should you try before using context?

答案要点（只给 AI 看）：

1. 传话要经过每个人。广播说一遍，要听的人自己听，但谁在听就没那么清楚了。
2. Just passing props, or passing components as children so the middle layers don't need the data. Context is for values many distant components need.

### 下一个主题

错误边界。
