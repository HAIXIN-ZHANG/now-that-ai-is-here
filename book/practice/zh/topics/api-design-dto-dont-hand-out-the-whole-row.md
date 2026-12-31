---
name: DTO：表里有的，不都给出去
line: 他改了表里一个列名，家长的网页上写着“undefined，数学课”。
need: 用 TypeScript 写过 Express 接口，见过 Zod
time: 约 60 分钟
out: 收进来、存着、寄出去各有各的样子，表改了，网页不用跟着改
where: signup-api
checked: 2026-12-30
---
## 讲解

桂姨给人说媒，有一个本子，一人一页。

阿楠来登记，填了三样：名字，身高一米八，爱爬山。人走了，桂姨在那一页上又添了几笔：编号七，目测一米七四，头一回见面，迟到四十分钟。

过两天要把阿楠介绍给别家。新来的小顺图省事，把那一页拍下来，发过去了。

### 一个人，三个样子

小顺没写错一个字，那一页本来就是这样的。错在把本子当成了介绍信。

同一个阿楠，在这件事里有三个样子：

- **收进来的**：登记的人自己能填的那几格。
- **存着的**：本子上的一整页，编号、目测、备注都在。
- **寄出去的**：对方该看到的那几格。

接口也一样。数据库的一行是本子，POST 收的是登记表，GET 回的是介绍信。专门为了递来递去写的那两份样子，叫 DTO，Data Transfer Object。

早先它是为了少跑几趟，把要给的东西凑成一包一次带走。现在大家说起它，多半是说：进出门的样子单独写，不拿表里那一行直接用。

### 照着抄一遍

写起来一点不神气，就是一个函数，把能说的几格抄出来：

```js
const row = { id: 7, name: '阿楠', height_said: 180, height_seen: 174, hobby: '爬山', note: '头一回见面，迟到四十分钟' };

function toCard(row) {
  return { name: row.name, height: row.height_said, hobby: row.hobby };
}

console.log(Object.keys(row).length + ' 格');
console.log(JSON.stringify(toCard(row)));
```

```text
6 格
{"name":"阿楠","height":180,"hobby":"爬山"}
```

有两件事，是这几行顺手办到的。

明天桂姨在本子上加一格“抽不抽烟”，介绍信不会自己多出一行。想让别人知道，得有人来这里添一笔。

哪天嫌 `height_said` 这个名字别扭，在本子上改了，这里只要动冒号右边。左边的 `height` 是说给外面听的，外面的人什么也不用改。

### 写了类型，东西照样出去

用 TypeScript 的人常在这里放心得太早。样子写好了，标上去，编辑器里干干净净。接着上面那个 `row`：

```ts
type Card = { name: string; hobby: string };
const card: Card = row;
console.log(Object.keys(card).join(' '));
```

打印出来：

```text
id name height_said height_seen hobby note
```

六格都在。TypeScript 只问该有的有没有，多出来的它不管，跑起来的时候类型又早就抹掉了。`: Card` 是贴在信封上的一句话，信封里还是那张照片。

要真的少几格，得有人动手抄。给抄的那个函数写上“交出去的是 `Card`”，类型就帮得上忙了：少抄一格，或者在大括号里多写一格，它都会画红线。

### 进来的，也别照单全收

登记表上只有三格。要是有人在下面自己添了一行“目测：一米八”，小顺照样誊进本子，桂姨的眼力就白费了。

代码里常见的写法是 `{ ...req.body }`，来什么存什么。表里有 `is_admin` 这一列的话，寄请求的人多写一格 `"is_admin": true`，就成了管理员。这种事有个名字，叫 mass assignment，写安全清单的人专门给它开了一页，头一个办法就是给进来的东西单独写一份样子。

### 和 Zod，和 ORM 的类型

三个样子，用的工具不一样。

| 样子 | 谁来写 | 为什么 |
|---|---|---|
| 收进来的 | Zod，再用 `z.infer` 得到类型 | 外面来的，要在跑的时候真的查 |
| 存着的 | ORM 照着表给的类型，或者自己写 | 它说的是表里有什么 |
| 寄出去的 | 一个类型，加一个抄的函数 | 自己家的东西，抄对就行 |

`z.object` 平常会把不认识的格子丢掉，所以拿 Zod 来抄寄出去的那份，也行。

容易弄混的是中间那一行。Drizzle、Prisma 会照着表给你一个现成的类型，用着很顺手，顺手到直接拿去当接口的样子。那样一来，表就是接口，改表就是改接口。

别的地方也会碰到这个词。C# 和 Java 的项目里常有一整个文件夹的 `UserDto`；NestJS 的例子，文件名就叫 `create-cat.dto.ts`。TypeScript 的项目里也许叫 `CreateUserInput`、`UserResponse`，名字不同，干的是同一件事。

### 什么时候不用写

每一格要抄来抄去，是真的烦。下面这几种，省了就省了：

- 自己写给自己跑的脚本。
- 同一个程序里，一个函数把东西交给另一个函数。
- 表里就是城市的名字和编号，没有一格怕人看，用它的页面也在你手上，要改一起改。

等到表里有了第一格不想给人看的，或者有了第一个你改不动的人在用，再写也来得及，就是一个函数。

小顺后来学会了写介绍信。写阿楠那封，对着本子看了半天，问：“身高写哪个？”

桂姨说：“写他说的。见了面，人家自己有眼睛。”

## 主题 · DTO：表里有的，不都给出去

### 开始前问

1. 你写过的接口，从数据库拿出来的那一行，是直接 `res.json` 出去，还是先挑过？
2. 用的是 Mac 还是 Windows？

### 起始代码

课程报名有两条接口，一条看自己的报名，一条交报名，是同事阿拓写的。家长打开收到的链接，看得见自己报了什么。学校、家长和报名都是编的。今天的票：

```text
SIGN-41  表里的 student_name 要改成 name，和财务的表对齐
阿拓：昨天改过一次。类型没意见，测试红了一个，我把测试里的名字也改了，全绿，就放上去了。
      今天早上家长的网页写着“undefined，数学课”。先退回来了，换个人看看吧。
小禾：网页，还有替我们收报名的两家书店，都是照现在的名字写的，这个礼拜没空跟着改。
      还有，有位家长截了张图来，问“爱砍价”是在说谁。
```

做到算完：表里改成了 `name`；网页一个字没动，照样看得见名字；照老样子寄来的报名，照样收。

这一组和 Node.js、Express 共用一个文件夹 `signup-api`。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

已经有 `signup-api` 的，进到里面，运行这两行，装过的再敲一次也没关系：

```bash
npm install express zod &&
npm install --save-dev typescript @types/node@24 @types/express
```

没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod &&
npm install --save-dev typescript @types/node@24 @types/express
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉，下面脚本里的 `signup-api` 也跟着换。

在 `signup-api` 里新建 `make-dto.mjs`，把下面这段原样存进去：

```js
// 造出这个主题要用的几个文件，都放进 dto 文件夹。家长和报名都是编的。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

function stop(why) {
  console.error(why + '\n什么都没动。');
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop('要 Node.js 22.18 以上，现在是 ' + process.version);
if (!existsSync('package.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'signup-api') stop('请在 signup-api 里运行');
if (existsSync('dto')) stop('这里已经有一个 dto 文件夹');
mkdirSync('dto');
const put = (name, text) => writeFileSync('dto/' + name, text);

put('package.json', `{
  "name": "dto",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "tsc && node server.ts",
    "ask": "node ask.ts",
    "test": "tsc && node --test"
  }
}
`);

put('tsconfig.json', `{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  }
}
`);

put('store.ts', `import { DatabaseSync } from 'node:sqlite';
import * as z from 'zod';

// 一份报名长什么样，哪里都用这一份
export const Signup = z.object({
  student_name: z.string().trim().min(1).max(20),
  phone: z.string().trim().min(6).max(20),
  course: z.string().trim().min(1).max(20),
  people: z.int().min(1).max(4),
  paid: z.int().min(0).max(1).default(0),
  staff_note: z.string().default(''),
});
export type Signup = z.infer<typeof Signup>;
export type SignupRow = Signup & { id: number; created_at: string };

export function openStore() {
  // 放在内存里的小数据库，关掉就没了，每次开都是新的
  const db = new DatabaseSync(':memory:');
  db.exec(\`
    CREATE TABLE signups (
      id integer PRIMARY KEY,
      student_name text NOT NULL,
      phone text NOT NULL,
      course text NOT NULL,
      people integer NOT NULL,
      paid integer NOT NULL DEFAULT 0,
      staff_note text NOT NULL DEFAULT '',
      created_at text NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    INSERT INTO signups (student_name, phone, course, people, staff_note)
    VALUES ('小林', '0400 000 001', '数学', 2, '妈妈爱砍价，先报原价');
  \`);
  const insert = db.prepare(\`
    INSERT INTO signups (student_name, phone, course, people, paid, staff_note)
    VALUES (?, ?, ?, ?, ?, ?) RETURNING *
  \`);
  const byId = db.prepare('SELECT * FROM signups WHERE id = ?');

  function add(s: Signup) {
    return insert.get(s.student_name, s.phone, s.course, s.people, s.paid, s.staff_note) as SignupRow;
  }
  function find(id: number) {
    return byId.get(id) as SignupRow | undefined;
  }
  return { add, find };
}
`);

put('app.ts', `import { readFileSync } from 'node:fs';
import express from 'express';
import { openStore, Signup } from './store.ts';

const page = readFileSync(new URL('./page.html', import.meta.url), 'utf8');

export function createApp(store = openStore()) {
  const app = express();
  app.use(express.json());

  app.get('/', (req, res) => {
    res.type('html').send(page);
  });

  app.get('/signups/:id', (req, res) => {
    const row = store.find(Number(req.params.id));
    if (!row) {
      res.status(404).json({ error: '没有这份报名' });
      return;
    }
    res.json(row);
  });

  app.post('/signups', (req, res) => {
    const result = Signup.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: '有地方没填对' });
      return;
    }
    const row = store.add(result.data);
    res.status(201).json(row);
  });

  return app;
}
`);

put('server.ts', `import { createApp } from './app.ts';

const port = Number(process.env.PORT ?? 3000);
createApp().listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://127.0.0.1:' + port);
});
`);

put('page.html', `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>我的报名</title>
<p id="mine">……</p>
<script type="module">
  const res = await fetch('/signups/1');
  const s = await res.json();
  document.querySelector('#mine').textContent =
    s.student_name + '，' + s.course + '课，' + s.people + ' 位，' + (s.paid ? '付过了' : '还没付');
</script>
</html>
`);

put('ask.ts', `// 不用打开网页，也能问这两条接口
import { createApp } from './app.ts';

const server = createApp().listen(0, '127.0.0.1');
await new Promise((done) => server.once('listening', done));
const address = server.address();
if (!address || typeof address === 'string') throw new Error('没有开起来');
const url = 'http://127.0.0.1:' + address.port + '/signups';

console.log('看 1 号报名：');
console.log(await (await fetch(url + '/1')).json());

const body = JSON.stringify({ student_name: '阿雅', phone: '0400 000 002', course: '英语', people: 1, paid: 1, staff_note: '校长的亲戚，免学费' });
const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
console.log('有人自己写了一份寄来，回的是 ' + res.status + '：');
console.log(await res.json());
server.close();
`);

put('app.test.ts', `import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { createApp } from './app.ts';
import { openStore } from './store.ts';

async function open(t: TestContext) {
  const store = openStore();
  const server = createApp(store).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => server.close());
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const url = 'http://127.0.0.1:' + address.port + '/signups';
  const send = (body: unknown) => fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  return { store, url, send };
}

const good = { student_name: '阿雅', phone: '0400 000 002', course: '英语', people: 1 };

test('看得到自己的报名', async (t) => {
  const { url } = await open(t);
  const res = await fetch(url + '/1');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).course, '数学');
});

test('报得上名，拿得到编号', async (t) => {
  const { send } = await open(t);
  const res = await send(good);
  assert.equal(res.status, 201);
  assert.equal((await res.json()).id, 2);
});
`);

console.log('好了，进去看看：cd dto');
```

运行 `node make-dto.mjs`。它只新建一个 `dto` 文件夹，别的都不碰；说“什么都没动”，就照它前面那句话做。然后敲 `cd dto`，下面的命令都在这里面跑：

```text
npm test       先查类型，再跑测试，现在 2 个全绿
npm run ask    替你问那两条接口，把回的话印出来
npm start      开起来，用浏览器打开打出来的地址，就是家长看到的那一页
```

那一行 `ExperimentalWarning: SQLite…` 不用管。SQLite 是 Node.js 自带的小数据库，拿来练习省得装别的，数据只在内存里，关掉就没了。

`npm start` 说 `EADDRINUSE`，是端口上已经有别的程序，不要去关它。换一个：`PORT=3005 npm start`，PowerShell 里是 `$env:PORT=3005; npm start`。

### 跳过小题

1. （第 2 步）写了 `const out: SignupOut = row`，`tsc` 不报错，寄出去的会少几格吗？
2. （第 3 步）报名的人在请求里多写一格 `"paid": 1`，怎么让它不算数？
3. （第 4 步）表里的列改了名，寄出去的名字为什么最好不动？

### 学完能做到

- 给收进来的、存着的、寄出去的，各写一个样子。
- 改一个列名，只动一行对照，用接口的人不知道你改过。
- 说得出 DTO 和 Zod、和 ORM 给的类型各管什么，什么时候不用写。

### 不讲

谁能看哪一份报名（现在谁写个编号都看得见，真的网站要先登录、再查是不是他的）、真的数据库改列名怎么一步步来、OpenAPI、类写法的 DTO。

### 依据

[Martin Fowler：Data Transfer Object](https://martinfowler.com/eaaCatalog/dataTransferObject.html)、[OWASP：Mass Assignment](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html)、[OWASP API 安全：多给的和多收的格子](https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/)、[TypeScript：多出来的为什么不报错](https://www.typescriptlang.org/docs/handbook/type-compatibility.html)、[Zod：不认识的格子](https://zod.dev/api#objects)、[NestJS：DTO 写成什么样](https://docs.nestjs.com/controllers#request-payloads)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `npm run ask`，打开网页看一眼；再照阿拓的办法改一次列名，亲眼看它坏，然后退回来 | 说得出三处不对：多寄了什么，多收了什么，改列名为什么网页会坏 |
| 2 | 先写一个测试，寄出去的只有网页要用的五格；再写 `dto.ts`，两条接口都用上 | 测试先红后绿；`npm run ask` 里看不到备注和电话 |
| 3 | 再写一个测试：自己写的“付过了”和备注不算数；给收进来的单独写一份 Zod | 照样回 201，`paid` 是 0，备注是空的；4 个测试全绿 |
| 4 | 把表里的 `student_name` 改成 `name` | 测试和网页一个字没动，4 个全绿；说得出一共改了哪几处，`tsc` 指给你看的是哪一行 |
| 5 | 写 PR 描述，回阿拓的评论 | 四句话说得清；他说得对的那一半，你认了 |

### 每步怎么带（只给 AI 看）

`make-dto.mjs` 不短，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：先不改，只看。`npm run ask` 会印两段：看 1 号报名，和有人自己写了一份寄来。
- 该看到的：第一段有 8 格，网页只用了名字、课、人数、付没付，`phone`、`staff_note`、`created_at` 都跟着出门了，“爱砍价”就在里面。第二段，请求里写了 `paid: 1` 和“免学费”，回 201，原样存下来了。
- 照阿拓的办法：`store.ts` 里的 `student_name` 全部换成 `name`。`npx tsc` 一声不吭；`npm test` 红一个，`400 !== 201`；把测试里 `good` 的 `student_name` 也改成 `name`，全绿；`npm start` 开网页，写着“undefined，数学课，2 位，还没付”。
- 看完把两个文件都还原。没有用 Git 的，用编辑器的撤销，或者删掉 `dto` 文件夹，重新造一次；删之前看清楚是 `signup-api` 里的那个 `dto`。
- 必讲：一份 `Signup` 同时当了三样东西：收什么、存什么、寄什么。改表，三样一起变，所以类型没话说，它们确实还是一致的，只是和外面的人说好的不一致了。
- 提示：① 网页里取的是 `s.` 后面哪几个名字？ ② `Signup` 在哪几个文件里用到？ ③ 那个红了的测试，本来在替谁说话？
- 过关前问：测试红了，阿拓改了测试。什么时候可以改测试，什么时候不行？
- 参考答案：说好的事情真的变了，才改测试。这次对外说好的没变，红的那个正是在说“照老样子寄来的收不了了”。

**第 2 步**
- 先讲：先看网页要用什么，再写寄出去的样子，不要倒过来从表里删。五格：`id`、`student_name`、`course`、`people`、`paid`。
- 先写测试，用 `assert.deepEqual` 比整个回答，两条接口都比，跑一次看它红。只查“没有 `staff_note`”不够，明天多一列又漏了。
- 然后请他先试最省事的写法：写好 `SignupOut`，在 `app.ts` 里写 `const out: SignupOut = row; res.json(out);`。`npx tsc` 没意见，`npm run ask` 里备注还在。
- 必讲：TypeScript 只查该有的有没有，多出来的不管；类型在跑的时候也已经不在了。要真的少几格，得抄一份新的。
- 提示：① `export function toSignupOut(row: SignupRow): SignupOut { return { … }; }`。 ② 在大括号里多写一格 `staff_note: row.staff_note`，`tsc` 就会说 `Object literal may only specify known properties`，请他试一次再删掉。 ③ POST 那条也要用。
- `paid` 是 0 和 1，看着不顺眼，这张票里不改成 `true` 和 `false`。那也是在改说好的样子。
- 过关前问：为什么不写成“整行拿来，去掉 `staff_note` 和 `phone`”？
- 参考答案：那样以后表里每多一列，默认都会寄出去，要有人记得来这里去掉。写能给的，新的一列默认留在家里。

**第 3 步**
- 先讲：先请他说，报名的人自己能填的是哪几格。四格：`student_name`、`phone`、`course`、`people`。`paid` 和 `staff_note` 是学校的事。
- 测试：寄 `{ ...good, paid: 1, staff_note: '免学费' }`，回 201，再用 `store.find(2)` 看存下来的，`paid` 是 0，备注是空的。备注已经不寄出去了，所以要到表里去看。
- 提示：① `SignupIn` 写在 `dto.ts`，再 `z.infer`。 ② `store.ts` 里原来的 `Signup` 拿掉，`SignupRow` 自己写全 8 格，`add` 收的是 `SignupIn`。 ③ `INSERT` 里去掉 `paid` 和 `staff_note` 两列，问号也少两个，表自己有默认值。
- 必讲：多出来的格子有两种办法，请他选。`z.object` 悄悄丢掉，寄的人不知道；`z.strictObject` 回 400，寄的人马上知道写错了，可是原来多寄了几格也没事的人，今天就报不上了。这张票说好了照老样子寄来的照样收，所以用 `z.object`。新开的接口，用严的更好。
- 过关前问：`SignupIn` 要用 Zod，`SignupOut` 只写了类型，为什么？
- 参考答案：进来的是别人写的，跑的时候才知道是什么，得真的查。出去的是自己从表里抄的，抄错了 `tsc` 和测试看得见。用 Zod 写出去的也行，以后要从它生成接口说明时更方便。

**第 4 步**
- 先讲：先猜，这次要改几处。
- 请他先只改 SQL：建表的一处，两句 `INSERT` 各一处，类型先不动。`npx tsc` 不说话，`npm test` 红一个，少了 `student_name` 那一行，因为 `row.student_name` 成了 `undefined`，`JSON` 里连这一格都没了。
- 必讲：`as SignupRow` 是你告诉 TypeScript 的，它没去表里看过。用 ORM，这份类型是照着它那份表的说明来的，说明和真的表对不上，也一样会骗人。
- 再把 `SignupRow` 里的也改了，`tsc` 马上指出一行：`Property 'student_name' does not exist on type 'SignupRow'`，就在 `toSignupOut` 里。改成 `student_name: row.name`，全绿。
- `add` 里的 `s.student_name` 不改，那是收进来的名字。
- 核对：一共 5 处，三处 SQL，一处 `SignupRow`，一处对照。测试和 `page.html` 都没动过。
- 过关前问：小禾下个月有空了，想让网页也用 `name`，怎么改才不会断？
- 参考答案：先两个名字一起寄，等网页换完了，确认没有人用旧的，再拿掉 `student_name`。

**第 5 步**
- PR 描述写在聊天里，四句：为什么、改了什么、怎么试的、没动什么。备注已经寄给过家长，这件事要单独告诉小禾，不能只写一句“顺手修了”。
- 收到描述以后，你扮阿拓，只留这一条：“一个 `student_name`，现在三个地方各写一遍。以后加一格要改好几处，烦不烦？原来一份多省事。”
- 他说得对了一半。加一格，家长能填、要存、也要给看的，表和三份样子都得动，这就是代价。只给自己人看的，只改表和 `SignupRow`，外面一点不变；要不要收、要不要寄，每次都得有人点头。原来省下的，就是这一下点头。
- 也请他说出什么时候阿拓是对的：表里没有怕人看的，用的人自己都改得动，就不用分。
- 你扮阿拓，听到“谁来点头”和代价就同意。只说“这样更规范”，就再问一遍烦不烦。
- 过关前问：小禾说，前台那一页要看备注，加个 `?staff=1` 就带上吧。行不行？
- 参考答案：不行，谁都会在地址后面加这几个字。给前台另开一条要登录的接口，另写一份样子，两边各给各的。

### 跳过小题的答案（只给 AI 看）

1. 不会，一格也不少。TypeScript 不管多出来的，跑的时候类型也不在了，要真的抄一份新的。
2. 收进来的单独写一份 Zod，里面没有 `paid`，存的时候只用查过的那几格。
3. 别人照着它写了网页。表是自己家里的事，名字是和外面说好的，中间隔一行对照就行。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`dto.ts`：

```ts
import * as z from 'zod';
import type { SignupRow } from './store.ts';

// 收进来的：报名的人能填的四格
export const SignupIn = z.object({
  student_name: z.string().trim().min(1).max(20),
  phone: z.string().trim().min(6).max(20),
  course: z.string().trim().min(1).max(20),
  people: z.int().min(1).max(4),
});
export type SignupIn = z.infer<typeof SignupIn>;

// 寄出去的：网页要用的五格
export type SignupOut = { id: number; student_name: string; course: string; people: number; paid: number };

export function toSignupOut(row: SignupRow): SignupOut {
  return { id: row.id, student_name: row.name, course: row.course, people: row.people, paid: row.paid };
}
```

`store.ts` 开头换成这样，`import * as z` 和原来的 `Signup` 都拿掉：

```ts
import type { SignupIn } from './dto.ts';

// 存着的：表里一行有什么，这里就有什么
export type SignupRow = {
  id: number;
  name: string;
  phone: string;
  course: string;
  people: number;
  paid: number;
  staff_note: string;
  created_at: string;
};
```

建表和 `小林` 那句 `INSERT` 里，`student_name` 换成 `name`。`insert` 和 `add`：

```ts
  const insert = db.prepare(`
    INSERT INTO signups (name, phone, course, people)
    VALUES (?, ?, ?, ?) RETURNING *
  `);

  function add(s: SignupIn) {
    return insert.get(s.student_name, s.phone, s.course, s.people) as SignupRow;
  }
```

`app.ts`：引入 `SignupIn` 和 `toSignupOut`，`Signup.safeParse` 换成 `SignupIn.safeParse`，`openStore` 照旧，两处 `row` 寄出去之前都包上 `toSignupOut(row)`。

`app.test.ts` 加上：

```ts
test('寄出去的只有说好的五格', async (t) => {
  const { url, send } = await open(t);
  assert.deepEqual(await (await fetch(url + '/1')).json(), { id: 1, student_name: '小林', course: '数学', people: 2, paid: 0 });
  assert.deepEqual(await (await send(good)).json(), { id: 2, student_name: '阿雅', course: '英语', people: 1, paid: 0 });
});

test('自己写的“付过了”和备注，不算数', async (t) => {
  const { store, send } = await open(t);
  const res = await send({ ...good, paid: 1, staff_note: '免学费' });
  assert.equal(res.status, 201);
  const row = store.find(2);
  assert.equal(row?.paid, 0);
  assert.equal(row?.staff_note, '');
});
```

### 常见错误（只给 AI 看）

- 用 `as SignupOut` 或者 `Omit<SignupRow, 'staff_note'>` 标一标就算完。标的是类型，寄的还是整行。
- 写成 `{ ...row, staff_note: undefined }`。今天看不见了，明天新加的一列又出去了。
- 顺手把寄出去的名字也改成了 `name` 或者 `studentName`，网页跟着坏。
- 测试只查 `res.status`，寄了什么没有看。
- 给程序里每个函数都配一份 DTO，抄来抄去。它只放在进出门的地方。

### 讲清楚

1. 同事说：“我们有 TypeScript，返回的类型都写好了，不会多寄东西的。”你怎么说？
2. 英文试一句：Why not just return the database row from your API?

答案要点（只给 AI 看）：

1. 类型只查该有的有没有，多出来的不报错，跑的时候也不在了。请他打开开发者工具的 Network 看一眼真的寄了什么，再加一个比整个回答的测试。
2. The row belongs to us, but the response is a promise to whoever uses the API. If they're the same thing, renaming a column breaks the page, and a private note goes out with it. So I map the row to a small response type.

### 下一个主题

用 OpenAPI 写接口说明：样子定下来了，写成一份两边都看得懂的。
