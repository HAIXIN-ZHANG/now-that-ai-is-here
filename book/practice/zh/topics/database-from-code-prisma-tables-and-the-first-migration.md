---
name: Prisma：写下表的样子，看它怎么改
line: 只是改了一格的名字，它打算把那一列扔掉。
need: 会建表和写简单的 SQL，写过 TypeScript
time: 约 60 分钟
out: 用 schema 建一张表，读得懂它起草的迁移，改名不丢数据
where: signup-api
checked: 2026-12-31
---
## 讲解

小饭馆的冰箱门上贴着一张单子，写着晚上开门以前，里面该有什么：鸡蛋两盒，西红柿五斤，豆腐四块。

新来的帮工很能干，不用人教。打开冰箱，对着单子看，少什么去买，多出来的拿走。

有一天，老板娘嫌“西红柿”三个字难写，划掉，改成“番茄”。

傍晚她打开冰箱，五斤番茄，新鲜得很。昨天剩的那三斤呢？帮工说，单子上没有西红柿了，我就扔了。

### 你写最后的样子

手写迁移的时候，你写的是动作：加一列，改一列，扔一列。用 Prisma，你写的是单子，也就是表最后该长什么样，放在 `schema.prisma` 里：

```prisma
model Food {
  id    Int      @id @default(autoincrement())
  name  String
  eatBy DateTime @db.Date
}
```

从现在的样子到这个样子，中间要做哪些动作，它去想。敲一句 `prisma migrate dev`，它写出来的是：

```sql
CREATE TABLE "Food" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "eatBy" DATE NOT NULL,

    CONSTRAINT "Food_pkey" PRIMARY KEY ("id")
);
```

这是一个普通的 `.sql` 文件，放在 `prisma/migrations` 里，跟着代码一起提交。以后同事的电脑、测试的库、线上的库，跑的都是这些文件，不是那张单子。跑过的不再改，要改就再写一个，这条规矩和手写的迁移一样。

### 它怎么知道现在是什么样

它不去猜你的库。它另外开一个临时的空库，把以前的迁移从头跑一遍，看跑完是什么样，再和单子比。这个临时的库叫 shadow database，用完就删。

顺便也比一比你手上这个库。要是有人直接进来敲过 `ALTER TABLE`，它会说 `Drift detected`，对不上了，然后建议你把库清空重来。

建议归建议。那是给开发用的库准备的办法，里面的数据丢了不心疼。所以 `migrate dev` 只在自己电脑上用。线上用的是另一句，`prisma migrate deploy`，只跑还没跑过的文件，不比较，也不清空。

### 改名，它看成两件事

现在把 `eatBy` 改成 `useBy`，再让它起草：

```sql
ALTER TABLE "Food" DROP COLUMN "eatBy",
ADD COLUMN     "useBy" DATE NOT NULL;
```

少了一格，多了一格。这就是那个帮工。他没有做错，单子上看不出“番茄”就是“西红柿”，这件事只有写单子的人知道。

所以先别让它动手。加上 `--create-only`，它只写文件，不去跑。你打开看，换成你真正的意思：

```sql
ALTER TABLE "Food" RENAME COLUMN "eatBy" TO "useBy";
```

再让它跑。两条路走到的样子一样，一条把日期全丢了，一条一个没丢。

凡是起草的 SQL 里有 `DROP`，都停下来读一遍。它自己也会在文件最上面写一段 `Warnings`，英文的，值得看完。

### 两个地方，两个名字

表里习惯写 `use_by`，代码里习惯写 `useBy`。不用选，单子上可以把两个都写着：

```prisma
useBy DateTime @map("use_by") @db.Date
```

`@map` 说的是，代码里叫这个，表里叫那个。它还有一个用处：只想在代码里换个称呼，表不用动，写一个 `@map` 就够了，连迁移都省了。

### 单子上写不下的

有些规矩，单子上没有地方写。“名字不能是空的一串”，Postgres 里是一句 `CHECK`，Prisma 的 schema 里没有这个词。

那就还是走草稿这条路。什么都没改，也可以起草一份，它给你一个空文件，自己往里写：

```sql
ALTER TABLE "Food" ADD CONSTRAINT food_name_not_empty CHECK (name <> '');
```

跑完它不会说对不上，只是也不知道有这么一条。写错了的时候，数据库照样拦，它把数据库的原话转给你。换句话说，迁移文件才是全的，单子只是它看得懂的那一部分。旁边留一行注释，免得后来的人只看单子，以为就这些。

所以每次改表，要给别人看的也是两样：单子改了哪一行，起草出来的 SQL 是哪几句。只看前一样，看见的是愿望；后一样，才是要发生的事。

### 从单子上生成的

还有一句 `prisma generate`，照着单子生成一份专门给这几张表用的代码。查起来是这样：

```ts
const found = await db.food.findMany({
  where: { useBy: { lt: new Date('2027-01-10') } },
  orderBy: { useBy: 'asc' },
});
```

寄出去的是：

```sql
SELECT "public"."Food"."id", "public"."Food"."name", "public"."Food"."useBy" FROM "public"."Food" WHERE "public"."Food"."useBy" < $1 ORDER BY "public"."Food"."useBy" ASC OFFSET $2
```

值走的是 `$1`，列名是一个个写出来的。把 `useBy` 敲成 `useby`，编辑器里就红了，因为类型也是从单子上来的。单子改了，要再生成一次，它才知道。

单子是你写的，动作是它起草的，点头的还是你。

那家饭馆后来定了条规矩：要改单子上的字，先喊一声。帮工也学会了一句话，扔东西以前，先举起来给人看看。

## 主题 · Prisma：写下表的样子，看它怎么改

### 开始前问

1. 一句 `CREATE TABLE`、一句 `ALTER TABLE`，看得懂吗？看不懂，先去做 SQL 那一组的“建表”。
2. 用的是 Mac 还是 Windows？Postgres 是装在电脑上，还是在 Docker 里？

### 起始代码

报名学校的数学课满了，来晚的先记在候补名单上。人和电话都是编的。今天的票：

```text
SIGN-55  候补名单又空了
前台：昨天记了六个人，今天早上一个都没有。
小禾：名单放在程序的内存里，重启就没了。搬进 Postgres 吧。
阿拓：新项目都用 Prisma，这里也用它。
前台：还有，名单上那格“name”，有人填孩子，有人填家长，改清楚一点。
```

做到算完：重启以后人还在，先来的排前面，同一个电话在同一门课只记一次；那一格改名叫 `student`，已经记下的人一个不少；从空的库开始，一条命令就能补成一样的表。

这一组的代码和 Node.js、Express 放在同一个文件夹 `signup-api`。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 Git Bash。

已经有 `signup-api` 的，进到里面，运行这三行，装过的再敲一次也没关系：

```bash
npm install --save-exact @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 &&
npm install --save-dev --save-exact prisma@7.10.1 &&
npm install --save-dev typescript @types/node@24
```

没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install --save-exact @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 &&
npm install --save-dev --save-exact prisma@7.10.1 &&
npm install --save-dev typescript @types/node@24
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉，下面脚本里的 `signup-api` 也跟着换。

为什么每一行都写着 `7.10.1`：2026 年 12 月 22 日 Prisma 出了 8，不写版本，装来的就是 8。8 连单子都换了名字，叫 `contract.prisma`；`generate`、`migrate dev` 这些命令和 `findMany` 的写法也都换了，照着这一页敲不通。现在大多数项目里还是 7 和更早的，官方说 7 会维护到 2028 年 6 月。所以先学 7，看表、读迁移的本事，到了 8 一样用得上。

三个包的版本要一样。敲 `npm ls prisma @prisma/client @prisma/adapter-pg` 看一眼。网上抄来的 `npx prisma …`，在没装过的文件夹里会当场去拿最新的，所以今天的命令都写在 `package.json` 里，用 `npm run` 跑，用的一定是装好的那一份。

再把数据库接进来。用的是 SQL 那一组装好的 Postgres，还没装过的，先去做“装 Postgres，连上去”。在 `signup-api` 里运行这句，`signup-db` 不在旁边，就把路径换成你放的地方：

```bash
source ../signup-db/pg.sh
```

走 Docker 那条路的，Prisma 在容器外面，要另外告诉它怎么连。先敲 `docker port signup-pg`，箭头右边的端口不是 5432，就把下面的换掉：

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGUSER=postgres
printf '数据库的密码（打字时不显示）：'
read -rs PGPASSWORD
export PGPASSWORD
```

然后建一个今天专用的库：`createdb prisma_waitlist`。Prisma 碰到对不上的时候，会建议把整个库清空重来，所以它要有自己的一个，不和 `signup` 放在一起。说 `already exists`，又不是上次做这个主题建的，就换个名字，建好以后敲 `export WAITLIST_DB=新名字`。

Prisma 平时会去问有没有新版本，顺便寄一点不记名的使用情况。不想要，敲 `export CHECKPOINT_DISABLE=1`。

在 `signup-api` 里新建 `make-waitlist.mjs`，把下面这段原样存进去：

```js
// 造出这个主题要用的几个文件，都放进 prisma-waitlist 文件夹。人和电话都是编的。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

function stop(why) {
  console.error(why + '\n什么都没动。');
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop('要 Node.js 22.18 以上，现在是 ' + process.version);
if (!existsSync('package.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'signup-api') stop('请在 signup-api 里运行');
if (existsSync('prisma-waitlist')) stop('这里已经有一个 prisma-waitlist 文件夹');
const put = (name, text) => {
  mkdirSync(dirname('prisma-waitlist/' + name), { recursive: true });
  writeFileSync('prisma-waitlist/' + name, text);
};

put('package.json', `{
  "name": "prisma-waitlist",
  "private": true,
  "type": "module",
  "scripts": {
    "draft": "prisma migrate dev --create-only",
    "migrate": "prisma migrate dev",
    "generate": "prisma generate",
    "deploy": "prisma migrate deploy",
    "desk": "node desk.ts",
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

put('.gitignore', 'generated/\n');

put('db-url.ts', `import { userInfo } from 'node:os';

// 地址从终端里的 PG 那几个变量拼出来，密码不写进文件。库只用这个主题自己的
export function dbUrl() {
  const { PGHOST = 'localhost', PGPORT = '5432', PGUSER = userInfo().username, PGPASSWORD } = process.env;
  const who = encodeURIComponent(PGUSER) + (PGPASSWORD ? ':' + encodeURIComponent(PGPASSWORD) : '');
  const database = process.env.WAITLIST_DB ?? 'prisma_waitlist';
  return 'postgresql://' + who + '@' + PGHOST + ':' + PGPORT + '/' + database;
}
`);

put('prisma7.config.ts', `import { defineConfig } from 'prisma/config';
import { dbUrl } from './db-url.ts';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: dbUrl() },
});
`);

put('prisma/schema.prisma', `generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
}
`);

put('waitlist.ts', `export type Entry = { course: string; name: string; phone: string };

const entries: Entry[] = [];

export async function add(entry: Entry) {
  if (entries.some((e) => e.course === entry.course && e.phone === entry.phone)) return '已经在名单上了';
  entries.push(entry);
  return '记下了';
}

// 先来的排前面
export async function list(course: string) {
  return entries.filter((e) => e.course === course);
}
`);

put('desk.ts', `import { add, list } from './waitlist.ts';

// 前台用的。后面跟着三样东西就是记一个人：课、名字、电话；什么都不跟就是看数学课的名单
const [course, name, phone] = process.argv.slice(2);
if (course && name && phone) console.log(await add({ course, name, phone }));
console.log('数学课在等的：', await list('数学'));
`);

put('waitlist.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { add, list } from './waitlist.ts';

test('先来的排前面，同一个电话只记一次', async () => {
  const course = '测试' + Date.now();
  assert.equal(await add({ course, name: '小林', phone: '0400 000 001' }), '记下了');
  assert.equal(await add({ course, name: '阿雅', phone: '0400 000 002' }), '记下了');
  assert.equal(await add({ course, name: '小林', phone: '0400 000 001' }), '已经在名单上了');
  assert.deepEqual((await list(course)).map((e) => e.name), ['小林', '阿雅']);
});
`);

console.log('好了，进去看看：cd prisma-waitlist');
```

运行 `node make-waitlist.mjs`。它只新建一个 `prisma-waitlist` 文件夹，别的都不碰；说“什么都没动”，就照它前面那句话做。然后敲 `cd prisma-waitlist`，后面的命令都在这里面跑：

```text
npm run desk                              看数学课的名单
npm run desk 数学 小林 "0400 000 001"      记一个人
npm test                                  先查类型，再跑测试，现在 1 个是绿的
npm run draft -- --name 起个名字           只起草迁移，不去跑，名字用英文
npm run migrate                           把起草好的跑掉
npm run generate                          照着 schema 生成代码
npm run deploy                            只跑还没跑过的迁移，不起草
```

`draft` 和 `migrate` 会问话，要在真的终端里敲。让 AI 工具替你跑，它可能会停住，说 `environment is non-interactive`，自己来敲就好。

### 跳过小题

1. （第 2 步）`migrate dev` 和 `migrate deploy`，线上用哪一句？为什么？
2. （第 3 步）改了 `schema.prisma`，代码里的类型什么时候跟着变？
3. （第 4 步）把一格从 `phone` 改名叫 `mobile`，它起草的 SQL 会是什么？

### 学完能做到

- 把一张表写进 `schema.prisma`，读懂起草的 SQL 再点头。
- 用生成的代码记一条、查一串，看得见它寄了什么 SQL。
- 改名的时候，不让它把旧的那一列扔掉。

### 不讲

表和表之间的关系（下一个主题）、事务（再下一个）、已经有表的老项目怎么接进来（`db pull`）、上线时新旧程序同时在跑要怎么改名（“用迁移脚本改表”讲过）、Prisma 8 的写法。

### 依据

[Prisma 7：从零接上 Postgres](https://www.prisma.io/docs/v7/prisma-orm/quickstart/postgresql)、[Prisma 7：改一改起草的迁移](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/customizing-migrations)、[Prisma 7：开发用的和线上用的命令](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production)、[Prisma 7：shadow database](https://www.prisma.io/docs/orm/v7/prisma-migrate/understanding-prisma-migrate/shadow-database)、[Prisma 7：错误编号](https://www.prisma.io/docs/orm/v7/reference/error-reference)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 记一个人，再看一次名单；读 `waitlist.ts` 和测试 | 说得出人去哪儿了，测试为什么还是绿的 |
| 2 | 在 `schema.prisma` 里写 `Waiting`，起草，读 SQL，改两处，再跑 | 库里有一张 `waiting`，时间带时区，课和电话合起来不许重复 |
| 3 | 生成代码，写 `db.ts`，把 `waitlist.ts` 换成查数据库 | 测试绿；关掉再开，人还在；看过寄出去的 SQL |
| 4 | 把 `name` 改名叫 `student`：起草，读，改成 `RENAME`，再跑 | 原来记的人还在；`tsc` 指出的地方都改完 |
| 5 | 建一个测试专用的库，用 `deploy` 补上表，测试改去那里跑；写 PR 描述，回一条评论 | 两个库的表一样，数学课的名单里没有测试的人 |

### 每步怎么带（只给 AI 看）

`make-waitlist.mjs` 不短，不要重打一遍，请他从贴给你的这段话里直接复制。凡是要清空库的命令（`prisma migrate reset`、`dropdb`），你只解释，不替他跑，也不要教他怎么绕过 Prisma 的确认。

**第 1 步**
- `npm run desk 数学 小林 "0400 000 001"` 看得到小林，再敲 `npm run desk`，空的。
- 必讲：两次是两个程序，数组跟着第一个程序走了。测试从头到尾在同一个程序里，所以看不见。
- 提示：① `entries` 是在哪儿建的？ ② 程序结束以后，它在哪儿？
- 过关前问：存进一个 JSON 文件，算不算修好？
- 参考答案：一个前台、一台电脑，也许够。两个人同时记，后写的会盖掉先写的；“不许重复”也还是只能靠代码自己查。

**第 2 步**
- 先请他照着 `Entry` 自己写 `model Waiting`：编号、课、名字、电话、什么时候来的，课和电话合起来 `@@unique`。写完 `npm run draft -- --name waiting`，打开 `migration.sql`。
- 读的时候问两处：表叫 `"Waiting"`，以后在 `psql` 里每次都要带引号；`"createdAt" TIMESTAMP(3)` 没有时区。
- 改 `schema.prisma`：加 `@@map("waiting")`，时间那一行加 `@map("created_at") @db.Timestamptz(3)`。刚才那份还没跑过，把那个文件夹删掉，重新起草，再 `npm run migrate`。
- 必讲：没跑过的草稿可以扔，跑过的不可以改。跑过的再去动它，Prisma 会说 `was modified after it was applied`，要你清空重来。那时把文件改回原样就好，不用清空。
- 看一眼：`psql -d prisma_waitlist -c '\d waiting'`。旁边还有一张 `_prisma_migrations`，记着跑过哪几个。
- 过关前问：为什么不直接 `npm run migrate`，一步到位？
- 参考答案：那样起草完马上就跑了。先看一眼，是最便宜的一次检查。

**第 3 步**
- `npm run generate`，生成的在 `generated/`，不提交，也不手改。
- `db.ts` 给他看，不用他背：`adapter` 是真的去连 Postgres 的那一头，`log` 打开就能看见 SQL。
- `waitlist.ts` 请他自己写：`create`、`findMany`，`where` 和 `orderBy`。先不管重复的，跑测试，看它抛出 `P2002`，再接住它，换成那句“已经在名单上了”。别的错误照样往外抛。
- 测试跑完要等十秒才退出，是连接还开着：测试里加 `after(() => db.$disconnect())`，`desk.ts` 最后也加一句 `await db.$disconnect()`。
- 看 SQL：`SQL=1 npm run desk`。再请他把 `course` 敲成 `cuorse`，看 `tsc` 怎么说，看完改回来。
- 顺便看：编号可能跳过几个。没记成的那一次，号也用掉了，这很平常，不要拿编号当人数。
- 过关前问：“先查有没有，没有再加”，和“直接加，重复了再说”，差在哪儿？
- 参考答案：两个人同时来，都查到没有，就都去加。让数据库的规矩来拦，中间没有空档。

**第 4 步**
- 先请他在名单里多记两个人，数清楚有几行。
- 把 `schema.prisma` 里的 `name` 改成 `student`，`npm run draft -- --name student`。它会说有几行数据、这一列要扔，问 `Are you sure you want to create this migration?`。只是起草，可以答 `y`。
- 打开文件，请他先说这两句会怎么样，再全部换成 `ALTER TABLE "waiting" RENAME COLUMN "name" TO "student";`。
- 跑 `npm run migrate`，再跑 `npm run generate`，然后 `npx tsc`：它会指着 `waitlist.ts` 和测试。一处处改过来，数一数，几行还是几行。
- 再敲一次 `npm run migrate`，它说 `Already in sync`：文件是手改的，走到的样子和单子一样，它就认。
- 必讲：要是照原样跑会怎样？这一回运气好，表里有人，新的那列又不许空，Postgres 会拦下来。要是那一格许空着，就安安静静地全没了。
- 过关前问：前台的程序在别的电脑上，明天才能更新，还能这么改吗？
- 参考答案：不能，旧程序还在找 `name`。要么表先不动，单子上写 `student String @map("name")`，只改代码里的称呼；要么分几步加、搬、拆，“用迁移脚本改表”里讲过。

**第 5 步**
- 先看 `SELECT DISTINCT course FROM waiting`：里面有好几个“测试”开头的课，测试把人记进了平时用的库。
- `createdb prisma_waitlist_test`，然后 `WAITLIST_DB=prisma_waitlist_test npm run deploy`，两份迁移一起跑完；再敲一次，`No pending migrations to apply`。
- `package.json` 里 `test` 改成 `"tsc && WAITLIST_DB=prisma_waitlist_test node --test"`。在 PowerShell 或者 cmd 里这样写不通，Windows 上要在 Git Bash 里先 `export`，再跑原来的 `npm test`。平时那个库里测试留下的几行，由他自己写 `DELETE … WHERE course LIKE '测试%'` 删掉，先用同样的 `WHERE` 查一遍再删。
- PR 描述写在聊天里，四句：为什么、改了什么、怎么试的、没动什么。要写到有一份迁移是手改过的，为什么。
- 收到描述以后，你扮阿拓，只留这一条：“其实有一句 `prisma db push`，直接把单子推进库里，连迁移文件都不用。这么小的表，用它就行了吧？”
- 他说得对的：确实有，自己一个人试样子的时候很快，用完就扔的库也合适。他没看到的：它不留文件，测试的库和线上的库没有东西可跑；改名那件事也没有地方改成 `RENAME`，它要么拦着不做，要么就是扔掉。
- 你扮阿拓，听到“没有文件，别的库补不上”就点头。
- 过关前问：发布的时候，`generate` 和 `deploy` 各在什么时候跑？
- 参考答案：`generate` 在打包之前，它不碰数据库；`deploy` 在新程序换上去之前跑一次，不要每台机器开机时都跑。
- 收尾：今天建的两个库，名字记下来，不想留了由他自己 `dropdb`。

### 跳过小题的答案（只给 AI 看）

1. `migrate deploy`。它只跑还没跑过的文件；`migrate dev` 会比较、会起草，对不上时要清空重来。
2. 再跑一次 `prisma generate` 以后。只改 schema，代码和数据库都没有变。
3. 扔掉 `phone`，再加一列空的 `mobile`。要自己换成 `RENAME COLUMN`。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`schema.prisma` 里的表：

```prisma
model Waiting {
  id        Int      @id @default(autoincrement())
  course    String
  student   String
  phone     String
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(3)

  @@unique([course, phone])
  @@map("waiting")
}
```

`db.ts`：

```ts
import { PrismaPg } from '@prisma/adapter-pg';
import { dbUrl } from './db-url.ts';
import { PrismaClient } from './generated/prisma/client.ts';

export const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: dbUrl() }),
  log: process.env.SQL ? ['query'] : [],
});
```

`waitlist.ts`：

```ts
import { db } from './db.ts';
import { Prisma } from './generated/prisma/client.ts';

export type Entry = { course: string; student: string; phone: string };

export async function add(entry: Entry) {
  try {
    await db.waiting.create({ data: entry });
    return '记下了';
  } catch (error) {
    // P2002：数据库不许重复的地方，重复了
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return '已经在名单上了';
    throw error;
  }
}

// 先来的排前面
export async function list(course: string) {
  return db.waiting.findMany({ where: { course }, orderBy: { id: 'asc' } });
}
```

`waitlist.test.ts` 和 `desk.ts` 里的 `name` 也跟着换，引入 `db`，用完 `db.$disconnect()`。

### 常见错误（只给 AI 看）

- 装的时候没写版本，拿到 8，然后说 `generate` 这个命令没有。敲 `npm ls prisma` 看一眼。
- 改了 schema，忘了 `generate`，对着旧的类型找半天。
- 看见 `We need to reset`，就照做。先弄清楚是谁动过，这一回要是连着别人的库呢？
- 把数据库的密码写进 `schema.prisma`、`prisma7.config.ts` 或者提交了的 `.env`。
- 每来一个请求就 `new PrismaClient()`。整个程序共用 `db.ts` 里的那一个。

### 讲清楚

1. 面试官问：“用 Prisma 改一列的名字，你会注意什么？”你怎么答？
2. 英文试一句：What is the difference between `migrate dev` and `migrate deploy`?

答案要点（只给 AI 看）：

1. 它只比较前后的样子，看不出是改名，会起草成扔一列、加一列。先用 `--create-only`，把 SQL 改成 `RENAME`，在有数据的库上试过再合并；还有旧程序在跑，就先用 `@map`，或者分几步改。
2. `migrate dev` is for my own machine: it compares the schema with the migrations, writes a new migration, and may ask to reset the database. `migrate deploy` only applies the migrations that have not run yet. It never writes one and never resets, so that is the one I run in the pipeline.

### 下一个主题

Prisma：有关系的表，只拿要用的。
