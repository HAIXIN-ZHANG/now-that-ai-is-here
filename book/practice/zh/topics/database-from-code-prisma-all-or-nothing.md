---
name: Prisma：一起成，一起不成
line: 换课没有换成，原来那门课却多出来一个位子。
need: 用 Prisma 改过数据，知道事务是什么
time: 约 75 分钟
out: 换课要么全成要么全不动，几个人一起点也不出错，还会自己写一句 SQL
where: signup-api
checked: 2026-12-31
---
## 讲解

超市收银台旁边有一张台子，三十个积分换一只杯子。

姑姑有五十分。台子后面的人在机器上敲了几下，积分扣好了，转身去拿杯子，架子是空的。最后一只刚刚被前面的人拿走。

他说，哎呀，不好意思。机器上写着，还剩二十分。

### 捆在一起

扣分和拿杯子是两句 SQL。要它们一起算数，在 Prisma 里是这样捆的：

```ts
await db.$transaction(async (tx) => {
  await tx.member.update({ where: { id }, data: { points: { decrement: 30 } } });
  const cup = await tx.gift.updateMany({
    where: { id: giftId, left: { gt: 0 } },
    data: { left: { decrement: 1 } },
  });
  if (cup.count === 0) throw new Error('杯子没了');
});
```

跑一遍，杯子没了，姑姑还是五十分。

花括号里用的是 `tx`，不是 `db`。`tx` 是这一捆自己的那条线，`db` 是外面的。里面有一句顺手写成了 `db.member.update`，那一句就不在捆里，后面退回去，它不跟着退。`tsc` 看不出来，两个长得一模一样。

### return 不会退回

把上面那行 `throw` 换成 `return '杯子没了'`，读起来更客气。再跑一遍，回答是对的，积分剩二十。

这一捆算成功还是失败，它只看一件事：里面有没有抛出错误。好好地 `return` 出来，它就当你办完了，提交。所以中途反悔，一定要 `throw`，到外面再接住，换成要给人看的那句话。

还有一种更短的写法，把几句放进一个数组：

```ts
await db.$transaction([takePoints, takeCup]);
```

哪一句报错，全都退回。可是“杯子没了”不是报错，只是一行也没改到，它回来说 `{ count: 0 }`，然后照样提交，积分还是没了。要看了前一句的结果才决定下一句的，用上面那种。

### 看和改，写在同一句

也有人会先查一查还有没有杯子，有，再减一。捆进事务里也不管用：两个台子同时查，都看见还剩一只，都往下走。

上面的 `updateMany` 把“还有没有”写进了 `where`。数据库改这一行的时候才去看，后到的那个要等前一个收尾，等到了再比一次，已经是 0，就一行也没改到。

改一行为什么用 `updateMany`？`update` 找不到那一行会抛 `P2025`；`updateMany` 只告诉你改了几行，拿这个数去判断，正好。

### 互相等着的两个人

姑姑拿着杯子等人扣分，隔壁台子扣了分等着拿杯子，两个人手里各攥着对方要的那一样。谁也动不了。

数据库过一秒左右会发现，挑一个让他作罢。在 Prisma 里收到的是 `P2034`，后面那句话说得很清楚：`Please retry your transaction`。作罢的那一个，什么都没有留下，从头再来一次就是了，来个两三次还不行，再告诉人家稍后再试。

少撞上也有办法：大家都按同样的次序来，先动编号小的。都先扣分、再拿杯子，就不会有人攥着杯子等。

有些规矩一句 `where` 写不下，比如“这一家人加起来不超过四只”。可以在 `$transaction` 后面写 `{ isolationLevel: 'Serializable' }`，请数据库盯着，结果要像一个一个排队办的一样。它发现不像，也是给 `P2034`，所以这样写就一定要配上重来。

### 快进快出

一捆默认只给五秒，过了就是 `P2028`，全部退回。五秒对数据库是很长的时间，要是不够，多半是在里面做了别的事：发邮件、问别人家的接口、等人点确认。

那些都拿到外面去。一来别人在等你手里那一行，二来邮件寄出去，是退不回来的。

### 什么时候自己写 SQL

记一条、改一条、带上几张表，Prisma 的写法够用。要排名、要跟上个月比、要一段一段算的，直接写 SQL 更清楚：

```ts
const rows = await db.$queryRaw<{ name: string; people: bigint }[]>`
  SELECT name, count(*) AS people FROM swaps WHERE month = ${month} GROUP BY name`;
```

反引号里的 `${month}` 走的是参数，不是拼进去的，放心写。另有一个 `$queryRawUnsafe`，收的是一整段字，自己拼的那种，名字已经把话说明白了。

有两件事和平时不一样。尖括号里的类型是你说的，它不查，写错了也不红。还有，Postgres 数出来的数到了这边是 `bigint`，印出来是 `4n`，拿去 `JSON.stringify` 会停在 `Do not know how to serialize a BigInt`。数不会大到哪儿去的，在 SQL 里写 `count(*)::int` 就好。

姑姑后来还是换到了一只杯子，是另一个颜色的。那二十分留在机器里，到年底清零，换了两只塑料袋。

## 主题 · Prisma：一起成，一起不成

### 开始前问

1. `BEGIN`、`COMMIT`、`ROLLBACK` 是做什么的？说不上来，先看 SQL 那一组的“事务”。
2. 前面两个 Prisma 的主题做过吗？没做过也能做，表和迁移都是现成的。

### 起始代码

报名学校多了一个“换课”的按钮。人和课都是编的。今天的票：

```text
SIGN-67  换课以后，位子数不对
前台：小何想从周六钢琴换到周日英语，英语满了，没换成。可是钢琴多出来一个位子，被别人报走了，现在坐不下。
前台：上周还有一次，两个人同时换进了最后一个位子。
小禾：查了一下，剩下的位子加上名单里的人，有好几门课对不上总数。
前台：顺便，能不能给我一张表，周六哪门课人最多，排个名次？
```

做到算完：换得成就都动，换不成就都不动；几个人一起点，位子不多也不少；那张排名能直接变成 JSON 给页面。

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

版本写死在命令里，是因为不写就会装到 Prisma 8。8 在 2026 年 12 月出来，`$transaction` 换成了 `db.transaction`，`P2034` 这类编号也没有了，和这一页对不上；7 还会维护到 2028 年 6 月。装好后敲 `npm ls prisma @prisma/client @prisma/adapter-pg`，三个要一样。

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

然后建一个今天专用的库：`createdb prisma_move`。测试每跑一次都会把里面的课和名单清空重放，所以它要有自己的一个，不和 `signup` 放在一起。说 `already exists`，又不是上次做这个主题建的，就换个名字，建好以后敲 `export MOVE_DB=新名字`。

Prisma 平时会去问有没有新版本，顺便寄一点不记名的使用情况。不想要，敲 `export CHECKPOINT_DISABLE=1`。

在 `signup-api` 里新建 `make-move.mjs`，把下面这段原样存进去：

```js
// 造出这个主题要用的几个文件，都放进 prisma-move 文件夹。人和课都是编的。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

function stop(why) {
  console.error(why + '\n什么都没动。');
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop('要 Node.js 22.18 以上，现在是 ' + process.version);
if (!existsSync('package.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'signup-api') stop('请在 signup-api 里运行');
if (existsSync('prisma-move')) stop('这里已经有一个 prisma-move 文件夹');
const put = (name, text) => {
  mkdirSync(dirname('prisma-move/' + name), { recursive: true });
  writeFileSync('prisma-move/' + name, text);
};

put('package.json', `{
  "name": "prisma-move",
  "private": true,
  "type": "module",
  "scripts": {
    "generate": "prisma generate",
    "deploy": "prisma migrate deploy",
    "seed": "node seed.ts",
    "books": "node books.ts",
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
  const database = process.env.MOVE_DB ?? 'prisma_move';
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

model Course {
  id      Int      @id @default(autoincrement())
  day     String
  title   String
  seats   Int
  left    Int
  signups Signup[]

  @@map("course")
}

model Signup {
  id       Int    @id @default(autoincrement())
  student  String
  courseId Int    @map("course_id")
  course   Course @relation(fields: [courseId], references: [id])

  @@index([courseId])
  @@map("signup")
}
`);

put('prisma/migrations/migration_lock.toml', `provider = "postgresql"
`);

put('prisma/migrations/20261205090000_first_tables/migration.sql', `-- CreateTable
CREATE TABLE "course" (
    "id" SERIAL NOT NULL,
    "day" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "seats" INTEGER NOT NULL,
    "left" INTEGER NOT NULL,

    CONSTRAINT "course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "signup" (
    "id" SERIAL NOT NULL,
    "student" TEXT NOT NULL,
    "course_id" INTEGER NOT NULL,

    CONSTRAINT "signup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "signup_course_id_idx" ON "signup"("course_id");

-- AddForeignKey
ALTER TABLE "signup" ADD CONSTRAINT "signup_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
`);

put('db.ts', `import { PrismaPg } from '@prisma/adapter-pg';
import { dbUrl } from './db-url.ts';
import { PrismaClient } from './generated/prisma/client.ts';

export const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: dbUrl() }),
  log: process.env.SQL ? ['query'] : [],
});
`);

put('books.ts', `import { pathToFileURL } from 'node:url';
import { db } from './db.ts';

// 从头放一遍。people 是每门课有几个人，给几个数就有几门课，每门 6 个位子
export async function reset(...people: number[]) {
  await db.signup.deleteMany();
  await db.course.deleteMany();
  const ids: number[] = [];
  for (const [i, n] of people.entries()) {
    const course = await db.course.create({
      data: {
        day: i % 2 ? '周日' : '周六',
        title: ['钢琴', '英语', '画画', '象棋'][i % 4]!,
        seats: 6,
        left: 6 - n,
        signups: { create: Array.from({ length: n }, (_, k) => ({ student: '学生' + (i + 1) + '-' + (k + 1) })) },
      },
    });
    ids.push(course.id);
  }
  return ids;
}

// 对账：剩下的位子，加上名单里的人，应该正好是总数
export async function wrong() {
  const courses = await db.course.findMany({ orderBy: { id: 'asc' }, include: { _count: { select: { signups: true } } } });
  return courses
    .filter((c) => c.left + c._count.signups !== c.seats)
    .map((c) => c.day + c.title + '：' + c.seats + ' 个位子，名单里 ' + c._count.signups + ' 人，却写着还剩 ' + c.left);
}

export const firstOf = (courseId: number) => db.signup.findFirstOrThrow({ where: { courseId }, orderBy: { id: 'asc' } });

if (import.meta.url === pathToFileURL(process.argv[1]!).href) {
  const bad = await wrong();
  console.log(bad.length ? bad.join('\\n') : '账是平的');
  await db.$disconnect();
}
`);

put('seed.ts', `import { reset } from './books.ts';
import { db } from './db.ts';

await reset(4, 6, 2);
console.log('放好了：3 门课');
await db.$disconnect();
`);

put('move.ts', `import { db } from './db.ts';

// 把一个人从现在的课，换到另一门课
export async function move(signupId: number, toId: number) {
  const signup = await db.signup.findUniqueOrThrow({ where: { id: signupId } });
  const to = await db.course.findUniqueOrThrow({ where: { id: toId } });
  await db.course.update({ where: { id: signup.courseId }, data: { left: { increment: 1 } } });
  if (to.left === 0) return '满了';
  await db.course.update({ where: { id: toId }, data: { left: to.left - 1 } });
  await db.signup.update({ where: { id: signupId }, data: { courseId: toId } });
  return '换好了';
}
`);

put('move.test.ts', `import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { firstOf, reset, wrong } from './books.ts';
import { db } from './db.ts';
import { move } from './move.ts';

after(() => db.$disconnect());

test('有位子，就换过去', async () => {
  const [piano, english] = await reset(4, 5);
  const signup = await firstOf(piano!);
  assert.equal(await move(signup.id, english!), '换好了');
  assert.deepEqual(await wrong(), []);
});
`);

console.log('好了，进去看看：cd prisma-move');
```

运行 `node make-move.mjs`。它只新建一个 `prisma-move` 文件夹，别的都不碰；说“什么都没动”，就照它前面那句话做。然后敲 `cd prisma-move`，依次跑这三句：

```text
npm run deploy      照着已经有的迁移，把表建好
npm run generate    照着 schema 生成代码
npm run seed        放进 3 门课，每门 6 个位子
```

后面要用的：

```text
npm run books       对账：剩下的位子，加上名单里的人，是不是等于总数
npm test            先查类型，再跑测试，现在 1 个是绿的
SQL=1 npm test      再把寄出去的 SQL 也印出来
```

`books.ts` 里有四样现成的给测试用：`reset(4, 6)` 从头放两门课，一门 4 个人，一门 6 个人，返回两门课的编号；`firstOf(课的编号)` 拿名单里的第一个人；`wrong()` 返回对不上账的课，没有就是空的。最后一样是 `npm run books` 自己。

### 跳过小题

1. （第 2 步）在 `$transaction` 里 `return '满了'`，前面改过的会退回吗？
2. （第 3 步）先查还剩几个，再减一，放进事务里，两个人同时来还会出错吗？
3. （第 5 步）`$queryRaw` 数出来的人数，为什么不能直接 `JSON.stringify`？

### 学完能做到

- 用 `$transaction` 把几句捆起来，知道什么会让它退回，什么不会。
- 用带条件的 `updateMany` 抢位子，碰上 `P2034` 会重来。
- 该写 SQL 的时候用 `$queryRaw` 写，数字也收得好。

### 不讲

事务和锁的原理（SQL 那一组讲过）、断线重试时怎么不重复报名（“合起来做：最后一个位子”讲过）、TypedSQL、两个数据库之间的事务。

### 依据

[Prisma 7：事务](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions)、[Prisma 7：自己写 SQL](https://www.prisma.io/docs/orm/v7/prisma-client/using-raw-sql/raw-queries)、[Prisma 7：错误编号](https://www.prisma.io/docs/orm/v7/reference/error-reference)、[Postgres：锁和死锁](https://www.postgresql.org/docs/18/explicit-locking.html)、[Postgres：隔离级别](https://www.postgresql.org/docs/18/transaction-iso.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 读 `move.ts`，写一个测试：换去满了的课，账要是平的 | 测试红，说得出停在哪两句中间 |
| 2 | 捆进 `$transaction`，先用 `return`，再换成 `throw` | 第一种还是红，第二种绿，说得出差在哪儿 |
| 3 | 再写两个测试：五个人抢最后一个位子，一个人连点两下；把看和改写进同一句 | 两个都从红变绿，连跑三遍都绿 |
| 4 | 再写一个：两个人对着换。加上重来，再把次序排好 | 先看见 `P2034`；重来以后绿，但是要好几秒；排好次序以后很快 |
| 5 | 用 `$queryRaw` 写那张排名；写 PR 描述，回一条评论 | 6 个测试全绿，排名能变成 JSON |

### 每步怎么带（只给 AI 看）

`make-move.mjs` 不短，不要重打一遍，请他从贴给你的这段话里直接复制。测试会清空 `prisma_move` 里的课和名单，跑之前确认连的是今天建的那个库。

**第 1 步**
- 先请他说，换课一共改了几处：旧课加一，新课减一，名单里换编号。
- 测试：`reset(4, 6)`，拿钢琴的第一个人，`move` 去英语，回答是“满了”，`wrong()` 是空的。红，写着钢琴 6 个位子，名单里 4 人，却写着还剩 3。
- 提示：① 走到 `return '满了'` 的时候，哪一句已经跑完了？ ② 把那个 `if` 往上挪一行，不就好了吗？
- 必讲：挪一行，这个测试确实就绿了，而且值得挪。可是中间断线、程序被关掉，还是会停在两句之间。
- 过关前问：为什么对账，而不是去看每一步有没有报错？
- 参考答案：停在中间的时候一个错都没有。数字之间本来该有的关系，才看得出来。

**第 2 步**
- 请他把整段放进 `db.$transaction(async (tx) => { … })`，里面的 `db` 全换成 `tx`，`return '满了'` 先留着。还是红。
- 停下来问他为什么，再改成 `throw new Stop('满了')`，`class Stop extends Error {}`，在外面接住，返回那句话；不是 `Stop` 的照样往外抛。
- 试一次：把旧课加一那句里的 `tx` 写回 `db`。`tsc` 不说话，测试红。看完改回来。
- 过关前问：里面调用了别的文件里的函数，那个函数自己用的是 `db`，会怎样？
- 参考答案：那几句不在捆里。要把 `tx` 传进去，类型写 `Prisma.TransactionClient`。

**第 3 步**
- 五个人那个测试要多跑几轮，例子里是二十轮，一轮常常碰不上。红的样子是换好了的不止一个，或者账对不上。
- 名单也要抢：`tx.signup.updateMany({ where: { id, courseId: 原来的课 }, data: { courseId: 新的课 } })`，`count` 是 0，就是刚刚换过了。再加一句：本来就在那门课，直接说。
- 位子：`where: { id: toId, left: { gt: 0 } }`，`data: { left: { decrement: 1 } }`，`count` 是 0，就是满了。前面那句 `findUniqueOrThrow` 查新课的，可以拿掉了。
- 必讲：`left: to.left - 1` 是拿刚才看见的数去算，`decrement` 是请数据库拿现在的数去算。
- 过关前问：表里要是没有 `left` 这一列，只能数名单，怎么办？
- 参考答案：先把那门课锁住再数，或者用 `Serializable` 加上重来。留着 `left` 比较省事，代价是要一直对得上账。

**第 4 步**
- 测试：甲从钢琴换去英语，乙从英语换去钢琴，同时来，五轮。红，`P2034`，`write conflict or a deadlock`。
- 请他画出来：甲先改钢琴，等英语；乙先改英语，等钢琴。
- 先加重来：外面一个循环，最多三次，只有 `P2034` 才重来，别的照样抛。绿了，看时间，五秒多：每撞一次，数据库要等一秒才发现。
- 再排次序：两门课里，总是先改编号小的那门。时间掉到零点几秒。重来还留着，往后别处的代码也可能跟它撞。
- 必讲：能重来，是因为捆里只有数据库的活，退得干干净净。要是里面寄了信，重来一次就寄两封。
- 过关前问：那“换好了”的邮件，放在哪一行后面？
- 参考答案：`$transaction` 走完以后。它要是没寄成，课也已经换好了，再补寄就是。

**第 5 步**
- 请他自己写 SQL：课名、人数、名次，只看一天，没有人的课也要在。写不出来，先不管名次。
- 第一次先不写 `::int`，跑一下 `JSON.stringify`，看它停在 `Do not know how to serialize a BigInt`，再改。
- 再请他往 `day` 里传 `x' OR '1'='1`，回来是空的。问他换成 `$queryRawUnsafe` 加拼接会怎样：三门课全出来。只讲，不用留在代码里。
- PR 描述写在聊天里，四句：为什么、改了什么、怎么试的、没动什么。要写到线上已经对不上的那几门课还没有改，得另外查。
- 收到描述以后，你扮阿拓，只留这一条：“直接把隔离级别开成 `Serializable`，`where` 里那些条件就都不用写了，代码短一半。为什么不这么做？”
- 他说得对的：确实能挡住抢位子，规矩复杂的时候就该用它。他没看到的：撞上的人会多，每一个都要重来；而且它挡不住意思上的错，连点两下，第二次成了从英语换到英语，还是得自己说清楚。
- 你扮阿拓，听到“一句条件写得下，就先用条件”就点头。
- 过关前问：已经对不上的那几门课，怎么改？
- 参考答案：先用 `wrong()` 那样的查询列出来，请前台认一认哪边是对的，再写一句 `UPDATE`，在事务里跑，看了行数再提交。不要一上来就按名单重算。
- 收尾：今天建的库叫什么，记下来，不想留了由他自己 `dropdb`。

### 跳过小题的答案（只给 AI 看）

1. 不会。没有抛错，它就当办完了，提交。
2. 还会。默认的隔离级别下，两个人都可能查到还剩一个。要把条件写进改的那一句。
3. Postgres 的 `count` 到 JavaScript 里是 `bigint`，`JSON.stringify` 不认。在 SQL 里写 `::int`。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`move.ts`：

```ts
import { db } from './db.ts';
import { Prisma } from './generated/prisma/client.ts';

class Stop extends Error {}

export async function move(signupId: number, toId: number) {
  for (let left = 3; ; left--) {
    try {
      await db.$transaction((tx) => moveIn(tx, signupId, toId));
      return '换好了';
    } catch (error) {
      if (error instanceof Stop) return error.message;
      // P2034：和别人撞上了，这一次全退了，可以从头再来
      const clash = error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034';
      if (!clash || left === 1) throw error;
    }
  }
}

async function moveIn(tx: Prisma.TransactionClient, signupId: number, toId: number) {
  const { courseId: fromId } = await tx.signup.findUniqueOrThrow({ where: { id: signupId } });
  if (fromId === toId) throw new Stop('已经在这门课了');
  const mine = await tx.signup.updateMany({ where: { id: signupId, courseId: fromId }, data: { courseId: toId } });
  if (mine.count === 0) throw new Stop('刚刚换过了');

  const giveBack = () => tx.course.update({ where: { id: fromId }, data: { left: { increment: 1 } } });
  const takeSeat = async () => {
    const seat = await tx.course.updateMany({ where: { id: toId, left: { gt: 0 } }, data: { left: { decrement: 1 } } });
    if (seat.count === 0) throw new Stop('满了');
  };
  // 大家都从编号小的那门课开始改，就不会互相等
  if (fromId < toId) {
    await giveBack();
    await takeSeat();
  } else {
    await takeSeat();
    await giveBack();
  }
}
```

`report.ts`：

```ts
import { db } from './db.ts';

export type Row = { title: string; people: number; place: number };

export function busiest(day: string) {
  return db.$queryRaw<Row[]>`
    SELECT c.title,
           count(s.id)::int AS people,
           rank() OVER (ORDER BY count(s.id) DESC)::int AS place
    FROM course c LEFT JOIN signup s ON s.course_id = c.id
    WHERE c.day = ${day}
    GROUP BY c.id
    ORDER BY place, c.title`;
}
```

`move.test.ts` 再引入 `busiest`，加上：

```ts
test('满了就不换，哪边的账都不动', async () => {
  const [piano, english] = await reset(4, 6);
  const signup = await firstOf(piano!);
  assert.equal(await move(signup.id, english!), '满了');
  assert.deepEqual(await wrong(), []);
});

test('五个人一起抢最后一个位子，只有一个换得过去', async () => {
  for (let round = 0; round < 20; round++) {
    const [piano, english] = await reset(5, 5);
    const signups = await db.signup.findMany({ where: { courseId: piano! } });
    const answers = await Promise.all(signups.map((s) => move(s.id, english!)));
    assert.deepEqual([answers.filter((a) => a === '换好了').length, await wrong()], [1, []]);
  }
});

test('同一个人连点两下，只换一次', async () => {
  const [piano, english] = await reset(4, 2);
  const signup = await firstOf(piano!);
  await Promise.all([move(signup.id, english!), move(signup.id, english!)]);
  assert.deepEqual(await wrong(), []);
});

test('两个人对着换，也都换得成', async () => {
  for (let round = 0; round < 5; round++) {
    const [piano, english] = await reset(5, 5);
    const [a, b] = [await firstOf(piano!), await firstOf(english!)];
    assert.deepEqual(await Promise.all([move(a.id, english!), move(b.id, piano!)]), ['换好了', '换好了']);
  }
  assert.deepEqual(await wrong(), []);
});

test('周六哪门课人最多', async () => {
  await reset(4, 6, 2);
  const rows = [{ title: '钢琴', people: 4, place: 1 }, { title: '画画', people: 2, place: 2 }];
  assert.equal(JSON.stringify(await busiest('周六')), JSON.stringify(rows));
});
```

### 常见错误（只给 AI 看）

- 在捆里 `try` 住数据库的错误，然后接着往下写。Postgres 那边这一捆已经作废了，后面每一句都会失败。
- 重来的时候不看编号，什么错都来三次。“没有这个人”，来十次还是没有。
- 把 `timeout` 调到一分钟。先看看里面是不是在等别人家的接口。
- 只跑一轮就说抢位子没问题。
- `$queryRaw` 后面的字，先用加号拼好再传进去。一定要直接写在反引号里。

### 讲清楚

1. 面试官问：“两个用户同时买最后一件，你的代码怎么保证只卖一件？”你怎么答？
2. 英文试一句：What makes an interactive transaction in Prisma roll back?

答案要点（只给 AI 看）：

1. 不先查再改，把“还有货”写进更新那一句的条件，看改到了几行，0 就是卖完了；扣库存和写订单放在同一个事务里，条件不成立就抛错，一起退回。用很多个同时来的请求测过，还要对账。
2. It rolls back when the callback throws, or when it runs past the timeout, which is five seconds by default. A plain `return` commits, so if I change my mind halfway I have to throw. And every query inside has to use `tx`, not the global client.

### 下一个主题

准备测试数据：测试每次都从头放一遍，放什么、放在哪儿才稳？
