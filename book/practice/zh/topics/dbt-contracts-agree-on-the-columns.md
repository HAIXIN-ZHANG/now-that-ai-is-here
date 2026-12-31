---
name: 说好的那几列：一份数据合同
line: 妈妈换了个更好的盒子。奶奶三天没有说话。
need: 做过“第一个 dbt model”和“收下之前，先看一遍”；做过“这一列是什么，谁在用”更好
time: 约 60 分钟
out: 一张签了合同的表，和一次谁也没惊动的改名
where: signup-db
checked: 2026-12-30
---
## 讲解

奶奶的针线放在一个饼干盒里，蓝的，圆的，铁皮。

有一年妈妈收拾屋子，给换了个新的。透明，方的，分了格，贴着标签，黑线，白线，扣子。谁看了都说好。

过了三天，妈妈发现奶奶的袖口别着一个别针。奶奶眼睛不好，拿东西靠摸，摸圆的。摸了三天没摸着，也没有说。

### 你收拾的，有人靠着

交出去的一张表，跟那只盒子一样。

有人觉得 `pick_up` 这个名字不好，改成了 `pick_up_date`，更清楚。自己这边的都跟着改了，dbt 从头跑到尾，全绿。可是每天早上来拿这张表的，是送面包的那辆车上的一个小程序，它不在 dbt 里，它只认得 `pick_up`。第二天早上，车停在店门口，不知道去哪儿。

dbt 只管得着自己屋里的。屋外谁在拿、拿哪几列，得有人说好，写下来，再找个东西看着。这就叫 **data contract**，数据合同。

### 合同上写什么

三样：有哪几列，各是什么类型，谁在用。前两样写进 `.yml`，再加一句 `enforced: true`：

```yaml
models:
  - name: bread_orders
    config:
      contract:
        enforced: true
    columns:
      - name: shop
        data_type: text
      - name: pick_up
        data_type: date
      - name: loaves
        data_type: integer
```

这一句以后，每次建表之前，dbt 先拿你写的查询和合同对一遍。名字、类型、几列，全对上了才动手。要写就全写，漏一列也不行。

有人想让日期好看一点，把 `pick_up` 改成了“3月8日”这样的字，它就停在这儿：

```text
| column_name | definition_type | contract_type | mismatch_reason    |
| ----------- | --------------- | ------------- | ------------------ |
| pick_up     | TEXT            | DATE          | data type mismatch |
```

中间两格，左边是你现在做出来的，右边是说好的。

停在建表以前，这一点很要紧。昨天那张没有动，还在那儿。车拿到的是旧的，要有人赶紧来修，但它不会拿到一张认不得的。

第三样，谁在用，合同自己不管，写在 exposure 里，放在同一个文件。改的人一抬眼，两样都看见。

### 它不看里面

那只圆盒子要是还在，打开来全是饼干，奶奶照样缝不了扣子。

合同看的是盒子，不看里面。每家店都订了负五个面包，它也点头，负五是个整数。里面对不对，归检查管：不空、不重、不是负的。**合同管样子，在建之前；检查管数，在建好以后。** 两样谁也替不了谁。

有一种人只签合同不写检查，表的样子一年没变过，数错了半年。也有人反过来，检查写了四十道，没有一道管名字。

### 要改怎么办

说好了，不是永远不许改。是改的时候，先开口。

奶奶那边，正确的办法是：新盒子放在旧盒子旁边，线两边都有。跟她讲，这是新的，你摸摸看，方的。下个月，旧的我收走。

表也是这样，三步：

1. 加一列新名字的，旧的留着，两列一样的数。合同里也加上。
2. 告诉用的人，换到新的那列，说一个日子。
3. 到了那天，问过，确实没有人拿旧的了，才撤掉，合同里也划掉。

中间那段日子，一样的数有两列，看着是啰嗦。那是给别人搬家用的。

加一列，通常不碍着谁。改名、改类型、去掉一列，都是拿走别人手里的东西，要走这三步。

### 哪些表要签

不是每张都签。自己屋里一层一层收拾的，天天改，签了是给自己添麻烦。签的是交出去的那几张：报表、别的组、别的程序会来拿的。

签以前，先去找拿的人问一句，你用哪几列。常常会发现他只用两列。那另外六列，本来就不用交出去。

后来大家给奶奶又买了一盒饼干，蓝的，圆的。她打开看了看，说，线呢。

## 主题 · 说好的那几列：一份数据合同

### 开始前问

1. “收下之前，先看一遍”里的四种检查，说得出两种吗？
2. 你做的东西里，有没有哪一样，是别人每天来拿的？他拿哪几样？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **星期三早上，教室门口的屏全是空的**
> 前一天有人把 `starts_at` 改名叫 `start_time`，说这样清楚。dbt 全绿，合进去了。门口的屏不是我们写的，它一直拿 `starts_at`。家长在走廊里找教室，找了二十分钟。
> 验收：以后有人改名、改类型、少一列，当晚就停，屏照样有东西看；`start_time` 这个名字还是要换过去，换的那天谁也不许发现。

都是编的。

### 起始代码

接着用“第一个 dbt model”里建的项目 `signup-db/dbt`。没有做过那一个的，先去做，今天要用它的 `dbt_project.yml`、`profiles.yml` 和装好的包。

打开 Postgres，在终端里进到这个文件夹，再连一次：

```bash
source ../pg.sh
```

走 Docker 那条路的，照第一个主题里那样，在终端里设好 `PGHOST`、`PGPORT`、`PGDATABASE`、`PGUSER`，密码自己打。后面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。

```bash
uv run dbt debug
```

看到 `All checks passed!`，再敲 `psql -Atc 'SELECT current_database()'`，两边说的是同一个库，才往下做。

今天的文件会先删表再建，所以再看一眼 `lesson_raw` 里有什么：`psql -c '\dt lesson_raw.*'`。没有 `door_classes`、`door_kids`，才往下做。已经有了，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面的也跟着换。

东西单独放，先看有没有撞名的：`ls models/door by_hand`。

`by_hand/door.sql`：

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.door_classes, lesson_raw.door_kids CASCADE;
CREATE TABLE lesson_raw.door_classes (id text, subject text, room text, starts_at time);
CREATE TABLE lesson_raw.door_kids (class_id text, student text);
INSERT INTO lesson_raw.door_classes VALUES ('D1', '数学', '201', '09:00'), ('D2', '英语', '202', '09:30'), ('D3', '画画', '105', '10:00');
INSERT INTO lesson_raw.door_kids VALUES ('D1', '小林'), ('D1', '阿雅'), ('D2', '小周'), ('D3', '小北'), ('D3', '阿青'), ('D3', '小满');
```

`by_hand/screen.sql`，门口的屏就拿这一句，它是别人写的，**不许替他改**：

```sql
SELECT room, subject, starts_at, kids FROM lesson_dbt.door_board ORDER BY room;
```

`models/door/door_raw.yml`：

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: door_classes
      - name: door_kids
```

`models/door/door_board.sql`，交出去的那张：

```sql
{{ config(materialized='table') }}
SELECT c.id, c.room, c.subject, c.starts_at, count(k.student) AS kids
FROM {{ source('raw', 'door_classes') }} c
LEFT JOIN {{ source('raw', 'door_kids') }} k ON k.class_id = c.id
GROUP BY c.id, c.room, c.subject, c.starts_at
```

运行 `psql -f by_hand/door.sql`，再 `uv run dbt build --select door`，再 `psql -f by_hand/screen.sql`，看见三行。

### 跳过小题

1. （第 1 步）多加了一列，原来的一列也没动。屏会坏吗？
2. （第 4 步）教室是空的，合同会不会红？
3. （第 5 步）新旧两列都在了，日子也说好了。到了那天，头一件事是撤旧的吗？

### 学完能做到

- 给交出去的表签一份合同，写清几列、什么类型、谁在用。
- 看懂合同红了的那张小表，说得出是改名、改类型，还是少了一列。
- 分清合同管什么、检查管什么；要改名时，分三步，不惊动用的人。

### 不讲

dbt 的 model 版本、让数据库自己拦的 constraints、几个组之间怎么开会定、别的合同工具。

### 依据

[dbt：model 的合同](https://docs.getdbt.com/docs/mesh/govern/model-contracts)、[dbt：contract 怎么写](https://docs.getdbt.com/reference/resource-configs/contract)、[dbt：exposures](https://docs.getdbt.com/docs/build/exposures)、[Postgres：count 给的是 bigint](https://www.postgresql.org/docs/current/functions-aggregate.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照星期二那位同事，把 `starts_at` 改名叫 `start_time`，跑 dbt，再跑屏的那句；看完改回来 | dbt 绿的，屏的那句说没有 `starts_at` 这一列 |
| 2 | 写 `door.yml`：五列的合同，加上谁在用；第一次会红，看懂，改 model | 红在 `kids`：LONGINTEGER 对 INTEGER；改完绿 |
| 3 | 弄坏三次：改名、把 `kids` 改成“2 人”、去掉 `room`；每次都跑屏的那句 | 三次都红，说得出 `mismatch_reason`；三次屏上都还有三行 |
| 4 | 把画画的教室改成空的，跑；再加一道检查，再跑 | 合同绿的，检查红 1 行；说得出两样各在什么时候看 |
| 5 | 正经地改名：两列一起、屏换过去、撤旧的；写修改说明，答一条审查意见 | 每一小步之后，屏都有三行；最后只剩 `start_time` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 改 `c.starts_at AS start_time`，`GROUP BY` 不用动。
- 提示：① 数一数 dbt 打印的，有没有一个字说到屏？ ② 要是屏也是 dbt 里的一个 model 呢？
- 改回来以后再跑一次 dbt，屏有了，才往下。
- 过关前问：同事错在哪？
- 参考答案：名字改得不坏，他也跑过了，绿的。没有一个地方告诉他，外面有人在拿这一列。缺的是这句话，不是缺细心。

**第 2 步**
- 只说要求：`id`、`room`、`subject` 是 `text`，`starts_at` 是 `time`，`kids` 是 `integer`；再写一个 exposure，叫 `door_screen`，类型 `application`，主人写“大楼管理的老郑”。
- 提示：① `count()` 给的是大一号的整数，Postgres 叫 `bigint`，dbt 打出来写 LONGINTEGER。 ② 改合同也行，改查询也行，屏那边要的是哪种？ ③ 在外面加 `::integer`。 ④ 绿了以后多出来的 `NO-OP=1` 是 exposure，它只是记着，没有东西要建。
- 过关前问：为什么不照着现在的样子写 `bigint`，省得改？
- 参考答案：也可以，两边说好就行。几个人用不着那么大的数，屏的说明书上写的是 `integer`，就按说好的来。要紧的是写下来的这一个，两边都认。

**第 3 步**
- 一次只弄坏一样，看完改回来。类型那次写 `count(k.student) || ' 人'`。去掉 `room` 那次，`GROUP BY` 里可以留着。
- 提示：① 改名为什么会打出两行？ ② 屏为什么还有东西？
- 改名那次：`start_time` 是 `missing in contract`，`starts_at` 是 `missing in definition`，一多一少，合起来就是改名。
- 过关前问：屏上还有东西，是不是就没事了？
- 参考答案：没事一个晚上。那是昨天的，今天新来的人数没进去。所以红了要有人看。

**第 4 步**
- `psql -c "UPDATE lesson_raw.door_classes SET room = NULL WHERE id = 'D3'"`。跑，绿的，屏上那一行没有教室。
- 再在 `room` 底下加 `data_tests:`、`- not_null`，跑，红 1 行。
- 提示：① 这时候去看屏，教室是空的还是旧的？ ② 那检查来得及拦住谁？
- 是空的。检查在建好以后才看，坏的那张已经在外面了，拦得住的是后面的 model。合同在建之前看，坏的根本没有建出来。
- 看完跑一次 `by_hand/door.sql`，再跑 dbt，还原。
- 过关前问：只留一样，留哪样？
- 参考答案：都留。样子变了，用的人马上坏；数错了，用的人不知道。后一种更难发现，前一种更急。

**第 5 步**
- 三小步，每一步都跑 dbt，再跑屏的那句。
- 一：model 里加 `c.starts_at AS start_time`，合同里加这一列；旧的那列写上说明：“旧名字，2026-03-31 拿掉，请用 start_time”。
- 二：当作老郑改好了，新建 `by_hand/screen_new.sql`，拿 `start_time`。这时候新的旧的两句都跑得成。
- 三：到了日子，先问老郑换好没有，再从 model 和合同里一起去掉 `starts_at`，exposure 的说明里也换成新名字。旧的那句现在会坏，新的有三行。
- 修改说明，三五句：星期三是怎么回事；现在签了哪张表，谁在用；`starts_at` 哪天拿掉；红了找谁。
- 审查意见：“合同就在旁边那个文件里，改名的人顺手把合同也改了，不就绿了吗？那签它有什么用？”请他回。
- 提示：① 星期二那天，改动里看得见屏吗？现在呢？ ② 审查的人会多看见什么？
- 过关前问：他说得对不对？
- 参考答案：对，它拦不住存心要改的人。它把一件没有人知道的事，变成一处写在改动里、要人点头的事：合同动了，旁边写着老郑。再说好一条，动合同的，要用的人先回一句。

### 跳过小题的答案（只给 AI 看）

1. 通常不会，它只拿自己要的那几列，那几列都还在。
2. 不会。空的也是 `text`，样子没变。要靠检查。
3. 先问。确实没有人拿旧的了，才撤，合同里也划掉。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。第 4 步做完时的 `models/door/door.yml`：

```yaml
models:
  - name: door_board
    description: 一行：今天的一个班。交给教室门口的屏
    config:
      contract:
        enforced: true
    columns:
      - name: id
        data_type: text
      - name: room
        data_type: text
        data_tests:
          - not_null
      - name: subject
        data_type: text
      - name: starts_at
        data_type: time
      - name: kids
        data_type: integer
exposures:
  - name: door_screen
    type: application
    description: 教室门口的屏，拿 room、subject、starts_at、kids
    owner:
      name: 大楼管理的老郑
    depends_on:
      - ref('door_board')
```

两列一起的那几个星期，`models/door/door_board.sql`：

```sql
{{ config(materialized='table') }}
SELECT c.id, c.room, c.subject, c.starts_at, c.starts_at AS start_time, count(k.student)::integer AS kids
FROM {{ source('raw', 'door_classes') }} c
LEFT JOIN {{ source('raw', 'door_kids') }} k ON k.class_id = c.id
GROUP BY c.id, c.room, c.subject, c.starts_at
```

合同里在 `starts_at` 旁边加：

```yaml
      - name: starts_at
        data_type: time
        description: 旧名字，2026-03-31 拿掉，请用 start_time
      - name: start_time
        data_type: time
```

### 常见错误（只给 AI 看）

- 写了列和类型，忘了 `enforced: true`，什么也没有拦。
- 以为签了合同，数就对了。
- 红了，把合同改成现在的样子，绿了，没有跟用的人说。
- 屋里每一张都签，改什么都要改两处，后来大家一起删掉。
- 加了新的，没有说旧的哪天走，三年以后两列都在。

### 讲清楚

1. 同事问：我们已经有检查了，为什么还要合同？你怎么答？
2. 英文试一句：How would you rename a column that another team reads?

答案要点（只给 AI 看）：

1. 检查看的是里面的数，空不空，重不重，在表建好以后。合同看的是样子，几列，叫什么，什么类型，在建之前。上次屏空了，数一个都没错，是名字没了。有了合同，那张会停在建之前，旧的还在外面。
2. I add the new column next to the old one and keep both for a while. I tell the team that reads it, agree on a date, and remove the old column only after they have switched. The contract lists both columns, so nobody can drop the old one by accident.

### 下一个主题

合起来：改一个数的算法，让该变的变，不该变的一分也不动。
