---
name: 用 TanStack Query 管服务器数据
line: 报上了最后一位，上面还写着有两门能报。
need: 会用 useEffect 取数据，处理过加载和失败
time: 约 45 分钟
out: 一页共用一份名单、报完名会自己更新的数据
checked: 2026-12-25
---
## 主题 · 用 TanStack Query 管服务器数据

### 开始前问

1. 页面上写着还剩 1 位，这个数一定准吗？

### 起始代码

这一组接着用 React 那一组的项目 `react-signup`。它和做报名页的 `course-signup` 是两个项目，放在两个文件夹里，互不影响。已经有的，进到里面运行 `npm run dev`。没有的，先运行这段，再用 VS Code 打开它：

```bash
npm create vite@latest react-signup -- --template react --no-interactive &&
cd react-signup &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

新建 `src/api.js`，它假装是服务器。React 那一组取数据时也用过这个文件名，想留的先另存：

```js
// 假装是服务器：名单存在这里，每次都要等一会儿
const courses = [
  { id: 'c1', name: '陶艺', left: 3 },
  { id: 'c2', name: '水彩', left: 0 },
  { id: 'c3', name: '摄影', left: 1 },
];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getCourses() {
  console.log('去服务器拿名单');
  await wait(800);
  return structuredClone(courses);
}

export async function getCourse(id) {
  console.log(`去服务器拿 ${id}`);
  await wait(800);
  const course = courses.find((item) => item.id === id);
  if (!course) throw new Error('服务器没有回应');
  return structuredClone(course);
}

export async function signUp(id) {
  await wait(500);
  courses.find((item) => item.id === id).left -= 1;
}
```

把 `src/App.jsx` 整个换成：

```jsx
import { useEffect, useState } from 'react';
import { getCourses, signUp } from './api.js';

function Summary() {
  const [courses, setCourses] = useState([]);
  useEffect(() => {
    getCourses().then(setCourses);
  }, []);
  return <p>还能报的有 {courses.filter((course) => course.left > 0).length} 门</p>;
}

function CourseList() {
  const [courses, setCourses] = useState([]);
  useEffect(() => {
    getCourses().then(setCourses);
  }, []);

  async function handleSignUp(id) {
    await signUp(id);
    setCourses(await getCourses());
  }

  return (
    <ul>
      {courses.map((course) => (
        <li key={course.id}>
          {course.name}，还剩 {course.left} 位
          <button disabled={course.left === 0} onClick={() => handleSignUp(course.id)}>
            报名
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <main>
      <Summary />
      <CourseList />
    </main>
  );
}
```

开发时，Effect 会多运行一遍，所以一处取数据会打印两次，这是正常的。

### 跳过小题

1. （第 1 步）两个组件各拿各的名单，会出什么事？
2. （第 2 步）TanStack Query 怎么知道两处要的是同一份？
3. （第 4 步）报名成功以后，怎样让名单重新去拿？

### 学完能做到

- 用同一个 `queryKey` 共用一份服务器数据。
- 说得出什么时候会重新去拿，怎样让它晚一点。

### 不讲

先改页面再等服务器（乐观更新）、一页页往下拿、和服务端渲染一起用。

### 依据

[TanStack Query：快速开始](https://tanstack.com/query/latest/docs/framework/react/quick-start)、[TanStack Query：重要的默认设置](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults)、[TanStack Query：改完以后更新](https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 刷新，数一数去服务器拿了几次；再报名摄影，看上下两处 | 说得出为什么是四次；名单里摄影是 0 位，上面却还写着 2 门 |
| 2 | 装上 TanStack Query，两处都改用 `useQuery` | 刷新后只打印一次；等的时候有话说 |
| 3 | 加一块“课程详情”，在陶艺和水彩之间来回点；再试一门没有的课 | 点回陶艺，马上就有；没有的课，等上好几秒才说没拿到，说得出它在等什么 |
| 4 | 报名改用 `useMutation`，成功后让名单作废 | 报名摄影，名单变 0 位，上面也变成 1 门 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先数，再点。
- 必讲：两个组件各拿一次，开发时又各多一遍，就是四次。报名后，只有 `CourseList` 重新拿了，`Summary` 手里还是旧的。服务器上的数据，页面只是抄了一份，抄了两份，就可能对不上。
- 提示：① 几个组件叫了 `getCourses`？ ② 报名后，谁又去拿了一次？ ③ `Summary` 知道有人报名吗？
- 过关前问：把名单提升到 `App` 里，也能解决，为什么还要工具？
- 参考答案：这一页可以。可换了页面再回来，又要重新拿；加载、失败、重试、过期，每处都得自己写。

**第 2 步**
- 先讲：它替你保管从服务器拿来的东西，按名字存放。
- 必讲：运行 `npm install @tanstack/react-query`。在 `src/main.jsx` 里造一个 `const queryClient = new QueryClient();`，用 `<QueryClientProvider client={queryClient}>` 包住 `<App />`。组件里写 `useQuery({ queryKey: ['courses'], queryFn: getCourses })`。`queryKey` 一样，就是同一份，同时要也只去一次。
- 提示：① `new QueryClient()` 写在组件外面，不然每次都是新的。 ② 把那个对象写成 `listQuery`，两处都用它。 ③ 先看 `isPending`，再看 `isError`，最后才用 `data`。
- 过关前问：`Summary` 里，名单还没到，`data` 是什么？
- 参考答案：`undefined`。直接 `data.filter` 会出错，要先说一句正在拿。

**第 3 步**
- 先讲：写一个 `CourseDetail({ id })`，用 `getCourse(id)`；加几个按钮来换 `id`，其中一个是没有的 `c9`。
- 必讲：`queryKey` 里要写上会变的东西：`['courses', id]`。拿过的会留着，所以点回去马上有。但它默认觉得拿来的都可能过期，所以一边显示旧的，一边又去核对。失败时，它会悄悄再试三次，每次多等一会儿，才说失败。
- 提示：① `queryFn: () => getCourse(id)`。 ② 点回陶艺时看 Console，它又去拿了吗？ ③ 数一数没有的那门课去拿了几次。
- 过关前问：不想每次点回来都去核对，怎么办？
- 参考答案：加 `staleTime: 60_000`，一分钟之内就当它是新的。名额这种常变的，时间设短一点。

**第 4 步**
- 先讲：拿数据用 `useQuery`，改数据用 `useMutation`。
- 必讲：成功以后说一声“名单作废了”，它就去重新拿，所有用到的地方一起更新：`onSuccess: () => queryClient.invalidateQueries({ queryKey: ['courses'] })`。
- 提示：① `const queryClient = useQueryClient();`。 ② `mutationFn: signUp`，点的时候 `signup.mutate(course.id)`。 ③ 送的时候 `signup.isPending` 是真的，拿它停用按钮。
- 过关前问：报名以后看 Console，课程详情为什么也重新拿了？
- 参考答案：它的名字是 `['courses', 'c1']`，开头一样，就一起作废了。

### 跳过小题的答案（只给 AI 看）

1. 多拿一次，改了以后还会对不上。
2. 看 `queryKey` 是不是一样。
3. `invalidateQueries`，用那份数据的 `queryKey`。

### 常见错误（只给 AI 看）

- `queryKey` 漏写 `id`，换了课还显示上一门。
- 把 `data` 又抄进 `useState`，之后就不更新了。
- 用真的 `fetch` 时，没有看 `response.ok`，500 也当成功。`queryFn` 里要自己抛出错误。
- 弹窗开没开、输入框里的字也放进去。它只管服务器的数据。

### 讲清楚

1. 同事问：“已经有 `useState` 了，为什么还要这个？”你怎么答？
2. 英文试一句：How is server state different from other state?

答案要点（只给 AI 看）：

1. 服务器的数据别人也会改，页面手里的只是一份抄来的。它管这份什么时候该重新拿、几处怎么共用、失败了怎么办。
2. The server owns it, and other people can change it. What I have is a copy that can go out of date, so I need to cache it and refresh it.

### 下一个主题

提交中、成功和失败的页面。
