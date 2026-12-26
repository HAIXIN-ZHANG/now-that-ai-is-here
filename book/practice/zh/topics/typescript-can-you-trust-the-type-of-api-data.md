---
name: 从接口来的数据，类型信得过吗
line: 类型写着是数字，来的却是一段文字。
need: 会用 fetch 和 await，知道 unknown
time: 约 40 分钟
out: 一道检查外来数据的门，坏数据进不来
where: ts-signup
checked: 2026-12-25
---
## 主题 · 从接口来的数据，类型信得过吗

### 开始前问

1. 后端的人说“名额是数字”，你怎么知道真的是？

### 起始代码

这一组共用一个文件夹 `ts-signup`。做过第一个主题的，进到里面接着用，不用重建。没有的，先运行这段：

```bash
mkdir ts-signup &&
cd ts-signup &&
npm init -y &&
npm pkg set type=module &&
npm install --save-dev typescript
```

用 VS Code 打开它，新建 `tsconfig.json`：

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "erasableSyntaxOnly": true,
    "types": []
  },
  "include": ["*.ts"]
}
```

两条命令：`node 文件名` 真的运行，`npx tsc` 只检查类型。`npx tsc` 会检查这个文件夹里所有的 `.ts`，别的文件报的错，这次先不管。

新建 `api.ts`，不用上网，服务器是假的：

```ts
type Course = { id: string; name: string; seats: number };

// 假的服务器：名额那一项，它给的是文字
async function getCourse(): Promise<Response> {
  return Response.json({ id: 'c1', name: '陶艺', seats: '10' });
}

const response = await getCourse();
const course: Course = await response.json();
console.log(course.name, '加两个位子以后：', course.seats + 2);
```

### 跳过小题

1. （第 1 步）`const course: Course = await response.json()`，这里真的检查了吗？
2. （第 2 步）返回类型写成 `value is Course`，是什么意思？
3. （第 3 步）服务器回了 500，`fetch` 会抛出错误吗？

### 学完能做到

- 说得出类型在哪里管用，在哪里只是你自己说的。
- 在数据进来的地方查一次，坏的当场拦下。

### 不讲

怎么装和用检查数据的库、自动从接口生成类型。

### 依据

[TypeScript：自己写类型守卫](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates)、[MDN：Response.json()](https://developer.mozilla.org/zh-CN/docs/Web/API/Response/json)、[MDN：Response.ok](https://developer.mozilla.org/zh-CN/docs/Web/API/Response/ok)、[Zod：基本用法](https://zod.dev/basics)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先看类型，猜会打印什么，再跑两条命令 | 看到 `102`；`npx tsc` 没说话；说得出是谁让它以为 `seats` 是数字 |
| 2 | 写 `isCourse(value: unknown): value is Course`，不对就抛出“课程数据的样子不对” | 名额是文字时抛出错误；改成数字 `10`，打印 `12` |
| 3 | 把读取包成 `readCourse(response)`，先看服务器说行不行，再查样子；五种回答各试一次 | 一张五行的表：好的、名额是文字、少了课名、`null`、500，每种都写着看到了什么 |
| 4 | 故意把 `isCourse` 里查 `seats` 的那句删掉，看谁会发现，再加回来 | `npx tsc` 不报，坏数据又混进来了；说得出这个函数要靠什么保证它对 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：类型只在写代码的时候在。数据是运行时才来的，来的时候，类型已经不在了。
- 必讲：`response.json()` 给回的是 `any`。写上 `: Course`，是你说它是，不是查过它是。
- 提示：① 服务器给的 `seats` 有没有引号？ ② `'10' + 2` 是多少？ ③ 鼠标停在 `response.json` 上，看它给回什么。
- 过关前问：把 `: Course` 换成 `as Course`，会好一点吗？
- 参考答案：不会，一样是你说了算，没有人去查。

**第 2 步**
- 先讲：要在门口真的看一眼。先当它是 `unknown`，查过了才当它是课程。
- 必讲：`value is Course` 是说：我给回 `true`，你就可以把它当 `Course`。这种函数叫类型守卫（type guard）。
- 提示：① 先查是不是对象、是不是 `null`。 ② 三项各查两件事：有没有，是哪种。 ③ 用法：`if (!isCourse(data)) throw new Error(…)`，这行下面它就是 `Course` 了。
- 过关前问：数据不对，为什么抛出错误，不悄悄改成 0？
- 参考答案：改成 0 会显示“满了”，看着像真的。出错要让人看得见。

**第 3 步**
- 先讲：坏的方式不止一种。服务器自己坏了的时候，来的可能根本不是课程。
- 必讲：先看 `response.ok`。`fetch` 碰到 404、500 不会抛出错误，要自己看。
- 提示：① 造 500 的假回答：`Response.json({ error: '坏了' }, { status: 500 })`。 ② 把五个回答放进数组，用 `for…of`。 ③ 每次用 `try…catch` 包着，打印 `error.message`，别让一个坏的停掉全部。`error` 是 `unknown`，先用 `error instanceof Error` 看一眼。
- 过关前问：五种里，哪几种要告诉用户“稍后再试”，哪几种要告诉写接口的人？
- 参考答案：500 可以请用户稍后再试。样子不对的，再试也一样，要记下来找写接口的人。

**第 4 步**
- 先讲：看看它会不会帮你查这个守卫写得对不对。
- 必讲：它不查。你说是 `true`，它就信。所以要用几份坏数据去试它，留成测试。
- 提示：① 只删一句。 ② 五种回答再跑一遍，哪一行变了？ ③ 加回来，再跑一遍。
- 过关前问：接口有二十个，每个都这样手写吗？
- 参考答案：不用。很多项目用 Zod 这类库：写一份样子，既拿来检查，又能得出类型。道理就是今天做的这件事。

### 跳过小题的答案（只给 AI 看）

1. 没有，只是你自己说它是。
2. 给回 `true` 的话，TypeScript 就把它当成 `Course`。
3. 不会。连不上才会抛，500 要自己看 `ok`。

### 常见错误（只给 AI 看）

- 每个用到数据的地方都查一遍。在进来的那一处查一次就够。
- 只查有没有，不查是哪种。
- 觉得后端也是自己写的，就不用查。两边不是同一次上线，照样会对不上。

### 讲清楚

1. 哪些数据算“从外面来”，除了接口再说两样？
2. 英文试一句：Does TypeScript check the data from an API?

答案要点（只给 AI 看）：

1. 浏览器里存的、用户填的、网址里带的、读进来的文件、AI 给的回答，说出两样就行。
2. No. Types are gone at runtime, so the annotation is only my claim. I validate the response where it enters the app.

### 下一个主题

看懂 tsconfig 和 strict。
