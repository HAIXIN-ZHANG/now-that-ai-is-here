---
name: 事务：要么都成，要么都不成
line: 旧的退了，新的没报上。他现在哪门课都没有。
need: 会写 UPDATE 和 INSERT，见过 CHECK 约束
time: 约 50 分钟
out: 一次不会做到一半的换课，和一句两个人同时抢也不超的扣位子
where: signup-db
checked: 2026-12-30
---
## 讲解

小满和阿禾换贴纸。说好了，三张星星换一张会发光的鲸鱼。小满先把星星递过去，阿禾正要掏鲸鱼，上课铃响了。

整整一节数学课，小满少了三张星星，鲸鱼连影子都没见着。阿禾那边，星星有了，鲸鱼也还在。

换东西最怕的就是中间那一下。递出去了，还没拿回来，这时候不管来的是铃声、断电，还是一条报错，都会停在一个谁也没答应过的样子上。

### 把几件事捆成一件

```sql
CREATE TABLE stickers (
  owner text NOT NULL,
  kind text NOT NULL,
  n integer NOT NULL CHECK (n >= 0),
  PRIMARY KEY (owner, kind)
);

INSERT INTO stickers VALUES
  ('小满', '星星', 8), ('小满', '鲸鱼', 0),
  ('阿禾', '星星', 0), ('阿禾', '鲸鱼', 1),
  ('文具店', '贴纸包', 1);

BEGIN;
UPDATE stickers SET n = n - 3 WHERE owner = '小满' AND kind = '星星';
UPDATE stickers SET n = n + 3 WHERE owner = '阿禾' AND kind = '星星';
UPDATE stickers SET n = n - 1 WHERE owner = '阿禾' AND kind = '鲸鱼';
UPDATE stickers SET n = n + 1 WHERE owner = '小满' AND kind = '鲸鱼';
COMMIT;
```

`BEGIN` 到 `COMMIT` 之间，就是一个事务（transaction）。四句捆在一起，敲下 `COMMIT` 的那一刻，一起算数。在那之前断了线、断了电，或者自己敲了 `ROLLBACK`，四句都当没发生，星星还在小满手里。

平时不写 `BEGIN`，每一句自己就是一个小事务。单独一句 `UPDATE` 改一百行，也不会只改五十行。要自己动手捆的，是好几句合起来才算办成一件事的时候。

### 中间错了一句

再换一次。阿禾已经没有鲸鱼了，减一会变成负一，`CHECK` 不答应，那一句报错。

前面两句明明成了，后面那句再敲下去，它回的是：`current transaction is aborted, commands ignored until end of transaction block`。意思是，这一捆已经坏了，后面的一概不听，等你收尾。这时候就算敲 `COMMIT`，它回你的也是 `ROLLBACK`。

看着不近人情，其实是在帮忙：它不肯让你在一件只办成一半的事上接着往下盖。

写程序也一样。出了错要 `ROLLBACK`，再把连接还回去。常见的库都有现成的写法，把几句包在一个块里，正常走完它替你提交，抛了错它替你撤回。用那个，比自己记得靠谱。

### 没提交之前，别人看见什么

另开一个窗口去查，在你敲 `COMMIT` 之前，看到的都是老样子。你手里那半截，别人看不见。这样很好，谁也不会照着一个还没谈成的数去做决定。

你自己在里面查，看到的是改过的。所以在两个窗口里看见两个数，先别慌，多半是有一边还没提交。

可要是别人也想改同一行，他就得等。你改过的行，锁在你手里，直到你收尾。于是有了一条很要紧的规矩：事务里只放数据库的活，快进快出。中间别去调外面的接口，别等用户点确认，更别去吃饭。

### 两个人，同时看见“还剩一张”

文具店里最后一包贴纸，两个孩子同时问店员：“还有吗？”店员看一眼：“有，一包。”两个人都付了钱。

程序也会这样写：先查还剩几个，够，就减一，再写回去。两个请求前后脚进来，查到的都是 1，都觉得够，都写回 0。没有报错，就是卖了两遍。

光套一层 `BEGIN` 和 `COMMIT` 挡不住它。Postgres 默认的规矩是，每一句看到的，都是那一刻已经提交的样子，两边查的时候，确实都还有一包。

办法是别分成两步，把“够不够”和“减一”写进同一句：

```sql
UPDATE stickers SET n = n - 1
WHERE owner = '文具店' AND kind = '贴纸包' AND n >= 1;
```

两个人同时来，后到的那个得等前一个收尾，等到了，它会拿最新的数再比一次。已经是 0，条件不成立，回来的是 `UPDATE 0`。看见这个 0，就知道没抢到。

有时候条件没法写在一句里，就用 `SELECT … FOR UPDATE` 先把那一行锁住，再慢慢判断，别人要改它得排队。能一句说完，先用一句。

### 事务管不到的地方

| 它管的 | 它不管的 |
|---|---|
| 几句 SQL 一起成，一起不成 | 已经寄出去的邮件、已经刷了的卡，收不回来 |
| 提交以后，断电也还在 | 你提交的内容对不对 |
| 别人看不见半截的 | 你把它开着，忘了收尾 |

所以寄邮件这种事，放在 `COMMIT` 后面。先寄信再提交，提交又失败了，人家手里就有一封祝贺他报名成功的信，而名单上没有他。

## 主题 · 事务：要么都成，要么都不成

### 开始前问

1. 有没有遇到过钱扣了，东西没到，或者座位选了，票没出？
2. `signup-db` 文件夹还在吗？装的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

SQL 和 Postgres 这一组共用一个文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。没有这个文件夹，或者连不上的，先去做这一组的第一个主题“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

新建 `tx.sql`。为了看清楚抢位子，这次把“还剩几个”直接存成一列：

```sql
DROP TABLE IF EXISTS tx_signups, tx_courses;

CREATE TABLE tx_courses (
  id bigint PRIMARY KEY,
  name text NOT NULL,
  remaining integer NOT NULL CHECK (remaining >= 0)
);

CREATE TABLE tx_signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id bigint NOT NULL REFERENCES tx_courses (id),
  student text NOT NULL
);

INSERT INTO tx_courses VALUES (1, '英语', 3), (2, '数学', 0), (3, '编程', 1);
INSERT INTO tx_signups (course_id, student) VALUES (1, '小林');
```

再建 `see.sql`，每次用它看结果：

```sql
SELECT id, name, remaining FROM tx_courses ORDER BY id;
SELECT id, course_id, student FROM tx_signups ORDER BY id;
```

最后建 `swap.sql`，小林想从英语换到数学，数学已经满了：

```sql
UPDATE tx_courses SET remaining = remaining + 1 WHERE id = 1;
UPDATE tx_courses SET remaining = remaining - 1 WHERE id = 2;
UPDATE tx_signups SET course_id = 2 WHERE id = 1;
```

运行 `psql -f tx.sql` 就回到开头。它只扔 `tx_` 开头的这两张。

### 跳过小题

1. （第 1 步）三句分开跑，中间一句报错，前一句改的还在不在？
2. （第 2 步）三句捆在一起，中间那句回的是 `UPDATE 0`。再敲 `COMMIT`，另外两句算不算数？
3. （第 3 步）你改了英语那一行，还没提交。同事要改数学那一行，得等你吗？
4. （第 4 步）扣位子只写了“减一”，没带“还有位子”的条件，表上也没有 `CHECK`。两个人同时抢最后一个，剩下几？

### 学完能做到

- 把几句 SQL 捆成一件事，出了错整件撤回。
- 说得出没提交的时候，自己和别人各看到什么，谁要等谁。
- 写一句不会超卖的扣位子，靠它回的行数判断抢到没有。

### 不讲

别的隔离级别、死锁怎么查、保存点、从程序里开事务的写法。

### 依据

[Postgres：事务入门](https://www.postgresql.org/docs/current/tutorial-transactions.html)、[Postgres：隔离级别](https://www.postgresql.org/docs/current/transaction-iso.html)、[Postgres：锁](https://www.postgresql.org/docs/current/explicit-locking.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `tx.sql`，再运行 `swap.sql`，用 `see.sql` 看乱成什么样 | 中间一句报错；英语变成 4，数学还是 0，小林却记在了数学名下；说得出哪三个数对不上 |
| 2 | 重来一次，给 `swap.sql` 头尾加上 `BEGIN` 和 `COMMIT` 再运行 | 见过 `current transaction is aborted`；最后一行是 `ROLLBACK`；英语 3，小林还在英语 |
| 3 | 开两个终端，都进 `psql`。甲 `BEGIN`，把编程减 1，先不提交；乙去查，再去改同一行 | 乙查到的还是 1；乙改的那句停着不动，甲收尾以后才有回音；说得出乙在等什么 |
| 4 | 重来一次，先照“每步怎么带”抢出一次超卖；再把扣位子改成一句，两个终端再抢 | 第一回名单上多了两个人，位子只有一个；第二回先到的是 `UPDATE 1`，后到的是 `UPDATE 0`，位子是 0 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他猜，中间那句报错以后，第三句还跑不跑。
- 必讲：`psql -f` 默认遇到报错会接着跑下一句。不写 `BEGIN`，每一句自己算数，前面的不会因为后面错了就退回去。
- 提示：① 英语应该剩几个？ ② 数学有没有扣？ ③ 小林现在算哪一门的？
- 过关前问：数学的 `CHECK` 起作用了吗？
- 参考答案：起了，它没让位子变成负的。可它只管那一句，管不了整件事。

**第 2 步**
- 先运行一次 `tx.sql` 回到开头。
- 必讲：`BEGIN` 以后有一句错了，这一捆就坏了，后面的都不听，敲 `COMMIT` 回的也是 `ROLLBACK`。
- 提示：① 第一行 `BEGIN;`，最后一行 `COMMIT;`。 ② 从上往下读，每句回了什么？ ③ 最后一行回的是哪个词？
- 再请他把目标换成编程（3 号），从头跑一遍，看成功是什么样：英语 4，编程 0，小林在 3 号，最后是 `COMMIT`。
- 过关前问：以后写程序，报错以后只打印一行日志，接着用这条连接，会怎样？
- 参考答案：这一捆还没收尾，后面每一句都会被拒。要先 `ROLLBACK`。

**第 3 步**
- 先运行 `tx.sql`。两个终端都要 `source ./pg.sh`，再敲 `psql`。提示符里多了一个 `*`，像 `signup=*#`，就是事务还开着。
- 按这个顺序，一次一句：

  | 谁 | 敲什么 |
  |---|---|
  | 甲 | `BEGIN;` 然后 `UPDATE tx_courses SET remaining = remaining - 1 WHERE id = 3;` |
  | 乙 | `SELECT remaining FROM tx_courses WHERE id = 3;` |
  | 乙 | `UPDATE tx_courses SET remaining = remaining + 5 WHERE id = 3;` |
  | 甲 | `COMMIT;` |

- 必讲：没提交的，别人查不到。同一行，甲改过没收尾，乙要改就得等。甲提交后，乙接着最新的数做，最后是 0 + 5 = 5。
- 提示：① 乙没有卡死，是在等。 ② 看甲的提示符有没有 `*`。 ③ 甲收尾，乙马上就有回音。
- 过关前问：甲敲完 `BEGIN` 和 `UPDATE` 就去开会，会怎样？
- 参考答案：所有要改那一行的人都排在他后面等。所以事务要短，里面不等人，也不调外面的接口。

**第 4 步**
- 先运行 `tx.sql`。第一回，两个终端照这个顺序，每边都先查，再各自按“够”去写：

  | 谁 | 敲什么 |
  |---|---|
  | 甲、乙 | `BEGIN;` 然后 `SELECT remaining FROM tx_courses WHERE id = 3;`，两边都看到 1 |
  | 甲 | `UPDATE tx_courses SET remaining = 0 WHERE id = 3;`、`INSERT INTO tx_signups (course_id, student) VALUES (3, 'A');`、`COMMIT;` |
  | 乙 | 同样三句，名字换成 `'B'` |

- 必讲：程序查到 1，自己减好，写回 0，这就是“先查再写”。两边都包着事务，照样超了。
- 第二回再运行 `tx.sql`，把扣位子换成一句：`UPDATE tx_courses SET remaining = remaining - 1 WHERE id = 3 AND remaining >= 1;`。先看回的行数，是 1 才 `INSERT` 和 `COMMIT`，是 0 就 `ROLLBACK`。
- 提示：① 乙那句会等甲。 ② 等到以后，它拿最新的数再比一次条件。 ③ 回 0，就不要再加名单了。
- 过关前问：就算写成 `remaining = remaining - 1`，不带后面那个条件，会超吗？
- 参考答案：这张表有 `CHECK`，减成负的会报错，也超不了。带上条件更好，抢不到只是回一个 0，程序好说话。两样都留着。

### 跳过小题的答案（只给 AI 看）

1. 还在，它自己已经算数了。
2. 算数。一行也没碰到不是报错，它不会替你撤，要自己看见了去 `ROLLBACK`。
3. 不用等。锁住的只有你改过的那一行。
4. 负一。两句会排队，一个减完另一个接着减，没有人问够不够。

### 常见错误（只给 AI 看）

- 乙一直没有反应，就关掉终端。先去看甲有没有收尾。
- 事务里报了错，还接着敲，每句都被拒，以为数据库坏了。先敲 `ROLLBACK;`。
- 没看 `UPDATE` 回了几行，抢没抢到都加进名单。
- 在事务里先寄了邮件。提交失败，信收不回来。

### 讲清楚

1. 退课和报新课，为什么要放在一个事务里？寄确认邮件呢？
2. 英文试一句：How would you stop two people from taking the last seat?

答案要点（只给 AI 看）：

1. 两边的位子和名单要一起变，做到一半，人就哪门都没有，或者位子对不上。邮件放在提交以后，因为寄出去的撤不回来。
2. I do the check and the update in one statement: subtract one only where at least one is left. If it changes zero rows, the seat is gone.

### 下一个主题

索引为什么会快。
