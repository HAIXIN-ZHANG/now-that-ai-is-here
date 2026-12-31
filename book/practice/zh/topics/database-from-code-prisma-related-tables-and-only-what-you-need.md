---
name: Prisma：有关系的表，只拿要用的
line: 屏幕上八行字，它问了十七次，搬来五万多个字节。
need: 用 Prisma 建过表、查过数据，知道什么是外键
time: 约 60 分钟
out: 十七次变成两次，五万多个字节变成几百个，还有测试看着
where: signup-api
checked: 2026-12-31
---
## 讲解

去楼下邻居家借螺丝刀，十字的，拧个柜门。

邻居很热心，把整个工具箱提出来了。里面有锤子、卷尺、半卷胶带，还有一张他家去年修水管的发票，姓名电话写得清清楚楚。

你说，我就要那把螺丝刀。他说，拿着吧，省得你再跑一趟。

### 表和表，怎么连起来写

专辑记着自己是谁唱的，歌记着自己在哪张专辑里。在 Prisma 里，写在两头：

```prisma
model Singer {
  id     Int     @id @default(autoincrement())
  name   String
  bio    String
  albums Album[]
}

model Album {
  id       Int    @id @default(autoincrement())
  title    String
  singerId Int
  singer   Singer @relation(fields: [singerId], references: [id])
  songs    Song[]
}
```

看着多了好几格，真的在表里的只有 `singerId` 一列。`singer`、`albums`、`songs` 都不是列，是写给代码看的路标：从这张专辑，可以走到歌手；从歌手，可以走到他所有的专辑。

`@relation` 那一行，起草出来是一句外键：

```sql
ALTER TABLE "Album" ADD CONSTRAINT "Album_singerId_fkey" FOREIGN KEY ("singerId") REFERENCES "Singer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
```

`ON DELETE RESTRICT` 是说，还有专辑的歌手，删不掉。你也可以在单子上写 `onDelete: Cascade`，删歌手的时候，专辑和歌一起没了。很省事，也很吓人，要想清楚再写。

还有一样它不会替你做：在 Postgres 里，外键那一列没有自动的索引。按专辑找歌是天天要做的事，自己添一行 `@@index([albumId])`。

### include：连工具箱一起

```ts
await db.album.findMany({ include: { singer: true } });
```

有几张专辑都一样，它只问两次。去掉引号，是这样：

```text
SELECT Album.id, Album.title, Album.singerId FROM Album WHERE 1=1 OFFSET $1
SELECT Singer.id, Singer.name, Singer.bio FROM Singer WHERE Singer.id IN ($1,$2) OFFSET $3
```

先拿专辑，再把要用的歌手一把拿回来，在它自己那边分好堆。你在循环里一个一个问的毛病，它替你治好了。

可是看第二句，`bio` 也来了，一万字的简介。`include` 的意思是，这张表的每一列都要，再加上那张表的每一列。今天有几列，就来几列；明天谁往歌手里加一列身份证号，它也跟着来，你的代码一个字没改。

### select：只要那把螺丝刀

```ts
await db.album.findMany({
  select: { title: true, singer: { select: { name: true } } },
});
```

拿回来的：

```text
[{"title":"晚风","singer":{"name":"阿岚"}},{"title":"早市","singer":{"name":"阿岚"}}]
```

写了什么，才有什么。类型也跟着变窄，接着去读 `album.singerId`，`tsc` 就说没有这一格。

两个词不能放在同一层，它会说 `Please either choose `select` or `include``。`select` 里面可以再套 `select`，一层一层往下写。

| 什么时候 | 用哪个 |
|---|---|
| 在后台改一条，要看全了再存回去 | `include`，或者什么都不写 |
| 一张名单，一块屏幕，一个接口的回答 | `select` |
| 拿不准 | `select`，少了再添，`tsc` 会提醒你 |

### 也可能没有

合辑没有歌手，十个人一人唱一首。这样的专辑，`singerId` 那一格就得许它空着，单子上添两个问号：

```prisma
singerId Int?
singer   Singer? @relation(fields: [singerId], references: [id])
```

类型跟着变，`album.singer.name` 会红，说它可能是 `null`。这一红很值钱。手写 SQL 的时候，用 `JOIN` 还是 `LEFT JOIN`，写错了，那张合辑会从名单里悄悄不见；这里它一直在，只是要你说清楚，没有歌手的时候屏幕上写什么。

删歌手的规矩也跟着变了，起草出来的是 `ON DELETE SET NULL`：歌手删掉，专辑留下，那一格变空。你只添了两个问号，它改了三件事，所以还是要读一读那份 SQL。

### 只要一个数

想知道每张专辑几首歌，不用把歌都搬来数：

```ts
await db.album.findMany({
  select: { title: true, _count: { select: { songs: true } } },
});
```

数数是在数据库里数的，回来就是 `{"title":"晚风","_count":{"songs":2}}`。还可以带条件，只数某一种。

### 拿得少，也还不是寄出去的样子

`select` 的结果，已经很像要给页面的了，常常有人直接寄出去。小地方可以。只是 `_count.songs` 这种名字，是 Prisma 的说法，页面照着它写了，哪天查法一换，页面也得跟着改。

中间留一小段，把查回来的换成说好要给的样子，几行字。查法归查法，合同归合同。寄出去的只抄要用的那几格，这份样子叫 DTO，“DTO：表里有的，不都给出去”那一篇专门讲它。

### 还是要听一听它说了什么

写法很短，看不出它问了几次，也看不出搬了多少。`log` 打开，数一数，再看一眼列名。

比如每张专辑只要一首歌，在 `songs` 里写上 `take: 1`。结果是对的，日志里那句 SQL 却没有 `LIMIT`（7.10.1 是这样）：它把所有的歌都拿来了，自己挑出一首，其余的放下。两张专辑没关系，两万张就不一样了。这种时候，要么换个问法，要么自己写 SQL。

后来那个工具箱在你家放了一个星期。还回去的时候邻居问，发票看见没有？你说没看见。你们俩都知道看见了。

## 主题 · Prisma：有关系的表，只拿要用的

### 开始前问

1. 外键是做什么的？说不上来，先看 SQL 那一组的“主键、外键和唯一约束”。
2. 上一个主题的 `prisma-waitlist` 做过吗？没做过也能做，命令会慢一点讲。

### 起始代码

报名学校大厅的屏幕，一行一门课。人、电话和备注都是编的。今天的票：

```text
SIGN-61  大厅的屏幕要转好几秒
前台：周六一早最慢，周日很快。
前台：还有，英语写着 6/6 满了，可是有两个人上周取消了呀。
小禾：我看了一眼回来的数据，家长的电话和老师的备课笔记都在里面，屏幕上又不写这些。
```

做到算完：周六和周日问的次数一样多；寄出去的只有屏幕上那五样；取消了的不占位子。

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

版本写死在命令里，是因为不写就会装到 Prisma 8。8 在 2026 年 12 月出来，表写在 `contract.prisma` 里，命令和查法都换了，和这一页对不上；7 还会维护到 2028 年 6 月。装好后敲 `npm ls prisma @prisma/client @prisma/adapter-pg`，三个要一样。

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

然后建一个今天专用的库：`createdb prisma_today`。Prisma 碰到对不上的时候，会建议把整个库清空重来，所以它要有自己的一个，不和 `signup` 放在一起。说 `already exists`，又不是上次做这个主题建的，就换个名字，建好以后敲 `export TODAY_DB=新名字`。

Prisma 平时会去问有没有新版本，顺便寄一点不记名的使用情况。不想要，敲 `export CHECKPOINT_DISABLE=1`。

在 `signup-api` 里新建 `make-today.mjs`，把下面这段原样存进去：

```js
// 造出这个主题要用的几个文件，都放进 prisma-today 文件夹。人、电话和备注都是编的。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

function stop(why) {
  console.error(why + '\n什么都没动。');
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop('要 Node.js 22.18 以上，现在是 ' + process.version);
if (!existsSync('package.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'signup-api') stop('请在 signup-api 里运行');
if (existsSync('prisma-today')) stop('这里已经有一个 prisma-today 文件夹');
const put = (name, text) => {
  mkdirSync(dirname('prisma-today/' + name), { recursive: true });
  writeFileSync('prisma-today/' + name, text);
};

put('package.json', `{
  "name": "prisma-today",
  "private": true,
  "type": "module",
  "scripts": {
    "draft": "prisma migrate dev --create-only",
    "migrate": "prisma migrate dev",
    "generate": "prisma generate",
    "deploy": "prisma migrate deploy",
    "seed": "node seed.ts",
    "screen": "node screen.ts",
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
  const database = process.env.TODAY_DB ?? 'prisma_today';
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

model Teacher {
  id    Int    @id @default(autoincrement())
  name  String
  phone String

  @@map("teacher")
}

model Course {
  id        Int    @id @default(autoincrement())
  day       String
  start     String
  title     String
  seats     Int
  planNotes String @map("plan_notes")
  teacherId Int    @map("teacher_id")

  @@map("course")
}

model Signup {
  id          Int       @id @default(autoincrement())
  courseId    Int       @map("course_id")
  student     String
  phone       String
  cancelledAt DateTime? @map("cancelled_at") @db.Timestamptz(3)

  @@map("signup")
}
`);

put('prisma/migrations/migration_lock.toml', `provider = "postgresql"
`);

put('prisma/migrations/20261201090000_first_tables/migration.sql', `-- CreateTable
CREATE TABLE "teacher" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,

    CONSTRAINT "teacher_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course" (
    "id" SERIAL NOT NULL,
    "day" TEXT NOT NULL,
    "start" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "seats" INTEGER NOT NULL,
    "plan_notes" TEXT NOT NULL,
    "teacher_id" INTEGER NOT NULL,

    CONSTRAINT "course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "signup" (
    "id" SERIAL NOT NULL,
    "course_id" INTEGER NOT NULL,
    "student" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "cancelled_at" TIMESTAMPTZ(3),

    CONSTRAINT "signup_pkey" PRIMARY KEY ("id")
);
`);

put('db.ts', `import { PrismaPg } from '@prisma/adapter-pg';
import { dbUrl } from './db-url.ts';
import { PrismaClient } from './generated/prisma/client.ts';

export const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: dbUrl() }),
  log: [{ emit: 'event', level: 'query' }],
});

// 每寄出去一句 SQL，记一笔
export const asked: string[] = [];
db.$on('query', (e) => asked.push(e.query));
`);

put('seed.ts', `import { db } from './db.ts';

// 每次都从头放一遍：3 位老师，周六 8 门课，周日 1 门
const notes = '只给老师看的备课笔记。'.repeat(200);
await db.signup.deleteMany();
await db.course.deleteMany();
await db.teacher.deleteMany();

const teachers = await db.teacher.createManyAndReturn({
  data: ['林老师', '周老师', '何老师'].map((name, i) => ({ name, phone: '0400 111 00' + i })),
});
const titles = ['英语', '数学', '编程', '画画', '钢琴', '作文', '科学', '象棋'];
const courses = await db.course.createManyAndReturn({
  data: [...titles, '合唱'].map((title, i) => ({
    day: i < titles.length ? '周六' : '周日',
    start: String(9 + i).padStart(2, '0') + ':00',
    title,
    seats: 6,
    planNotes: notes,
    teacherId: teachers[i % 3]!.id,
  })),
});
// 英语 6 个人报，其中 2 个取消了；数学 1 个，编程 2 个……象棋没有人报
const people = [6, 1, 2, 3, 4, 5, 6, 0, 2];
await db.signup.createMany({
  data: courses.flatMap((course, i) =>
    Array.from({ length: people[i]! }, (_, n) => ({
      courseId: course.id,
      student: '学生' + (i + 1) + '-' + (n + 1),
      phone: '0400 222 0' + i + n,
      cancelledAt: i === 0 && n < 2 ? new Date() : null,
    })),
  ),
});
console.log('放好了：' + courses.length + ' 门课');
await db.$disconnect();
`);

put('today.ts', `import { db } from './db.ts';

export async function today(day: string) {
  const courses = await db.course.findMany({ where: { day }, orderBy: { start: 'asc' } });
  const cards = [];
  for (const course of courses) {
    const teacher = await db.teacher.findUnique({ where: { id: course.teacherId } });
    const signups = await db.signup.findMany({ where: { courseId: course.id } });
    cards.push({ ...course, teacher, signups });
  }
  return cards;
}
`);

put('screen.ts', `import { asked, db } from './db.ts';
import { today } from './today.ts';

// 大厅的屏幕，一门课一行
const cards = await today('周六');
for (const c of cards) console.log(c.start + '  ' + c.title + '  ' + c.teacher?.name + '  ' + c.signups.length + '/' + c.seats);
console.log('问了 ' + asked.length + ' 次，寄出去 ' + Buffer.byteLength(JSON.stringify(cards)) + ' 字节');
if (process.env.SQL) console.log(asked.join('\\n'));
await db.$disconnect();
`);

put('today.test.ts', `import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { db } from './db.ts';
import { today } from './today.ts';

after(() => db.$disconnect());

test('周六有八门课，早的在前面', async () => {
  const cards = await today('周六');
  assert.deepEqual(cards.map((c) => c.title), ['英语', '数学', '编程', '画画', '钢琴', '作文', '科学', '象棋']);
});
`);

console.log('好了，进去看看：cd prisma-today');
```

运行 `node make-today.mjs`。它只新建一个 `prisma-today` 文件夹，别的都不碰；说“什么都没动”，就照它前面那句话做。然后敲 `cd prisma-today`，依次跑这三句，就像刚接手一个项目：

```text
npm run deploy      照着已经有的迁移，把表建好
npm run generate    照着 schema 生成代码
npm run seed        放进 9 门课，随时可以再跑一次回到开头
```

后面要用的：

```text
npm run screen           印出屏幕上的字，最后一行是问了几次、多少字节
SQL=1 npm run screen     再把寄出去的 SQL 也印出来
npm test                 先查类型，再跑测试，现在 1 个是绿的
npm run draft -- --name 起个名字     只起草迁移，不去跑，名字用英文
npm run migrate          把起草好的跑掉
```

`draft` 和 `migrate` 会问话，要在真的终端里敲。

### 跳过小题

1. （第 2 步）写了 `teacher Teacher @relation(…)`，表里会多出一列叫 `teacher` 吗？
2. （第 3 步）`include: { teacher: true }`，八门课会问几次老师？会拿回来哪几列？
3. （第 4 步）要数每门课有几个人，不把人拿回来，怎么写？

### 学完能做到

- 在 schema 里把两张表连起来，读得懂起草的外键，知道索引要自己加。
- 用 `include` 和 `select` 把循环里的查询收成两三次，用 `_count` 数数。
- 写一条数次数的测试，不让它再长回去。

### 不讲

多对多、`connect` 和嵌套着写、分页、`relationLoadStrategy`（还在预览）、事务（下一个主题）。

### 依据

[Prisma 7：表和表的关系](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/relations)、[Prisma 7：关系怎么查](https://www.prisma.io/docs/orm/v7/prisma-client/queries/relation-queries)、[Prisma 7：只选几列](https://www.prisma.io/docs/orm/v7/prisma-client/queries/select-fields)、[Prisma 7：删的时候怎么办](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/relations/referential-actions)、[Prisma 7：查得快一点](https://www.prisma.io/docs/orm/v7/prisma-client/queries/advanced/query-optimization-performance)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `npm run screen`，记下次数和字节，再看 SQL 和 `today.ts` | 说得出 17 是怎么来的，字节大多花在哪一列 |
| 2 | 在 schema 里把三张表连起来，起草，读，补上索引，再跑 | 迁移里有两个外键、一个索引；`npm run screen` 照样能用 |
| 3 | 先写数次数的测试，看它红；循环换成 `include` | 测试绿，17 次变成 3 次，字节一个没少 |
| 4 | 换成 `select` 和 `_count`，取消了的不算 | 2 次，不到一千字节，英语是 4/6 |
| 5 | 加一小段，换成说好要给的样子，再写一个测试；写 PR 描述，回一条评论 | 3 个测试全绿；多选一列电话，回答里也不会有 |

### 每步怎么带（只给 AI 看）

`make-today.mjs` 不短，不要重打一遍，请他从贴给你的这段话里直接复制。凡是要清空库的命令，你只解释，不替他跑。

**第 1 步**
- 该看到的：`问了 17 次，寄出去 56538 字节`。1 次课，加上 8 门课每门问一次老师、一次报名。林老师教三门，就问了三次。
- 请他把 `screen.ts` 里的 `周六` 换成 `周日` 跑一次：3 次。看完改回来。所以周日不慢。
- 提示：① 哪几句长得一样？ ② `...course` 带上了什么？
- 必讲：自己电脑上每次不到一毫秒，看不出慢；数据库在另一台机器上，一次来回几毫秒到几十毫秒，乘上次数才疼。
- 过关前问：备课笔记占了多少？怎么看出来？
- 参考答案：一门约六千多字节，八门五万多，几乎都是它。

**第 2 步**
- 请他自己写：`Teacher` 里 `courses Course[]`；`Course` 里 `teacher Teacher @relation(fields: [teacherId], references: [id])` 和 `signups Signup[]`；`Signup` 里 `course Course @relation(fields: [courseId], references: [id])`。
- 先 `npm run draft -- --name relations`，读：两句 `ADD CONSTRAINT … FOREIGN KEY`，没有新的列，也没有索引。在 `Signup` 里加 `@@index([courseId])`，把刚才那份没跑过的文件夹删掉，重新起草，多了一句 `CREATE INDEX`。然后 `npm run migrate`、`npm run generate`。
- 必讲：原来的表没有外键，说明一直没有人拦着“报了一门不存在的课”。真的老数据里很可能已经有这样的行，这句会失败，要先找出来处理。今天的数据是干净的。
- 过关前问：`onDelete` 不写，删掉林老师会怎样？
- 参考答案：删不掉，她还有课。这一般就是想要的。

**第 3 步**
- 先写测试“一门课和八门课，问的次数一样”：`asked.length = 0`，问一次周日，记下来，再清零，问一次周六，要相等。现在是 3 和 17，红。
- `today.ts` 换成一句 `findMany`，加 `include: { teacher: true, signups: true }`。测试绿，都是 3 次。
- 停在这里看字节：还是 56538。必讲：次数和多少，是两件事，修好一件，另一件不会自己好。
- 过关前问：把循环改成 `Promise.all`，这条测试会绿吗？
- 参考答案：不会。跑一下是 10 次：同一刻问的 `findUnique`，Prisma 会自己并成一句，报名那几句还是一门一句，照样跟着课一起长。

**第 4 步**
- 换成 `select`：`start`、`title`、`seats`、`teacher: { select: { name: true } }`，再加 `_count: { select: { signups: { where: { cancelledAt: null } } } }`。
- `tsc` 会指着 `screen.ts` 里的 `c.signups.length`，换成 `c._count.signups`。
- 该看到的：`问了 2 次，寄出去 793 字节`，英语 4/6。
- 看 SQL：数人那一段在数据库里做了。请他仔细看，里面那个小查询有没有写“只数周六的课”。没有，它把所有没取消的报名都数了一遍，再来对。现在 27 个人没关系，几百万行的时候要拿 `EXPLAIN` 看一眼，也许就该自己写 SQL。
- 过关前问：“满了没有”，能不能就用 `taken >= seats` 来挡报名？
- 参考答案：不能，这是看的时候的数，报的时候可能已经变了。下一个主题讲。

**第 5 步**
- 请他写 `type Card`，五样：`start`、`title`、`teacher`、`taken`、`seats`，`today` 返回 `Promise<Card[]>`，里面 `rows.map(…)` 一格一格写，不用 `...row`。`screen.ts` 也跟着改成 `c.teacher`、`c.taken`。
- 再写一个测试：第一张卡片整个比，`deepEqual`，多一格少一格都红。
- 试一次：`select` 里给老师多加一格 `phone: true`。测试还是绿的，因为后面那一小段没有带上它。再把 `teacher: row.teacher.name` 换成 `teacher: row.teacher`，`tsc` 当场红。看完改回来。
- PR 描述写在聊天里，四句：为什么、改了什么、怎么试的、没动什么。带上前后的次数和字节。
- 收到描述以后，你扮阿拓，只留这一条：“`select` 已经只拿那几格了，后面那段 `map` 是不是多余的？直接返回省五行。”
- 他说得对的：今天多出来的只有名字上的差别，没有漏什么。他没看到的：那样页面就要写 `_count.signups`，查法和页面绑在一起；以后有人为了排序多选了一列电话，就直接寄出去了。
- 你扮阿拓，听到“查法会变，页面不想跟着变”就点头。
- 过关前问：什么时候这五行真的可以省？
- 参考答案：结果只在这个文件里用，不寄到外面去的时候。
- 收尾：今天建的库叫什么，记下来，不想留了由他自己 `dropdb`。

### 跳过小题的答案（只给 AI 看）

1. 不会。表里只有 `teacher_id`，`teacher` 是给代码走的路。
2. 一次，用 `IN` 把编号一起递过去。老师表的每一列都拿，包括电话。
3. `_count: { select: { signups: true } }`，要条件就把 `true` 换成 `{ where: … }`。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`today.ts`：

```ts
import { db } from './db.ts';

export type Card = { start: string; title: string; teacher: string; taken: number; seats: number };

export async function today(day: string): Promise<Card[]> {
  const rows = await db.course.findMany({
    where: { day },
    orderBy: { start: 'asc' },
    select: {
      start: true,
      title: true,
      seats: true,
      teacher: { select: { name: true } },
      _count: { select: { signups: { where: { cancelledAt: null } } } },
    },
  });
  return rows.map((row) => ({
    start: row.start,
    title: row.title,
    teacher: row.teacher.name,
    taken: row._count.signups,
    seats: row.seats,
  }));
}
```

`today.test.ts` 从 `./db.ts` 再引入 `asked`，加上：

```ts
test('一张卡片只有屏幕上要的五样，取消了的不占位子', async () => {
  const [english] = await today('周六');
  assert.deepEqual(english, { start: '09:00', title: '英语', teacher: '林老师', taken: 4, seats: 6 });
});

test('一门课和八门课，问的次数一样', async () => {
  asked.length = 0;
  await today('周日');
  const one = asked.length;
  asked.length = 0;
  await today('周六');
  assert.equal(asked.length, one);
});
```

### 常见错误（只给 AI 看）

- 改了 schema 没有 `generate`，`include` 后面的 `teacher` 一直是红的。
- `include` 里套 `include`，一层层带下去，一个页面把半个库搬来。
- 用 `omit` 去掉电话就算完。今天去掉了一列，明天新加的那列还是会来，寄给外面的要写“只要哪些”。
- 为了少一次查询，硬写一句很长的 SQL。两次和一次，差得不多；两次和十七次，才差得多。
- 测试写成“一定是 2 次”。换个版本，它可能换一种问法，要紧的是不跟着课一起长。

### 讲清楚

1. 面试官问：“用 ORM 的页面很慢，你从哪里查起？”你怎么答？
2. 英文试一句：When do you use `include` and when do you use `select`?

答案要点（只给 AI 看）：

1. 先打开 SQL 日志，数次数，看列名。次数跟着行数长，是循环里在查，换成一次带上；次数不多但是很大，是拿了用不着的列，换成 `select`；都不是，再拿最慢的那一句去 `EXPLAIN`。
2. `include` gives me every column of both tables, so I use it inside the back end when I need the whole record. For a list or an API response I use `select`, so a new column never gets out by accident. Then I still map the result to the shape I promised the client.

### 下一个主题

Prisma：一起成，一起不成。
