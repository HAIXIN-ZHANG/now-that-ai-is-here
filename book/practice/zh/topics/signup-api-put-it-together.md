---
name: 合起来做：报名接口
line: 服务器关了又开，小林的名字还在。
need: 会写 JOIN 和分组，用 Node.js 查过 Postgres，会用 Zod 查请求体
time: 约 75 分钟
out: 一个守着名单的接口，说得出还剩几个位子，也拦得住不该报的
where: signup-api
checked: 2026-12-30
---
## 讲解

车站旁边有个存车棚，很小，只停得下五辆。看车的大爷记性好，还剩几个位子，问他，张口就来。

中午他去吃面，换了个人来看。

你推着车过去，问还有位子吗。新来的说，有，五个。

他身后停着两辆车。

### 脑子和本子

服务器停了再开，就是换了个人来看车。写在变量里的东西，上一个人带走了，新来的从头数起。

把下面这段存成 `shed.mjs`，用 `node shed.mjs` 跑一下。每个来上班的人都有两种报数的办法：凭脑子记，或者翻开桌上的本子数一遍。

```js
const book = [];

function startShift() {
  let inHead = 5;
  return {
    park(bike) {
      book.push(bike);
      inHead -= 1;
    },
    say(when) {
      console.log(when + '：脑子里剩 ' + inHead + '，本子上剩 ' + (5 - book.length));
    },
  };
}

const morning = startShift();
morning.park('红色那辆');
morning.park('带筐那辆');
morning.say('早上');

const noon = startShift();
noon.say('换班');
noon.park('小轮子那辆');
noon.say('又来一辆');
```

打印出来：

```text
早上：脑子里剩 3，本子上剩 3
换班：脑子里剩 5，本子上剩 3
又来一辆：脑子里剩 4，本子上剩 2
```

早上两个数一样，看不出谁靠得住，换过一次班才看得出来。所以这次做完报名，要把服务器停掉再开一回。一直开着，脑子也能对答如流。

不过这里的本子是假的，它也只是个变量，整个程序一停，照样没了。真的本子在 Postgres 那边。你关服务器，它不关。

### 剩几个，不记，现数

有人会在本子封面上再写一行：还剩 3。看着省事，来一辆改一次。

哪天有人推走了车，忘了改封面，封面说 0，里面只有四辆。这时候听谁的？封面上那个数，本来就是从里面数出来的。不写它，就没有两个答案。

### 问得到几个，问不到是谁

本子放在窗口里面，来的人只能问。

“还有位子吗？”“还有三个。”到这儿就够了。要是把本子转过来给人看，谁的车、几点来的，后面排队的也都看见了。报名的名单也是这样，里面是人的名字。网页上谁都打得开，所以来问课程的，只该听见“还剩几个”，名字不跟着出去。自己想看名单，在自己的电脑上，用 `psql` 查。

窗口还是会说漏一点。你报一辆车，大爷说，这辆已经在里面了，你就知道它今天停在这儿。报名也一样，拿小林的名字去报英语，它回“小林已经报过英语了”，猜得中名字的人，就知道小林报了什么。这一版先留着这个口子，所以名单上只用编的名字。真给人用以前，要先有登录，只有本人才听得到这一句。

### 不收，也要说一句为什么

车棚满了，摆摆手，人家以为你让他往里推。

没说清是哪辆车、这辆已经在棚里、棚里满了，是三件事，后面该怎么办也不一样：一个补一句就行，一个不用再排，一个得去找别的地方。接口也一样。状态码是说给程序听的，那句话是说给人听的，两样都要有。

说归说，本子自己也得有规矩。窗口的人一忙，同一辆车写了两行，本子要能不认这第二行。做法你见过，写在表上。

只剩一个位子，两个人同一刻到，低头数的工夫，两边都听见“还有一个”，这件事先放着，第 4 版再管。

## 主题 · 合起来做：报名接口

### 开始前问

1. 服务器停掉再开，写在变量里的名单还在吗？写进 Postgres 的呢？
2. 以前走的是哪条路：自己装的 Postgres，还是 Docker？
3. 还剩几个位子，你打算存一个数，还是每次现数？

### 起始代码

这次用两个文件夹：`signup-db` 里只借连接用的 `pg.sh`，新的文件都放在 `signup-api`。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。还没装过 Postgres 的，先去做“装 Postgres，连上去”，再回来。

已经有 `signup-api` 的，进到里面，运行这两行，装过的再敲一次也没关系：

```bash
npm install express pg zod &&
npm install --save-dev typescript @types/node@24 @types/express @types/pg
```

没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express pg zod &&
npm install --save-dev typescript @types/node@24 @types/express @types/pg
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

再把数据库接进来。在 `signup-api` 里运行下面这句，`signup-db` 要是不在旁边，就把路径换成你放的地方：

```bash
source ../signup-db/pg.sh
```

再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这次会删表重建，不能删到别人的库里去。代码里不写地址，更不写密码，`pg` 会自己去读 `PGHOST`、`PGDATABASE` 这几个环境变量。它们只在这个终端里管用，新开的终端要再 `source` 一次。

走 Docker 那条路的，`pg.sh` 只管容器里的 `psql`，Node.js 在外面，要另外告诉它。先敲 `docker port signup-pg`，箭头右边的端口不是 5432，就把下面的 `PGPORT` 换成它。后面的 `psql -f 文件.sql`，都写成 `psql < 文件.sql`：

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf '数据库的密码（打字时不显示）：'
read -rs PGPASSWORD
export PGPASSWORD
```

当时另起过库名的，上面的 `signup` 也换成那个。今天做完，敲 `unset PGPASSWORD`，或者把终端关掉。

今天的表放进自己的一格，不和库里别的表混在一起：

```bash
psql -c 'CREATE SCHEMA lesson_desk'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_desk` 也跟着换。

用 VS Code 打开 `signup-api`，新建三个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`desk.sql`，课和名单还是报名页上那几个：

```sql
SET search_path TO lesson_desk; -- 后面的都只在这一格里
DROP TABLE IF EXISTS desk_signups, desk_courses;

CREATE TABLE desk_courses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  time text NOT NULL,
  seats integer NOT NULL CHECK (seats > 0)
);

CREATE TABLE desk_signups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL REFERENCES desk_courses (id),
  name text NOT NULL
);

INSERT INTO desk_courses (name, time, seats) VALUES
  ('英语', '周日 10:00', 10),
  ('数学', '周六 14:00', 3),
  ('编程', '周六 10:00', 2);

INSERT INTO desk_signups (course_id, name) VALUES
  (2, '阿明'), (3, '小林'), (3, '小周');
```

`desk.json`，要交的报名，后面试别的，就改这里：

```json
{ "courseId": 1, "name": "小林" }
```

`desk.ts`：

```ts
import express from 'express';
import pg from 'pg';

const db = new pg.Pool({ options: '-c search_path=lesson_desk' });
db.on('error', (error) => console.log('数据库那头断了：' + error.message));

const app = express();
app.use(express.json());

app.get('/api/courses', async (req, res) => {
  const { rows } = await db.query('SELECT id, name, time, seats FROM desk_courses ORDER BY id');
  res.json(rows);
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://127.0.0.1:' + port + '/api/courses');
});
```

还没有 `tsconfig.json` 的，照下面新建一个。已经有的，只把 `include` 那一行换成这里的：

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
  "include": ["desk.ts"]
}
```

先运行 `psql -f desk.sql` 建好表，再在同一个终端里运行 `node --watch desk.ts`，改完存盘，它会自己重开。看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，换个端口开：`PORT=3005 node --watch desk.ts`，下面的地址也跟着换。

再开一个终端，进到同一个文件夹，也 `source` 一次。看课程用 `curl http://127.0.0.1:3000/api/courses`，报名用这一句：

`curl -i -H 'Content-Type: application/json' -d @desk.json http://127.0.0.1:3000/api/signups`

`psql -f desk.sql` 可以再跑，名单会回到开头。不过它是先删表、再重建，所以每次跑以前，先敲 `psql -Atc 'SELECT current_database()'`，看清连的还是练习的那个库。它只删 `lesson_desk` 里的这两张。名字都用编的，不要拿真的名单来试。

`new pg.Pool` 第一次见也没关系，这次当它是以前的 `pg.Client`，只是不用自己接线、挂断。服务器一直开着，线断了，它会再接一条。

### 跳过小题

1. （第 1 步）数学没人报的时候，用 `JOIN` 去数，会少了什么？
2. （第 2 步）怎么证明名单不在服务器的变量里？
3. （第 3 步）代码里查过有没有报过，表上还要不要再写一条规矩？

### 学完能做到

- 让一次报名从请求走到表里，再从表里数出还剩几个。
- 四种不该报的，各给一个状态码和一句人话。
- 说得出名单记在哪里，谁问得到，谁问不到。

### 不讲

登录、取消报名、放到网上、两个人同时抢最后一个位子。

### 依据

[node-postgres：查询](https://node-postgres.com/features/queries)、[node-postgres：连接池](https://node-postgres.com/features/pooling)、[PostgreSQL：约束](https://www.postgresql.org/docs/current/ddl-constraints.html)、[PostgreSQL：INSERT](https://www.postgresql.org/docs/current/sql-insert.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 让 `/api/courses` 说得出还剩几个位子，从名单里现数 | 英语 10、数学 2、编程 0，都是数，不是带引号的文字；回的内容里没有一个人的名字 |
| 2 | 加一条 `POST /api/signups`：用 Zod 查过，再记进表里，回还剩几个；然后把服务器停掉再开 | 小林报英语，是 201，还剩 9；重开以后再看，还是 9 |
| 3 | 拦住四种：没填全、没有这门课、报过了、满了；同一个人报同一门，表上也不许有第二行 | 状态码是 400、404、409、409，四句话都不一样；位子一个没少 |
| 4 | 跑 `npx tsc`，照单子从头试一遍，写下它还做不到什么 | `npx tsc` 什么都不说；七条都有结果；写出两件它还做不到的事 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：这里没有新写法，全是写过的。先请他说：课在一张表，名单在另一张表，“还剩几个”要从哪儿来？说完再写。
- 必讲：没人报的课也要在，所以课写在 `LEFT JOIN` 前面；数的是 `s.id`，不是 `*`，不然没人报的也会数成 1。
- 提示：① 先在 `psql` 里写通，再搬进 `desk.ts`。记得先 `SET search_path TO lesson_desk;`。 ② `c.seats - count(s.id)`，按 `c.id` 分组。 ③ 回来的是 `"10"`，带引号？`count` 数出来的是很大的那种整数，`pg` 怕装不下，给的是文字。写成 `count(s.id)::int`。
- 名单不送出去：`SELECT` 里不要出现 `s.name`。
- 过关前问：为什么不在课程表里加一列 `left`，每报一个减 1？
- 参考答案：那就有两个地方在说同一件事，改了一处忘了另一处，就对不上了。从名单里数，只有一个答案。

**第 2 步**
- 先讲：先说顺序，再写：查内容，找到课，记进去，回话。
- 必讲：进数据库的值都走 `$1`、`$2`，不拼进 SQL。用 `safeParse` 查过的那一份，不用 `req.body`。
- 提示：① `z.object({ courseId: z.int(), name: z.string().trim().min(1) })`。 ② 第 1 步那句查询，后面接 `HAVING c.id = $1`，就能查一门课还剩几个。分过组以后挑，用 `HAVING`。 ③ 记完了，还剩的是 `left - 1`；201 和它一起回。
- 停掉再开：在服务器那个终端按 Ctrl 加 C，再运行一次。只存盘让 `--watch` 重开，也算一次。Postgres 不要停，这一步试的是服务器。
- 过关前问：这时候要是把 `psql -f desk.sql` 又跑了一遍，小林还在吗？
- 参考答案：不在。那是把本子撕了重写，不是换班。以后真有人用了，改表不能靠扔掉重建。

**第 3 步**
- 先讲：先写四种情况、四个状态码、四句话，再写代码。400 是交来的东西不对，404 是没有这门课，409 是东西没错，可是和现在的名单冲突。
- 必讲：规矩写两处。代码里先查，是为了说得出人话；表上的 `UNIQUE (course_id, name)`，是为了不管谁写、怎么写，都不会有第二行。
- 提示：① Zod 里可以直接写那句话：`z.string('名字还没填').trim().min(1, '名字还没填')`，取第一句用 `checked.error.issues[0].message`。 ② `UNIQUE` 加进 `desk.sql`，再跑一次那个文件。 ③ 插入的后面写 `ON CONFLICT (course_id, name) DO NOTHING RETURNING id`，一行都没回来，就是表替你拦住了，也回“报过了”。
- 说 `there is no unique or exclusion constraint matching`，是表上那条规矩还没加上。
- 先查报没报过，再查满没满。小林已经报了编程，编程也满了，他再来一次，该听到的是“报过了”。
- 过关前问：两个都叫小林的人来报，会怎样？
- 参考答案：第二个会被当成报过了。名字不是认人的好办法，真的要用，得换成邮箱这类东西，或者先登录。这一版先这样，写进“还做不到”里。

**第 4 步**
- 先讲：只写真的试过的结果，没试的写“没试”。
- 请他先看一眼连的是哪个库，再跑一次 `psql -f desk.sql` 回到开头，再一条条试：
  1. 看课程：三门都在，一个人名也没有。
  2. 名字交三个空格。
  3. 把 `courseId` 整个拿掉。
  4. 报 9 号课。
  5. 小林再报一次编程，她报过，编程也满了。
  6. 阿雅报编程。
  7. 小林报英语，停掉服务器，再开，看还剩几个。
- 提示：① 第 1 条看 `curl` 回来的整段字，不只看浏览器。 ② 第 7 条是 9。 ③ 想看名单，用 `psql -c 'SELECT * FROM lesson_desk.desk_signups'`。
- 必讲：它只听 `127.0.0.1`，只有这台电脑自己连得上。别人要能用，得放到网上，那是第 3 版的事，要另外花钱。
- 必讲：看课程的那个接口不送名字，报名的这个会漏一点。第 5 条回的“小林已经报过编程了”，谁拿这个名字来试都听得到。这一版不改，写进“还做不到”里。
- 过关前问：老师说，把名单也放到网页上，大家好互相认识。你怎么回？
- 参考答案：名单里是人的名字，网页谁都打得开，放上去就收不回来。老师自己要看，先在这台电脑上查；要在网页上看，得先有登录，认得出来的人是老师。

### 跳过小题的答案（只给 AI 看）

1. 那门课整个不见了，要用 `LEFT JOIN`。
2. 停掉服务器再开，再问一次，还在。
3. 要。先查再写，中间有空隙，连点两下就可能都写进去。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`desk.sql` 里多一行，写在名单那张表的最后：`UNIQUE (course_id, name)`，前一行末尾加逗号。`desk.ts`，开门那几行没有变：

```ts
import express from 'express';
import pg from 'pg';
import * as z from 'zod';

const db = new pg.Pool({ options: '-c search_path=lesson_desk' });
db.on('error', (error) => console.log('数据库那头断了：' + error.message));

const Signup = z.object({
  courseId: z.int('选一门课'),
  name: z.string('名字还没填').trim().min(1, '名字还没填').max(40, '名字太长了'),
}, '没收到报名的内容');

const coursesWithLeft = `
  SELECT c.id, c.name, c.time, c.seats - count(s.id)::int AS left
  FROM desk_courses AS c
  LEFT JOIN desk_signups AS s ON s.course_id = c.id
  GROUP BY c.id`;

const app = express();
app.use(express.json());

app.get('/api/courses', async (req, res) => {
  const { rows } = await db.query(coursesWithLeft + ' ORDER BY c.id');
  res.json(rows);
});

app.post('/api/signups', async (req, res) => {
  const checked = Signup.safeParse(req.body);
  if (!checked.success) {
    res.status(400).json({ error: checked.error.issues[0].message });
    return;
  }
  const { courseId, name } = checked.data;

  const found = await db.query(coursesWithLeft + ' HAVING c.id = $1', [courseId]);
  const course = found.rows[0];
  if (!course) {
    res.status(404).json({ error: '没有这门课' });
    return;
  }

  const twice = name + '已经报过' + course.name + '了';
  const same = await db.query('SELECT id FROM desk_signups WHERE course_id = $1 AND name = $2', [courseId, name]);
  if (same.rows.length > 0) {
    res.status(409).json({ error: twice });
    return;
  }
  if (course.left <= 0) {
    res.status(409).json({ error: course.name + '满了，看看别的课' });
    return;
  }

  const added = await db.query(
    'INSERT INTO desk_signups (course_id, name) VALUES ($1, $2) ON CONFLICT (course_id, name) DO NOTHING RETURNING id',
    [courseId, name],
  );
  if (added.rows.length === 0) {
    res.status(409).json({ error: twice });
    return;
  }
  res.status(201).json({ course: course.name, left: course.left - 1 });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://127.0.0.1:' + port + '/api/courses');
});
```

### 常见错误（只给 AI 看）

- 说 `ECONNREFUSED`，或者找不到库：这个终端没有 `source` 过，或者 Postgres 没开。
- 说 `relation "desk_courses" does not exist`：`desk.sql` 没跑，或者那一格换过名字，代码里没跟着换。
- `npx tsc` 说找不到 `pg` 的类型说明：`@types/pg` 没装上。
- 以为有了 TypeScript，`rows` 里是什么就有人查了。`pg` 给的行是 `any`，拼错列名，它一句也不说，要自己跑一遍看。
- 看见 500 就在外面包一层 `try`，把报错吞掉。先看服务器那个终端里写了什么。

### 讲清楚

1. 用一分钟说：小林点了报名，她的名字怎么走到本子上，路上有几个人拦她。
2. 英文试一句：How do you know the list survives a restart?

答案要点（只给 AI 看）：

1. 请求先过 Zod，再找课，再看报没报过、满没满，最后写进表里，表上的唯一约束再守一道。说得出哪道是给人看的话，哪道是保证。
2. The API keeps nothing in memory. Every sign-up is a row in Postgres, so I stopped the server, started it again, and got the same number of seats.

### 下一个主题

名单有人守着了，页面还是老样子。接下来换个写法，把页面重新做一遍。
