---
name: 把向量存进 Postgres
line: 程序一关，刚算好的向量全没了。
need: 做过相似搜索，看得懂简单的 SQL 查询
time: 约 55 分钟
out: 一张能按意思找、还能按校区筛的表
paid: ai
checked: 2026-12-30
---
## 讲解

家里的东西放在哪儿，常常只有一个人知道。她出差那天，你打了三个电话：剪刀呢，医保卡呢，猫粮呢。第三个电话她在开会，没接，猫看了你一下午。

把向量放在程序的变量里，也是这个样子。跑着的时候什么都答得上来，程序一关，跟着出差去了。下次开机重算一遍，要是用真的 embedding，还得再付一次钱。另一个程序想查，也没处问。

资料只有几条，练手，变量就够。要让网站天天用，就得找个地方放下来。你已经有一个放报名、放名单的地方了，叫 Postgres。

### 给数据库加一种列

Postgres 天生会存字、存数、存日期，不会存向量。有个扩展叫 pgvector，装上就会了。扩展像给厨房添一口锅，厨房还是那间厨房，原来的灶照用。

在每个要用它的数据库里开一次，然后建表：

```sql
CREATE EXTENSION vector;

CREATE TABLE lost_items (
  name text,
  room text,
  embedding vector(3)
);

INSERT INTO lost_items VALUES
  ('蓝色保温瓶', '201', '[0.9, 0.1, 0]'),
  ('带吸管的水壶', '305', '[0.85, 0, 0.2]'),
  ('红围巾', '305', '[0.05, 0, 0.9]'),
  ('黑色钢笔', '201', '[0, 0.95, 0.1]');
```

这是失物招领的柜子。三个数还是人手写的，依次是和“喝水”“写字”“穿戴”有多大关系。

`vector(3)` 里的 3，是说每个向量不多不少三个数。真的 embedding 模型给几个，这里就写几。塞一个两个数的进去，它当场不收。这个脾气是好事：换了模型忘了改表，第一条就会拦下来，不会悄悄混进去。

### 问谁离得最近

有人来说“我的水杯不见了”，算出来的向量假设是 `[0.95, 0.05, 0.05]`。

```sql
SELECT name, room, embedding <=> '[0.95, 0.05, 0.05]' AS distance
FROM lost_items
ORDER BY distance
LIMIT 2;
```

`<=>` 是 pgvector 带来的运算符，算余弦距离。写数组的时候算的是“有多像”，越大越像。距离正好倒过来，等于 1 减去它，越小越近。所以这里从小到大排，不用加 `DESC`。加了也不报错，只会热心地给你最不像的两样，比如一支钢笔。

跑出来，头一名是蓝色保温瓶，距离约 0.003；第二名是带吸管的水壶，约 0.017。红围巾有 0.89，排得老远。

`LIMIT 2` 前两名，总会有两名。柜子里哪怕只剩围巾和钢笔，它也照样端上来，一脸诚恳。数据库替你存、替你排，不替你判断。

### 按意思找，再按规矩筛

那个人又补了一句：“我丢在 305 了。”

保温瓶在 201。它最像，可它不对。教室号不是靠意思猜的，写得明明白白，就该用普通的列去筛：

```sql
SELECT name, room, embedding <=> '[0.95, 0.05, 0.05]' AS distance
FROM lost_items
WHERE room = '305'
ORDER BY distance
LIMIT 2;
```

这回第一名是水壶。

把向量搬进 Postgres，多半就图这一行 `WHERE`。校区、日期、谁有权看，这些本来就在表里，一句话里全办了。向量单放一处，名单放另一处，你得自己写代码来回对，还得两边一起改，总有一天会只改一边。

尤其是“谁有权看”。别指望模型看到了再替你保密，查的时候就不要取出来。

### 加了索引，答案可能会变

现在它是一行一行全比一遍，准，资料多了就慢。

普通的索引只管快，加不加，答案都一样。向量的索引不是。常用的一种叫 HNSW，它在向量之间先连好路，找的时候顺着路走，不看全部。快得多，偶尔也会漏掉一个本该在前面的。官方文档里说得直白：加了以后，查出来的结果会不一样。

所以不急着加。几百几千条，全比一遍常常就够快了。等真的慢了再加，加的时候留一组问题，前后对一对漏了谁。

索引还得和运算符配套。用 `<=>` 查的，建的时候写 `vector_cosine_ops`；写成别的，它建是建好了，查的时候没人用它。

| 看到的 | 多半是 |
|---|---|
| `type "vector" does not exist` | 这个数据库里还没开扩展。每个库都要开一次。 |
| `expected 3 dimensions, not 2` | 数的个数和表对不上，常常是换过模型。 |
| 最不相干的排在最前 | 排反了，多写了 `DESC`。 |
| 建了索引，还是一行行全比 | 表太小，它觉得不值得；或者索引和运算符不配套。 |

### 接到问答里去

带出处的那种问答，第一步是找资料。原来找的是数组，换成这张表，后面拼 prompt、写回答、标出处，一步都不用动。

## 主题 · 把向量存进 Postgres

### 开始前问

1. 做过“Embedding 和相似搜索”吗？余弦相似度越大，是越像还是越不像？
2. 电脑上有 Docker 或者 Postgres.app 吗？能不能自己装软件？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，就进第 1 步。到了最后一步，真的要调用之前，先说这次最多调几次、大约多少钱，等他亲口说“知道了，费用我自己承担”，才调。

- **前面几步都用手写的向量练，不花钱。** 只有最后一步真的调用 AI，那一步可以不做。
- 真的调用走的是 API，和 Claude、ChatGPT 的月费分开，按用量扣钱，花费由对方自己负责。
- 账户、上限和自动充值，在“第一次调用，密钥放在后端”那个主题里设过。没做过，又想做最后一步，就先去做它。
- 那时选的是 Claude 的，要多留意：Anthropic 自己没有 embedding 模型，最后一步要用别家的，得另开账户、另拿密钥，费用、上限和清理也另算一份。不想开，最后一步就只讲不做。
- 模型选当前最便宜的那一档，练习够用。名字和价格当场查官方价格页，不凭记忆报。
- 不想花钱，就停在手写的向量那里，最后一步只讲不做，照样算学完。

带的时候：

- 循环、重试、批量调用之前，先估一估会调多少次。官方的包失败了自己会再试，那几次也算进去。
- 不要对方的卡号和 key。key 不小心贴进来了，请他马上去网站作废，换一个。

### 起始代码

到平时放练习的地方，新建一个文件夹：

```bash
mkdir ai-vectors &&
cd ai-vectors
```

数据库二选一。电脑里已经有 Postgres.app 的，它自带 pgvector，走第二条，不用装 Docker。

**一、Docker。** 要先打开 Docker Desktop。没有的，从 [Docker 官网](https://docs.docker.com/get-started/get-docker/)装，公司的电脑先问能不能装。下面这段会下载一个约 170 MB 的镜像，解开后占约 700 MB（2026-12-29 看到的大小）。

先敲 `docker ps -a --filter name=vector-pg`。已经有一个，又不是自己上次练的，就把下面 `--name` 后面的名字换掉，别处不用改。容器的编号会存进 `container.id`，后面都照编号找它，不照名字。密码现打，只给这个练习用，用完就从终端里拿走：

```bash
printf '定一个新密码（打字时不显示）：'
read -rs POSTGRES_PASSWORD
export POSTGRES_PASSWORD
docker run --name vector-pg --cidfile container.id -e POSTGRES_PASSWORD -d pgvector/pgvector:pg18
unset POSTGRES_PASSWORD
```

打印出一长串编号，才是真的开了。说名字 `is already in use`，就停在这里，不要往下做，也不要去打开那个旧的。说 `container ID file found`，是这个文件夹里已经记着一个编号。先敲 `docker ps -a --filter id="$(cat container.id)"`，看它的名字和建的时间：都对得上自己上次练的，再敲 `docker start "$(cat container.id)"` 接着用；对不上，或者一行都没有，就别动它，退到上一层，换个文件夹名，从头来。没有开端口，所以不会和电脑上别的 Postgres 抢。再建 `db.sh`：

```bash
db() { docker exec -i "$(cat container.id)" psql -U postgres -v ON_ERROR_STOP=1; }
```

**二、Mac 上的 Postgres.app。** 打开它，再建 `db.sh`：

```bash
PG=/Applications/Postgres.app/Contents/Versions/latest/bin
VEC_HOST=localhost
VEC_PORT=5432
VEC_DB=vectors
db() { "$PG/psql" -h "$VEC_HOST" -p "$VEC_PORT" -d "$VEC_DB" -v ON_ERROR_STOP=1; }
```

Postgres.app 用的是别的端口，就改 `VEC_PORT`。再建 `which.sql`，它问的是“我连的是哪一个库”。最后那个 `oid` 是 Postgres 给每个库的编号，删了重建，编号也会变：

```sql
SELECT inet_server_port() AS port, current_database() AS db, oid
FROM pg_database WHERE datname = current_database();
```

建一个单独的库，建成了才把它的样子记进 `made.txt`：

```bash
source ./db.sh
"$PG/createdb" -h "$VEC_HOST" -p "$VEC_PORT" "$VEC_DB" && db < which.sql | tee made.txt
```

看到一行端口、库名和编号，就是建好了。说 `already exists`，又不是自己上次练的，就停下，只改 `db.sh` 里 `VEC_DB` 那一行，存好，再跑一次这段。是自己上次练的，敲 `db < which.sql | diff made.txt -`，什么也没打出来才接着用；不一样，或者没有 `made.txt`，就当成别人的，换名字。

`container.id` 和 `made.txt` 留着，收尾靠它们认，不要手改。

两条路后面都一样：在这个终端里 `source ./db.sh` 一次，以后用 `db < 文件.sql` 运行。两样都装不了的，就停在这里，写进进度卡。

建好 `setup.sql`，存成 UTF-8：

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE notes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  body text NOT NULL,
  campus text NOT NULL,
  embedding vector(3) NOT NULL
);

INSERT INTO notes (body, campus, embedding) VALUES
  ('6 小时以内取消，退一半', '东校区', '[0.3, 0.9, 0]'),
  ('培训班门口有两个车位', '东校区', '[0, 0.1, 0.95]'),
  ('周日下午加开一场', '东校区', '[0.95, 0.1, 0]'),
  ('改好的卷子一周后来取', '东校区', '[0.6, 0, 0.1]'),
  ('提前一天取消，退八成', '西校区', '[0.1, 0.95, 0]'),
  ('门口不能停，旁边商场可以', '西校区', '[0.05, 0.2, 0.9]');

SELECT id, body, campus FROM notes ORDER BY id;
```

三个数还是人手写的，依次表示和“上课”“钱”“车”有多大关系。东校区的四条，和“Embedding 和相似搜索”里的一样。三个问题的向量也一样：能把钱拿回来吗 `[0.2, 0.95, 0]`，开过来方便吗 `[0.1, 0, 0.9]`，老板今年几岁 `[0.3, 0.3, 0.3]`。

### 跳过小题

1. （第 2 步）用 `<=>` 算出来，两条的距离是 0.12 和 0.7，哪一条更像？该从哪头排起？
2. （第 3 步）只想找某个校区的，靠向量还是靠 `WHERE`？
3. （第 4 步）给普通的列加索引，和给向量加 HNSW 索引，对查出来的结果有什么不同？

### 学完能做到

- 用 pgvector 建一张带向量的表，用 SQL 找出最近的几条。
- 把按意思找，和按普通的列筛，写在同一句里。
- 说得出向量索引换来了什么，丢了什么，什么时候再加。

### 不讲

HNSW 里面怎么连、别的向量数据库、按字和按意思合起来找、从 Node.js 连数据库。

### 依据

[pgvector](https://github.com/pgvector/pgvector)、[pgvector 的 Docker 镜像](https://hub.docker.com/r/pgvector/pgvector)、[Postgres：EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)、[Postgres.app](https://postgresapp.com/)、[OpenAI：Embeddings](https://developers.openai.com/api/docs/guides/embeddings)、[Claude：Embeddings](https://platform.claude.com/docs/en/build-with-claude/embeddings)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开数据库，运行 `setup.sql`；再写 `wrong.sql`，放一个只有两个数的向量进去 | 看到六行；第二次被拒收，报错里有 3 和 2，说得出它为什么不收 |
| 2 | 写 `search.sql`：第一个问题最近的两条，把距离也打印出来；再换成另外两个问题 | 第一个问题的两条都是退钱的，距离都不到 0.01；第三个问题也有结果，说得出为什么不该信 |
| 3 | 问话的人在东校区，加一行条件再查 | 第一名变成“退一半”，约 0.0065，第二名一下子远到 0.69 |
| 4 | 建一张两万行的 `many`，查一次；加上 HNSW 索引，再查一次 | 前一次是 `Seq Scan`，后一次是 `Index Scan`；记下两次的时间和前五个 `id` |
| 5 | 选做，会花一点钱：换成真的 embedding，写进一张新表 | 说得出表里要写 `vector(几)`，问题找到了哪一条 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 数据库删了拿不回来，先问一声要不要留。要删，就在 `ai-vectors` 里做，只删开头记下的那一个；`container.id` 或者 `made.txt` 找不到了，就写“待查”，不删。
- 走 Docker 的，先看名字和建的时间对不对，再删。它连容器里的数据一起删：

  ```bash
  docker ps -a --filter id="$(cat container.id)"
  ```

  ```bash
  docker rm -f -v "$(cat container.id)" && rm container.id
  ```

- 镜像是这次下载的，以后也不用了，再 `docker image rm pgvector/pgvector:pg18`。
- 走 Postgres.app 的，跑下面这段。它先拿现在连着的库和 `made.txt` 比，端口、库名、编号都一样，才会问你删不删，看清名字再敲 `y`：

  ```bash
  source ./db.sh
  [ -s made.txt ] && db < which.sql | diff made.txt - && "$PG/dropdb" -i -h "$VEC_HOST" -p "$VEC_PORT" "$VEC_DB"
  ```

- 没有问你删不删，就是对不上，不管有没有打出别的字。跳过，不删，也不要手打一句 `dropdb` 硬来。删掉了的，把 `made.txt` 也删掉。
- 没做最后一步的，到这里就好，没有花钱。
- 做了最后一步的：还要接着学，密钥就留着，记下它叫什么、是不是为这个主题新建的。不学了，去密钥那一页，对上名字，只删这次新建的那一把。“第一次调用”那把是借来用的，别的练习、别的程序可能还用着，不在这里删。
- 看一眼用量页，对一对这次花了多少。确认自动充值还关着。
- 为最后一步另开了一家的，那一家的密钥、用量和付款设置也这样看一遍。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：pgvector 是给 Postgres 加的一个扩展，加上以后多了一种列，叫 `vector`。
- 必讲：`vector(3)` 是每个向量正好三个数。以前这些向量在程序的变量里，程序一关就没了，现在关掉再开还在。
- 刚启动的几秒，数据库还没准备好，会说连不上，等一等再来一次。
- 提示：① 照着 `INSERT INTO notes (body, campus, embedding) VALUES (…)` 写一行。 ② 向量写成一段字：`'[0.1, 0.2]'`。 ③ 报错里 `expected 3 dimensions, not 2`，两个数各是谁的？
- 过关前问：`setup.sql` 再跑一次会怎样？
- 参考答案：停在建表那句，说 `notes` 已经存在，不会插进第二份。要重来，先确认是自己建的那个库，再 `DROP TABLE notes;`，这会把表和里面的都删掉。

**第 2 步**
- 先讲：以前写过 `similarity`，算出来越大越像。这里的 `<=>` 算的是距离，等于 1 减去它。
- 必讲：排序和取前几条，交给 SQL。`AS distance` 是给算出来的那一列起名字。
- 只说要求，他写。卡住了再给提示：① `SELECT body, campus, embedding <=> '[0.2, 0.95, 0]' AS distance FROM notes`。 ② 越小越近，`ORDER BY distance`。 ③ 只要两条，`LIMIT 2`。
- 答案，小数后面会有细小的差别：

  | 问题 | 第一名 | 第二名 |
  |---|---|---|
  | 能把钱拿回来吗 | 提前一天取消，退八成，约 0.0053 | 6 小时以内取消，退一半，约 0.0065 |
  | 开过来方便吗 | 培训班门口有两个车位，约 0.012 | 门口不能停，旁边商场可以，约 0.025 |
  | 老板今年几岁 | 6 小时以内取消，退一半，约 0.27 | 门口不能停，旁边商场可以，约 0.28 |

- 过关前问：排序后面加了 `DESC`，会报错吗？
- 参考答案：不会，只是给出最不像的。这种错要靠看结果才发现。

**第 3 步**
- 先讲：上一步第一名是西校区的规定。东校区的人照它来退，就错了。
- 必讲：写得明明白白的条件，用普通的列筛，不要指望向量猜。谁有权看哪一条，也是这样筛，取出来之前就挡住。
- 提示：① 条件写在 `FROM` 后面、`ORDER BY` 前面。 ② `WHERE campus = '东校区'`。 ③ 第二名现在是“周日下午加开一场”，看它的距离。
- 过关前问：第二名 0.69，要不要一起交给模型？
- 参考答案：不要，它和退钱没关系。可以定一条线，太远的不要，那条线拿自己的问题试出来，别处抄来的不作数。

**第 4 步**
- 给他 `many.sql`，不用他写。里面是随便凑的数，只用来看快慢：

  ```sql
  CREATE TABLE many (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    embedding vector(3) NOT NULL
  );
  INSERT INTO many (embedding)
  SELECT ARRAY[random(), random(), random()]::vector(3) FROM generate_series(1, 20000);
  ANALYZE many;
  ```

- 再请他写 `look.sql`，两句：查前五个 `id`；同一句前面加上 `EXPLAIN ANALYZE`，让数据库说自己是怎么查的。
- 先讲：`Seq Scan` 是一行行全看，`Index Scan` 是走索引。HNSW 先在向量之间连好路，找的时候只看一部分。
- 必讲：全看一遍最准；走这种索引，快，可是可能漏。普通的索引不会改变答案，这一点不一样。
- 提示：① 运算符是 `<=>`，建索引要配 `vector_cosine_ops`。 ② `CREATE INDEX ON many USING hnsw (embedding vector_cosine_ops);` ③ 再跑一次 `look.sql`，不改查询。
- 时间看 `Execution Time`，每次、每台电脑都不同。写这份 prompt 时试的那次，从 2 毫秒左右降到 0.06 毫秒左右，前五个 `id` 没有变。两次的 `id` 一样也算过。数据少、每个向量才三个数，漏的机会小。看到 `Parallel Seq Scan` 也是全看。加了索引还是全看，就在同一个文件里先写 `SET enable_seqscan = off;` 再查一次，说明这只是为了看清楚，平时不这样写。
- 过关前问：自己那张六行的 `notes`，要不要加？
- 参考答案：不要。六行全看一遍更快，数据库多半也不会理那个索引。慢了再加，加之前先留一组问题对答案。

**第 5 步**
- 先讲：先估次数。六条资料加一个问题，一次一起交过去，只调用一次。
- 必讲：资料和问题要用同一个模型算。`vector(几)` 照它给出的个数写；写这份 prompt 时，HNSW 对 `vector` 最多管 2,000 个数，超过了要用别的存法，当场查 pgvector 那一页。
- 做法：写一个 `real.mjs`，用官方的包算向量，拼出一份 `real.sql`，再 `db < real.sql`。官方的包在这个文件夹里也要装一次。密钥不写进代码，这样运行：`node --env-file=../ai-first-call/.env real.mjs`。放在别处，或者名字不一样的，先到那个文件夹里跑 `pwd`，再写成 `node --env-file="打出来的路径/.env" real.mjs`。
- 提示：① 先只打印 `vector.length`，不要把整串打出来。 ② 新表叫 `real_notes`，不动原来的 `notes`。 ③ 文字里有单引号的，写进 SQL 前要变成两个：`text.replaceAll("'", "''")`。
- 只有自己写的资料，才这样拼成 SQL。别人填进来的字，要用参数（`$1` 这种）交给数据库，不能拼。
- 过关前问：以后换了 embedding 模型，这张表要怎么办？
- 参考答案：全部重算，个数变了还要换列。通常另建一列或一张新表，算好、对过题，再换过去。

### 跳过小题的答案（只给 AI 看）

1. 0.12。越小越近，从小到大排，不加 `DESC`。
2. 靠 `WHERE`。向量只管意思，校区写得明明白白。
3. 普通的索引不改变结果。HNSW 可能漏掉几条，用一点准换快。

### 常见错误（只给 AI 看）

- 新开了终端，说 `db: command not found`：再 `source ./db.sh` 一次。
- 说 `type "vector" does not exist`：扩展没有开在这个库里，或者用的不是带 pgvector 的那个镜像。
- `docker run` 说名字 `vector-pg` 已经有了：先弄清是谁的。这个文件夹里有 `container.id`，就照编号查名字和建的时间，都对得上自己上次练的，才用 `docker start "$(cat container.id)"` 打开接着用；不是，或者说不准，换个名字新建，不去开它，也不删它。
- 索引建的是 `vector_l2_ops`，查的是 `<=>`，用不上。

### 讲清楚

1. 同事说：“要做按意思找，得先买一个专门的向量数据库。”你怎么回他？
2. 英文试一句：What do you give up when you add an HNSW index?

答案要点（只给 AI 看）：

1. 已经在用 Postgres 的，加上 pgvector 就能存、能查，还能和校区、权限这些列一起筛，少一样东西要照看。真的慢了、大了，再比一比别的。
2. Some accuracy. The search becomes approximate, so it is faster but may miss a row that an exact search would find.

### 下一个主题

按字找，也按意思找，再排一次：两种找法合起来，再挑一遍。
