---
name: 筛选、排序和 NULL 的坑
line: 除了他，别人都通知到。怎么少了两个人？
need: 写过 SELECT 和 WHERE
time: 约 40 分钟
out: 几句筛得准的查询，和一条“空着的要另外问”的规矩
where: signup-db
checked: 2026-12-30
---
## 讲解

请六个朋友来家里吃饭，先发消息问有没有忌口。阿禾和阿宝说花生，青青说海鲜，小满说没有。老周和大东没回。

做花生酱面之前，你翻了一遍记录，把“忌口不是花生”的人挑出来，每人盛一碗。盛完一数，少两碗。老周和大东端着空碗看着你。

他们没说忌花生，也没说不忌。按你那句话的字面意思，这两位哪边都不算。

### 没回，也是一种情况

```sql
CREATE TABLE guests (
  name text NOT NULL,
  allergy text,
  bowls integer NOT NULL
);

INSERT INTO guests VALUES
  ('阿禾', '花生', 1),
  ('青青', '海鲜', 2),
  ('小满', '没有', 2),
  ('老周', NULL, 3),
  ('大东', NULL, 1),
  ('阿宝', '花生', 2);
```

`NULL` 的意思是这里没有值。它和 0 不一样，和空白的文字 `''` 也不一样，后两个都是填过的，只是填得很少。小满写的“没有”，更是一句明明白白的回答。

麻烦在比较的时候。问“这个不知道的东西，等不等于花生”，老实人只能说不知道。SQL 就是老实人：和 `NULL` 比，用等号也好，用不等号 `<>` 也好，答的都是 `NULL`，既不是“是”，也不是“不是”。

`WHERE` 又只留下答“是”的行。于是：

| 写法 | 留下谁 |
|---|---|
| `WHERE allergy = '花生'` | 阿禾、阿宝 |
| `WHERE allergy <> '花生'` | 青青、小满 |
| `WHERE allergy = NULL` | 一个也没有，连老周都不等于老周 |
| `WHERE allergy IS NULL` | 老周、大东 |

前两行合起来，四个人。六个人的饭局，就这么吃掉了两个，而且一句报错也没有。

### 空着的，要单独问一声

问空不空，用 `IS NULL` 和 `IS NOT NULL`。

想要“除了忌花生的，剩下都算”，有两种写法：

```sql
SELECT name FROM guests WHERE allergy <> '花生' OR allergy IS NULL;
SELECT name FROM guests WHERE allergy IS DISTINCT FROM '花生';
```

第二种读作“和花生不是同一回事”，它把空着的也当成一种可以比的情况，只会答是或不是。

写到这里得停一下：没回消息的人，真该盛一碗花生酱面吗？查询写对了，不等于事情做对了。没回的，该再问一声。`NULL` 最值钱的地方，就是提醒你有人没回。

给人看的时候，可以用 `COALESCE(allergy, '还没问到')`。它从左往右找，拿第一个不空的，所以空着的那格会显示成后面那句话。表里存的没有变。

### 条件一多，谁和谁是一伙的

想找忌花生或忌海鲜、并且要吃两碗的：

```sql
SELECT name FROM guests
WHERE allergy = '花生' OR allergy = '海鲜' AND bowls = 2;
```

阿禾也出来了，她明明只吃一碗。`AND` 比 `OR` 抱得紧，这句的意思其实是“忌花生的，不管几碗；或者，忌海鲜而且两碗”。加上括号就好：`(allergy = '花生' OR allergy = '海鲜') AND bowls = 2`，剩下阿宝和青青。

一串“或者”说的是同一列，写成 `allergy IN ('花生', '海鲜')` 更清楚。范围用 `BETWEEN 1 AND 2`，两头都算在内。

反过来的 `NOT IN` 要小心，那张单子里要是混进一个 `NULL`，结果就是一行都没有：它得证明你和单子上每一个都不一样，碰上一个不知道的，就证明不了了。

### 排好队，再取前几个

表里的行没有固定的先后。这次看着是按添进去的顺序，下次改过几行，可能就换了。在乎顺序，就写 `ORDER BY`。

`ORDER BY bowls DESC` 是从多到少，不写 `DESC` 就是从小到大。青青、小满和阿宝都是两碗，这三个谁先谁后，它不保证。再给一列分出高下：`ORDER BY bowls DESC, name`。要是还可能重名，就用编号收尾。

取前几行用 `LIMIT 3`。排序没分清楚的时候，翻到第二页，会看见第一页的人又来了一次，另一个人哪页都没有。

`NULL` 也要站队。Postgres 当它比谁都大，从小到大排，它在最后；从大到小，它跑到最前面。不想看见它在前面，就写 `ORDER BY allergy DESC NULLS LAST`。

### 哪里最容易撞上

“上次登录在三十天以前的用户”，从没登录过的那些，不在里面。“状态不是已取消的订单”，状态空着的，也不在里面。报表上少几行，没人会报警。

写不等于的时候，顺手去表里看一眼，这一列许不许空。许空，就把空着的那种也想一遍。

那天晚上老周最后吃到了面。他说他不忌口，只是没看见消息。大东说他看见了，在想。

## 主题 · 筛选、排序和 NULL 的坑

### 开始前问

1. 表格里有一格空着，你怎么分得清是“没有”，还是“没问到”？
2. `signup-db` 文件夹还在吗？装的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

SQL 和 Postgres 这一组共用一个文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。没有这个文件夹，或者连不上的，先去做这一组的第一个主题“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

这一组都用同样两张表。文件夹里还没有 `seed.sql` 的，新建一个，把这段存进去；已经有的，对一对，不一样就换成这份：

```sql
DROP TABLE IF EXISTS signups, courses;

CREATE TABLE courses (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  day text NOT NULL,
  seats integer NOT NULL CHECK (seats > 0),
  price numeric(8, 2) NOT NULL
);

CREATE TABLE signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id bigint NOT NULL REFERENCES courses (id),
  student text NOT NULL,
  people integer NOT NULL DEFAULT 1 CHECK (people > 0),
  phone text
);

INSERT INTO courses (name, day, seats, price) VALUES
  ('英语', 'sat', 6, 80),
  ('数学', 'sun', 4, 90),
  ('编程', 'sat', 5, 120),
  ('物理', 'sun', 6, 90);

INSERT INTO signups (course_id, student, people, phone) VALUES
  (1, '小林', 1, '0400 000 001'),
  (1, '王小周', 2, NULL),
  (2, '陈晨', 2, '0400 000 003'),
  (2, '小林', 2, '0400 000 001'),
  (3, '阿May', 3, NULL),
  (3, '李雷', 1, '0400 000 006');
```

运行 `psql -f seed.sql`。它会先把 `signups` 和 `courses` 这两张旧的扔掉，再照原样建好，所以弄乱了就再跑一次。这两个名字下面要是有自己想留的东西，先停下来说一声。

这个主题里，6 条报名有 2 条没留电话。

### 跳过小题

1. （第 1 步）`a OR b AND c`，不加括号，先算哪一半？
2. （第 2 步）`WHERE phone = NULL` 能找出没留电话的吗？
3. （第 2 步）`WHERE phone <> '0400 000 001'`，没留电话的在不在里面？
4. （第 3 步）两门课价钱一样，`ORDER BY price` 能保证谁在前吗？

### 学完能做到

- 把几个条件合在一起，知道什么时候要加括号。
- 写不等于的时候，不把空着的行弄丢。
- 排出一个每次都一样的顺序，再取前几行。

### 不讲

模糊查找的各种写法、分页太深会变慢、分组统计、该不该允许空着。

### 依据

[Postgres：比较和 NULL](https://www.postgresql.org/docs/current/functions-comparison.html)、[Postgres：三种答案的逻辑](https://www.postgresql.org/docs/current/functions-logical.html)、[Postgres：排序](https://www.postgresql.org/docs/current/queries-order.html)、[Postgres：LIMIT](https://www.postgresql.org/docs/current/queries-limit.html)、[Postgres：IN 和 NOT IN](https://www.postgresql.org/docs/current/functions-comparisons.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建 `filter.sql`：找出课程编号是 1 或 2，而且一次报了 2 人的。先不加括号写一遍，再加上 | 不加括号是 4 行，加上是 3 行：王小周、陈晨、小林；说得出多出来的是哪一行，为什么 |
| 2 | 建 `phone.sql`：小林的电话已经打过了，列出其余还要联系的人。先用 `<>` 写，再改对 | 用 `<>` 只有 2 行；改对以后是 4 行，多出王小周和阿May；还说得出这两位为什么要用别的办法联系 |
| 3 | 建 `sort.sql`：课从贵到便宜排，价钱一样的按编号，只取前 2 门；再把报名按电话从大到小排，没留的放最后 | 第一句是编程、数学；第二句头一个是李雷，最后两行没有电话 |
| 4 | 把报名列给前台看：没留电话的显示成“没留”；再试一次 `phone NOT IN ('0400 000 001', NULL)` | 有两行写着“没留”，回去查表，那两格还是空的；最后那句是 0 行，说得出为什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`AND` 比 `OR` 先结合，像乘法比加法先算。
- 必讲：拿不准就加括号，不靠记。同一列的几个“或者”，可以写成 `course_id IN (1, 2)`。
- 提示：① 不加括号，它读成“编号是 1，或者，编号是 2 而且 2 人”。 ② 括号括住哪两个？ ③ 对着六行，一行一行用手指过一遍。
- 多出来的是英语的小林，1 个人。
- 过关前问：换成 `IN`，还要不要括号？
- 参考答案：不用，只剩一个条件和一个 `AND` 了。

**第 2 步**
- 先请他自己写，多半会写成 `phone <> '0400 000 001'`。先别说哪里不对，问他：一共 6 条，小林占 2 条，应该剩几条？
- 必讲：和 `NULL` 比，答案是“不知道”，`WHERE` 只留下“是”。
- 提示：① 少了哪两位？他们的电话是什么？ ② 问空不空用 `IS NULL`。 ③ 两种都行：`phone <> '…' OR phone IS NULL`，或者 `phone IS DISTINCT FROM '…'`。
- 过关前问：这句查对了，给名单上的四个人群发短信，行不行？
- 参考答案：不行，有两位根本没有电话。查询只管挑出来，挑出来干什么要另想。

**第 3 步**
- 先讲：不写 `ORDER BY`，行的先后谁也不保证，哪怕今天看着很整齐。
- 必讲：数学和物理都是 90，只按价钱排，取前两门时第二个是谁说不准。加上编号才定得下来。从大到小排，空着的默认在最前面。
- 提示：① `ORDER BY price DESC, id`。 ② `LIMIT 2` 写在最后。 ③ `NULLS LAST` 写在 `DESC` 后面。
- 过关前问：只有四门课，每次跑出来都一样，为什么还要加编号？
- 参考答案：现在碰巧一样。数据多了、改过了，或者数据库换了一种做法，就可能变。翻页的时候会重复，也会漏。

**第 4 步**
- 先讲：给人看的字，和表里存的，是两回事。
- 必讲：`COALESCE(phone, '没留') AS 电话` 只改显示。别把“没留”两个字存进表里，那样以后 `IS NULL` 就找不到他们了。
- `NOT IN` 那句：要证明和单子上每一个都不同，碰到 `NULL` 就证明不了，所以一行也不给。
- 提示：① 改之前先查一次原来的样子。 ② 那一句里去掉 `NULL` 再跑，是几行？ ③ 去掉后是 2 行，没留电话的还是不在。
- 过关前问：谁会在单子里手写一个 `NULL`？
- 参考答案：手写的少，多半是从另一张表里查出来的单子，里面混了一个空的。下面的主题还会碰到。

### 跳过小题的答案（只给 AI 看）

1. 先算 `b AND c`。
2. 不能，一行也不会有。用 `IS NULL`。
3. 不在。
4. 不能，要再加一列，比如编号。

### 常见错误（只给 AI 看）

- 文字里存了空白的 `''`，又去查 `IS NULL`。两样不同，先定好这一列用哪一种表示没有。
- 在 `WHERE` 里用 `AS` 起的名字，报那一列不存在。`WHERE` 比起名字早，写原来的那一段。
- `BETWEEN 5 AND 2`，小的没写在前面，什么都查不到，也不报错。
- 看见少了行就去改数据。先把条件一个一个去掉，看是哪一个弄丢的。

### 讲清楚

1. 同事查“状态不等于已取消”的报名，总比前台数的少几条，你会先怀疑什么？
2. 英文试一句：Why doesn't `= NULL` find anything?

答案要点（只给 AI 看）：

1. 有几条的状态是空的，和“已取消”比，答案是不知道，就被筛掉了。查一下有没有空着的，再改成 `IS DISTINCT FROM`，或者把这一列定成不许空。
2. NULL means unknown, so comparing with it gives unknown, not true, and WHERE only keeps true. Use IS NULL.

### 下一个主题

JOIN：把两张表接起来。
