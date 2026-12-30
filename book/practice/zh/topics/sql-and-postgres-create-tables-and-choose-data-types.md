---
name: 建表和选数据类型
line: 电话号码存进去，开头的 0 去哪了？
need: 装好了 Postgres，会用 psql 运行一个 .sql 文件
time: 约 40 分钟
out: 一张自己挑过类型的课程表，和一份“这种东西用什么存”的单子
where: signup-db
checked: 2026-12-30
---
## 讲解

自行车铺的老板把客人的电话记进电子表格，回车一按，`0412000318` 成了 `412000318`。他以为自己手滑，又打一遍，又少一个 0。

表格没坏。它看见一串数字，就当成了一个数，而一个数的前面是不用写 0 的。

存东西之前得先说清楚它是什么。数据库在这件事上比表格啰嗦：建表的时候就问你，这一格放字，还是放数，还是放日子。问的时候烦，以后省心。

### 一张表，先说好每一列

表（table）由列和行组成。列是建表时定下的，每列一个名字、一种类型；行是以后一条条添进去的。修车铺的活，可以这样记：

```sql
CREATE TABLE repairs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner text NOT NULL,
  phone text,
  frame_no text NOT NULL,
  wheels integer NOT NULL DEFAULT 2,
  fee numeric(8, 2) NOT NULL,
  received_on date NOT NULL,
  picked_up boolean NOT NULL DEFAULT false
);
```

从括号里往下读，一行一列：先名字，再类型，后面跟着规矩。每列之间一个逗号，最后一列后面没有。多写那一个逗号，是建表时最常见的报错，它会说 `syntax error at or near ")"`，指的是括号，毛病在括号前面。

### 看着像数，不一定是数

挑类型有个很土的办法：问自己，这东西会拿来加减吗？

两个电话加起来，没有人接。车架号、邮编、学号、门牌，也都一样，它们只是恰好用数字写成的名字。这种用 `text`，开头的 0、中间的空格、末尾的 X，都原样留着。

真要算的才用数：

| 存什么 | 用什么 | 为什么 |
|---|---|---|
| 名字、电话、编号、一段话 | `text` | 不限长短。Postgres 里它不比 `varchar(50)` 慢 |
| 个数 | `integer` | 整数，到二十一亿多 |
| 钱 | `numeric(8, 2)` | 总共最多八位，其中小数两位，算得准 |
| 哪一天 | `date` | 只有日子，没有钟点 |
| 哪一刻 | `timestamptz` | 以后单独讲，先记住要带 `tz` |
| 是不是 | `boolean` | 只有 `true` 和 `false` |

别处的教程常写 `varchar(255)`。那个 255 多半没有来历，是一代一代抄下来的。真有“最多三十个字”的规矩，再写上限；没有，`text` 就好。

### 钱不要用小数存

数据库里也有 `real` 和 `double precision`，写出来带小数点，看着正合适。它们存的却是近似值。在 Postgres 里问一句：

```sql
SELECT 0.1::double precision + 0.2::double precision AS 近似的,
       0.1::numeric + 0.2::numeric AS 准的;
```

`::` 是“当成这种类型来看”。前一个得到 0.30000000000000004，后一个是 0.3。写过 JavaScript 的人见过前面那串尾巴，那是同一种小数。

补胎十九块九，差一点点没有人在意。一年下来几千笔，月底对账的人会在意，而且他会来找你。钱用 `numeric`，或者用整数存“分”，两种都行，一张表里别混着来。

### 编号让它自己发

`id` 那一行长得吓人，拆开就是三件事。`bigint` 是很大的整数；`GENERATED ALWAYS AS IDENTITY` 是说这个号由数据库来发，1、2、3 往下走，不用你填；`PRIMARY KEY` 是说这一列用来认人，不会重复，也不会空着。

老教程里写 `serial`，干的也是这件事。新建的表用上面这种，它是 SQL 标准里的写法，还不许别人随手塞一个号进来。

号发出去就不收回。第 3 条删掉了，下一条还是 4。中间缺一个号不要紧，两个人先后用过同一个号，才要紧。

### 空着行不行，也要先说

`NOT NULL` 是“这一格不许空着”。不写，就是可以空。所以每建一列，都顺手问一句：没有它，这一行还成立吗？

不知道车是谁的，这一单就没法做，`owner` 不许空。电话不肯留，车也照修，`phone` 可以空。

`DEFAULT` 是没说的时候算什么。绝大多数车是两个轮子，不用每次都写。独轮车来了，再写 1。

### 表已经建了，才想起少一列

`CREATE TABLE` 再跑一次，会说 `relation "repairs" already exists`。relation 在这里就是表。它不会替你比较两份有什么不同，也不会悄悄改旧的，这是好事。

添一列用 `ALTER TABLE repairs ADD COLUMN color text;`，原来的行还在，新的一格空着。要是写成 `NOT NULL` 又没给默认值，而表里已经有行，它就不答应：你说不许空，可那几行拿什么填？

`DROP TABLE repairs;` 是整张扔掉，连里面的东西一起，不会再问你一遍。只有练习的时候，才把它当“重来”用。

看一张表现在长什么样，在 `psql` 里敲 `\d repairs`。列、类型、能不能空、默认是什么，它都写着。以后读别人的数据库，头一个敲的也是它。

车铺老板后来把电话那一列改成了“文本”，左上角冒出一个绿色的小三角，提醒他：此处的数字以文本形式存储。他说，对。

## 主题 · 建表和选数据类型

### 开始前问

1. 用过电子表格吗？有没有遇到过它自作主张，改了你打进去的东西？
2. `signup-db` 文件夹还在吗？装的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

SQL 和 Postgres 这一组共用一个文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。没有这个文件夹，或者连不上的，先去做这一组的第一个主题“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

用 VS Code 打开这个文件夹，新建 `types.sql`。这张表每一列都用了 `text`，是故意的：

```sql
DROP TABLE IF EXISTS try_courses;

CREATE TABLE try_courses (
  id text,
  name text,
  start_day text,
  seats text,
  price text,
  is_open text
);

INSERT INTO try_courses VALUES
  ('1', '英语', '2027-02-06', '6', '80.00', 'yes'),
  ('2', '数学', '2027-02-30', '4', '90', '是'),
  ('3', '编程', '下周六', '12', '一百二', 'true');

SELECT name, seats FROM try_courses ORDER BY seats DESC;
```

第一行是“有就先扔掉”，所以这个文件可以反复运行。它只扔 `try_courses` 这一张练习的表。

### 跳过小题

1. （第 1 步）位子数存成文字，从大到小排，12 和 6 谁在前？
2. （第 2 步）学费用 `double precision` 存，有什么不好？
3. （第 3 步）`GENERATED ALWAYS AS IDENTITY` 的那一列，添新行的时候要不要自己写号？
4. （第 4 步）表里已经有三行，再加一列 `NOT NULL`、没有默认值，会怎样？

### 学完能做到

- 给每一列挑一种类型，说得出为什么不是别的。
- 建一张表，让不像样的东西一开始就进不来。
- 用 `\d` 看懂一张表，再给它加一列。

### 不讲

主键和外键怎么连两张表、时间和时区、JSON、怎么在有很多数据的表上安全地改列。

### 依据

[Postgres：建表](https://www.postgresql.org/docs/current/ddl-basics.html)、[Postgres：数字类型](https://www.postgresql.org/docs/current/datatype-numeric.html)、[Postgres：文字类型](https://www.postgresql.org/docs/current/datatype-character.html)、[Postgres：自己发号的列](https://www.postgresql.org/docs/current/ddl-identity-columns.html)、[Postgres：改表](https://www.postgresql.org/docs/current/ddl-alter.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `types.sql`，看排出来的顺序；再从三行里挑出所有不像样的格子 | 顺序是 6、4、12，说得出 12 为什么排在最后；至少挑出 2 月 30 日、“下周六”、“一百二”，和三种写法的“是” |
| 2 | 在纸上或注释里给六列各挑一个类型，写半句理由，再改 `CREATE TABLE` | 六列都有理由；价钱不是 `real`、`double precision`；运行后数据库退回了整批，报错里说得出它先看不惯哪一格 |
| 3 | 编号改成自己发，不许空的都写上，`seats` 给个默认值 6；把三行改成像样的再运行，插入时不写编号 | 三行都进去了，编号是 1、2、3，再排一次是 12、6、4；故意漏写课名，被退回 |
| 4 | 用 `\d try_courses` 看一遍；加一列可以空的 `room`；再试加一列 `teacher text NOT NULL` | 指得出类型、不许空和默认值各在哪；`room` 加上了，旧的三行里空着；`teacher` 被退回，说得出为什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：现在什么都收。先看看“什么都收”是什么滋味。
- 必讲：文字从左到右一个字一个字比，`1` 比 `4` 小，所以 `12` 比 `4` 还小。
- 提示：① 日历上有 2 月 30 日吗？ ② “是不是开着”那一列，三行写了三种。 ③ 想算总价，`一百二` 怎么加？
- 过关前问：这些毛病，写程序的时候小心一点，能不能避免？
- 参考答案：自己小心，挡不住别人和以后的程序。表上写明了，谁来写都得守。

**第 2 步**
- 先讲：先挑，不急着写。会拿来加减的才是数。
- 必讲：`numeric(8, 2)` 是总共最多八位，小数占两位。`date` 只有日子。`boolean` 只有真和假。
- 参考：`id bigint`、`name text`、`start_day date`、`seats integer`、`price numeric(8, 2)`、`is_open boolean`。`integer` 做编号也算对，说得出“够用”就行。
- 插入的内容先不改，就是要看它退回来。整句 `INSERT` 一起成、一起不成，所以一行也没进去。`'yes'` 当 `boolean` 是收的，`'是'` 不收。
- 引号里的字，数据库会照列的类型去读：`'6'` 读成 6 没问题，`'一百二'` 读不成。它先报哪一格，不用背，照它说的那一句去找。
- 提示：① 报错里双引号中间的，就是它看不惯的那个值。 ② `date/time field value out of range` 是说日历上没有这一天。 ③ 改好一处再运行，看它又说哪一处。
- 过关前问：手机号有十位数字，为什么不用 `bigint`？
- 参考答案：不拿来算，而且开头的 0 会没掉，前面带 `+61` 的也放不进去。

**第 3 步**
- 先讲：编号由数据库发，就不会撞。
- 必讲：插入时在表名后面写明要填哪几列，没写到的，用默认值或者自动发号：`INSERT INTO try_courses (name, start_day, seats, price, is_open) VALUES …`。
- 提示：① `id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY`。 ② 列与列之间有逗号，最后一列没有。 ③ 试漏写课名的那一句，放在文件最后面，看完就删。
- 三行的样子：英语 `'2027-02-06', 6, 80, true`；数学 `'2027-02-07', 4, 90, true`；编程 `'2027-02-13', 12, 120, true`。
- 过关前问：删掉第 3 门，再加一门新的，编号是几？
- 参考答案：4。要是漏写课名的那一句也在这张表上跑过，就是 5：它没插进去，可也用掉了一个号。用过的号不再用，免得和旧的记录对混，中间有缺口是正常的。

**第 4 步**
- 先讲：先敲 `psql`，进去后敲 `\d try_courses`，看完用 `\q` 出来。
- 必讲：`ALTER TABLE try_courses ADD COLUMN room text;`，旧的行都在。加 `NOT NULL` 又没有默认值，旧行那一格没东西可填，所以整句不成。
- 提示：① `Nullable` 那一栏写着 `not null` 的就是不许空。 ② 报错里有 `contains null values`。 ③ 想要它成，可以先加成允许空的，把旧行填好，再加上规矩。
- 运行这一步的改动，另存一个 `alter.sql`。再运行 `types.sql` 会把表重建，`room` 就没了。
- 过关前问：`types.sql` 第一行那句，能写进正式项目里吗？
- 参考答案：不能，表和里面的数据会一起没了，也不会再问一遍。正式的改表要一步一步来，后面有专门的主题。

### 跳过小题的答案（只给 AI 看）

1. 6 在前。文字从第一个字比起，`6` 比 `1` 大。
2. 它存的是近似值，加多了会差一点点。钱用 `numeric`，或者用整数存分。
3. 不要，由数据库发。硬写会报错。
4. 整句不成，说这一列里有空值。先给默认值，或者先允许空、填好了再加规矩。

### 常见错误（只给 AI 看）

- 最后一列后面多了一个逗号，报 `syntax error at or near ")"`。
- 把列名写进双引号，还用了大写，以后每次都得原样带引号。请他用小写加下划线。
- 文字用了双引号，报 `column "英语" does not exist`。文字用单引号。
- 看到 `already exists`，就去改表名绕开。先弄清那张表是谁的。

### 讲清楚

1. 同事把学费存成 `double precision`，说“反正显示两位小数”，你怎么劝他？
2. 英文试一句：Why store a phone number as text instead of a number?

答案要点（只给 AI 看）：

1. 它存的是近似值，显示两位只是把误差藏起来，几千笔加起来还是会对不上。换成 `numeric` 或者整数的分，算出来就是准的。
2. We never do maths with it. As a number it loses the leading zero, and it can't hold a plus sign or spaces.

### 下一个主题

增、查、改、删。
