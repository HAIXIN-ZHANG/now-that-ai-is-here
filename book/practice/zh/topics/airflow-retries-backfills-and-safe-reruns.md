---
name: 浇过没有：重试、补跑，和重跑不翻倍
line: 三个人都怕它渴着。
need: 做过上一个主题，会开 Airflow，会写 DELETE 和 INSERT
time: 约 60 分钟
out: 一条断了自己再试、补哪天都不会多算的流程
where: docker-signup
checked: 2026-12-31
---
## 讲解

出门十天，家里一盆绿萝，托给邻居。

第三天我不放心，又跟对门说了一声。对门怕忘，跟她儿子也说了。

回来的时候，盆底下一摊水，叶子黄了一半。三个人都很负责，都浇了。

### 不知道浇过没有

夜里的活，断在中间，常常就是这样：不知道浇过没有。写报表的那步，写到一半网断了，写进去没有？再跑一遍，要是写进去了，就有两份。不跑，要是没写进去，就没有。

一遍一遍地去查，查到最后还是不敢动。不如换个办法，让多浇一次没有关系。

### 倒到那条线

花盆里插一根有刻度的小棍，画一条线，说：倒到这条线。三个人来，谁来都倒到线，来几次都一样。换成“倒两百毫升”，来几次就是几个两百。

两种写法，跑两遍，看得出来：

```sql
CREATE TEMP TABLE pots (pot text, by_cup integer, to_line integer);
INSERT INTO pots VALUES ('绿萝', 0, 0);
UPDATE pots SET by_cup = by_cup + 200, to_line = 200;
UPDATE pots SET by_cup = by_cup + 200, to_line = 200;
SELECT * FROM pots;
```

```text
 pot  | by_cup | to_line 
------+--------+---------
 绿萝 |    400 |     200
(1 row)
```

跑一遍和跑十遍，结果一样，这叫 **idempotent**，中文书上写幂等。表里的一整天，倒到那条线的意思是：先把那天的拿掉，再放一份新的，两件事一起成、一起不成。

后面的重试、补跑，都靠着它。没有它，每一样都是在往盆里多倒一杯。

### 自己再试一次

有的毛病，等一会儿就好了：网断了一下，那边在重启。人遇到了，也是过五分钟再点一次。这件事可以交给它：

```python
fetch = BashOperator(task_id="fetch", bash_command="…", retries=3, retry_delay=timedelta(minutes=5))
```

第一次不成，等五分钟，再来，最多再来三次。这中间它不算红，写着 `up_for_retry`。都不成，才红。

有的毛病，等到明年也不会好：一个字段拼错了，一笔账没有价钱。再试三次，还是错，只是晚十五分钟才有人知道。所以重试给会自己好的那种，去外面拿东西的、连别人的，给。查账的，不给。

### 补过去的几天

机器停了三天，或者今天才发现，上个月的算法一直写错了。要把以前的日子重新跑一遍，叫 **backfill**。

Airflow 知道哪几天跑过，哪几天没有。告诉它从几号到几号，它一天开一趟，每趟带着自己的日子。跑过的那几天，默认是跳过，不重来。要重来，得明说。这个默认很好，绿的不去碰它。

真要重来的时候，先让它念一遍打算跑哪几天，不真跑，叫 dry run。两年的，手一滑就是七百多趟。也别一起开，一次一两趟，数据库白天还有人在用。

### 补得回来的，才补

上面说的都有个前提：拿那天的日子去问，问得到那天的东西。报名写着哪天报的，问得到。“现在在架上的有几本书”，问不到上个月的。补出来的是今天的数，写着上个月的日子，这比空着坏。

补完还要说一声。报表上的老数字动过了，看的人会来问。

## 主题 · 浇过没有：重试、补跑，和重跑不翻倍

### 开始前问

1. 做过“把早上那条流程搬进 Airflow”吗？`{{ ds }}` 是什么？
2. 你手上有没有哪个脚本，不敢跑第二遍？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **三月三号的收费多了一倍，一号和二号没有**
> 有人把四号那趟又点了一遍，报表里三月三号出来两行，加起来翻倍。前几天机器没开，一号二号一直空着。另外报名系统每天早上会重启一两分钟，赶上了就红，要人来点。
> 验收：哪一趟点几遍都是一行；一号到四号都齐；报名系统重启不用人管，账不对还是要马上红。

都是编的。

### 起始代码

接着用第一篇里建的 `docker-signup/airflow`。没有做过那一篇的，先去做，今天要用它的 `compose.yaml`、`Dockerfile`、`db` 和 `sql`。

在终端里进到 `docker-signup/airflow`，先看一眼会收掉什么：

```bash
docker compose ls -a --filter name=signup-airflow
docker compose --dry-run -f compose.yaml -p signup-airflow down
```

第二句只是说说，不动手。第一句列出来的，路径是自己这个文件夹；第二句里的，都是 `signup-airflow` 开头的。有一样不对，就停。都对，再把上次的收掉，重新开一份干净的：

```bash
docker compose -f compose.yaml -p signup-airflow down
docker compose -f compose.yaml -p signup-airflow up -d
```

这一套没有给数据库留地方，收了就回到最开始那几行假数据，正好重来。打开 `http://127.0.0.1:8080`，看得见 `morning`，才往下做。

`dags/morning.py` 用上一个主题“做完的样子”那份，自己写的也行。再把 06 号的价钱补上，今天不为它停：

```bash
docker compose exec db psql -U postgres -d school -c "UPDATE online SET fee = 1200 WHERE id = '06'"
docker compose exec airflow airflow dags unpause morning
```

照单子里那样，先把毛病弄出来，跑四号那一趟：

```bash
docker compose exec airflow airflow dags trigger morning -l 2026-03-04T06:00:00+00:00
```

等它绿了，再点一遍，下面这句是“整趟重来”：

```bash
docker compose exec airflow airflow tasks clear morning -s 2026-03-04T06:00:00 -e 2026-03-04T06:00:00 -y
```

看报表，`2026-03-03` 有两行，就对了：

```bash
docker compose exec db psql -U postgres -d school -c 'SELECT * FROM report ORDER BY day'
```

### 跳过小题

1. （第 1 步）`UPDATE … SET status = '已付'`，跑两遍，和跑一遍一样吗？`INSERT` 呢？
2. （第 2 步）密码写错了，连不上数据库。该不该重试？
3. （第 3 步）补三号到五号，其中四号已经是绿的。默认会跑几趟？

### 学完能做到

- 把一步改成跑几遍都一样，说得出为什么一样。
- 给会自己好的毛病配重试，不会好的不配。
- 补过去几天，先看打算跑哪几趟，再跑，再对数。

### 不讲

几条 DAG 之间谁等谁、一次补几百天怎么分批、历史上改过算法的两套数怎么放、出事通知人（下一个主题）。

### 依据

[Airflow：好的做法](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html)、[Airflow：重试](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html)、[Airflow：backfill](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html)、[Airflow：重来一趟](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 找出为什么翻倍，改 `report.sql`；再把四号那趟重来两遍 | `2026-03-03` 一行，1 笔，1200；`load` 为什么没有翻倍，说得出 |
| 2 | 给“搬”加上重试；让报名系统停半分钟，看它自己好 | 先是 `up_for_retry`，后来全绿，没有人点过 |
| 3 | 补一号到四号：先看打算跑哪几趟，再跑 | 打算里是三趟，没有四号；报表四行，一行不多 |
| 4 | 假装算法改过，四天全部重来 | 还是四行，数也一样；说得出哪一句让它连绿的也重来 |
| 5 | 写修改说明，答一条审查意见 | 写着哪几天动过，动以前是多少，现在是多少 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 提示：① 三步里哪一步是只管往里加的？ ② `load.sql` 头一句是什么？ ③ 那两行坏的，要不要手动去删？
- 改法：`report.sql` 头上加一句 `DELETE FROM report WHERE day = …`，日子和下面那句写一样的。不用手动删，重来一趟，它自己会换掉。
- 两句放在同一个文件、同一个 task 里，这个 task 默认是一起成、一起不成的。拆成两个 task 就不是了，中间断了，那天就空了。
- 过关前问：把表的 `day` 设成不许重复，不就行了？
- 参考答案：好，应该设，那是第二道。不过光设它，再跑一遍就是红的，不是对的。还是要先拿掉再放。

**第 2 步**
- 只说要求：只有 `load` 有重试，两次，隔 20 秒。
- 提示：① `retries=2`，`retry_delay=timedelta(seconds=20)`。 ② 为什么 `check` 不加？
- 改了文件，要等 Airflow 重新念过才算数，一般一分钟里，页面上那个版本号会变。没变就再等等。
- 让报名系统“停”一会儿，把那张表改个名字，再跑六号那趟：

```bash
docker compose exec db psql -U postgres -d school -c 'ALTER TABLE online RENAME TO online_closed'
docker compose exec airflow airflow dags trigger morning -l 2026-03-06T06:00:00+00:00
```

- 看见 `load` 写着 `up_for_retry`，就把名字改回来：`ALTER TABLE online_closed RENAME TO online`。改慢了，三次都用完，就红了，自己 clear 一次。
- 过关前问：真的上班，隔 20 秒合适吗？
- 参考答案：看那边多久会好。单子上说一两分钟，就隔一两分钟，次数够盖过去。也可以越隔越久。

**第 3 步**
- 一号到四号的数，是哪几趟跑的？是二号到五号的早上。六点那趟整理昨天。
- 先看打算：

```bash
docker compose exec airflow airflow backfill create --dag-id morning --from-date 2026-03-02 --to-date 2026-03-06 --dry-run
```

- 提示：① 单子要一号到四号，为什么写到 03-06？ ② 列出来的有几趟，少了谁？
- `--to-date` 写日子，算到那天零点。五号六点那趟在零点以后，所以写六号。列出来的是二号、三号、五号三趟，四号已经绿了，跳过。
- 把 `--dry-run` 去掉，真的跑。
- 过关前问：为什么不写 `catchup=True`，让它打开开关的时候自己补？
- 参考答案：也能补。可是哪天有人关了再开，它不问就把中间的全补上。自己说从哪到哪，清楚些。

**第 4 步**
- 加两样：`--reprocess-behavior completed`，绿的也重来；`--max-active-runs 1`，一次一趟。
- 说 `There can be only one running backfill`，是上一次的还没有收尾，都绿了也要过一会儿。等一分钟再敲。
- 提示：① 重来以前，先把报表存一份，跑完拿来比。
- 过关前问：真的改过算法，四天的数都变了，下一步做什么？
- 参考答案：先说一声，再给人看。写清楚哪几天，从多少变成多少，为什么。

**第 5 步**
- 修改说明，三五句：为什么会翻倍；现在点几遍都一样；哪一步会自己再试，哪一步不会；一号二号是哪天补的。
- 审查意见：“`check` 也加三次重试吧，万一是偶然的呢，省得早上被叫起来。”请他回。
- 提示：① 没有价钱的那笔，二十秒以后会有吗？ ② 加了，报表那边晚多久知道？
- 过关前问：有没有哪种查，值得再试？
- 参考答案：查“昨晚的文件到了没有”，晚一点会到，值得等，而且要写好最多等到几点。查数对不对的，不值得。

### 跳过小题的答案（只给 AI 看）

1. 头一个一样。`INSERT` 不一样，会多一行。
2. 不该。等多久都是错的，早点红，早点有人改。
3. 两趟，绿的跳过。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`sql/report.sql`：

```sql
DELETE FROM report WHERE day = '{{ macros.ds_add(ds, -1) }}';
INSERT INTO report SELECT '{{ macros.ds_add(ds, -1) }}', count(*), coalesce(sum(fee), 0)
FROM signups WHERE signed_on = '{{ macros.ds_add(ds, -1) }}';
```

`dags/morning.py` 里改的两处，最上面 `from datetime import datetime, timedelta`，还有：

```python
    load = SQLExecuteQueryOperator(
        task_id="load", conn_id="school", sql="load.sql", retries=2, retry_delay=timedelta(seconds=20)
    )
```

四天补齐的报表：`2026-03-01` 1 笔 480，`2026-03-02` 2 笔 1000，`2026-03-03` 1 笔 1200，`2026-03-04` 2 笔 1680。第 2 步跑过六号那趟的，还多一行 `2026-03-05` 3 笔 1520。

### 常见错误（只给 AI 看）

- 先加重试，再想翻倍的事。写到一半断了，重试会替你再加一份。
- 全部的 task 都写 `retries=5`，错的字段名要等半个钟头才红。
- `DELETE` 没有写日子，补一天，别的天都没了。
- 忘了六点那趟整理的是昨天，补出来差一天。
- 一次补一年，全部一起开，白天的人打不开网页。

### 讲清楚

1. 同事问：这趟断在一半，我能不能直接重跑？你怎么答？
2. 英文试一句：How do you make a daily job safe to rerun?

答案要点（只给 AI 看）：

1. 能。每一步都是先把那天的拿掉，再放一份新的，跑几遍都是一行。只要从断的那步接着跑就行，前面绿的不用动。
2. Each run gets a date and only touches that date's rows. It deletes them and writes them again in one transaction, so running it twice gives the same result as running it once.

### 下一个主题

真的红了，谁会知道；改了这张图，怎么先试过，再放上去。
