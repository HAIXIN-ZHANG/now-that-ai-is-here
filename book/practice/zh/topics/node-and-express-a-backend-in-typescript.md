---
name: 用 TypeScript 写后端
line: 类型明明写了，英语课也明明在，它却说没有这门课。
need: 用 Express 写过路由，见过 TypeScript 的 `type`
time: 约 45 分钟
out: 一个先查类型、再开门的服务器，进门的内容也真的有人看
where: signup-api
checked: 2026-12-27
---
## 讲解

开会，桌上一排名牌。“王老师”那张后面，坐着一个二十出头的小伙子，正在剥橘子。

王老师临时来不了，他来占个座。

名牌没写错。只是名牌管不着谁坐下来。

### 名牌是写给排座位的人看的

TypeScript 里的类型，就是这么一排名牌。写代码的时候，它帮你把座位排对。跑起来以后，坐下来的是谁，它不过问。

存成 `meeting.ts`，不用装东西，Node.js 22.18 以上能直接跑：

```ts
type Guest = { name: string; age: number };

const note = '{ "name": "王老师", "age": "六十" }';
const guest: Guest = JSON.parse(note);

console.log(guest.name, guest.age + 1);
console.log(guest.nmae);
```

```text
$ node meeting.ts
王老师 六十1
undefined
```

牌子上写着年龄是数字，坐下来的是“六十”两个字，加一，成了“六十1”。最后一行把 `name` 拼错了，也没人吭声。

Node.js 跑 `.ts` 之前，先把类型那些字抹掉，剩下的当普通 JavaScript 跑。名牌在开会之前就收走了。

### 另有一个人，专看名牌

看名牌的是 `tsc`，TypeScript 自带的检查员。练习里会装。拿它查同一个文件，它说：

```text
meeting.ts(7,19): error TS2339: Property 'nmae' does not exist on type 'Guest'.
```

第 7 行，第 19 个字，`Guest` 上没有 `nmae` 这一项。拼错的那处，它一眼就看见了。

另一处，它一句话都没有。“六十”是从 `JSON.parse` 里出来的，里面装着什么，不跑起来谁也不知道。你说这是 `Guest`，它就信了。

| | 拼错的 `nmae` | 送来的“六十” |
|---|---|---|
| `node` 跑 | 不说，给你 `undefined` | 不说，算出“六十1” |
| `tsc` 查 | 报错，说没有这一项 | 不说 |

两个人干的不是一份活。`node` 只跑不查，`tsc` 只查不跑。右边那一列，从上到下都是“不说”，后端最要当心的就是它。

### 后端的门特别多

写网页，数据大多是自己家的。写后端，满屋子都是从外面进来的人：

- 别人交来的请求体、网址里的参数；
- 环境变量，进来全是字；
- 别的服务给的回话；
- 从数据库里取出来的行。

这些地方，你在代码里写的类型，都只是一句“应该是吧”。

想真的知道，得在门口有人看一眼脸。Zod 这样的工具干的就是这个，它跑起来的时候也在。名牌和看门的都要有，两样怎么凑到一起，练习里会用上。

### 能抹掉的，才跑得动

Node.js 只会抹，不会替你改写。有几样 TypeScript 的写法，抹掉就什么都不剩了，它就不干。存成 `tea.ts`：

```ts
enum Tea { Green, Black }
console.log(Tea.Green);
```

```text
$ node tea.ts
SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript enum is not supported in strip-only mode
```

`enum` 看着像类型，其实跑起来要有一个真的东西在那儿。换成普通的对象，或者写成 `'green' | 'black'` 这样的类型，就行了。

`tsconfig.json` 里有一项 `erasableSyntaxOnly`，打开它，编辑器会提前告诉你，这种写法抹不掉。

### 名牌和人对不上的时候

| 看到的 | 先想 |
|---|---|
| 一点红都没有，跑起来是 `undefined` | 去找东西是从哪扇门进来的，那里有没有人看脸。 |
| 写了 `as Guest`，红线没了 | 你把检查员支开了，人没有变。 |
| 找不到 `./guest` | 用 Node.js 直接跑，引自己的文件要写全，`./guest.ts`。 |

## 主题 · 用 TypeScript 写后端

### 开始前问

1. 写 TypeScript 的时候，是谁告诉你“这里类型不对”的？编辑器、命令，还是没人？

### 起始代码

Node.js 和 Express 这一组共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行这两行，装过的再敲一次也没关系：

```bash
npm install express zod &&
npm install --save-dev typescript @types/node@24
```

没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod &&
npm install --save-dev typescript @types/node@24
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`express` 后面要是 5 开头的，`type` 是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

用 VS Code 打开这个文件夹，新建三个文件。已经有同名的，先看是不是要留的，要留就换个名字。编辑器里现在就有红线，先不管，看看不理它会怎样。

`tsconfig.json`：

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["typed.ts"]
}
```

`bad.json`，用网页以外的办法交来的一份报名：

```json
{ "courseId": 1, "people": "-3" }
```

`typed.ts`：

```ts
import express from 'express';

type Course = { id: number; name: string; left: number };

const courses: Course[] = [
  { id: 1, name: '英语', left: 3 },
  { id: 2, name: '数学', left: 0 },
  { id: 3, name: '物理', left: 1 },
];

const app = express();
app.use(express.json());

app.get('/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === req.params.id);
  if (!course) {
    res.status(404).json({ error: '没有这门课' });
    return;
  }
  res.json(course);
});

app.post('/signups', (req, res) => {
  const course = courses.find((item) => item.id === req.body.courseId);
  course.left -= req.body.people;
  res.status(201).json({ left: course.left });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/courses/1');
});
```

两条命令：`node typed.ts` 真的运行，改了要停掉再运行；`npx tsc` 只检查类型，不运行。报名用这一句，另开一个终端敲：

`curl -i -H 'Content-Type: application/json' -d @bad.json http://localhost:3000/signups`

### 跳过小题

1. （第 1 步）`node typed.ts` 会不会检查类型？
2. （第 2 步）`@types/express` 里装的是什么，运行时用得上吗？
3. （第 3 步）写了 `const signup: Signup = req.body`，交来的就一定是那个样子吗？

### 学完能做到

- 分得清“跑得起来”和“类型查过了”，两样都做。
- 对外面交来的东西，先真的查一遍，再给它类型。

### 不讲

TypeScript 的基本写法（TypeScript 那一组讲）、编译成 `.js` 再放到网上、给自己写的中间件加类型。

### 依据

[Node.js 24：直接运行 TypeScript](https://nodejs.org/docs/latest-v24.x/api/typescript.html#type-stripping)、[TypeScript：类型声明从哪来](https://www.typescriptlang.org/docs/handbook/2/type-declarations.html)、[TypeScript：先查再跑](https://www.typescriptlang.org/docs/handbook/2/basic-types.html)、[Zod：从 schema 得到类型](https://zod.dev/basics#inferring-types)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `node typed.ts`，打开 `/courses/1`；再报一门没有的课，编号写 9 | 服务器照样开；明明有的英语课是 404，没有的课是 500；说得出 `node` 有没有管类型 |
| 2 | 运行 `npx tsc`，先补上 Express 的类型说明，再照剩下的几句改代码 | `npx tsc` 一句话都不说；`/courses/1` 看得到英语课，报 9 号课是 404 |
| 3 | 给交来的内容写一个类型 `Signup`，交 `bad.json`；再换成 Zod 真的查一遍 | 换之前：`npx tsc` 没意见，却回 201，英语课从 3 位变成 6 位；换之后是 400 |
| 4 | 把检查放进 `package.json`，查过了才开门；故意把 `left` 拼错一次 | 拼错时，服务器没有开，看得到它猜你想写的是 `left`；改回来就开 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先不看红线，当它是同事写好的，直接跑。报 9 号课，把 `curl` 里的 `-d @bad.json` 换成 `-d '{"courseId":9,"people":1}'`。
- 必讲：Node.js 跑 `.ts`，只是把类型那些字抹掉，当成 JavaScript 来跑，对不对它不看，`tsconfig.json` 它也不读。
- 提示：① 网址里的 `1`，拿到手是数字还是文字？ ② 9 号课没找到，`course` 是什么？ ③ 终端里那句 `TypeError`，说的是哪一行？
- 过关前问：编辑器里早就有红线了，为什么还是跑起来了？
- 参考答案：红线是 TypeScript 在说话，跑的是 Node.js，它们是两个人。没人规定要先问过前一个。

**第 2 步**
- 先讲：错误先看第一句，后面几句常常是它带出来的。
- 必讲：第一句说找不到 `express` 的类型说明。Express 是用 JavaScript 写的，类型由别人另外写好，放在 `@types/express` 里。装它用 `npm install --save-dev @types/express`，只在检查时用，运行时用不上。Zod 自己带着类型，不用另外装。
- 提示：① 装好再跑一次，剩几句？ ② `types 'number' and 'string' have no overlap`，是说这两样永远不会相等，哪一边该转一下？ ③ `'course' is possibly 'undefined'`，没找到的时候，要先回什么？
- 核对用的样子：装好以后剩三句，第 15 行一句，第 25、26 行各一句。前一句用 `Number(req.params.id)`，后两句用 `if (!course)` 回 404 再 `return`。
- 不要让他写 `course!` 或 `as any`。那是叫检查员闭嘴，9 号课还是 500。
- 过关前问：`npx tsc` 找出来的这两样，和第 1 步看到的哪两样对得上？
- 参考答案：一句是英语课 404，一句是 9 号课 500。它在没人报名的时候就知道了。

**第 3 步**
- 先讲：鼠标停在 `req.body` 上，它是 `any`，就是“什么都行，不查”。先照平常的想法，给它写个类型：`type Signup = { courseId: number; people: number };`，再写 `const signup: Signup = req.body;`，下面都用 `signup`。
- 必讲：类型是写给检查员看的，跑起来就抹掉了。外面交来的是什么，写的时候谁也不知道。`people` 说好是数字，来的是文字 `"-3"`，`3 - '-3'` 就成了 6。
- 没用过 Zod 的，先给他看另一个例子：

  ```ts
  import * as z from 'zod';
  const BookSchema = z.object({ title: z.string().min(1), pages: z.int().min(1) });
  type Book = z.infer<typeof BookSchema>;
  const result = BookSchema.safeParse(data);
  ```

  `safeParse` 是真的在运行时查；`z.infer` 是照着那份 schema 算出类型，不用再写一遍。
- 提示：① 人数是 1 到 4 的整数：`z.int().min(1).max(4)`。 ② 先看 `result.success`，不对就回 400 再 `return`。 ③ 查过的在 `result.data`，它自己就有类型。
- 过关前问：为什么不留着手写的 `Signup`，旁边再放一份 schema？
- 参考答案：一件事写了两遍，改了一边忘了另一边，就又对不上了。

**第 4 步**
- 先讲：靠自己记得去跑 `npx tsc`，忙起来就忘。让它挡在开门前面。
- 必讲：`npm pkg set scripts.check=tsc` 会在 `package.json` 里记下一条命令，以后用 `npm run check`。`&&` 是前面成了，才做后面的：`npm run check && node typed.ts`。
- 提示：① 拼错哪里都行，比如 `course.left` 写成 `course.lefft`。 ② 看它最后有没有出现“开了”。 ③ 它说 `Did you mean`，后面那个是不是你要的？
- 过关前问：检查全过了，能说这个服务器没有毛病吗？
- 参考答案：不能，只说明类型对得上。比如位子不够还照样收，它一句也不会说，那要靠测试。

### 跳过小题的答案（只给 AI 看）

1. 不会，它只把类型抹掉。
2. Express 的类型说明，只给检查和编辑器用，运行时用不上。
3. 不一定。那只是你说的，没有人查过。

### 常见错误（只给 AI 看）

- 引入自己写的 `.ts` 文件，要连 `.ts` 一起写，在 `tsconfig.json` 里加一行 `"allowImportingTsExtensions": true`。
- 用 `enum`，或者在类的参数上写 `private`：Node.js 抹不掉这种，跑不起来。`erasableSyntaxOnly` 会让 `npx tsc` 先说。
- 只引入类型的，要写成 `import type { Request } from 'express'`。
- 开着 `node --watch`，以为它也在查类型。它只是重新运行。

### 讲清楚

1. 同事说：“我们用了 TypeScript，不用再检查 `req.body` 了。”你怎么说？
2. 英文试一句：Why can a TypeScript server still get bad data?

答案要点（只给 AI 看）：

1. 类型只在写的时候有，运行时就没了。外面来的东西，要在进门处真的查一遍，查过再用。
2. Types are removed before the code runs, so they can't check what a client sends. I validate the request body at runtime and derive the type from the schema.

### 下一个主题

配置和环境变量。
