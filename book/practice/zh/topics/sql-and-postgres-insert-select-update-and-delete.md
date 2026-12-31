---
name: 增、查、改、删
line: 只想改一行，它回了一句：UPDATE 6。
need: 会用 psql 运行一个 .sql 文件，知道表、行、列
time: 约 40 分钟
out: 四句最常用的 SQL，和一个“先查再改”的习惯
where: signup-db
checked: 2026-12-30
---
## 讲解

合租屋的冰箱上贴着一张单子，写着里面有什么、是谁的、哪天过期。小满把自己的酸奶喝了，想划掉那一行。她提笔一划，力气大了点，从第一行划到了最后一行。

晚上三个人站在冰箱前，对着一张全是杠的纸，谁都不敢喝牛奶。

数据库里也有这样一笔。它比笔更干脆，划完只回你一个数字。

### 四件事，四个词

不管多大的系统，和一张表打的交道就四种：添一行、看几行、改几行、去掉几行。先把冰箱上那张单子建出来：

```sql
CREATE TABLE fridge (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  item text NOT NULL,
  owner text NOT NULL,
  boxes integer NOT NULL,
  best_before date NOT NULL
);

INSERT INTO fridge (item, owner, boxes, best_before) VALUES
  ('酸奶', '小满', 2, '2027-01-09'),
  ('牛奶', '阿禾', 1, '2027-01-05'),
  ('豆腐', '小满', 3, '2027-01-04');
```

`INSERT INTO` 后面先写表名，再写要填哪几列，`VALUES` 后面一个括号是一行。列名那一段可以省，省了就得按建表的顺序一格不落地填。哪天中间加了一列，所有省了的地方一起错位，所以老老实实写上。

### 看：想要什么，写什么

```sql
SELECT item, boxes FROM fridge WHERE owner = '小满';
```

读起来几乎是一句话：从 `fridge` 里，挑出主人是小满的行，给我看 `item` 和 `boxes` 两列。回来的是酸奶和豆腐两行。

`WHERE` 是条件。它对每一行问一次，答“是”的留下。这里的等号只有一个，SQL 里没有 `==`。

`SELECT *` 是每一列都要。随手看一眼可以，写进程序里就别了：以后有人给表加了一列手机号，它也会跟着跑出来。

看这件事，做多少遍都不会弄坏东西。这一点等会儿用得上。

### 改：条件漏了，它不会问

小满喝掉一盒酸奶：

```sql
UPDATE fridge SET boxes = boxes - 1 WHERE item = '酸奶' AND owner = '小满';
```

`SET` 后面写改成什么。`boxes - 1` 用的是这一行现在的数，不用先查出来，自己减好再写回去。

办成了，它回 `UPDATE 1`，后面的数字是改了几行。这是整件事里最值得看的一个字。

要是忘了 `WHERE`，它一样照办，回的是 `UPDATE 3`，牛奶和豆腐也各少了一盒。它没有错，你说的就是“把冰箱里的都减一”。`DELETE FROM fridge;` 也一样，后面什么都没有，就是全部。

还有一种更安静的：条件写错了，一行也没碰到，它回 `UPDATE 0`。没有红字，程序也接着往下跑，只是酸奶还是两盒。

### 动手之前，先看一眼

习惯很简单：先写成 `SELECT`，看清楚是哪几行，再把开头换掉，条件一个字不动。

```sql
SELECT id, item, owner FROM fridge WHERE owner = '小满' AND best_before < '2027-01-05';
```

看到的只有豆腐，那就是它了。再写：

```sql
DELETE FROM fridge WHERE owner = '小满' AND best_before < '2027-01-05'
RETURNING id, item;
```

`RETURNING` 让它把去掉的那几行念一遍给你听。添、改、删后面都能跟它。添完一行，用 `RETURNING id` 就能拿到刚发的号，不必再去查“最大的号是几”，那一瞬间别人可能又添了一行。

知道编号的，就用编号：`WHERE id = 3`。编号是用来认这一行的，名字不是。冰箱里会有两个人的豆腐，学校里会有两个小林。

### 改错了，能不能撤

直接敲下去的，回车就算数，没有撤销。想留个反悔的机会，先敲 `BEGIN;`，改完看一眼，对了敲 `COMMIT;`，不对敲 `ROLLBACK;`，就当没发生过。

这一招以后会细讲，它的本事不止反悔。先记住样子，正式的库上手痒的时候，它值一顿饭。别敲了 `BEGIN` 就去吃饭：你手里那几行还占着，别人想改，得等你回来。

### 它回的那句话

| 它说 | 意思 |
|---|---|
| `INSERT 0 3` | 添了三行。前面那个 0 是老规矩留下的，不用管 |
| `UPDATE 0`、`DELETE 0` | 没报错，可也没碰到任何一行，去看条件 |
| 数字比你想的大 | 条件太宽，或者忘了写 |
| `column "小满" does not exist` | 文字写进了双引号。文字用单引号 |

写代码的时候，这个数字也拿得到。取消一条报名，回来是 0，那就是没有这一条，该跟人家说“找不到”，不是“取消成功”。

## 主题 · 增、查、改、删

### 开始前问

1. 有没有用过“全部替换”，结果多换了几处？
2. `signup-db` 文件夹还在吗？装的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

SQL 和 Postgres 这一组共用一个文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。没有这个文件夹，或者连不上的，先去做这一组的第一个主题“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

这一组后面的主题都用同样两张表。文件夹里还没有 `seed.sql` 的，新建一个，把这段存进去；已经有的，对一对，不一样就换成这份：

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

运行 `psql -f seed.sql`。它会先把 `signups` 和 `courses` 这两张旧的扔掉，再照原样建好，所以弄乱了就再跑一次。这两个名字下面要是有自己想留的东西，先停下来说一声。`UNIQUE`、`CHECK`、`REFERENCES` 是表上的规矩，后面有专门的主题，这次不用管。

### 跳过小题

1. （第 1 步）一句 `INSERT` 添了三行，后面跟着 `RETURNING id`，回来几个编号？
2. （第 3 步）`UPDATE signups SET people = 1;` 会改几行？
3. （第 3 步）人数本来就是 1，又改成 1。回来的是 `UPDATE 0` 还是 `UPDATE 1`？
4. （第 4 步）一家三口留的是同一个电话，照电话去删其中一个人的报名，会删掉几条？

### 学完能做到

- 添、查、改、删各写一句，读得懂它回的那个数字。
- 改和删之前，先用同样的条件查一遍。
- 说得出为什么要用编号去认一行。

### 不讲

复杂的筛选和排序、把两张表接起来、从程序里运行 SQL、真删还是标记删除。

### 依据

[Postgres：添数据](https://www.postgresql.org/docs/current/dml-insert.html)、[Postgres：改数据](https://www.postgresql.org/docs/current/dml-update.html)、[Postgres：删数据](https://www.postgresql.org/docs/current/dml-delete.html)、[Postgres：把改过的行拿回来](https://www.postgresql.org/docs/current/dml-returning.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建 `add.sql`：给物理添一条报名，韩梅，2 人，不写电话，让它把新编号念出来 | 回来的编号是 7，最后一行是 `INSERT 0 1`；说得出为什么没去查“最大的号” |
| 2 | 建 `look.sql`，写两句：看周六的课，只要课名和价钱；看所有报名里人数是 2 的 | 第一句是英语 80.00、编程 120.00；第二句是王小周、陈晨、小林、韩梅四行 |
| 3 | 建 `change.sql`：王小周从 2 人改成 1 人，先查再改；然后照“每步怎么带”，在 `BEGIN` 和 `ROLLBACK` 中间试一次不写条件的 | 正经改的那次是 `UPDATE 1`；不写条件的那次是 `UPDATE 7`，撤回以后再查，人数没有被它改掉 |
| 4 | 小林打电话来，说数学那条不要了，英语的留着。查清楚，删掉，再把同一句跑一遍 | 第一次是 `DELETE 1`，念出来的是编号 4；第二次是 `DELETE 0`；英语那条还在 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先写表名和列名，再写值，一个括号一行。
- 必讲：没写到的列，编号由数据库发，电话空着。`RETURNING id` 把刚发的号拿回来。
- 没写过的，先给另一个例子：`INSERT INTO books (title, pages) VALUES ('汤的一百种熬法', 210) RETURNING id;`。
- 提示：① 物理的编号是几？先查一下 `courses`。 ② 文字用单引号，数不用。 ③ `RETURNING` 写在最后，分号前面。
- 多跑了一次，就会多一条 8。再跑一次 `seed.sql`，从头来。
- 过关前问：用 `SELECT max(id)` 拿编号，有什么不好？
- 参考答案：两句中间别人也添了一行，拿到的就是别人的号。

**第 2 步**
- 只说要求，不给写法。
- 必讲：等号只有一个。`SELECT` 后面写要哪几列，`WHERE` 后面写条件，表名在中间。
- 提示：① 星期存的是 `'sat'` 和 `'sun'`。 ② 第二句的表是 `signups`。 ③ 先写 `SELECT * FROM signups;` 看全貌，再加条件。
- 没写排序，行的先后可以和表里写的不一样，人对就行。没做第 1 步的，没有韩梅那一行。
- 过关前问：程序里为什么少用 `SELECT *`？
- 参考答案：以后加的列会跟着出来，可能是电话这种不该给的，也多搬了用不着的东西。

**第 3 步**
- 先讲：先写 `SELECT id, student, people FROM signups WHERE …`，看清楚了，条件不动，开头换成 `UPDATE`。
- 王小周那条的编号是 2。条件用 `id = 2`。
- 然后请他把这段放进另一个文件 `undo.sql`，运行之前先猜 `UPDATE` 后面的数字：

  ```sql
  BEGIN;
  UPDATE signups SET people = 1;
  SELECT id, people FROM signups ORDER BY id;
  ROLLBACK;
  SELECT id, people FROM signups ORDER BY id;
  ```

- 必讲：`BEGIN` 以后的改动，敲 `COMMIT` 才算数，敲 `ROLLBACK` 就当没有过。第一次查全是 1，第二次查，除了王小周已经改成 1，别的都回来了。
- 提示：① 没有 `WHERE`，就是每一行。 ② 现在一共几条报名？ ③ 两张小表对着看。
- 过关前问：`UPDATE 0` 没有报错，程序要不要管？
- 参考答案：要。一行也没碰到，多半是编号不对，应该告诉对方没有这一条。

**第 4 步**
- 只说要求，不给写法。先请他说打算用什么条件，再动手。
- 必讲：小林有两条，光看名字会把英语那条也删掉。先查 `WHERE student = '小林'`，看清课程编号，再用那条自己的编号去删。
- 提示：① 数学的课程编号是 2。 ② 查出来的两行，哪一行是数学？ ③ `DELETE FROM signups WHERE id = 4 RETURNING id, student;`。
- 过关前问：把同一句删除跑两遍，会不会出事？
- 参考答案：不会，第二次没有这一行了，删 0 行。用编号的好处也在这里，不会误伤后来的人。

### 跳过小题的答案（只给 AI 看）

1. 三个，每添一行念一个。
2. 每一行都改。
3. `UPDATE 1`。它数的是条件对上了几行，不管值变没变。
4. 三条，照电话认不出是谁。先查，再用那一条的编号。

### 常见错误（只给 AI 看）

- 先写 `UPDATE … SET …`，打算回头再补条件，手一快就回车了。先写 `WHERE`，或者先写成 `SELECT`。
- 文字用了双引号，报 `column "小林" does not exist`。
- 条件写成 `people = '2人'`，报 `invalid input syntax for type integer`。
- `BEGIN` 以后忘了收尾，直接关掉窗口。没有提交的都不算数，会撤回。

### 讲清楚

1. 要在正式的数据库里手工改一条数据，你会怎么做，才睡得着觉？
2. 英文试一句：How do you avoid updating the wrong rows?

答案要点（只给 AI 看）：

1. 先用同样的条件查一遍，看是不是就那一行；能用编号就用编号；放在 `BEGIN` 里改，看回来的行数，对了再 `COMMIT`，不对就 `ROLLBACK`。
2. I run a SELECT with the same WHERE first, use the id, and check the row count before I commit.

### 下一个主题

筛选、排序和 NULL 的坑。
