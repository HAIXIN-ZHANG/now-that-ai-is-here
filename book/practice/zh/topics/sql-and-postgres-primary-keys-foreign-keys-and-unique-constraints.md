---
name: 主键、外键和唯一约束
line: 有人报了第 9 门课。可一共只有四门。
need: 会建表，会写 JOIN 和 GROUP BY
time: 约 45 分钟
out: 两张自己会把关的表，脏东西放不进来
where: signup-db
checked: 2026-12-30
---
## 讲解

游泳馆的更衣室，两个人站在 17 号柜子前面，手里各有一把 17 号的钥匙。

前台一口咬定登记的时候看过，17 号是空的。她确实看过。隔壁窗口的同事也看过，前后差了两秒钟。

规矩写在员工手册里，靠每个人每次都记得。规矩做进锁里，第二把钥匙就配不出来。数据库里的约束（constraint），说的是后一种。

### 认得出是哪一个：主键

```sql
CREATE TABLE lockers (
  no integer PRIMARY KEY,
  floor integer NOT NULL
);

CREATE TABLE rentals (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  locker_no integer NOT NULL REFERENCES lockers (no),
  day date NOT NULL,
  swimmer text NOT NULL,
  UNIQUE (locker_no, day)
);

INSERT INTO lockers VALUES (17, 1), (18, 1), (201, 2);
INSERT INTO rentals (locker_no, day, swimmer) VALUES (17, '2027-01-09', '小满');
```

主键（primary key）是一张表用来认人的那一列。它不许重复，也不许空，一张表只有一个。

柜子的号码本来就印在门上，拿它当主键正好。租借没有天生的号，就让数据库发一个。拿名字当主键不行，同名的人多；拿手机号也悬，人会换号，换了号，别处记着旧号的那些行就都不认得他了。挑主键，挑一辈子不改的。

### 指得到东西才算数：外键

`REFERENCES lockers (no)` 是外键（foreign key）：这一格里的号，得在 `lockers` 里真有。登记一个 99 号柜，它会说 `violates foreign key constraint`，后面写着 99 不在那张表里。

它管两头。往里添，指着一个不存在的，不行；从那边删，还有人指着它，也不行。想拆掉 17 号柜，得先把 17 号的租借处理掉，不然小满的记录就指着一面墙。

删的时候怎么办，可以在建表时说好，写在外键后面：

| 写法 | 柜子拆了，租借记录呢 | 适合 |
|---|---|---|
| 什么都不写 | 不让拆 | 多数时候 |
| `ON DELETE CASCADE` | 跟着一起删 | 离开它就没意义的，像帖子下面的点赞 |
| `ON DELETE SET NULL` | 留着，柜号变空 | 那一列得许空 |

`CASCADE` 用起来最顺手，所以也最该慢一点。删一门课，几百条报名和付款记录一句话都没说，就跟着走了。

### 这几样合起来，只许有一份：唯一约束

17 号今天租给小满，明天可以租给别人，18 号今天也可以租给别人。不许的是“同一个柜子，同一天”，两份。所以唯一约束写在两列合起来的地方：`UNIQUE (locker_no, day)`。

隔壁窗口再登记一次今天的 17 号，数据库回她 `duplicate key value violates unique constraint`。两个窗口同时按下去，也只有一个成得了。

程序里先查一遍“有没有人租”，再登记，看着一样保险，其实正是前台那两秒钟：查的时候都是空的，登记的时候撞在一起。查一遍可以留着，为的是早点告诉客人；真正把关的，是表上这一行。

不想要那句报错，可以说清楚撞了怎么办：

```sql
INSERT INTO rentals (locker_no, day, swimmer) VALUES (17, '2027-01-09', '阿宝')
ON CONFLICT (locker_no, day) DO NOTHING;
```

它回 `INSERT 0 0`，一行没添。看到这个 0，就去跟阿宝说换一个柜子。别不看，不然阿宝以为租到了。

### 空着的，不算重复

唯一约束有个小缝。`NULL` 和 `NULL` 不算相等，所以一列要是许空，空着的可以有很多行，它都放行。

大多数时候这正是想要的：手机号不许重，没留的那些人，不该互相算成重复。不想要，就把那一列写成 `NOT NULL`，或者用 `UNIQUE NULLS NOT DISTINCT`，它把空的也当成一样。

还有一个小搭档叫 `CHECK`，管这一行自己说不说得通，比如 `CHECK (floor > 0)`。它只看自己这一行，管不了“这一层最多二十个”。

### 表里已经乱了，还来得及吗

来得及，就是要先打扫。`ALTER TABLE … ADD` 加规矩的时候，它会把旧的每一行都查一遍，有一行不合，整句不成，规矩也没加上。报错里写着是哪个值，照着去找。

先别急着删重复的那行。两个“小林”，也许真是两个人。

## 主题 · 主键、外键和唯一约束

### 开始前问

1. 见过同一个订单、同一条评论出现两次吗？你猜是怎么来的？
2. `signup-db` 文件夹还在吗？装的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

SQL 和 Postgres 这一组共用一个文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。没有这个文件夹，或者连不上的，先去做这一组的第一个主题“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

新建 `loose.sql`。这两张表一条规矩都没有，里面已经乱了，是故意的：

```sql
DROP TABLE IF EXISTS loose_signups, loose_courses;

CREATE TABLE loose_courses (id bigint, name text, seats integer);
CREATE TABLE loose_signups (id bigint, course_id bigint, student text, email text);

INSERT INTO loose_courses VALUES
  (1, '英语', 6), (2, '数学', 4), (3, '编程', 5), (2, '物理', 6);

INSERT INTO loose_signups VALUES
  (1, 1, '小林', 'lin@example.com'),
  (2, 1, '王小周', 'zhou@example.com'),
  (3, 2, '陈晨', 'chen@example.com'),
  (4, 9, '李雷', 'lei@example.com'),
  (5, 1, '小林', 'lin@example.com'),
  (6, 3, '阿May', NULL);
```

运行 `psql -f loose.sql`。它只扔 `loose_` 开头的这两张，弄乱了就再跑一次。

### 跳过小题

1. （第 2 步）主键写成两列，`PRIMARY KEY (course_id, student)`。同一个人报两门课，拦不拦？
2. （第 3 步）还有报名指着一门课，这时候删这门课，默认会怎样？
3. （第 4 步）两台服务器同时给同一个人报英语，都写了 `ON CONFLICT DO NOTHING`，表上却没有唯一约束。进去几条？
4. （第 4 步）电话那列有唯一约束，也许空。两个人没留，程序都存成了空白的文字 `''`。第二个进得去吗？

### 学完能做到

- 给一张表挑主键，说得出为什么不用名字。
- 用外键和唯一约束，把不存在的和重复的挡在外面。
- 看懂 `violates … constraint`，知道是哪条规矩、哪个值。

### 不讲

外键那一列要不要加索引、延迟检查、怎么在很大的表上加约束、多对多的表怎么画。

### 依据

[Postgres：约束](https://www.postgresql.org/docs/current/ddl-constraints.html)、[Postgres：改表，加约束](https://www.postgresql.org/docs/current/ddl-alter.html)、[Postgres：ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html#SQL-ON-CONFLICT)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建 `find.sql`，写三句查询，把三处乱的找出来 | 重复的课程编号是 2；第 4 条报名指着不存在的 9；小林在英语报了两次，是第 1 和第 5 条 |
| 2 | 给 `loose_courses` 加主键，看它退回来；把物理改成 4 号，再加一次；报名表也加上 | 第一次的报错里有 `(id)=(2)`；第二次成了；再插一门 2 号的课，被退回 |
| 3 | 加外键，看它退回来；李雷说他要报的是编程，改好再加；然后试着删掉英语 | 第一次的报错里有 `(9)`；加上以后，新报第 9 门进不来；删英语也不让，说得出为什么 |
| 4 | 同一门课，同一个邮箱只许一条：加唯一约束，先处理第 5 条；再用 `ON CONFLICT` 给小林重复报一次；最后给编程加两条都没邮箱的 | 重复报名回的是 `INSERT 0 0`；没邮箱的两条都进去了，说得出为什么、该不该 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 只说要找什么，请他用学过的写。
- 必讲：重复的，用分组加 `HAVING count(*) > 1`。指着不存在的，用 `LEFT JOIN` 或 `NOT EXISTS`。
- 提示：① `SELECT id, count(*) FROM loose_courses GROUP BY id HAVING count(*) > 1;`。 ② 第二处：从报名那边接课，接不上的是谁？ ③ 第三处要按两列分组：`course_id, email`。
- 第二处用 `LEFT JOIN` 时，2 号有两门课，陈晨会出来两行。这正好说明编号重复有什么坏处。
- 过关前问：两个都叫小林、邮箱也一样，能不能断定是同一个人？
- 参考答案：很可能是，还是要问一声，比如一家人共用一个邮箱，给两个孩子报。先问清楚规矩，再动手删。

**第 2 步**
- 先讲：主键就是认这一行的那一列，不许重复，也不许空。
- 必讲：`ALTER TABLE loose_courses ADD PRIMARY KEY (id);`。旧的行要全部合格才加得上，有一行不合，整句不成。
- 提示：① 物理和数学都是 2，条件不能写 `id = 2`。 ② `UPDATE loose_courses SET id = 4 WHERE name = '物理';`。 ③ 课都建好了，已经报到 2 号的陈晨要报哪一门？
- 陈晨那条指着 2，乱的时候分不清是数学还是物理。练习里就当是数学，请他说出：真的遇到，只能去问陈晨。
- 过关前问：为什么不用课名当主键？
- 参考答案：课会改名，一改，所有记着旧名字的地方都要跟着改。编号没有意思，所以不用改。

**第 3 步**
- 先讲：外键的意思是，这一格里的号，那张表里得真有。
- 必讲：`ALTER TABLE loose_signups ADD FOREIGN KEY (course_id) REFERENCES loose_courses (id);`。它管两头：指着不存在的不让进，还有人指着的不让删。
- 提示：① 被指的那一列要先有主键或唯一约束，第 2 步就是在做这个。 ② 李雷是第 4 条，编程是 3 号。 ③ 删英语的报错里，最后写着是哪张表还指着它。
- 过关前问：要不要加 `ON DELETE CASCADE`，这样删课就顺了？
- 参考答案：不要。删一门课，报名记录就悄悄没了，以后对账、退钱都找不到。真的不开了，把课标成停开。

**第 4 步**
- 先讲：不许的是“同一门课，同一个邮箱”，小林去报别的课当然可以，所以两列合起来写。
- 必讲：`ALTER TABLE loose_signups ADD UNIQUE (course_id, email);`。加上以后，两个人同时按，也只有一个成得了。程序里先查再插，中间有空隙，挡不住。
- 提示：① 先删第 5 条，再加约束。 ② 插入的后面写 `ON CONFLICT (course_id, email) DO NOTHING`。 ③ 没有邮箱的那两条，连着插两次，看回来的数字。
- 这张表的编号是自己写的，后面几条依次用 7、8、9，不然先撞上的是主键。
- 空的和空的不算相等，所以放行。该不该，看学校的规矩：邮箱必填，就先补齐再加 `NOT NULL`；可以不填，就得另找一样东西来认重复。
- 过关前问：回了 `INSERT 0 0`，界面上该说什么？
- 参考答案：告诉他已经报过了，把原来那条给他看。别说报名成功，也别只说出错了。

### 跳过小题的答案（只给 AI 看）

1. 不拦。两列合起来一样，才算重复。
2. 不让删，会报违反外键。
3. 两条。没有约束，就没有“撞”这回事，那半句等于没写。
4. 进不去。`''` 是填过的，两个一样就算重。没留的要存成 `NULL`。

### 常见错误（只给 AI 看）

- 看见加不上，就把有问题的行全删了。先查清楚是哪几行，问过再动。
- 两列各写一个 `UNIQUE`，变成一门课只许一个人报。要写在一个括号里。
- 外键两边类型不一样，一边是数，一边是文字，加不上。
- 把报错原样甩给用户看。程序接住它，换成一句人话。

### 讲清楚

1. 同事说“重复报名我在代码里判断过了，不用加约束”，你怎么说服他？
2. 英文试一句：What does a foreign key protect you from?

答案要点（只给 AI 看）：

1. 判断和插入中间有空隙，用户连点两下，或者两台服务器同时处理，都查到没有，就会进去两条。代码里的判断留着给提示，约束负责保证。
2. From rows that point at nothing. I can't add a sign-up for a course that doesn't exist, and I can't delete a course that still has sign-ups.

### 下一个主题

事务：要么都成，要么都不成。
