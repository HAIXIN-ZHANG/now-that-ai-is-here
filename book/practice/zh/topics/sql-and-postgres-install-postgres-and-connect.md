---
name: 装 Postgres，连上去
line: 软件装好了，它却说连不上。差在哪一层？
need: 会在终端里进出文件夹、运行命令
time: 约 45 分钟
out: 一个自己电脑上的数据库，和一张“连不上先看哪”的表
where: signup-db
checked: 2026-12-27
---
## 讲解

翻出一个老号码，想打给从前的邻居。

拨过去，可能是一直嘟嘟响，没有人接。也可能有人接，说：“没这个人，你打错了。”

两回都没找到人，可是后一回，你知道那头有电话，有人，还肯跟你说话。

### 电话和那一头的人

装数据库，装的是两样东西，常常一起来，就容易当成一样。

Postgres 是那一头的人。它一直在屋里坐着，守着所有的数据，等电话。它叫服务器，不过不是远处的机器，就在你自己的电脑里。

`psql` 是你手里的电话。你说一句，它替你传过去，再把回话念给你听。它自己手上什么数据都没有。

电话能开机，不说明那头有人。那头有人，你没带电话，也说不上话。往后你写的程序，也是另一部电话，打给同一个人。

### 一个号码，分四段

拨过去之前，得知道拨给谁：

| 哪一段 | 像什么 | 练习里 |
|---|---|---|
| 地址 | 哪栋楼 | `localhost`，就是这台电脑 |
| 端口 | 哪一部分机 | `5432`，Postgres 平常守着它 |
| 用户 | 你说自己是谁 | 装的时候定的，或者跟你电脑上的用户名一样 |
| 库名 | 要找哪个柜子 | 自己建的那个 |

你不说，`psql` 就自己猜一个，猜的多半是你电脑上的用户名。于是常有人纳闷，我一个字没写，它怎么说没有一个叫“我”的数据库。

一个 Postgres 里可以有好几个库，像一间屋里的几个柜子。连上去的时候就得说好开哪一个，进去了，看不到别的柜子里的东西。

### 有人接，和没人接

还没装也能先听听这两种声音。存成 `knock.mjs`，假的那头只会说一句话：

```js
import net from 'node:net';

const home = net.createServer((line) => {
  line.end('没这个人，你打错了');
});
await new Promise((ok) => {
  home.listen(0, '127.0.0.1', ok);
});
const { port } = home.address();

function dial() {
  return new Promise((ok) => {
    const call = net.connect(port, '127.0.0.1');
    call.on('data', (words) => ok(`有人接：${words}`));
    call.on('error', (error) => ok(`没人接：${error.code}`));
  });
}

console.log(await dial());
await new Promise((ok) => home.close(ok));
console.log(await dial());
```

打印出来：

```text
有人接：没这个人，你打错了
没人接：ECONNREFUSED
```

同一个号码打了两次。第二次之前，那头的人走了。

`ECONNREFUSED` 是说，到了那栋楼，也找到了那个分机口，没有人守着。这时候去改密码、换用户名，都没有用，还没有人听得见你报名字。

### 报错要念到冒号后面

真的 Postgres 不接你的时候，话很长。用一个没有的用户去连，是这样：

```text
psql: error: connection to server at "localhost" (::1), port 5432 failed: FATAL:  role "linn" does not exist
```

别被 `FATAL` 吓着。拆开念：

- **谁在说话。** 开头的 `psql: error`，是电话先开的口。
- **打到哪儿了。** `localhost`，`5432`。先看这两样，是不是你想打的那个。`(::1)` 是这台电脑的另一种写法。
- **那头怎么说。** `FATAL` 后面的，是那头的原话：没有叫 `linn` 的人。role 就是用户。

多敲了一个 n。

练习里会让你故意打不通几回，每回的话都不一样。先别管怎么修，看看这句话是谁说的，电话，还是那头的人。

### 装之前，看一眼家里

| 碰到的 | 怎么办 |
|---|---|
| 以前好像装过 | 先用那一份。再装一个，两个人抢同一部分机。 |
| 5432 有人占着 | 先弄清是谁，可能是别的项目的数据库。别去关它。 |
| 装的时候问你要定个密码 | 用一个新的，记进密码管理器。不写进代码，也不发给 AI。 |
| 关了终端，数据还在吗 | 在。你挂了电话，那头的人还坐着。 |

## 主题 · 装 Postgres，连上去

### 开始前问

1. 电脑是 Mac 还是 Windows？能不能自己装软件，还是要找公司的管理员？
2. 以前装过 Postgres 或 Docker 吗？

### 起始代码

SQL 和 Postgres 这一组共用一个文件夹 `signup-db`，放写好的 SQL 和一个连接用的小文件。没有的，到平时放练习的地方，不要在别的项目里，运行这段，再用 VS Code 打开它：

```bash
mkdir signup-db &&
cd signup-db
```

终端说 `File exists`，是这里已经有一个 `signup-db`，里面的文件没动。用 `ls signup-db` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-db` 都换掉。

**以前装过 Postgres 的**，先用已有的，不要再装一份，两份会抢同一个端口。

**没装过的**，照自己的电脑选一条。版本选 18 或更新的正式版，都从 [Postgres 官网的下载页](https://www.postgresql.org/download/)点进去，不要从别的网站下：

- **Mac：Postgres.app。** 下载后拖进“应用程序”，双击打开，点 Initialize。打开它，数据库就开着；退出它，数据库就停。只在自己电脑上用，默认没有密码。第一次连的时候，它会弹窗问要不要让终端连，点同意。
- **Windows：官网的安装程序（EDB）。** 要管理员权限。一路用默认的，端口 5432 不改。中间会请你定一个密码，那是数据库最大权限的用户 `postgres` 的：用一个新的，别用平时的，存进密码管理器，不发给 AI。最后一页的 Stack Builder 不用，去掉那个勾。它会在后台一直开着，开机就在。
- **上面的装不了，电脑上又已经有 Docker 的：** 走下面“备用的路”。两样都没有，就停在这里，写进进度卡，先别到处找别的安装包。

在 `signup-db` 里新建 `pg.sh`，已经有的就接着用。它只在当前这个终端里管用，不改电脑的设置。

Mac：

```bash
export PATH="/Applications/Postgres.app/Contents/Versions/latest/bin:$PATH"
export PGHOST=localhost
export PGDATABASE=signup
```

Windows，先运行 `ls "/c/Program Files/PostgreSQL"` 看自己是几，把下面的 `19` 换成它：

```bash
export PATH="/c/Program Files/PostgreSQL/19/bin:$PATH"
export PGHOST=localhost
export PGDATABASE=signup
export PGUSER=postgres
export PGCLIENTENCODING=UTF8
read -rsp '数据库的密码（打字时不显示）：' PGPASSWORD
export PGPASSWORD
echo
```

密码每次现打，不写进文件，关掉终端就没了。

### 备用的路：Docker

第 1 步的“装好”换成这几句。先敲 `docker ps -a --filter name=signup-pg`，要是已经有一个，又不是上次练的，就换个名字，后面的 `signup-pg` 都跟着换，不要去开它，也不要删它。

密码现打，端口只对这台电脑开。最后一句是把密码从这个终端里拿走，留着它，以后做别的 Docker 练习会被它悄悄顶掉：

```bash
printf '定一个新密码（打字时不显示）：'
read -rs POSTGRES_PASSWORD
export POSTGRES_PASSWORD
docker run --name signup-pg -e POSTGRES_PASSWORD -p 127.0.0.1:5432:5432 -d postgres:18
unset POSTGRES_PASSWORD
```

`pg.sh` 写成这样，后面的命令就都到容器里去跑：

```bash
in_db() {
  local how=-i
  if [ -t 0 ]; then how=-it; fi
  docker exec $how -e PGUSER=postgres -e PGDATABASE=signup signup-pg "$@"
}
psql() { in_db psql "$@"; }
createdb() { in_db createdb "$@"; }
dropdb() { in_db dropdb "$@"; }
```

看到 `psql -f 文件.sql`，就写成 `psql < 文件.sql`。下次开机，用 `docker start signup-pg` 打开。

### 跳过小题

1. （第 1 步）电脑上只有 `psql`，没有装 Postgres。连得上别的机器上的库吗？
2. （第 2 步）报错说 `database "signup" does not exist`，服务器开着没有？
3. （第 2 步）敲完一句，光标换了行，什么也没发生，少了什么？
4. （第 4 步）平常连得进去，加上 `-p 5433` 就说 `Connection refused`。是服务器停了吗？

### 学完能做到

- 打开和停掉自己电脑上的 Postgres，连进自己建的数据库。
- 看报错就分得清：没找到程序、没连上服务器、没有这个库。

### 不讲

建表、怎么从 Node.js 里连、给别人开账号、备份。

### 依据

[Postgres：下载](https://www.postgresql.org/download/)、[Postgres：建一个数据库](https://www.postgresql.org/docs/current/tutorial-createdb.html)、[Postgres：连不上时的报错](https://www.postgresql.org/docs/current/server-start.html#CLIENT-CONNECTION-PROBLEMS)、[Postgres：psql](https://www.postgresql.org/docs/current/app-psql.html)、[Postgres：连接用的环境变量](https://www.postgresql.org/docs/current/libpq-envars.html)、[Postgres：听哪些地址](https://www.postgresql.org/docs/current/runtime-config-connection.html)、[Postgres.app：安装和卸载](https://postgresapp.com/documentation/install.html)、[EDB：在 Windows 上安装](https://www.enterprisedb.com/docs/supported-open-source/postgresql/installing/windows/)、[EDB：卸载](https://www.enterprisedb.com/docs/supported-open-source/postgresql/uninstalling/)、[Docker：postgres 镜像](https://hub.docker.com/_/postgres)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先敲一次 `psql --version` 记下来；装好并打开 Postgres，在 `signup-db` 里运行 `source ./pg.sh`，再敲一次 | 原来找不到的，现在打印出版本号；说得出 `psql` 和 Postgres 各管什么 |
| 2 | 敲 `psql`，读那句报错；用 `createdb signup` 建库，再敲 `psql` 进去；里面先敲 `SELECT 3 - 1`，不加分号，看会怎样 | 看到 `signup=#`；知道换成 `signup-#` 是在等什么；补上以后得到 2；用 `\q` 出来 |
| 3 | 新建 `first.sql`，照“每步怎么带”里的两句写，用 `psql -f first.sql` 运行，照报错改好 | 两张小表：英语还剩 3，物理还剩 1；说得出它报第 2 行，毛病却在第 1 行 |
| 4 | 敲 `psql -p 5999`，再敲 `psql -c 'SHOW listen_addresses'`；填一张三行的表 | 三种连不上，各写着报错里的关键几个字、哪一层的事、先做什么；说得出自己的数据库在听谁 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：要装的其实是两样。Postgres 是服务器，一直开着，管着数据；`psql` 是客户端，你敲字，它替你去问。
- 必讲：`source ./pg.sh` 是把那几行放进当前这个终端来执行。新开一个终端，要再来一次。`PATH` 告诉终端去哪找程序，`PG` 开头的告诉 `psql` 去连谁。
- 提示：① Postgres.app 里有没有写着正在运行？Windows 在“服务”里找 `postgresql` 开头的。 ② 是不是在 `signup-db` 里，敲 `ls` 看得到 `pg.sh` 吗？ ③ `PATH` 那一行的文件夹真的有吗？用 `ls` 看一眼。
- 过关前问：`psql --version` 打印出来了，能说明服务器开着吗？
- 参考答案：不能。它只说自己的版本，还没去连服务器。

**第 2 步**
- 先讲：先读报错，不急着改。它肯说“没有这个库”，说明已经走到哪了？
- 没有报错，直接进去了，就是早就有一个 `signup`。先 `\q` 出来，问他是不是以前练习留下的。不是，或者说不准，就不要用它，后面的主题会在里面删表重建。把 `pg.sh` 里的 `signup` 换成 `signup_practice`，再 `source` 一次，从这一步重来；以后看到 `signup` 库，都当成这个名字。
- 必讲：`createdb` 是在终端里敲的，后面不加分号。进了 `psql`，SQL 要写到分号才送出去。反斜杠开头的，像 `\q`、`\conninfo`，是说给 `psql` 自己听的，不用分号。
- 提示：① 报错里有没有 `FATAL`？那是服务器回的话。 ② 提示符从 `=` 变成了 `-`，它还在等。 ③ 补一个 `;` 再回车。
- Windows 敲了 `psql` 没有出现 `signup=#`，换成 `winpty psql`，或者把 Git for Windows 升到新版。报密码不对，再 `source ./pg.sh` 一次，重打。
- 过关前问：`signup=#` 里的 `#` 说明你是什么身份？平时写程序该用它吗？
- 参考答案：最大权限的用户，什么都能改能删。练习可以，正式的程序要另外开一个权限小的。

**第 3 步**
- 先讲：在里面敲的，关掉就没了。写进文件，明天还能再跑，也能给别人看。请他照抄这两句，第 1 行先不加分号：

  ```sql
  SELECT '英语' AS 课名, 3 AS 还剩
  SELECT '物理' AS 课名, 1 AS 还剩;
  ```

- 必讲：`-f` 是去跑这个文件。报错里有文件名和行号，那是它发现不对的地方，毛病常常在前面。中文一律写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲，Windows 上容易变成乱码。
- 提示：① 报错说的是第几行？ ② 它读到第二个 `SELECT` 才觉得怪，前一句说完了吗？ ③ 第 2 步里，靠什么告诉它一句说完了？
- 过关前问：单引号和双引号能换着用吗？
- 参考答案：不能。文字用单引号，双引号是给表名、列名用的。

**第 4 步**
- 先讲：`-p` 是换一个端口。5999 上没有人，正好用来看“服务器不在”是什么样，不用真的去关它。
- 必讲：三层，从外往里查。`command not found`：没找到 `psql`，和数据库无关。`Connection refused`：找到了程序，那个地址和端口上没有人。走备用的路，看到的是 `No such file or directory`，意思一样。`FATAL: …`：服务器在，它自己不答应，要看后面说的是密码、用户还是库名。
- `localhost` 会先后试两个地址，`::1` 和 `127.0.0.1`，所以同样的话可能说两遍。一个说 `Connection refused`，另一个回了 `FATAL`，就算服务器开着，照 `FATAL` 那句查。
- `listen_addresses` 是在听哪些地址。`localhost` 是只听这台电脑。Windows 的安装程序多半设成 `*`，就是每个网络都听，只是别的电脑来了会被另一份名单挡住。看到 `*`，请他改成只听自己：`psql -c "ALTER SYSTEM SET listen_addresses = 'localhost'"`，在“服务”里把 `postgresql` 开头的那个重新启动，再看一次。走备用的路，容器里本来就是 `*`，靠 `127.0.0.1:5432` 那几个字挡着，不用改。
- 提示：① 表的三行，前两步已经见过两种了。 ② 每一行先写报错里的两三个英文词。 ③ 最后一列写第一件要做的事，不写一串。
- 过关前问：同事说“数据库连不上，是不是密码改了”，你先请他贴什么？
- 参考答案：完整的报错。只有服务器回了 `password authentication failed`，才是密码的事。

### 清理

不急着删，以后学 SQL 还用得上。请他把这几句记下来：

- **平时停掉：** Mac 退出 Postgres.app；Docker 用 `docker stop signup-pg`；Windows 在“服务”里停，下次开机又会自己打开。
- **只删练习的库：** `dropdb signup`，只有这个库是自己在第 2 步建的，才能删；另起了名字的，写那个名字。里面的表全都没了，找不回来。
- **整个卸掉：** Mac 退出后把 Postgres.app 拖进废纸篓；Windows 在系统设置的应用列表里卸载 PostgreSQL。数据的文件夹可能还留着，要不要删由他决定，里面有别的项目的库就不要动。Docker 用 `docker rm -f -v signup-pg`，也是只删自己建的那个，数据会一起没。

### 跳过小题的答案（只给 AI 看）

1. 连得上，只要那边让进。`psql` 只管传话，地址写那台机器就行。
2. 开着。这句话就是服务器回的。
3. 分号。
4. 没有停。它守着的是平常那个端口，5433 上没有人。

### 常见错误（只给 AI 看）

- 新开了一个终端，忘了 `source ./pg.sh`，又变回 `command not found`。
- 在 `psql` 里面敲 `createdb` 或 `psql -f`。那是终端里的命令，先 `\q` 出来。
- `role "…" does not exist`：用户名不对。Windows 看看 `PGUSER` 那行还在不在。
- 5432 被占：电脑上早就有一份 Postgres，或者别的项目的 Docker 开着。先弄清是谁的，不要直接停掉。

### 讲清楚

1. 新同事的电脑连不上数据库，你按什么顺序带他查？
2. 英文试一句：What's the difference between "connection refused" and "database does not exist"?

答案要点（只给 AI 看）：

1. 先看找不找得到 `psql`，再看服务器开没开、地址和端口对不对，最后看密码、用户和库名。每一步都看报错，不靠猜。
2. Connection refused means nothing is listening at that address and port. "Database does not exist" comes from the server itself, so it is running, and I only need to create the database or fix the name.

### 下一个主题

先到这里。数据库装好了，也连得上，`signup-db` 留着，以后学 SQL 接着用。
