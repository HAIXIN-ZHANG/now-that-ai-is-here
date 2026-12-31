---
name: 按意思找：全比一遍，还是抄近路
line: 加了索引，快了，对的那一页也不见了。
need: 做过“把向量存进 Postgres”，会看 EXPLAIN
time: 约 55 分钟
out: 一张表：抄近路漏了多少，省了多少，值不值
checked: 2026-12-31
---
## 讲解

外公留下一架手风琴，有三个音不响了。你想在城里找个会修的。

最稳的办法，是把全城的人挨个问一遍。会修的有几位，哪一位手艺最好，一个也漏不了。问到最后一家，孩子都大学毕业了。

谁也不会这么找。你先问楼下开琴行的。他不会，不过他认得一个调钢琴的。调钢琴的说，乐团里有个拉手风琴的。拉手风琴的说，那你去找老秦，在旧货市场后面。

三个人，一下午，找到了。

### 一条一条全比

按意思找，就是在几万串数字里，找离你最近的几串。没有索引的时候，Postgres 用的是第一种办法，全比一遍。它慢，可是给你的前十名，就是真的前十名。

这个叫精确的找法（exact）。

### 问路

第二种办法也有名字，叫近似的找法（approximate）。常用的一种索引是 HNSW：先让每一串都认得附近的几个邻居，找的时候从一个地方进去，问它，你的邻居里谁离得更近？走过去，再问。走到问谁都没有更近的，就停。

它只问了几百个，不是几万个，所以快。

毛病也在这儿。旧货市场后面的老秦，是大家都认得的。还有一位，住在你家对门，修了四十年，手艺比老秦好。他不爱说话，没有人提起他。

你一直不知道有这么个人。没有人告诉你，漏了。

### 漏了多少，要自己数

普通的索引，加不加，答案都一样。这一种会变，而且不报错，不提醒，给你的十条看着都挺像样。

所以要自己数。拿几十个真的问题，先不加索引，全比一遍，把前十名抄下来，这就是标准答案。加上索引，再问一遍，看十条里有几条是对的。十条里有九条，就叫召回率（recall）90%。

召回率说的是“和全比一遍比，差多少”，不是“找得对不对”。全比一遍也找错的，那是 Embedding 的事，这里看不出来。

### 问多宽

不满意，可以叫它多问几个人。`hnsw.ef_search` 是它一路上手里留着几个人选，写这篇时默认是 40。调大，漏得少，也慢。

这里没有白占的便宜。调到一个都不漏的时候，它很可能比全比一遍还慢。那还绕这个圈子做什么？

所以先问有多少条。几千条，几万条，全比一遍常常就够快了，又准，又不占地方。到了几十万、几百万，才轮到它。

### 又要近，又要姓陈

再加一个条件：会修手风琴，还得姓陈。

照着问路的办法，它找到一个近的，一看，不姓陈，扔掉；再找一个，也不姓陈。要是一百个人里才有一个姓陈的，它走很远的路，手里也没有几个。

以前的 pgvector 走一圈就停，说好给你十条，也许只有一条，也不解释。2026 年 12 月出的 1.0，默认会接着往下找，直到凑够。凑够了，路也走长了，该漏的还是会漏。

其实换个次序就好。先翻户口本，把姓陈的都挑出来，一共就几百个人，挨个问，一会儿就问完了，一个也不漏。

先筛，再比。筛完剩得少，就别抄近路了。

老秦把手风琴修好了，三个音都响。你在楼道里拉了一段，对门开了。

“这个音，”那位老人说，“还低了一点。”

## 主题 · 按意思找：全比一遍，还是抄近路

### 开始前问

1. 普通的索引，加了以后，查出来的结果会变吗？
2. 你手上要按意思找的东西，大约有多少条？

### 起始代码

“搜索”这一组共用一个文件夹 `books-search` 和里面那个数据库。打开终端，进到这个文件夹，跑下面这句，它会说连的是哪个库、里面有几本书：

```bash
source ./db.sh && echo 'SELECT current_database(), count(*) FROM books;' | db
```

看到 18，就通了。走 Docker 的，说容器没开（`is not running`），先敲 `docker start "$(cat container.id)"`。走 Postgres.app 的，再敲 `db < which.sql | diff made.txt -`，什么也没打出来才接着做。没有这个文件夹，或者不是 18 的，先去做这一组的第一个主题“LIKE 什么时候不够用”，再回来。下面会改表、加函数，别用在别人的库上。

场景：旧书店把五万页旧书扫了进来，每一页都算好了向量。同事加了 HNSW 索引，快了，可是有客人说，明明有的那一页，现在搜不到了。你来查。

数字是随便造的，不用调用 AI，不花钱。每页六十四个数，只用来看快慢和漏多少。新建 `make.sql`，跑一次约十几秒：

```sql
CREATE EXTENSION IF NOT EXISTS vector;
DROP TABLE IF EXISTS probes, pages;

-- 每一页六十四个数。先造三百个“话题”，每一页在自己的话题旁边晃一晃。
SELECT setseed(0.42);
CREATE TEMP TABLE themes AS
SELECT t, array_agg(random() - 0.5 ORDER BY d) AS center
FROM generate_series(1, 300) AS t, generate_series(1, 64) AS d GROUP BY t;

CREATE TABLE pages (
  id integer PRIMARY KEY,
  shelf text NOT NULL,
  embedding vector(64) NOT NULL
);
INSERT INTO pages
SELECT n, CASE WHEN n % 100 = 0 THEN 'rare' ELSE 'open' END,
       (SELECT array_agg(c + (random() - 0.5) * 2 ORDER BY d)
        FROM unnest(center) WITH ORDINALITY AS u (c, d))::vector(64)
FROM generate_series(1, 50000) AS n JOIN themes ON t = 1 + n % 300;

-- 五十个问题，也在话题旁边。
CREATE TABLE probes AS
SELECT n, (SELECT array_agg(c + (random() - 0.5) * 2 ORDER BY d)
           FROM unnest(center) WITH ORDINALITY AS u (c, d))::vector(64) AS embedding
FROM generate_series(1, 50) AS n JOIN themes ON t = n * 6;
ANALYZE pages;
SELECT count(*), (SELECT count(*) FROM probes) AS probes FROM pages;
```

`rare` 是绝版书，一百页里有一页。

先别建索引。`truth.sql`，全比一遍，把标准答案抄下来：

```sql
-- 没有向量索引的时候跑：全比一遍，得到的就是标准答案。
DROP TABLE IF EXISTS truth;
CREATE TABLE truth AS
SELECT p.n, f.id
FROM probes AS p
CROSS JOIN LATERAL (SELECT id FROM pages ORDER BY embedding <=> p.embedding LIMIT 10) AS f;
SELECT count(*) FROM truth;
```

`truth-rare.sql`，只在绝版书里找的标准答案：

```sql
DROP TABLE IF EXISTS truth_rare;
CREATE TABLE truth_rare AS
SELECT p.n, f.id FROM probes AS p
CROSS JOIN LATERAL (SELECT id FROM pages WHERE shelf = 'rare' ORDER BY embedding <=> p.embedding LIMIT 10) AS f;
```

`recall.sql`，拿现在的找法，和标准答案比：

```sql
SELECT current_setting('hnsw.ef_search', true) AS 看多宽,
       round(100.0 * count(t.id) / 500, 1) AS 找回百分之几,
       count(DISTINCT p.n) FILTER (WHERE t.id IS NULL) AS 漏过的问题
FROM probes AS p
CROSS JOIN LATERAL (SELECT id FROM pages ORDER BY embedding <=> p.embedding LIMIT 10) AS f
LEFT JOIN truth AS t ON t.n = p.n AND t.id = f.id;
```

### 跳过小题

1. （第 2 步）加了 HNSW 以后，十条都回来了，也没有报错，能说没漏吗？
2. （第 3 步）召回率 100%，客人还是说搜出来的不对，该去查哪里？
3. （第 4 步）只在某个客户自己的三百条里按意思找，要不要用 HNSW？

### 学完能做到

- 量得出一个向量索引漏了多少，快了多少。
- 调 `ef_search`，说得出换来什么、付了什么。
- 碰到要先筛再找的，知道什么时候该不用这个索引。

### 不讲

HNSW 里面怎么连线、`m` 和 `ef_construction` 怎么调、专门的向量数据库、把向量压小。

### 依据

[pgvector](https://github.com/pgvector/pgvector)（HNSW、Filtering、Monitoring、Upgrading 这几段）、[pgvector 改动记录](https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md)、[Postgres：EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `make.sql`，再跑两份标准答案；在 `recall.sql` 最前面加一行 `\timing on`，跑一次 | 五万页、五十个问题；找回 100%；记下时间 |
| 2 | 建 HNSW 索引，再把 `recall.sql` 跑两次 | 记下自己这台电脑上的：找回百分之几、有几个问题漏过、多久；用 `EXPLAIN` 看到它真的用了 `pages_near` |
| 3 | 把 `hnsw.ef_search` 改成 10、100、200、400，各量两次，填成一张表 | 看得出越大越全、越大越慢；圈出一个自己会选的，说得出和第 1 步比省了多少 |
| 4 | 只在绝版书里找：有 HNSW 时量一次；再拿掉它，给 `shelf` 建普通索引，量一次 | 后一种找回 100%，也更快；说得出为什么 |
| 5 | 给同事写回话：这五万页，索引留不留；什么时候再看 | 有两个数、一个建议、一个再看的条件；练习的四张表删掉 |

### 清理

- 做完只删这四张表：`DROP TABLE pages, probes, truth, truth_rare;`。先看一眼连的是哪个库。`books` 和 `asked` 别动，下一个主题还要用。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：没有索引的时候，得到的就是标准答案。所以要趁现在抄下来，等加了索引再抄，就是拿它自己和自己比。
- 必讲：真的项目里，这五十个问题要拿客人真的问过的。这里是造的。
- 提示：① 跑的次序：`make.sql`、`truth.sql`、`truth-rare.sql`、`recall.sql`。 ② “看多宽”那一栏写着 40，现在还没有索引，先不管它。 ③ 时间是五十个问题一起的，除以五十才是一个。
- 过关前问：已经是 100% 了，还要索引做什么？
- 参考答案：看时间够不够快。写这份 prompt 时试的那次，五十个一共约 290 毫秒，一个约 6 毫秒，其实够了。页数再多几十倍，才会难受。

**第 2 步**
- 给他 `index.sql`：

  ```sql
  \timing on
  CREATE INDEX pages_near ON pages USING hnsw (embedding vector_cosine_ops);
  \timing off
  SELECT pg_size_pretty(pg_table_size('pages')) AS 表, pg_size_pretty(pg_relation_size('pages_near')) AS 索引;
  ```

- 必讲：`vector_cosine_ops` 要和查的时候用的 `<=>` 配套。
- 提示：① 不改查询，再跑 `recall.sql`。 ② 用 `EXPLAIN` 看一句：`EXPLAIN SELECT id FROM pages ORDER BY embedding <=> (SELECT embedding FROM probes WHERE n = 1) LIMIT 10;`。 ③ “漏过的问题”是五十个里，至少漏了一条的有几个。
- 试的两次，默认 40 时找回 63% 和 67%，五十个问题里有四十七八个漏过。索引 27 MB，表才 15 MB。每次建出来的都不太一样。这是那台电脑上的数，不是及格线，他的高一点低一点都不算错，记他自己的。
- 必讲：这批数字是造的，散得很开，比真的难找。真的 Embedding 多半会好一些，好多少要自己量，不能拿这个数去说 HNSW 不行。
- 过关前问：有人搜，十条都回来了，页面上看得出漏了吗？
- 参考答案：看不出。只有和标准答案比，才知道。

**第 3 步**
- 提示：① 在 `recall.sql` 最上面加一句 `SET hnsw.ef_search = 100;`。 ② 每个数跑两次，看第二次。 ③ 表里要有三栏：多宽，找回多少，多久。
- 试的两次大约是这样，时间是五十个问题一起的。只拿来看越宽越全、越宽越慢，不拿来对答案：

  | `ef_search` | 找回 | 时间 |
  |---|---|---|
  | 10 | 33% 到 36% | 40 到 70 毫秒 |
  | 40 | 63% 到 67% | 50 到 110 毫秒 |
  | 100 | 84% 到 86% | 90 到 110 毫秒 |
  | 200 | 93% 到 95% | 260 到 310 毫秒 |
  | 400 | 98% 到 99% | 370 到 410 毫秒 |

- 必讲：到 200，时间已经和全比一遍差不多，还漏着几条。五万页、六十四个数，抄近路不划算。真的 Embedding 一条上千个数，全比一遍会慢得多，所以这条线在哪，要拿自己的量。
- 过关前问：改成 `SET` 以后，别的人搜也跟着变吗？
- 参考答案：不会，只管这一次连接。要在程序里每次设，或者用 `ALTER DATABASE … SET`。

**第 4 步**
- 先请他猜：一百页里才有一页，加了这个条件，HNSW 会更准还是更不准？
- 给他 `rare.sql`：

  ```sql
  SELECT count(f.id) AS 拿回几条, round(100.0 * count(t.id) / 500, 1) AS 找回百分之几
  FROM probes AS p
  LEFT JOIN LATERAL (
    SELECT id FROM pages WHERE shelf = 'rare' ORDER BY embedding <=> p.embedding LIMIT 10
  ) AS f ON true
  LEFT JOIN truth_rare AS t ON t.n = p.n AND t.id = f.id;
  ```

- 提示：① 先跑一次，看拿回几条、找回多少、多久。 ② `DROP INDEX pages_near;`，再 `CREATE INDEX pages_shelf ON pages (shelf);`，再 `ANALYZE pages;`。 ③ 再跑一次。
- 试的那次：有 HNSW 时，拿回 500 条，找回约 82%，一秒多；换成普通索引，找回 100%，约 24 毫秒。先挑出五百页，再全比，当然快。
- 必讲：pgvector 1.0 起，默认会接着找，直到凑够十条。更早的版本不会。请他先在 `rare.sql` 最上面加 `SET hnsw.iterative_scan = off;`，照老样子跑一次：五十个问题本该拿回五百条，只回来十几条。问他工作里用的是哪一版，`SELECT extversion FROM pg_extension WHERE extname = 'vector';`。
- 次序注意：先试完 `off` 那次，再拿掉 HNSW。
- 过关前问：“谁有权看哪一页”，放在比之前筛，还是比完再挑？
- 参考答案：放在同一句的 `WHERE` 里。拿出来以后再挑，可能一条都不剩，还多经了一次手。

**第 5 步**
- 提示：① 写两个数：现在漏多少，全比一遍要多久。 ② 建议要能反悔：索引拿掉，再加很容易。 ③ 再看的条件写成数，比如“到五十万页，或者一次超过 200 毫秒”。
- 过关前问：同事说：“那以后永远别用 HNSW。”你怎么回？
- 参考答案：不是。它是给条数多、能忍一点漏的地方用的，用之前先量一次，写下量的是哪一批数据。

### 跳过小题的答案（只给 AI 看）

1. 不能。它总会给十条，漏没漏，要和全比一遍的结果比。
2. 去查 Embedding、切块、或者那一页到底有没有收进来。召回率只说它和全比一遍一样。
3. 不用。先用普通的列挑出那三百条，全比一遍，又准又快。

### 常见错误（只给 AI 看）

- 加了索引以后才去抄标准答案。
- 只量时间，不量漏了多少，说“快了十倍，没有影响”。
- 拿随便造的数字量出来的召回率，写进自己项目的说明里。
- 建索引用了 `vector_l2_ops`，查用 `<=>`，索引没人用，以为自己量的是 HNSW。
- 照旧文章说“一筛就凑不够条数”。先看版本。

### 讲清楚

1. 产品说：“别家都用向量索引，我们怎么不加？”你怎么说？
2. 英文试一句：When would you not use an approximate vector index?

答案要点（只给 AI 看）：

1. 拿出两个数：全比一遍要多久，加了以后漏几成。现在不加，又快又不漏；写好到多少条再看。
2. When exact search is already fast enough, or when a filter leaves only a small set of rows. An approximate index can miss results without any error, so I measure recall against exact search before I use one.

### 下一个主题

按字和按意思合起来，怎么知道真的变好了。
