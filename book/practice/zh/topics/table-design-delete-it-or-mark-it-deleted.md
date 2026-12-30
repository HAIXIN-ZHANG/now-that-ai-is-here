---
name: 真删还是标记删除
line: 他取消了，又想报回来。它说：你已经报过了。
need: 会写唯一约束和外键，做过增查改删
time: 约 50 分钟
out: 一套取消得掉、报得回来、也真的删得干净的报名表
where: signup-db
checked: 2026-12-30
---
## 讲解

社区合唱团有本花名册。谁不唱了，团长就把那一页撕下来。

年底做纪念册，要印上今年每场演出的人。春天那场，照片上站着二十三个，花名册里只剩十九页。照片里第二排左三笑得最开心的那位，没有人想得起来叫什么。

第二年又走了四位。团长学乖了，一页也不撕，只在角上写“已离团”。到了发演出通知，十九个人都收到了，包括在外地带孙子的那四位。

### 两种办法，各欠一样东西

撕掉的，数据库里是 `DELETE`，那一行没了，以后问起来答不上。

写在角上的，叫标记删除，也叫软删除（soft delete）：行还在，另外记一笔它不算数了。欠下的是另一样，从此以后每一次查，都得记得把它们排除在外。忘一次，外地的那四位就又收到通知了。

没有哪一种总是对的。得先弄清楚，人家说“删掉”的时候，到底想要什么。

### 很多“删”，其实不是删

退团、取消订单、下架商品、停开一门课，嘴上说删，说的却是一件真的发生过的事，有时间，有时候还有原因。这种就照实记下来：

```sql
CREATE TABLE singers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  phone text,
  joined_on date NOT NULL,
  left_on date
);
```

`left_on` 空着，就是还在唱；填了，就是那天离开的。它比 `is_deleted` 多说了一句“什么时候”，而这一句，年底总会有人问。

起名字也有讲究。`left_on`、`cancelled_at`、`closed_at`，读的人一眼知道出了什么事。一列 `deleted`，什么都装，过两年谁也说不清是退团、录错了，还是被团长请走的。

### 别指望每个人都记得

每句查询都要带上 `WHERE left_on IS NULL`，这种事靠记性是靠不住的。给在唱的人单独开一扇门：

```sql
CREATE VIEW current_singers AS
SELECT id, name, phone, joined_on FROM singers WHERE left_on IS NULL;
```

平时查 `current_singers`，要翻旧账才去查 `singers`。视图不存东西，只是把那句条件替你记着。

新来的人不知道有这扇门，照样会直接去查大表。所以值得写在表的说明里，也值得在代码里只留一个地方去碰那张大表。

### 走了的人，还占着位子

手机号不许重复，很合理，加了唯一约束。过了半年，带孙子的四位里有一位回来了，登记，报错：手机号已经有了。

旧的那一行还在，还占着那个号。可要是把约束拿掉，同一个人连点两下，就又成了两行。

要的规矩其实是：**在唱的人里面**，手机号不许重。Postgres 里可以照着原话写，拿它换掉原来的约束：

```sql
CREATE UNIQUE INDEX one_active_phone ON singers (phone) WHERE left_on IS NULL;
```

这叫部分索引（partial index），只管 `left_on` 空着的那些行。离开过几次都行，同时在唱的，只能有一个。

还有外键也要想一遍。离团的人还在表里，新的演出名单一样能指到他，外键不会拦，因为那一行真的在。

### 有人要的，就是真的没了

有位团员早就不唱了，她女儿来说：我妈的名字和电话，请你们删掉。

这时候写一句“已离团”，等于嘴上答应，手上没动。她要的是真的没有了。很多地方的法律，也给了人这样要求的权利，具体怎么算、有没有必须留的，得问懂的人，不是写代码的人拍脑袋定。

可演出人数还想留着。折中的办法是只抹掉能认出是谁的，留下“有一个人，几月几号入团，几月几号离开”：

```sql
UPDATE singers SET name = '已删除的团员', phone = NULL WHERE id = 3;
```

电话那一列许空，清掉就好。名字建表时写了不许空，清空它不答应，就换成一句谁都能用的话。

能不能认出来，要连着别的列一起看。一个十几个人的团，要是还记着“1958 年生，男低音”，和写名字也差不多了。

抹掉表里的，还有别处的：导出去的表格、日志、备份。备份通常不能一条条改，那就讲明白它多久以后会过期，中间恢复了，要记得再删一次。

### 动手之前，先问这几句

| 问 | 答“是”的话 |
|---|---|
| 这是一件发生过的事吗？ | 用时间列记下来，别叫删除 |
| 只是录错了，没人用过？ | 真删 |
| 有别的行指着它吗？ | 别删，标记停用 |
| 本人要求删掉个人信息吗？ | 真删，或者抹到认不出来 |
| 只是怕后悔？ | 留几天，到期真删，把期限写下来 |

最后一种最常见，也最容易没有下文。“先标记着”，标记了六年，表里九成的行都是标记着的。

## 主题 · 真删还是标记删除

### 开始前问

1. 在什么软件里删过东西，后来又从回收站找回来？有没有删了却发现还在的？
2. `signup-db` 文件夹还在吗？装 Postgres 的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

设计表这一组接着用 SQL 那一组的 `signup-db` 文件夹。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -l`，列得出几个库，就通了。没有这个文件夹，或者连不上的，先去做 SQL 和 Postgres 的第一个主题“装 Postgres，连上去”，再回来。

这一组单独用一个库，叫 `signup_design`。刚才列出来的名字里没有它，就 `createdb signup_design`。已经有了，是上次做这一组建的，接着用；不是，或者说不准，就不要动它，另起一个名字，后面三处 `signup_design` 都跟着换。

以后每次都写清楚跑到哪个库里：`psql -d signup_design -f 文件.sql`。走 Docker 那条路的，写成 `psql -d signup_design < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

表都放进一个叫 `design` 的 schema，它像库里的一个抽屉。每个文件的开头都是这一段，所以改了设计，整个文件再跑一次就行：

```sql
SELECT current_database() = 'signup_design' AS ok \gset
\if :ok
\else
  \echo 停：连的不是 signup_design，什么也没动
  \quit
\endif

DROP SCHEMA IF EXISTS design CASCADE;
CREATE SCHEMA design;
SET search_path TO design;
```

上半段是看门的：连错了库，它就停在那里。下半段会把 `design` 这个抽屉连同里面的东西一起扔掉，抽屉外面要是有靠着它的，比如一个从它那里取数的视图，也会跟着没。所以这个库只放这一组的练习，自己想留的不要放进来。后面要试的查询，接着写在同一个文件的最后，整个再跑。另开一个窗口去查的，先敲 `SET search_path TO design;`，不然它会说没有这张表。

新建 `cancel.sql`，开头是上面那一段，接着这一段：

```sql
CREATE TABLE students (
  id integer PRIMARY KEY,
  name text,
  email text
);

CREATE TABLE signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id integer NOT NULL REFERENCES students (id),
  course text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, course)
);

INSERT INTO students VALUES
  (1, '小林', 'lin@example.com'),
  (2, '王小周', 'zhou@example.com'),
  (3, '陈晨', 'chen@example.com');

INSERT INTO signups (student_id, course) VALUES
  (1, '英语'), (2, '英语'), (3, '英语'), (1, '编程'), (3, '数学');
```

### 跳过小题

1. （第 1 步）取消报名用 `DELETE`，月底还算得出取消率吗？
2. （第 2 步）加了 `cancelled_at`，原来的查询要不要改？
3. （第 3 步）`UNIQUE (student_id, course)` 还在，取消过的人能再报吗？
4. （第 4 步）家长要求删除孩子的信息，填上 `cancelled_at` 够不够？

### 学完能做到

- 听到“删掉”，先问清是取消、录错，还是要抹去个人信息。
- 用时间列记取消，不让旧的行混进名单，也不挡住重新报名。
- 真要删个人信息的时候，说得出要动哪些地方，还能留下什么。

### 不讲

回收站的界面、给每次修改都留底、法律上具体要留多久、备份怎么做。

### 依据

[Postgres：只管一部分行的索引](https://www.postgresql.org/docs/current/indexes-partial.html)、[Postgres：视图](https://www.postgresql.org/docs/current/tutorial-views.html)、[Postgres：外键和删除](https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK)、[澳大利亚 OAIC：销毁或去除身份的个人信息](https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-11-app-11-security-of-personal-information)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 小林取消英语，先用 `DELETE`。然后校长问：英语一共有几个人报过，取消了几个？ | 只查得到 2 个报过的，取消的答不上来；说得出少了哪一件事 |
| 2 | 重来，加一列 `cancelled_at`，再取消一次；查英语的名单；建一个只看有效报名的视图 | 直接查表是 3 行，视图是 2 行；校长的两个数是 3 和 1 |
| 3 | 小林又想报英语了。先照原来的插入，看它怎么说；改掉约束，让他报得回来，又点不出两条 | 先见过 `duplicate key`；改完报成了，英语有效的 3 条；连点第二下还是被退回；一共能查到他两段英语报名 |
| 4 | 陈晨的家长要求删掉孩子的个人信息。写出要动哪些地方，再在表里做一遍；最后填一张“哪种情况用哪种办法”的表 | 表里找不到陈晨的名字和邮箱；英语报过几个人的数没变；四种情况都有办法和一句理由 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先让他照最直接的办法删，再替校长发问。
- 必讲：取消是一件发生过的事，有时间。删掉那一行，这件事就没有了。
- 提示：① `DELETE FROM signups WHERE student_id = 1 AND course = '英语';`。 ② 现在表里有没有“取消”两个字？ ③ 日志里也许有，可谁会去翻？
- 过关前问：那是不是什么都不该真删？
- 参考答案：不是。录错了、还没有人用过的，删掉正好。先问清是哪一种。

**第 2 步**
- 先运行一次 `cancel.sql` 回到开头。建表语句里加 `cancelled_at timestamptz`，许空，不写默认值。
- 必讲：取消就是 `UPDATE signups SET cancelled_at = now() WHERE …`。空着的是有效的。从此每个查询都多了一个条件，忘一次就错一次，所以建视图替人记着。
- 提示：① 条件里带上 `cancelled_at IS NULL`，免得把取消过的又盖一次时间。 ② `CREATE VIEW active_signups AS SELECT … WHERE cancelled_at IS NULL;`。 ③ 校长要的两个数，`count(*)` 和 `count(cancelled_at)` 一句就有。
- 过关前问：为什么不用一列 `is_cancelled`，真或者假？
- 参考答案：时间那一列已经能说出取没取消，还多说了什么时候。两列都放，又会有对不上的一天。

**第 3 步**
- 先请他直接再插一条，读报错。
- 必讲：要的规矩是“同一个人、同一门课，有效的只许一条”。用部分唯一索引：`CREATE UNIQUE INDEX one_active_signup ON signups (student_id, course) WHERE cancelled_at IS NULL;`，换掉建表里的那句 `UNIQUE`。
- 提示：① 旧的那条还占着位子。 ② 把建表里的 `UNIQUE (student_id, course)` 删掉，索引写在建表后面。 ③ 从头跑一遍文件，把取消、重报、再重报三句都写在后面。
- 另一种做法：把旧行的 `cancelled_at` 清空，当没取消过。也能用，可取消过一次这件事又没了。请他说出为什么选这一种。
- 过关前问：重新报名，时间算哪天？排队的话排在哪？
- 参考答案：新的一条有自己的 `created_at`，按新的排。这是规矩问题，要问学校。

**第 4 步**
- 先请他列地方，别急着敲：学生表、导出的名单、日志、寄过的邮件、备份、交给 AI 的对话。
- 必讲：填一个取消时间，信息一点没少。要让人认不出来：`UPDATE students SET name = NULL, email = NULL WHERE id = 3;`，行留着，别的行还指着它，人数不会乱。
- 提示：① 直接 `DELETE` 学生 3，会怎样？外键不让，报名还指着他。 ② 留下的列里，还有没有能猜出是谁的？ ③ 改完用 `SELECT * FROM students;` 看一眼。
- 界面要能接住没有名字的人，显示成“已删除的学生”。
- 最后那张表，四种情况请他填，下面是参考：

  | 情况 | 办法 |
  |---|---|
  | 学生取消报名 | 记取消时间 |
  | 前台录错，刚录就发现 | 真删 |
  | 一门课不开了，以前有人报过 | 记停开时间，不删 |
  | 家长要求删除个人信息 | 抹掉能认出人的，或者真删 |

- 真的系统里，能不能留、留多久，要问负责隐私的人，也看当地的法律。这里只练技术上怎么做，别替他下法律的结论。
- 过关前问：昨晚的备份里还有陈晨，怎么办？
- 参考答案：备份一般不逐条改。写明它多久过期，期间要是拿它恢复过，就把删除再做一遍，所以要留一张“哪些编号删过”的单子，只记编号。

### 跳过小题的答案（只给 AI 看）

1. 算不出，取消过的那几行已经没了。
2. 要，不然取消了的也会被数进去。可以用视图把条件收在一处。
3. 不能，旧的那行还占着。要改成只管有效的那些行。
4. 不够，信息原样还在。要真删，或者抹到认不出是谁。

### 常见错误（只给 AI 看）

- 每张表都加一列 `deleted_at`，说是规范。先问每张表的“删”是什么意思。
- 列名叫 `deleted`，里面装着取消、过期、录错三种事。
- 位子数忘了排除取消的，明明有空位，报不进去。
- 只抹了学生表，名字还在报名的备注里。

### 讲清楚

1. AI 建议“所有表都用软删除，最安全”，你同意吗？
2. 英文试一句：What's the cost of soft delete?

答案要点（只给 AI 看）：

1. 不完全。它防手滑，可每个查询都得记得筛，唯一约束要改写，个人信息也没有真的删掉。先分清是取消、录错还是要抹去，再各用各的。
2. Every query has to filter out the deleted rows, unique rules need a condition, and personal data is still there when someone asks you to remove it.

### 下一个主题

先到这里，设计表这一组都有了。下回听人说需求，先别急着建表，问一句：这一行代表一个什么？
