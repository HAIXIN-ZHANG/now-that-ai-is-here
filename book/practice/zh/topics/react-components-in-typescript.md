---
name: 用 TypeScript 写组件
line: 传错一个名字，保存的那一刻就告诉你。
need: 会写 TypeScript 的类型，会用 props 和 useState
time: 约 40 分钟
out: 一个从八处报错改到零处的页面
where: react-signup
checked: 2026-12-25
---
## 主题 · 用 TypeScript 写组件

### 开始前问

1. 写过 `type` 和联合类型吗？没写过的，建议先做 TypeScript 那一组的前六个主题。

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

这次不动 `src/App.jsx`，留着它，后面还要用。`npm run dev` 占着一个终端，在 VS Code 里再开一个，先运行 `npm install --save-dev typescript`；再新建 `src/App.tsx`，贴上下面这段；最后把 `src/main.jsx` 里的 `./App.jsx` 改成 `./App.tsx`。

```tsx
import { useState } from 'react';

type Course = { id: string; name: string; left: number };

const courses: Course[] = [
  { id: 'c1', name: '陶艺', left: 3 },
  { id: 'c2', name: '水彩', left: 0 },
];

function CourseCard({ course, onPick }) {
  return (
    <section>
      <h2>{course.name}</h2>
      <button onClick={() => onPick(course.nmae)}>选这门</button>
    </section>
  );
}

function Panel({ title, children }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  const [picked, setPicked] = useState(null);

  function handleSearch(event) {
    console.log(event.target.value);
  }

  return (
    <main>
      <input onChange={handleSearch} />
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} onPick={() => setPicked(course)} />
      ))}
      <Panel title="选中的">
        <p>{picked.name}，还剩 {picked.left} 位</p>
      </Panel>
    </main>
  );
}
```

在项目最外层新建 `tsconfig.json`：

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "target": "esnext",
    "module": "esnext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "types": ["vite/client"]
  },
  "include": ["src/**/*.ts", "src/**/*.tsx"]
}
```

页面现在是空的，先不管。检查类型用 `npx tsc`。做完以后，或者中途想去做别的主题，把 `main.jsx` 那一行改回 `./App.jsx`，别的主题用的还是它。页面没变，就重新启动 `npm run dev`。

### 跳过小题

1. （第 1 步）有 JSX 的 TypeScript 文件，后缀是什么？
2. （第 2 步）`children` 的类型写什么？
3. （第 3 步）`useState(null)`，后来要放一门课，类型怎么写？

### 学完能做到

- 给 props、`children`、事件和状态写上类型。
- 靠类型报错，找到传错的地方。

### 不讲

能适应各种类型的组件、给第三方组件补类型。

### 依据

[React：使用 TypeScript](https://react.dev/learn/typescript)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `npx tsc`，数一数几处；给 `CourseCard` 的两个 props 写类型 | 那两处没了，又冒出两处新的，其中一处抓出了拼错的 `nmae`；改好后还剩六处 |
| 2 | 给 `Panel` 的 `title` 和 `children` 写类型 | 又少了两处；故意不传 `title`，会报错 |
| 3 | 给 `picked` 写上“可能是一门课，也可能没有”，再把页面改对 | 页面出来了，没选时显示“还没选”，点了显示课名 |
| 4 | 给 `handleSearch` 的 `event` 写类型，跑到零处报错 | `npx tsc` 什么都不说；打字时打印得出内容 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：Vite 只去掉类型，不检查。所以要自己运行 `npx tsc`，编辑器里的红线也是同一回事。
- 必讲：props 就是一个对象，写一个 `type` 放在参数后面：`function CourseCard({ course, onPick }: CourseCardProps)`。`onPick` 是函数：什么都不收、什么都不还，写 `() => void`。
- 提示：① 一开始有八处。 ② `course` 的类型已经有了，叫 `Course`。 ③ 新的两处在同一行：一处说 `Course` 里没有 `nmae`，一处说 `onPick` 不收东西。看一眼 `App` 怎么传的，这里直接写 `onClick={onPick}` 行不行？
- 过关前问：没写类型的时候，`nmae` 为什么没人说？
- 参考答案：`course` 是 `any`，写什么都放行。写上类型，它才知道里面有什么。

**第 2 步**
- 先讲：先请他猜 `children` 能是什么。
- 必讲：能放进页面的东西，类型叫 `ReactNode`，从 `react` 引入，写成 `type ReactNode`。文字、标签、数组、空的都算。
- 提示：① `{ title: string; children: ReactNode }`。 ② 引入写 `import { useState, type ReactNode } from 'react';`。 ③ 可以不传的，名字后面加问号。
- 过关前问：要不要写成 `React.FC`？
- 参考答案：不用。直接给参数写类型最简单，旧代码里看到，认得就行。

**第 3 步**
- 先讲：只给 `null`，它就以为永远是 `null`。
- 必讲：`useState<Course | null>(null)`。写了以后，它会逼你先看有没有选，再去读课名。
- 提示：① 尖括号里写两种可能。 ② `picked ? … : …`。 ③ 这也正是页面一开始是空的原因。
- 过关前问：用 `picked!.name` 让它闭嘴，行不行？
- 参考答案：类型不报错了，页面还是会坏。感叹号只是你在担保，它没有真的检查。

**第 4 步**
- 先讲：直接写在 `onChange={(event) => …}` 里，它猜得出来。单独写成函数，它就猜不到了。
- 必讲：输入框的是 `ChangeEvent<HTMLInputElement>`，尖括号里说是哪种元素。
- 提示：① 不用背：先写在里面，把鼠标放到 `event` 上看它叫什么。 ② 从 `react` 引入这个类型。 ③ 表单提交的叫 `SubmitEvent`，也从 `react` 引入。
- 过关前问：AI 给的代码里写着 `FormEvent`，怎么回事？
- 参考答案：旧写法，新的类型里已经标了不建议用。能跑，看到时换成更准确的那个。
- 过关以后，提醒对方把 `main.jsx` 那一行改回 `./App.jsx`，下一个主题用的还是它。

### 跳过小题的答案（只给 AI 看）

1. `.tsx`。
2. `ReactNode`。
3. `useState<Course | null>(null)`。

### 常见错误（只给 AI 看）

- 看到红线就写 `any`。
- 从服务器拿来的数据，直接写 `as Course`。类型只是你说的，不会真的去查。
- 给每个 `useState` 都写类型。`useState('')` 它自己猜得到。

### 讲清楚

1. 给组件写了类型，对用它的同事有什么好处？
2. 英文试一句：How do you type a component's props?

答案要点（只给 AI 看）：

1. 不用翻里面的代码，就知道要传什么、哪些可以不传，传错了马上知道。
2. I write a type for the props object and put it on the function's parameter. For children I use ReactNode.

### 下一个主题

用 React Developer Tools 查问题。
