---
name: 从接口来的数据，类型信得过吗
line: 类型写着是数字，来的却是一段文字。
need: 会用 fetch 和 await，知道 unknown
time: 约 40 分钟
out: 一道检查外来数据的门，坏数据进不来
where: ts-signup
checked: 2026-12-25
---
## 讲解

罐头上印着四个字：去核橄榄。

牙医很喜欢这种罐头。

### 标签是你自己贴的

存成 `jar.ts`，放在 `ts-notes` 里，也就是《为什么要类型，怎么跑起来》开头建的那个：

```ts
type Olive = { pits: number };

const parcel = Response.json({ pit: 1 });

const olive: Olive = await parcel.json();
console.log(olive.pits > 0 ? '小心，有核' : '放心咬');

export {};
```

`Response.json` 当场做了一份假的回答，省得真去联网。最后那行 `export {}` 没有内容，写上它，检查员才当这是个模块，肯让 `await` 站在最外层。

```text
$ npx tsc --noEmit jar.ts
$ node jar.ts
放心咬
```

里面明明写着一颗核。寄来的叫 `pit`，你这边叫 `pits`，差一个字母，取出来是 `undefined`，它不大于 0，于是放心咬。

检查员没拦，因为第 5 行你说了，这是 `Olive`。`parcel.json()` 交回来的是 `any`，它不知道是什么，你在外面贴了张标签，它就按标签办事。

类型是写代码的时候贴的，东西是跑起来以后才到的。罐头到货那天，贴标签的人早下班了。

### 开一罐看看

想知道有没有核，只有一个办法，打开，看一眼。新建 `gate.ts`：

```ts
type Olive = { pits: number };

function isOlive(thing: unknown): thing is Olive {
  return typeof thing === 'object'
    && thing !== null
    && 'pits' in thing
    && typeof thing.pits === 'number';
}

const parcels = ['{"pits":0}', '{"pit":1}', 'null'];
for (const parcel of parcels) {
  const thing: unknown = JSON.parse(parcel);
  if (isOlive(thing)) console.log('收下，核：', thing.pits);
  else console.log('退回去：', parcel);
}
```

打印出来：

```text
收下，核： 0
退回去： {"pit":1}
退回去： null
```

`isOlive` 里面就是平常的几句问话：是不是对象，是不是空的，有没有 `pits`，`pits` 是不是数字。一句不对，就不收。

新鲜的是小括号后面那半句，`thing is Olive`。普通的函数答一声对或者不对，检查员听不懂你问的是什么。写成这样，等于告诉它：我点头了，你就可以当它是橄榄。所以 `if` 里面，`thing.pits` 能直接用。这种函数叫类型守卫（type guard）。

### 来的也可能不是罐头

还有一种情况，拆开包裹，里面是封道歉信。新建 `sorry.ts`：

```ts
const letter = Response.json({ note: '卖完了' }, { status: 404 });

console.log(letter.ok, letter.status);
console.log(await letter.json());

export {};
```

打印出来：

```text
false 404
{ note: '卖完了' }
```

信也是好好的 JSON，读得出来，一点错都不报。`fetch` 也是这个脾气，对方回了 404 或者 500，它觉得信送到了，活就干完了。只有压根没连上，它才抛出错误。

所以收件的顺序是：先看信封，`response.ok`；再看里面的东西对不对得上。

### 在门口查，只查一次

每次炒菜之前都开一罐检查，也不用。货到的时候在门口看一遍，对的搬进厨房，往后就都是认得的橄榄，谁用谁放心。

哪些算门口？接口是一处，自己人寄的也算。后端是隔壁同事写的，可他们上星期发了新版，你没有。除了接口，你的页面上还开着几扇门，自己走一圈数数，多半比想的多。

看出不对，就大声说出来。悄悄补一个 0，后面的人看见的是“没有核”，那还不如不查。

### 一样一样问，太啰唆

一颗核要问四句，一份有十五项的订单，得问上半天。所以很多项目用现成的，比如 [Zod](https://zod.dev/basics)。写一份“橄榄长什么样”，它既拿去查，又顺手给你一个类型，标签和里面的东西，从此出自同一张纸。

用不用它，门口那一下都省不掉。守卫也是人写的，漏问一句，他照样点头。到时候谁会发现？练习的最后一步，就是去漏一句试试。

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
  return Response.json({ id: 'c1', name: '英语', seats: '10' });
}

const response = await getCourse();
const course: Course = await response.json();
console.log(course.name, '加两个位子以后：', course.seats + 2);
```

### 跳过小题

1. （第 1 步）`const course: Course = await response.json()`，这里真的检查了吗？
2. （第 2 步）返回类型写成 `value is Course`，是什么意思？
3. （第 3 步）服务器在维护，回了 503 和一张网页，不看 `ok` 就读 `json()`，会怎样？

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
- 必讲：`response.json()` 返回的是 `any`。写上 `: Course`，是你说它是，不是查过它是。
- 提示：① 服务器给的 `seats` 有没有引号？ ② `'10' + 2` 是多少？ ③ 鼠标停在 `response.json` 上，看它返回什么。
- 过关前问：把 `: Course` 换成 `as Course`，会好一点吗？
- 参考答案：不会，一样是你说了算，没有人去查。

**第 2 步**
- 先讲：要在门口真的看一眼。先当它是 `unknown`，查过了才当它是课程。
- 必讲：`value is Course` 是说：我返回 `true`，你就可以把它当 `Course`。这种函数叫类型守卫（type guard）。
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
2. 返回 `true` 的话，TypeScript 就把它当成 `Course`。
3. `fetch` 不抛，读的时候才抛，只说 JSON 读不懂，看不出是服务器的事。先看 `ok`。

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
