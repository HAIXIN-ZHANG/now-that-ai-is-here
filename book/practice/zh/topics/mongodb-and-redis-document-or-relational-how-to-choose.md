---
name: 文档数据库和关系数据库怎么选
line: 老师换了个电话，要改三百份报名表。
need: 会 JOIN，知道外键是管什么的
time: 约 50 分钟
out: 同一份资料的两种放法，和一份说得出理由的选择
where: signup-db
checked: 2026-12-30
---
## 讲解

搬家的时候，有两种人。

一种按箱子装：这一箱是卧室的，床单、台灯、没看完的书，全在里面。到了新家，打开一箱，今晚就能睡。

一种按类别装：所有的灯在一箱，所有的书在一箱。找一本书快得很，可是第一天晚上，要开六个箱子才凑得齐一张床。

数据怎么放，也就是这两种。

### 一箱一间屋：文档

文档数据库里，一条资料是一份文档，长得就像 JSON：

```json
{
  "title": "周末读书会",
  "when": "2027-03-06",
  "place": { "name": "河边图书馆", "address": "1 River St" },
  "guests": ["小满", "老陈"]
}
```

要显示这一场活动，拿这一份就够了，地点、来的人都在里面，不用到处去凑。MongoDB 是用得最多的一个。

每份文档还可以长得不一样。读书会有书名，徒步有路线，各写各的，不用先去改表。

### 灯归灯，书归书：关系

关系数据库里，活动一张表，地点一张表，来的人一张表，用编号连起来。要显示一场活动，就 `JOIN` 一下。

麻烦一点，换来的是：**一件事只写在一个地方。**

图书馆搬了家，地址改一行，所有活动都对了。放在文档里的话，三百场活动，每一份里都抄着旧地址，得一份一份改。漏了几份，也没有谁会提醒你。

它还会管你。人数写成负的，不许；报了一场不存在的活动，不许；少填一格，不许。

### “不用先定好格式”，是谁在付钱

常听到的一句是：文档数据库灵活，不用设计表。

写进去的时候，确实不用。可是读出来的那一段代码，总得知道人数那一格叫什么。有一天谁手滑，把 `guests` 写成了 `geusts`，存进去了，没有人拦。月底统计，少了一场，你查了半天，查的是统计的代码。

格式没有消失，是从数据库里，搬到了每一段读它的代码里。

所以认真用 MongoDB 的团队，也会写校验的规则，也会先想好每份文档长什么样。MongoDB 自己就带着这个功能，叫 schema validation。

反过来，几件常听说的事，已经不是分别了。MongoDB 也有事务，能一次改好几份文档，不过它要跑成一组副本才行。关系数据库也能放 JSON。各自都长出了对方的那只手。

### 先问怎么读，怎么改

别从“哪个更新”开始想，从你的资料开始想。

| 问一句 | 偏文档 | 偏关系 |
|---|---|---|
| 读的时候 | 总是一整份一起拿 | 从各种方向查，还要统计 |
| 里面那块，别处也用吗 | 只属于它自己 | 好多条共用，会改 |
| 每条长得 | 差很多，还常变 | 差不多 |
| 写错了 | 问题不大，读的时候再说 | 是钱，是名额，不能错 |

一篇带着各种图片、引用、段落的文章，像左边。报名、订单、库存，像右边。

还有一样要防着：一份文档会不会一直长。评论全塞在文章里，今天三条，火了以后三万条，每次读文章都得搬上。MongoDB 一份文档最大是 16 MB，真撞到那堵墙之前，早就慢了。

### 抄一份，有时是对的

抄，也不总是错。

下单时的价钱，就该抄进订单里。以后涨价了，这张旧订单还得是当时的价。这不是“没改到”，这是记录。

分清楚两种：**当时是什么**，抄；**现在是什么**，指过去。

### 不必只选一边

Postgres 里有一种列叫 `jsonb`，一格里放一整份 JSON，还查得到里面的东西。于是常见的放法是：要紧的、共用的、要算的，老老实实做成列；每一条都不一样的那点零碎，放进一格 `jsonb`。

多数后端从一个 Postgres 开始，就够走很远。等真有一块资料，形状特别散，量也特别大，再为它添一个文档数据库。多一个数据库，就多一份备份、多一份监控，半夜也多一个可能叫醒你的。

进了一家用 MongoDB 的公司，也不必觉得它选错了。先去问一句，当时为什么这么选。答案常常挺有道理，偶尔也只是，那一年大家都在用。

## 主题 · 文档数据库和关系数据库怎么选

### 开始前问

1. 说一个你做过或常用的东西，它存的一条资料里，都有哪几块？
2. 那几块里，哪一块别的资料也在用？

### 起始代码

SQL 和 Postgres 那一组的文件夹是 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。没有这个文件夹，或者连不上的，先去做“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_shape'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_shape` 也跟着换。后面建的、删的，都只在这一格里。

今天不装 MongoDB。文档的那种放法，用 Postgres 的 `jsonb` 列来试，碰到的好处和麻烦是一样的，只是查询的写法不同。

新建 `shape.sql`：

```sql
SET search_path TO lesson_shape; -- 后面的都只在这一格里
DROP TABLE IF EXISTS shape_docs;

-- 一条报名是一份文档，要用的全在里面。
CREATE TABLE shape_docs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  doc jsonb NOT NULL
);

INSERT INTO shape_docs (doc) VALUES
  ('{"student": "小林", "people": 2, "course": {"name": "英语", "price": 80, "teacher": {"name": "Anna", "phone": "0400 000 001"}}, "extra": {"level": "B1"}}'),
  ('{"student": "阿雅", "people": 1, "course": {"name": "英语", "price": 80, "teacher": {"name": "Anna", "phone": "0400 000 001"}}, "extra": {"level": "A2"}}'),
  ('{"student": "老周", "people": 1, "course": {"name": "编程", "price": 120, "teacher": {"name": "Ben", "phone": "0400 000 002"}}, "extra": {"laptop": true, "system": "Windows"}}'),
  ('{"student": "小美", "people": 3, "course": {"name": "数学", "price": 95.5, "teacher": {"name": "Anna", "phone": "0400 000 001"}}, "extra": {}}'),
  ('{"student": "阿强", "poeple": 2, "course": {"name": "英语", "price": 80, "teacher": {"name": "Anna", "phone": "0400 000 001"}}, "extra": {"level": "B1"}}');
```

`doc->'course'` 是往里走一层，拿到的还是 JSON；`doc->>'student'` 是拿出文字。再建一个 `ask.sql`，第一行也写上 `SET search_path TO lesson_shape;`，下面的查询和新表都写在里面。

### 跳过小题

1. （第 1 步）把老师的电话抄在每一份报名里，读的时候有什么好处？
2. （第 2 步）老师换了电话，这样放会出什么事？
3. （第 3 步）报名时的价钱，该抄一份，还是该指过去？为什么？

### 学完能做到

- 说得出两种放法各自省了什么、又把麻烦放到了哪儿。
- 分清哪些该抄一份，哪些该指过去。
- 按怎么读、怎么改来选，还知道可以两种一起用。

### 不讲

MongoDB 的命令（下一个主题）、分片和副本、图数据库和别的种类、`jsonb` 的索引怎么调。

### 依据

[MongoDB：数据建模](https://www.mongodb.com/docs/manual/data-modeling/)、[MongoDB：文档大小的上限](https://www.mongodb.com/docs/manual/reference/limits/)、[MongoDB：校验](https://www.mongodb.com/docs/manual/core/schema-validation/)、[MongoDB：事务](https://www.mongodb.com/docs/manual/core/transactions/)、[Postgres：JSON 类型](https://www.postgresql.org/docs/current/datatype-json.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `shape.sql`；用一句查询拿到 1 号报名的全部；再查出英语水平是 B1 的人 | 第一句不用 `JOIN` 就什么都有了；第二句是小林和阿强 |
| 2 | 数每门课一共几个人；再给 Anna 换电话，先只改英语的那几份，然后查她的电话有几个 | 英语是 3，本该是 5，找得出是谁少算了、为什么没人拦；Anna 有了两个电话 |
| 3 | 改成关系的放法：老师、课、报名三张表，报名里留一格 `jsonb` 放零碎，也留下报名时的价钱；把五条搬过来 | 直接搬，数据库拒绝了，说的是 `people`；处理好以后五条都在；英语是 5 |
| 4 | 在新表里做同样三件事：看一条报名的全部，给 Anna 换电话，查水平是 B1 的 | 换电话只改了一行；B1 还是那两位；说得出哪一件比原来麻烦了 |
| 5 | 三样东西，各选一种放法，写两三句理由：诊所的预约；一个装各种小工具的网站，每种工具的设置都不同；聊天记录 | 每样都答了“怎么读”和“怎么改”；至少有一样写了什么情况下会改主意 |

### 每步怎么带（只给 AI 看）

表都在 `lesson_shape` 这一格里，随时可以扔了重来。

**第 1 步**
- 提示：① `SELECT jsonb_pretty(doc) FROM shape_docs WHERE id = 1;`。 ② 水平在 `extra` 里：`doc->'extra'->>'level' = 'B1'`。
- 必讲：一份就够，这是文档放法真正的好处，不要一上来就说它不好。
- 过关前问：编程那一条没有 `level`，查的时候为什么不报错？
- 参考答案：没有这一项，拿出来是空，比不上 `'B1'`，就不算它。

**第 2 步**
- 不要先告诉他有一条写错了，让他自己看见 3 觉得不对。
- 提示：① `sum((doc->>'people')::int)`，按 `doc->'course'->>'name'` 分组。 ② 看看阿强那一条，字段拼成了 `poeple`。 ③ 改电话用 `jsonb_set(doc, '{course,teacher,phone}', '"0400 000 009"')`，新值外面有单引号，里面还有双引号。
- 只改英语的，是 3 行；数学那条里还是旧电话。
- 必讲：程序员没有写错哪一句，是同一件事放在了四个地方。
- 过关前问：加一个 `CHECK`，要求每份都得有 `people`，行不行？
- 参考答案：行，MongoDB 也有类似的校验。那就等于又定了格式，说明这一格本来就该是列。

**第 3 步**
- 参考的三张表：`shape_teachers (id, name UNIQUE, phone)`；`shape_courses (id, name UNIQUE, price, teacher_id REFERENCES …)`；`shape_signups (id, course_id REFERENCES …, student, people integer NOT NULL CHECK (people > 0), price, extra jsonb NOT NULL DEFAULT '{}')`。
- 可以用 `INSERT … SELECT` 搬，写不出的，五条手写也行，重点不在这里。
- 直接搬报的是 `null value in column "people"`。阿强的，用 `coalesce(doc->>'people', doc->>'poeple')::int`。
- 真的项目里，不能看着像就改，要回去问一句当时报了几位。
- 必讲：课现在多少钱，在课那张表；这个人当时付多少钱，在报名里。两个都叫价钱，不是同一件事。
- 过关前问：`extra` 里也可能写错字，怎么办？
- 参考答案：还是没人拦，所以只放丢了也不要紧的。哪天要拿它算钱、算人数，就搬出来做成列。

**第 4 步**
- 提示：`UPDATE shape_teachers SET phone = … WHERE name = 'Anna'`，是 `UPDATE 1`。看全部要 `JOIN` 两次。
- 过关前问：看一条要 `JOIN` 两次，会不会很慢？
- 参考答案：按编号连，有主键的索引，很快。麻烦的是人要多写几句，不是机器。

**第 5 步**
- 没有唯一答案，看理由。参考：预约，关系，不能重，要从医生、日期、病人几个方向查；工具的设置，每种不同，又总是整份读，`jsonb` 或文档都行；聊天记录，一条消息一行，不要整段对话塞成一份，它会一直长。
- 说“因为数据量大”的，追问一句：多大？读多还是写多？
- 过关前问：团队里没有人用过 MongoDB，这算不算理由？
- 参考答案：算。备份、监控、出了事谁会修，都是选的一部分。

### 跳过小题的答案（只给 AI 看）

1. 拿一份就全有了，不用再去别处凑。
2. 每一份都要改，漏了就有两个电话，没人提醒。
3. 抄一份。它是当时付的价，以后涨价也不该变。

### 常见错误（只给 AI 看）

- 因为“不用设计表”选文档数据库，三个月后每段代码都在猜字段有没有。
- 在 MongoDB 里照着关系的样子拆成十个集合，再在代码里自己拼。
- 把会一直变长的东西塞进一份文档。
- 把所有的列都放进一格 `jsonb`，等于没用上数据库。

### 讲清楚

1. 同事说：“用 MongoDB 吧，需求老在变，不用改表。”你怎么聊？
2. 英文试一句：When would you choose a document database over a relational one?

答案要点（只给 AI 看）：

1. 先问哪一块在变。只是零碎的在变，关系表里加一格 `jsonb` 就行。格式变了，老数据也还在，读的代码照样要认两种，这份活没有少。
2. When I almost always read and write one whole document, the shape varies a lot, and the parts inside aren't shared. If the data has many relationships, or I need reports and strict rules, I'd start with a relational database.

### 下一个主题

MongoDB 的增查改删：真的进去存几份，改几份。
