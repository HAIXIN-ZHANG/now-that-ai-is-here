---
name: LIKE 什么时候不够用
line: 书明明在架子上，搜索框说没有。
need: 会写 SELECT 和 WHERE
time: 约 50 分钟
out: 一把量搜索的尺子，从 11 题对 2 题，量到对 7 题
checked: 2026-12-31
---
## 讲解

从前街上有录像带出租店。暑假里，老板的外甥来帮忙，做事认真，就是太认真。

有人问：“有没有《海上钢琴师》？”他从第一盘看到最后一盘，找到了，双手递过去。

下一个问：“钢琴师，海上那个。”他又从第一盘看到最后一盘，回来说，没有。

### 他是照着字对的

很多网站的搜索框，第一版都是这位外甥。SQL 里他叫 `LIKE`，`%` 的意思是“这里有什么都行”，两头各放一个，就是“中间夹着这几个字的都要”：

```sql
CREATE TEMP TABLE tapes (title text, back text, rented integer);
INSERT INTO tapes VALUES
  ('钢琴教学 第一盘', '手腕放松', 2),
  ('海上钢琴师', '他一辈子没下过船', 41),
  ('Titanic 泰坦尼克号', '很大的一条船', 88),
  ('Cats', '音乐剧', 12),
  ('Education', '成长的故事', 9),
  ('50% 的运气', '赌场喜剧', 7);

SELECT title FROM tapes WHERE title LIKE '%钢琴%';
SELECT title FROM tapes WHERE title LIKE '%钢琴师 海上%';
```

第一句给两盘。第二句一盘也没有：没有哪个盒子上，恰好是“钢琴师”、一个空格、“海上”，这样连着写的。

他没有错。问的人也没有错。

### 人是怎么说话的

人会多打一个空格，会把两个词倒过来说，会把 `Titanic` 全写成小写。还会说“有船的那个”，而“船”字不在片名里，在盒子背面。

所以先别急着换人，教他三件事。把问的话按空格拆开，每个词单独找，都有才算；大写小写不计较，`LIKE` 换成 `ILIKE`；片名和背面一起看。接着在同一个窗口里问：

```sql
SELECT title FROM tapes
WHERE title || ' ' || back ILIKE ALL (ARRAY['%钢琴%', '%海上%']);
```

`||` 是把两段字接起来，`ALL` 是后面那几个都要对上。这回《海上钢琴师》出来了。

教了也有代价。不计较大小写以后，有人来找猫，打了 `cat`，他拿来两盘：Cats，还有 Education。你仔细看，edu、cat、ion，猫真的在里面。

### 百分号，他也当真

有人想看《50% 的运气》，懒得打全，只打了一个 `%`。

在他听来，这是“什么都行”。于是他把整间店搬了出来。`_` 也一样，它的意思是“随便一个字”。

客人打的 `%` 只是一个百分号，要先跟他说清楚：前面加一条反斜杠，写成 `\%`，它就是个普通的字了。反斜杠自己也要这样写两遍，而且要最先换，不然会把后加的那条也换一次。

这和 SQL 注入是两回事。用参数交进去，客人的话不会变成命令，可是参数里的 `%`，到了 `LIKE` 手上，还是“什么都行”。

什么也没打就按了回车，也是同一个毛病。两个 `%` 中间空着，等于全要。

### 找到了，先给哪一盘

问“钢琴”，有两盘，《钢琴教学》在前，手腕放松。

没写 `ORDER BY`，先后就不作数，谁先碰到谁在前。可是问的人只看前几个，排在第二十的，和没有差不多。所以要替他定一个先后，比如片名里有的，排在只有背面提到的前面；都有的，租得多的在前。这是猜，不过猜得有道理，而且一眼看得懂。

### 从第一盘，看到最后一盘

他每次都得全看一遍。普通的索引帮不上，它是按开头排好的，而你只知道中间几个字。

店小，这没什么。店大到一万倍，又一秒钟来几十个人，就要想别的办法了。到那时候再想也来得及，先量，别猜。

### 剩下的，他真的不懂

都教完了，还有几种，他是怎么也找不着的。打错了一个字母。片名是单数，你打的是复数。词夹在别的词里，像刚才那只猫。还有一个客人站在柜台前，比划了半天：“就是那个，船沉了，有块木板，她在上面，他在水里。”

外甥去找“木板”，从第一盘看到最后一盘，说没有。

老板没抬头：“第三排，左边。”

## 主题 · LIKE 什么时候不够用

### 开始前问

1. 做过搜索框吗？当时后面是怎么找的？
2. 电脑上有 Docker 或者 Postgres.app 吗？能不能自己装软件？

### 起始代码

场景：一家旧书店，书都在网上，客人说搜不到。你接了这张票，先别换搜索引擎，先量一量现在有多糟。

到平时放练习的地方，新建一个文件夹。“搜索”这一组前几个主题都用它：

```bash
mkdir books-search &&
cd books-search
```

数据库二选一。电脑里已经有 Postgres.app 的，走第二条，不用装 Docker。镜像里多带了一个 pgvector，后面的主题才用。

**一、Docker。** 要先打开 Docker Desktop。没有的，从 [Docker 官网](https://docs.docker.com/get-started/get-docker/)装，公司的电脑先问能不能装。下面这段会下载一个约 170 MB 的镜像，解开后占约 700 MB（2026-12-29 看到的大小）。

先敲 `docker ps -a --filter name=books-pg`。已经有一个，又不是自己上次练的，就把下面 `--name` 后面的名字换掉，别处不用改。容器的编号会存进 `container.id`，后面都照编号找它，不照名字。密码现打，只给这个练习用，用完就从终端里拿走：

```bash
printf '定一个新密码（打字时不显示）：'
read -rs POSTGRES_PASSWORD
export POSTGRES_PASSWORD
docker run --name books-pg --cidfile container.id -e POSTGRES_PASSWORD -d pgvector/pgvector:pg18
unset POSTGRES_PASSWORD
```

打印出一长串编号，才是真的开了。说名字 `is already in use`，就停在这里，不要往下做，也不要去打开那个旧的。说 `container ID file found`，是这个文件夹里已经记着一个编号。先敲 `docker ps -a --filter id="$(cat container.id)"`，看它的名字和建的时间：都对得上自己上次练的，再敲 `docker start "$(cat container.id)"` 接着用；对不上，或者一行都没有，就别动它，退到上一层，换个文件夹名，从头来。没有开端口，所以不会和电脑上别的 Postgres 抢。再建 `db.sh`：

```bash
db() { docker exec -i "$(cat container.id)" psql -U postgres -v ON_ERROR_STOP=1; }
```

**二、Mac 上的 Postgres.app。** 打开它，再建 `db.sh`：

```bash
PG=/Applications/Postgres.app/Contents/Versions/latest/bin
PG_HOST=localhost
PG_PORT=5432
PG_DB=books
db() { "$PG/psql" -h "$PG_HOST" -p "$PG_PORT" -d "$PG_DB" -v ON_ERROR_STOP=1; }
```

Postgres.app 用的是别的端口，就改 `PG_PORT`。再建 `which.sql`，它问的是“我连的是哪一个库”。最后那个 `oid` 是 Postgres 给每个库的编号，删了重建，编号也会变：

```sql
SELECT inet_server_port() AS port, current_database() AS db, oid
FROM pg_database WHERE datname = current_database();
```

建一个单独的库，建成了才把它的样子记进 `made.txt`：

```bash
source ./db.sh
"$PG/createdb" -h "$PG_HOST" -p "$PG_PORT" "$PG_DB" && db < which.sql | tee made.txt
```

看到一行端口、库名和编号，就是建好了。说 `already exists`，又不是自己上次练的，就停下，只改 `db.sh` 里 `PG_DB` 那一行，存好，再跑一次这段。是自己上次练的，敲 `db < which.sql | diff made.txt -`，什么也没打出来才接着用；不一样，或者没有 `made.txt`，就当成别人的，换名字。

`container.id` 和 `made.txt` 留着，收尾靠它们认，不要手改。

两条路后面都一样：在这个终端里 `source ./db.sh` 一次，以后用 `db < 文件.sql` 运行。两样都装不了的，就停在这里，写进进度卡。

建好 `setup.sql`，存成 UTF-8。十八本书，和上星期客人真的搜过的十一句话，`want` 是问过以后，他要的那一本：

```sql
DROP TABLE IF EXISTS asked, books;

CREATE TABLE books (
  id integer PRIMARY KEY,
  title text NOT NULL,
  note text NOT NULL,
  sold integer NOT NULL
);

INSERT INTO books (id, title, note, sold) VALUES
  (1, '高二数学 同步练习', '附答案，写过三页', 14),
  (2, '微积分 上册', '大一用，封面有咖啡印', 9),
  (3, '1000 个高频英语单词', '口袋本', 21),
  (4, 'Python 编程：从零开始', '第一次学编程看这本', 33),
  (5, '商务英语 邮件范文', '怎么写客气的 email', 25),
  (6, 'Training for Your First Marathon', '跑步计划，十六周', 18),
  (7, 'Rainy Day Crafts', '下雨天的手工', 20),
  (8, 'A Daily Sketchbook', '每天画一张', 22),
  (9, '考前真题 第 18 册', '雅思备考用，少一张答题卡', 17),
  (10, 'Database Basics', '数据库第一课', 11),
  (11, '少儿编程 积木搭程序', '八岁以上', 8),
  (12, '初中英语 语法', '旧版', 30),
  (13, '餐厅英语', '点菜、买单、说不要香菜', 5),
  (14, '100 天读完一本小说', '每天两页', 16),
  (15, '2100 年的城市', '科幻，封底掉了', 4),
  (16, 'AI 入门：它是怎么猜的', '不用公式', 12),
  (17, '100% 口语：开口就说', '带录音', 6),
  (18, '英语', '初一上册课本', 40);

CREATE TABLE asked (
  n integer PRIMARY KEY,
  words text NOT NULL,
  want integer NOT NULL REFERENCES books (id)
);

INSERT INTO asked (n, words, want) VALUES
  (1, '微积分', 2),
  (2, 'python', 4),
  (3, ' 餐厅英语 ', 13),
  (4, '数学 高二', 1),
  (5, '雅思', 9),
  (6, '100%', 17),
  (7, '英语', 18),
  (8, 'AI', 16),
  (9, 'databases', 10),
  (10, 'pyhton', 4),
  (11, '小朋友学写代码', 11);
```

现在网站用的找法，`find.sql`：

```sql
CREATE OR REPLACE FUNCTION find_books(words text)
RETURNS TABLE (id integer, title text)
LANGUAGE sql STABLE AS $$
  SELECT b.id, b.title
  FROM books AS b
  WHERE b.title LIKE '%' || words || '%'
$$;
```

量它的尺子，`score.sql`。要的那本排在前三，才算找到：

```sql
SELECT a.n, a.words AS 他打的字, b.title AS 他要的书, f.place AS 排第几,
       coalesce(f.place <= 3, false) AS 找到了
FROM asked AS a
JOIN books AS b ON b.id = a.want
LEFT JOIN LATERAL find_books(a.words) WITH ORDINALITY AS f (id, title, place)
  ON f.id = a.want
ORDER BY a.n;

SELECT count(*) FILTER (WHERE f.place <= 3) AS 找到, count(*) AS 一共
FROM asked AS a
LEFT JOIN LATERAL find_books(a.words) WITH ORDINALITY AS f (id, title, place)
  ON f.id = a.want;
```

### 跳过小题

1. （第 1 步）书名是“英国短篇小说选”，客人打“短篇 英国”，`LIKE '%短篇 英国%'` 找得到吗？
2. （第 3 步）查询用了参数，不怕注入，客人只打一个 `_`，会怎样？
3. （第 4 步）搜“小说”有六十本，没写 `ORDER BY`，每次先后都一样吗？
4. （第 5 步）给书名加一个普通的索引，`ILIKE '%小说%'` 会变快吗？

### 学完能做到

- 用客人真的搜过的话，量出搜索现在找对了几句。
- 不装新东西，把 `LIKE` 的几个老毛病改好。
- 说得出还剩哪几种是它治不了的，和现在值不值得换。

### 不讲

全文搜索、打错字怎么找、按意思找、专门的搜索引擎。后面几个主题会讲。

### 依据

[Postgres：LIKE 和 ILIKE](https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-LIKE)、[Postgres：ALL（数组）](https://www.postgresql.org/docs/current/functions-comparisons.html)、[Postgres：索引的种类](https://www.postgresql.org/docs/current/indexes-types.html)、[Postgres：CREATE FUNCTION](https://www.postgresql.org/docs/current/sql-createfunction.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `setup.sql`、`find.sql`、`score.sql`，给没找到的九句各写一个原因 | 11 句找到 2 句；九个原因里，至少认出空格、大小写、书名里没有这个词 |
| 2 | 改 `find.sql`：按空格拆开，大小写不计较，书名和说明一起找，再量一次 | 找到 5 句；说得出 `AI` 为什么本来对，现在反而不对了 |
| 3 | 让客人打的 `%` 和 `_` 只当普通的字，再量一次 | 找到 6 句；只搜一个 `%`，出来 1 本，不是 18 本；只搜几个空格，出来 0 本 |
| 4 | 排先后：书名里全都有的在前，再按卖出多少，再量一次 | 找到 7 句，“英语”那句排到了第 1 |
| 5 | 往表里凑二十万本，量快慢，再删掉；最后给剩下的四句分类，写三行话回这张票 | 记下前后两个时间；四句各说得出为什么 `LIKE` 治不了；三行里有现在的成绩、没解决的、建议 |

### 清理

- 接着做这一组的，文件夹和数据库都留着。
- 不做了，在 `books-search` 里删，只删开头记下的那一个。`container.id` 或者 `made.txt` 找不到了，就写“待查”，不删。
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
  [ -s made.txt ] && db < which.sql | diff made.txt - && "$PG/dropdb" -i -h "$PG_HOST" -p "$PG_PORT" "$PG_DB"
  ```

- 没有问你删不删，就是对不上，不管有没有打出别的字。跳过，不删，也不要手打一句 `dropdb` 硬来。删掉了的，把 `made.txt` 也删掉。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`LIKE` 照着字对，`%` 是“这里有什么都行”。`find_books` 是一个存在数据库里的函数，后面只改它里面的查询，尺子不动。
- 必讲：改搜索之前，先有尺子。真的项目里，这张表从搜索记录里来，挑没找到的、找了好几次的，再问一问他到底要哪一本。
- 提示：① `db < setup.sql`，再 `db < find.sql`，再 `db < score.sql`。 ② “排第几”空着，是根本没找到；有数字、又不是 `t`，是找到了，排得太后。 ③ 第 3 句两头各有一个空格，把它圈出来看。
- 开头的 `NOTICE` 是说旧表本来就没有，不是报错。
- 参考答案：找到的是 1 和 8。2 是大小写；3 是多了空格；4 是两个词倒过来；5 的“雅思”只在说明里；6 的 `%` 被当成“什么都行”，排到第 4；7 是没有先后，排到第 5；9 多了一个 s；10 打错了；11 书上没有这几个字。
- 过关前问：搜索记录要拿来当尺子，有什么要小心的？
- 参考答案：里面可能有人名、电话、病。只留搜的话和次数，不连着是谁搜的，过一段时间就删。

**第 2 步**
- 只说要求，他写。先说两个他多半没见过的：`regexp_split_to_table(words, '\s+')` 按空格把一段字拆成几行；`ILIKE ALL (数组)`，数组里每一个都对上才算。
- 提示：① 先用 `WITH parts AS (…)`，把拆开的词用 `array_agg('%' || w || '%')` 收成一个数组。 ② 空的不要：`WHERE w <> ''`。 ③ 书名和说明接成一段：`b.title || ' ' || b.note`。
- 参考答案：

  ```sql
  CREATE OR REPLACE FUNCTION find_books(words text)
  RETURNS TABLE (id integer, title text)
  LANGUAGE sql STABLE AS $$
    WITH parts AS (
      SELECT array_agg('%' || w || '%') AS ps
      FROM regexp_split_to_table(words, '\s+') AS w
      WHERE w <> ''
    )
    SELECT b.id, b.title
    FROM books AS b, parts
    WHERE b.title || ' ' || b.note ILIKE ALL (ps)
  $$;
  ```

- 必讲：`AI` 原来排第 1，因为大小写分得清。现在 `Training`、`Rainy`、`Daily`、`email` 里都有 ai，把它挤下去了。改一处，要整张表一起量，就是为了看见这种。
- 中文输入法打的空格是宽的，`\s` 在这里也认，可以加一句试试。
- 过关前问：两个词改成“有一个对上就算”，会怎样？
- 参考答案：出来的更多，也更杂。“数学 高二”会把所有数学书都带出来，就更要靠先后了。

**第 3 步**
- 请他先猜，再跑：`SELECT count(*) FROM find_books('%');`，再试 `'_'` 和 `'   '`。
- 必讲：参数挡得住注入，挡不住这个。`%` 在 `LIKE` 里本来就有意思，要在前面加 `\`。先换 `\`，再换 `%` 和 `_`，次序不能倒。
- 提示：① `replace(w, '%', '\%')`。 ② 三个 `replace` 一层套一层，最里面的那个换 `\`。 ③ 只有空格的时候，拆完一个词也没有，`array_agg` 给的是 `NULL`，对不上任何一本，所以是 0。
- 参考答案，只换 `array_agg` 这一行：

  ```sql
  SELECT array_agg('%' || replace(replace(replace(w, '\', '\\'), '%', '\%'), '_', '\_') || '%') AS ps
  ```

- 过关前问：有人把空的情况写成 `'{}'`，一个空数组，会怎样？
- 参考答案：一条也没有要对的，`ALL` 就算成立，整间店都出来了。

**第 4 步**
- 先讲：没写 `ORDER BY`，先后不作数。客人多半只看前几个。
- 提示：① 真假也能排，`true` 比 `false` 大，要它在前就写 `DESC`。 ② 第一关：`(b.title ILIKE ALL (ps)) DESC`。 ③ 第二关：`b.sold DESC`，最后加上 `b.id`，免得一样多的时候跳来跳去。
- 参考答案，接在 `WHERE` 那句后面：

  ```sql
  ORDER BY (b.title ILIKE ALL (ps)) DESC, b.sold DESC, b.id
  ```

- 过关前问：按卖出多少排，会亏了谁？
- 参考答案：新来的书，还没卖过，永远在后面，也就更卖不掉。先后是一个决定，不只是技术。

**第 5 步**
- 量之前，先给他 `time.sql`，跑一次，记下第三个时间：

  ```sql
  \timing on
  SELECT id, title FROM find_books('微积分');
  SELECT id, title FROM find_books('微积分');
  SELECT id, title FROM find_books('微积分');
  ```

- 再给他 `fill.sql`，跑完再跑一次 `time.sql`：

  ```sql
  INSERT INTO books (id, title, note, sold)
  SELECT 100000 + n, 'filler ' || md5(n::text), '凑数的', 0
  FROM generate_series(1, 200000) AS n;
  ANALYZE books;
  ```

- 必讲：每本都要看一遍，书多了，时间跟着长。普通的索引按开头排，两头都有 `%` 的用不上。写这份 prompt 时试的那次，十八本不到 1 毫秒，二十万本约 100 毫秒，每台电脑不同。
- 量完就删：`DELETE FROM books WHERE id > 100000;`，应该说删了 200000 行。凑数的编号都从 100001 起，原来那十八本不会碰到。再跑一次 `score.sql`，还是 7。
- 剩下四句的答案：`AI`，词夹在别的词里；`databases`，词形变了；`pyhton`，打错了；“小朋友学写代码”，意思对，字一个也不一样。前三种下一个主题治，最后一种要按意思找。
- 提示：① 三行里先写成绩：11 句，从 2 到 7。 ② 再写没解决的四句。 ③ 建议要有条件：书到多少、慢到多少，再做下一步。
- 过关前问：老板说：“那就是六成多，不如直接上搜索引擎？”你怎么回？
- 参考答案：说得通就行。比如：这十一句不多，只能看出毛病在哪，不能当成全店的成绩。书只有几千本，Postgres 自己还有办法没用上，先试，量过还不行再加新东西。

### 跳过小题的答案（只给 AI 看）

1. 找不到。书名里没有连着的“短篇 英国”。拆成两个词，各找各的。
2. 它的意思是“随便一个字”，所有的书都出来了。要先换成 `\_`。
3. 不一定。没写，数据库就不管先后，今天一样，不等于明天一样。
4. 不会。普通的索引按开头排，这里只知道中间。

### 常见错误（只给 AI 看）

- 看着某一句改，改好了就停，没有整张表再量，不知道弄坏了哪一句。
- 先换 `%`，再换 `\`，把刚加上的反斜杠又换了一次。
- 把 `score.sql` 里的前三改成前十，成绩一下好看了。尺子不能跟着人变。
- 把 11 句里的 7 句，说成“搜索准确率 64%”。
- 改了 `find.sql`，忘了 `db < find.sql`，量的还是旧的那个。

### 讲清楚

1. 同事说：“`LIKE` 太土了，换掉吧。”你怎么说？
2. 英文试一句：When is a plain LIKE search no longer enough?

答案要点（只给 AI 看）：

1. 先看量出来的。拆词、大小写、先后，这些换了什么都要做。它治不了词形、错字和意思，等这几种占得多了，或者慢了，再换。
2. It matches letters, not words. It has no idea about typos, word forms, meaning or ranking, and with a leading wildcard it reads every row. I measure real searches first, then decide.

### 下一个主题

Postgres 自己会搜：词形、错字和中文。
