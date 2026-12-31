---
name: 一行说的是什么
line: 收了三千五，报表上写着六千。每一笔都是真的。
need: 会用 JOIN、GROUP BY 和 sum，用过 WITH
time: 约 60 分钟
out: 一张先说清“一行是什么”的收费表，和一个对得上的总数
where: signup-db
checked: 2026-12-30
---
## 讲解

喝喜酒，门口有人问，今天来了多少。

记红包的说，四十二。管座位的说，九十六。厨房探出头来，说，十桌，再加半桌。

三个人都没有数错。一个数的是家，一个数的是人，一个数的是桌子。

### 先问，再数

一张表，头一件要弄清楚的事，是一行说的是什么。一行是一家，还是一位客人，还是一桌？做数据的人管这个叫 grain，粒度。听着像沙子，意思也差不多：这张表最细，细到哪一粒。

不问，也能往下写。`count(*)` 总会给你一个数。

弄清楚的办法，是把这句话说完整：“每一行是，一位客人，在这一场，坐的一个位子。”说不完整的，多半是这张表里混着两种东西。

### 接起来，就数重了

麻烦大多出在接表的时候。红包的本子，一行一家。座位的单子，一行一个人。两张按家一接，出来的是一行一个人，而红包的钱，跟着每个人抄了一遍。

用 Postgres 看一眼。这段不用先建表，`VALUES` 就是当场写几行出来：

```sql
WITH gifts (family, gift) AS (
  VALUES ('陈家', 800), ('老周', 200), ('林家', 600)
), seats (family, guest) AS (
  VALUES ('陈家', '陈先生'), ('陈家', '陈太太'), ('陈家', '小陈'), ('老周', '老周'), ('林家', '林姨'), ('林家', '小林')
)
SELECT count(*) AS rows, sum(gift) AS gifts
FROM gifts JOIN seats USING (family);
```

打印出来：

```text
 rows | gifts 
------+-------
    6 |  3800
(1 row)
```

红包一共收了一千六。陈家来了三个人，八百算了三遍，是两千四；林家两个人，六百算了两遍。六个人没有错，三千八错了。同一行里，一个数是对的，另一个是错的。

原因只有一句：红包说的是家，这张接完的表，一行说的是人。**拿一家的数，在一人一行的表里加，就会加重。**

### 先收拾成一样粗，再接

要问每家来了几位、给了多少，那么答案该是一行一家。座位那张太细，先按家数好，变成一行一家，再去接红包。两边一样粗，接完还是三行，谁也不会被抄两遍。

次序是先加，后接。反过来，先接，后加，再想办法把重的去掉，是最常见的一条弯路。`sum(DISTINCT gift)` 看着很聪明，直到有两家都给了六百，它当成一家。

还有一种更不容易发现的：人也少了。有一家随了礼，人没来，座位单子上没有他们。一接，这家连人带钱都不见了。多抄的和丢掉的凑在一起，有时候正好差不多，总数看着还挺像样。所以别只看总数，挑一家出来，用手算一遍。

### 有些数，在细的里面没有

有人问，陈太太给了多少？不好说，那是一家给的。

生意里也有。一张单子买了三样，满减了一百，这一百是整张单子的。老板偏要问，每一样卖了多少钱，减完的。那就得定一个分法，比如按价钱的比例分，再写下来。分完以后加一遍，还得是一百，不能多一分，也不能少一分。

不愿意分，也行，那就老老实实说，这个数只到单子，到不了每一样。

### 写在表上

粒度写在哪里？写在建表的地方。主键就是它最老实的写法：主键是（单号，科目），就是在说一行是一张单子里的一科，再来一行一样的，数据库不让进。旁边再加一句注释，给人看。

别人半年后打开这张表，第一眼就知道能拿它数什么，不能数什么。

散席的时候，门口又问，走了多少了。记红包的合上本子，说，这个我不记。

## 主题 · 一行说的是什么

### 开始前问

1. `JOIN` 以后行数变多，遇到过吗？当时怎么发现的？
2. 你手边常用的一张表，一行说的是什么，能用一句话说完吗？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **报表上收了 5960，银行只有 3580**
> `money.sql` 是上一位同事写的，应收、优惠、实收放在一句里查。三个数，没有一个对得上。
> 一张报名单可以报好几科，也可以分几次付。优惠是整张单子的。
> 验收：每张单子一行，应收、优惠、实收、还欠多少；再给一张每科收入，优惠分进去以后，加起来和总数一分不差。

人名和钱都是编的。

### 起始代码

用的是 SQL 那一组的文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，不能建到别人的库里去。没有这个文件夹，或者连不上的，先去做“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_grain'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_grain` 也跟着换。后面建的、删的，都只在这一格里。做完不想留了，敲 `psql -c 'DROP SCHEMA lesson_grain CASCADE'`，这一格里的东西就都没了，别的不动。

在 `signup-db` 里建一个小文件夹 `grain`，已经有同名的，就换个名字。今天的文件都放在里面。`grain/seed.sql`：

```sql
SET search_path TO lesson_grain;
DROP TABLE IF EXISTS orders, items, payments CASCADE;

CREATE TABLE orders (order_id text PRIMARY KEY, student text NOT NULL, discount numeric(10, 2) NOT NULL);
CREATE TABLE items (order_id text NOT NULL, subject text NOT NULL, price numeric(10, 2) NOT NULL);
CREATE TABLE payments (order_id text NOT NULL, paid_on date NOT NULL, amount numeric(10, 2) NOT NULL);

INSERT INTO orders VALUES ('A1', '小林', 100), ('A2', '阿雅', 0), ('A3', '小周', 200), ('A4', '小北', 0);
INSERT INTO items VALUES
  ('A1', '英语', 480), ('A1', '数学', 520),
  ('A2', '编程', 1200),
  ('A3', '英语', 480), ('A3', '编程', 1200),
  ('A4', '数学', 520);
INSERT INTO payments VALUES
  ('A1', '2026-03-01', 500), ('A1', '2026-04-01', 400),
  ('A2', '2026-03-02', 400), ('A2', '2026-04-02', 400), ('A2', '2026-05-02', 400),
  ('A3', '2026-03-05', 1480);
```

`grain/money.sql` 是同事写的，先别改：

```sql
SET search_path TO lesson_grain;
SELECT sum(i.price) AS 应收, sum(o.discount) AS 优惠, sum(p.amount) AS 实收
FROM orders o
JOIN items i ON i.order_id = o.order_id
JOIN payments p ON p.order_id = o.order_id;
```

运行：`psql -f grain/seed.sql`，再 `psql -f grain/money.sql`。

### 跳过小题

1. （第 1 步）一张单子两科、付了两次，三张表接完，这张单子变成几行？
2. （第 2 步）两张都先加成一单一行了，再接。出来的行数还会变多吗？
3. （第 3 步）优惠是整张单子的，能不能直接回答“英语优惠了多少”？

### 学完能做到

- 用一句话说出一张表的一行是什么，并写进主键和注释。
- 看出接完以后哪个数被抄了几遍，先收拾成一样粗再接。
- 把整张单子的数分到每一科，分完对得上总数。

### 不讲

窗口函数、分钱时差一分怎么补、按天的库存那种不能跨天加的数、表怎么建索引。

### 依据

[Kimball Group：粒度](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/grain/)、[Postgres：表是怎么接的](https://www.postgresql.org/docs/current/queries-table-expressions.html)、[Postgres：WITH](https://www.postgresql.org/docs/current/queries-with.html)、[Postgres：COMMENT](https://www.postgresql.org/docs/current/sql-comment.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 说出三张表各自一行是什么；跑 `money.sql`，把 `sum` 拿掉，看接完的每一行 | 三句话都说完整；看到 9 行；说得出小林的 100 优惠算了四遍，小北为什么没了 |
| 2 | 新建 `orders.sql`：先各自加成一单一行，再接 | 四行；应收 4400，优惠 300，实收 3580，还欠 520 |
| 3 | 新建 `subjects.sql`：建一张一单一科一行的表，把优惠按价钱分进去，再按科目加 | 英语 854.86，数学 988，编程 2257.14；加起来 4100，正好是应收减优惠 |
| 4 | 给新表写主键和一句注释；写修改说明，答一条审查意见 | 再放一行一样的，数据库不让进；说明里有前后三个数，和各错在哪 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先只问三句话，不碰代码。订单：一行是一张报名单。科目：一行是一张单子里的一科。付款：一行是一次付款。
- `money.sql` 打出 7280、800、5960。请他把 `sum` 去掉，换成 `SELECT *`，看清 9 行，一单一单地看。
- 必讲：小林两科、两次，2 乘 2 是四行，价钱、付款各抄了两遍，优惠抄了四遍。小周两科，一次付清的 1480 抄了两遍。小北没有付过，被 `JOIN` 丢了。
- 提示：① 单看 A1，手算一遍该是多少。 ② 应收多了，里面有没有少的？
- 过关前问：接完的这 9 行，一行说的是什么？说得出来吗？
- 参考答案：说的是“一张单子里的一科，配上一次付款”。真的世界里没有这样一件事，所以拿它加什么都不对。

**第 2 步**
- 只说要求：最后要一单一行。哪几张表太细，先用 `WITH` 各自加好，再接到 `orders` 上。
- 提示：① `items` 和 `payments` 各一个 `WITH`，都 `GROUP BY order_id`。 ② 用 `LEFT JOIN`，小北才在。 ③ 没付过的是空的，`coalesce(paid, 0)`。
- 数出来一共四行，再加一句总数。
- 过关前问：用 `sum(DISTINCT p.amount)` 行不行？
- 参考答案：不行。阿雅付了三次，每次 400，只算一次。碰巧都不一样的时候才对。

**第 3 步**
- 先问：老师要看每科收入，减了优惠的。小林的 100，怎么分给两科？请他定一个分法。这份答案按价钱的比例分。
- 只说要求：建一张表 `signup_lines`，一单一科一行，列有单号、科目、价钱、分到的优惠、净额。再按科目加，和总数比。
- 提示：① 每单的总价先算好，再用 `round(discount * price / order_total, 2)`。 ② 英语：480 − 48，加 480 − 57.14。 ③ 总数用 `SELECT sum(net)` 对 4100。
- 过关前问：要是一单有三科，优惠 100，三科一样贵，每科分 33.33，会怎样？
- 参考答案：加起来 99.99，差一分。要定好这一分给谁，例如给最贵的那科，写下来。这次的数正好分得尽。
- 实收放不放进这张表？不放。付款说的是整张单子的一次付，分到科目上，又得定一个分法，今天没有人问。

**第 4 步**
- 主键 `(order_id, subject)`；`COMMENT ON TABLE … IS '一行：一张报名单里的一科'`。请他故意再放一行 A1 英语，看报错 `duplicate key value violates unique constraint`。
- 修改说明，三五句：三个数前后各是多少，应收和优惠怎么多出来的，小北怎么丢的；优惠按什么分。
- 审查意见：“为什么不一次接完，最后 `GROUP BY` 一下？少写两个 `WITH`。”请他回。
- 提示：① `GROUP BY order_id` 以后，小林的四行加起来是多少？ ② 有没有一张单子，那样写也对？
- 过关前问：那样写，哪几张单子碰巧是对的？
- 参考答案：只有科目一样、付款一次的才对，这四张里一张都不全对：阿雅一科付三次，应收成了三倍。`GROUP BY` 是在抄完以后才加，来不及了。

### 跳过小题的答案（只给 AI 看）

1. 四行，两科乘两次。
2. 不会，一行最多对上一行。只会少掉对不上的，要留着就用 `LEFT JOIN`。
3. 不能。要先定一个分法，把它分到每一科。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`orders.sql`：

```sql
SET search_path TO lesson_grain;
WITH due AS (
  SELECT order_id, sum(price) AS price FROM items GROUP BY order_id
), paid AS (
  SELECT order_id, sum(amount) AS amount FROM payments GROUP BY order_id
)
SELECT o.order_id, o.student, due.price AS 应收, o.discount AS 优惠, coalesce(paid.amount, 0) AS 实收,
  due.price - o.discount - coalesce(paid.amount, 0) AS 还欠
FROM orders o
JOIN due USING (order_id)
LEFT JOIN paid USING (order_id)
ORDER BY o.order_id;
```

`subjects.sql`：

```sql
SET search_path TO lesson_grain;
DROP TABLE IF EXISTS signup_lines;
CREATE TABLE signup_lines (
  order_id text NOT NULL, subject text NOT NULL,
  price numeric(10, 2) NOT NULL, discount numeric(10, 2) NOT NULL, net numeric(10, 2) NOT NULL,
  PRIMARY KEY (order_id, subject)
);
COMMENT ON TABLE signup_lines IS '一行：一张报名单里的一科。优惠按价钱的比例分';

WITH totals AS (
  SELECT order_id, sum(price) AS total FROM items GROUP BY order_id
), shared AS (
  SELECT i.order_id, i.subject, i.price, round(o.discount * i.price / t.total, 2) AS discount
  FROM items i JOIN orders o USING (order_id) JOIN totals t USING (order_id)
)
INSERT INTO signup_lines SELECT order_id, subject, price, discount, price - discount FROM shared;

SELECT subject, sum(net) AS 收入 FROM signup_lines GROUP BY subject ORDER BY 收入;
SELECT (SELECT sum(net) FROM signup_lines) AS 每科加起来,
  (SELECT sum(price) FROM items) - (SELECT sum(discount) FROM orders) AS 应收减优惠;
```

### 常见错误（只给 AI 看）

- 行数对了就放心。行数对，钱也可能抄了两遍。
- 用 `DISTINCT` 压掉重复，压的是碰巧一样的，不是重复的。
- 把整张单子的运费、优惠写进每一科的行里，不改名字，下一个人拿来就加。
- 一张表里，有的行是一单，有的行是合计。

### 讲清楚

1. 老师问：报表说收了 5960，银行只有 3580，钱去哪儿了？你怎么答？
2. 英文试一句：What is the grain of a table, and why does it matter?

答案要点（只给 AI 看）：

1. 钱没有少。报表把一次付款跟着每一科抄了一遍，报两科的，那一笔就算了两次。先按每张单子加好再放在一起，就是 3580，和银行一样。
2. It's what one row stands for, such as one subject on one order. If I join tables with different grains, some amounts are repeated, so I aggregate them to the same grain before I join.

### 下一个主题

发生了什么，放一张；谁、哪天、哪间教室，放在旁边。
