---
name: 连接池
line: 数据库说，人太多了，一百个以后的请回吧。
need: 用 Node.js 查过 Postgres，写过 Express
time: 约 50 分钟
out: 一个人再多也不乱开连接的后端
where: signup-api
checked: 2026-12-30
---
## 讲解

超市里有十个收银台。要是每来一位客人，就现装一个收银台，拉电线，装机器，请一位收银员，结完账再拆掉，会怎样？

人少的时候，只是慢。到了周末下午，店里先没地方了。

真的超市当然不这样。台子就那么几个，一直开着，客人排队，上一位走了下一位来。

### 拉一条线，比问一句话贵

程序连一次 Postgres，要打招呼、报名字、对密码，那边还要专门起一个进程来接待。全做完了，才轮到你问那一句。

问的那句，常常不到一毫秒就答完了。然后挂断，下一位来，从打招呼重新开始。

我在自己电脑上量过：同样一句很快的查询，同时来 20 个人，来十轮。每次现连现挂，152 毫秒；用一直开着的几条线，54 毫秒。两边都在同一台电脑上，数据库要是在别处，差得更多。

### 一百个，满了

慢还是小事。Postgres 能同时接待的有上限，叫 `max_connections`，默认一般是 100。

还是上面那个办法，换一句慢一点的，要 50 毫秒，同时来 150 个人。结果是三分之一的人看到 500，日志里写着：

```text
sorry, too many clients already
```

它倒是很客气。可是这时候，连你自己想用 `psql` 上去看一眼，可能都挤不进去。

### 池子：几条线，轮着用

连接池就是那几个收银台。开着几条线，谁要用，借一条，用完还回来，线不挂断。都借出去了，后来的就排队。

```js not-run
import pg from 'pg';

const pool = new pg.Pool({ max: 10, connectionTimeoutMillis: 3000 });

export async function findBook(id) {
  const { rows } = await pool.query('SELECT title FROM books WHERE id = $1', [id]);
  return rows[0];
}
```

`pool.query` 一口气做了三件事：借一条，问，还回去。平时用它就够了。

池子整个程序只开一个，写在最外面。有人把 `new pg.Pool()` 写进了路由里，每来一个人就开一个池子，那还不如原来。

`max` 是最多几条，不写就是 10。`connectionTimeoutMillis` 是排队最多等多久，不写就一直等下去，页面转圈转到天亮。写上一个数，等不到就直说。

### 池子不是越大越好

那就开 500 条，大家都不用排队？

数据库那头，同时能干活的，说到底是那几个 CPU 和一块硬盘。放进来 500 句一起查，每一句都慢。让 490 句在外面排着，里面的 10 句很快做完，大家反而更早拿到。

当然太小也不行。我把同一个慢查询换成池子，还是 150 个人，十轮：

| | 出错的 | 总共 |
|---|---|---|
| 每次现连 | 1500 里 500 个 | 1.1 秒 |
| 池子 10 条 | 0 | 8.3 秒 |
| 池子 50 条 | 0 | 1.8 秒 |

现连的那行最快，因为三分之一的人一进门就被赶走了。10 条的没有人被赶走，可是都排了很久的队。

这个练习里的慢，是假装的，光等，不费力气，所以 50 条很合适。真的查询会抢 CPU，多了未必快。从 10 条开始，量一量，再改。

还要会算一笔账：后端开了 4 份，每份的池子是 30 条，加起来 120 条，超过 100 了。单看哪一份，都没有写错。

### 借了，要还

有一种情况不能用 `pool.query`：事务。`BEGIN`、改、再改、`COMMIT`，这几句必须在同一条线上说。`pool.query` 每次借哪一条不一定，第一句说在这条线上，第二句跑到那条去了。

这时候要自己借一条，用完自己还：

```js not-run
const client = await pool.connect();
try {
  await client.query('BEGIN');
  // 几句都用 client，不用 pool
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}
```

`release` 就是还回去。忘了还，那条线就再也没人能用。忘一次，少一条。10 条都借光了，所有人一起排队，等一个永远不会空出来的收银台。

这种毛病最磨人：刚开机好好的，过半天才卡住，重启一下又好了，于是大家说，服务器有点累。

所以 `release` 要写在 `finally` 里，不管成不成，都会还。

### 线会自己断

放着没人用的线，会断：数据库重启了，网络闪了一下。这时池子会喊一声 `error`。没有人接这一声，Node.js 会把整个程序停掉。所以要写一句 `pool.on('error', …)`，记进日志就行，池子会自己换一条新的。

FastAPI 那边，SQLAlchemy 的 `engine` 里就带着池子，整个程序一个；每个请求借一个 `Session`，用 `with` 或者依赖，走的时候自动还。`max_connections` 还是那个数，账还是那笔账。

有的后端不是一直开着的，来一个请求开一份，用完就关，比如云上的函数。每份自己的池子就没什么用了，要在数据库前面放一个大家共用的池子，那是专门的软件在做。

## 主题 · 连接池

### 开始前问

1. 你碰到过一个网站，平时好好的，一抢票、一打折就打不开吗？你猜是哪里先撑不住？

### 起始代码

这一组的代码和 Node.js、Express 放在同一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install express pg`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express pg
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`express` 后面要是 5 开头的，`type` 是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

再把数据库接进来。用的是 SQL 那一组装好的 Postgres，还没装过的，先去做“装 Postgres，连上去”。在 `signup-api` 里运行下面这句，`signup-db` 要是不在旁边，就把路径换成你放的地方：

```bash
source ../signup-db/pg.sh
```

再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，今天要往它身上压很多人。`pg` 这个包会自己去读 `PGHOST`、`PGDATABASE` 这几个环境变量，所以代码里不写地址，更不写密码。它们只在这个终端里管用，新开的终端要再 `source` 一次。

走 Docker 那条路的，`pg.sh` 只管容器里的 `psql`，Node.js 在外面，要另外告诉它。先敲 `docker port signup-pg`，箭头右边的端口不是 5432，就把下面的 `PGPORT` 换成它，不然可能连到电脑上另一个 Postgres 去，同名的库分不出来。后面的 `psql -f 文件.sql`，都写成 `psql < 文件.sql`：

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf '数据库的密码（打字时不显示）：'
read -rs PGPASSWORD
export PGPASSWORD
```

当时另起过库名的，上面的 `signup` 也换成那个。密码只留在这个终端里，今天做完，敲 `unset PGPASSWORD`，或者把终端关掉。

新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`server.js`，一个后端，两条接口，都是来一个人就连一次：

```js
import express from 'express';
import pg from 'pg';

async function query(sql) {
  const db = new pg.Client();
  await db.connect();
  const { rows } = await db.query(sql);
  await db.end();
  return rows;
}

const app = express();

app.get('/quick', async (req, res) => {
  res.json(await query('SELECT now()'));
});

// 假装这是一条要花 50 毫秒的查询。
app.get('/slow', async (req, res) => {
  res.json(await query('SELECT now(), pg_sleep(0.05)'));
});

app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://127.0.0.1:3000/quick');
});
```

`load.js`，装成很多人同时来：

```js
// 用法：node load.js quick 20      同时来 20 个人，一共来十轮
const [path = 'quick', people = '20'] = process.argv.slice(2);
const answers = {};
const start = performance.now();
for (let round = 0; round < 10; round++) {
  await Promise.all(Array.from({ length: Number(people) }, async () => {
    const res = await fetch('http://127.0.0.1:3000/' + path);
    await res.arrayBuffer();
    answers[res.status] = (answers[res.status] ?? 0) + 1;
  }));
}
console.log(path, people + ' 个人，十轮', answers, Math.round(performance.now() - start) + ' 毫秒');
```

两个终端都 `source` 过。一个运行 `node server.js`，改了代码要自己停掉重开；另一个运行 `node load.js quick 20`。今天不用建表。

后端要看到“开了”那一句，才能跑 `load.js`。说 `EADDRINUSE`，是 3000 上已经有别的程序，这时跑下去，几千次请求都打在人家身上。先弄清是谁的，或者把 `server.js` 和 `load.js` 里的 3000 都改成 3005。

只对自己电脑上的数据库这么做，别对着公司的或者线上的跑 `load.js`。

### 跳过小题

1. （第 1 步）一个小脚本，每晚自己跑一次，问三句就完。要给它开池子吗？
2. （第 2 步）用了池子，第 11 个人来的时候怎么样？
3. （第 4 步）`BEGIN`、`UPDATE`、`ROLLBACK`，三句都用 `pool.query` 送。改的一定退得回吗？

### 学完能做到

- 让整个后端共用一个池子，知道 `max` 和排队的时间怎么写。
- 看懂 `too many clients`，会算好几份后端加起来是几条。
- 事务用同一条线，用完一定还。

### 不讲

调 Postgres 的设置、PgBouncer 这类软件、云上函数怎么连、事务本身（SQL 那一组讲过）。

### 依据

[node-postgres：连接池](https://node-postgres.com/features/pooling)、[node-postgres：Pool 的各项](https://node-postgres.com/apis/pool)、[node-postgres：事务](https://node-postgres.com/features/transactions)、[Postgres：max_connections](https://www.postgresql.org/docs/current/runtime-config-connection.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `load.js quick 20` 和 `load.js slow 150`，记下每次的状态码和毫秒；去看后端的终端 | 第二次有不少 500，终端里有 `too many clients already` 这类话；三个数记在纸上 |
| 2 | 改成整个程序一个 `pg.Pool`，`max` 是 10，等 2 秒就不等；两条接口都用 `pool.query`；再跑一遍 | `quick 20` 变快；`slow 150` 没有 500 了，但是慢；说得出人都在哪儿排队 |
| 3 | 试 `max` 是 2、10、50，各跑一次 `slow 150`，填一张表；再算：线上有 4 份后端，每份 50 条，会怎样 | 表里有三行，`2` 那行又出现了 500，日志里是 `timeout exceeded`；算出 200 条，超过了 100 |
| 4 | 加一条 `/leak`：自己借一条，查一句，不还，回 `pool.totalCount` 和 `pool.idleCount`；连着问 11 次；再改成一定会还 | 改之前第 11 次等了 2 秒，是 500，这时 `/quick` 也不行了；改之后问 20 次都是 200 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 每台电脑的数不同，只看多少倍，不看具体是几。参考：某台 Mac 的容器里，`quick 20` 是 152 毫秒，`slow 150` 是 1500 次里 500 次失败。
- 一次失败也没有的，把 150 加到 300。Windows 或安装方式不同，报错也可能是 `ECONNRESET` 或 `remaining connection slots are reserved`，意思一样。
- 看 `SHOW max_connections`，多半是 100。
- 过关前问：失败的人，是查询写错了吗？
- 参考答案：不是，连门都没进。查询本身没有问题，所以只测一个人看不出来。

**第 2 步**
- 提示：① `const pool = new pg.Pool({ max: 10, connectionTimeoutMillis: 2000 });` 写在最外面。 ② `query` 那个函数，只剩 `(await pool.query(sql)).rows`。 ③ 再加一句 `pool.on('error', (error) => console.log(error.message));`。
- 必讲：线没有变多，是轮着用。第 11 个人在池子外面排队，不去打扰数据库。
- 参考：`quick 20` 是 54 毫秒，`slow 150` 是 8.3 秒，没有失败。
- 过关前问：`slow 150` 反而慢了，是不是改坏了？
- 参考答案：不是。原来快，是因为三分之一的人被拒绝了。现在 10 条线，每条 50 毫秒，一秒最多 200 个，1500 个就要七八秒。

**第 3 步**
- `max` 是 2 时，一秒 40 个，一轮 150 个，排在后面的等不到 2 秒就到时间了，是 500。
- 必讲：这里的慢是 `pg_sleep`，光等，不用 CPU，所以越多越快。真的查询不是这样，要量。
- 过关前问：4 份各 50 条，平时没事，什么时候会出事？
- 参考答案：四份同时忙起来的时候，或者发新版本、新旧两批同时开着的时候。还要给 `psql` 和迁移留几条。

**第 4 步**
- 提示：① `const client = await pool.connect();`，查完，先不还。 ② 问 11 次可以写：`for i in $(seq 11); do curl -s -o /dev/null -w '%{http_code} %{time_total}\n' http://127.0.0.1:3000/leak; done`。 ③ 改的时候，`client.release()` 放在 `finally` 里。
- `max` 先改回 10，重开后端再开始。
- 必讲：`BEGIN` 到 `COMMIT` 要用同一个 `client`，都写成 `pool.query` 会跑到不同的线上。
- 过关前问：把 `release` 写在查询的下一行，有什么问题？
- 参考答案：查询一出错就跳过去了，没还。平时没事，出错多的那天就卡死。

### 跳过小题的答案（只给 AI 看）

1. 不用，连一次，问完挂断。池子是给一直开着、很多人来的程序省那趟招呼的。
2. 10 条都在用，他就排队，有人还了就轮到他；等过了时间就报错。
3. 不一定。三句可能走了三条线，那句 `UPDATE` 自己就算数了。要自己借一条，三句都用它。

### 常见错误（只给 AI 看）

- 把 `new pg.Pool()` 写在路由里，或者每个文件各写一个。
- 见到连接不够，就把 `max_connections` 往上调。先看是不是漏了还、是不是每次现连。
- 每个请求结束时叫 `pool.end()`。那是整个程序要关时才做的。
- 不写 `connectionTimeoutMillis`，出事时没有报错，只有一直转的圈。

### 讲清楚

1. 同事说：“数据库老是连接太多，我把池子从 10 改到 200 吧。”你怎么回？
2. 英文试一句：What is a connection pool and why do we need one?

答案要点（只给 AI 看）：

1. 那会更糟，几份后端加起来更容易超过上限。先看有没有借了不还的、每次现连的，再算总数。
2. It's a small set of database connections that stay open and get reused. Opening a new one for every request is slow and can hit the database's limit, so extra requests wait in line instead.

### 下一个主题

ORM 帮了什么，挡住了什么：不写 SQL 也能查，代价是什么？
