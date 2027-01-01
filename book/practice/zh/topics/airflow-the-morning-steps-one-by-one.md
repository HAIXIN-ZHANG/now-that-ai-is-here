---
name: 饺子到哪一步了：把早上那条流程搬进 Airflow
line: 外婆打电话问，好了没有。没有人答得上来。
need: 做过“第一个 cron”，会写 SQL，会用 Compose
time: 约 70 分钟
out: 一条分成三步、看得见断在哪的早上流程
where: docker-signup
checked: 2026-12-31
---
## 讲解

除夕下午，我们家包饺子。妈妈和面，爸爸剁馅，我擀皮，表姐包，最后舅舅下锅。

五点，外婆打电话来问，好了没有。

我说，快了。妈妈说，早着呢。爸爸说，我这边早好了。舅舅坐在沙发上，说没有人叫他。

锅里的水烧干了一次。

### 一个脚本，只有好和坏

夜里的活写成一个脚本，一行接一行，写进一本日志。平常没有事。哪天没成，打开来四百行，从头找，断在搬数据，还是断在算报表，得靠眼睛。修好以后，怎么接着跑，也得自己想：前半截已经做过了，再来一遍行不行？

外婆问的其实是三件事：有哪几步，谁等谁，现在到哪一步了。

### 把步子和次序写出来

**Airflow** 是一个替你按点叫人、记着到哪一步的程序。你用 Python 写一张图：有哪几步，谁在谁后面。这张图叫 **DAG**，每一步叫一个 task。我们家的写出来是这样：

```python
with DAG("dumplings", schedule="0 15 * * *", start_date=datetime(2026, 2, 1), catchup=False):
    dough = BashOperator(task_id="dough", bash_command="echo 面和好了")
    filling = BashOperator(task_id="filling", bash_command="echo 馅剁好了")
    wrap = BashOperator(task_id="wrap", bash_command="echo 皮破了; exit 1")
    boil = BashOperator(task_id="boil", bash_command="echo 下锅")
    [dough, filling] >> wrap >> boil
```

最后一行是次序。面和馅互不相干，可以一起做；包要等它们两个都好；下锅等包完。`>>` 念成“然后”。

写在这个文件里的，是图，不是活。Airflow 隔一会儿就把这个文件念一遍，看图变了没有。所以真正干活的，写在每一步里面，别写在外面，不然它念一遍，就干一遍。

### 断在哪，一眼看见

那天皮破了，跑出来是这样：

```text
dough     success
filling   success
wrap      failed
boil      upstream_failed
```

最后那个词要认得。`upstream_failed`，不是舅舅没下好，是前面没做完，根本没有叫他。看见一排红的橙的，先去找最前面那个 `failed`。

每一步有自己的日志，点开“包”，只有包的那几行。修好以后，也只要从“包”接着来，面和馅不用重做。

### 哪一天的

它每次跑，都带着一个日子，叫 logical date，这一趟算哪天的。写 SQL 的时候用 `{{ ds }}` 拿到它，像 `2026-02-16`。

别在里面写“今天”。今天跑，和下个月补跑，“今天”是两个日子，`{{ ds }}` 是同一个。

有一处要小心，新旧不一样。Airflow 3 里，照上面那样写的，六点那一趟的 `{{ ds }}`，就是跑的那天。早年的 2 里，写法一样，拿到的是前一天。网上的例子多半没有写是哪一版，抄来先打印一次看看。

时间不写是哪里的，就当是 UTC。页面上显示的又是你电脑这边的，左下角那个小钟可以换。六点变成了下午，多半是这个缘故。

### 它不干活

Airflow 自己不搬数据，也不算账。它叫人，看着，记下来。真的搬和算，还是数据库在做。把几个 G 的数据搬进它自己的脑子里，它会倒，倒了就谁也没人叫了。

也不是什么都要搬过来。就一个脚本，十秒跑完，断了重来一遍就好，cron 够用。步子多了，有的要等，有的要补，几个人都要看，再请它来。它自己也是要人照看的，要一个数据库，好几个程序一起开着。

## 主题 · 饺子到哪一步了：把早上那条流程搬进 Airflow

### 开始前问

1. 做过“用 Compose 同时跑应用和数据库”吗？电脑里能给 Docker 用的内存有没有 4 GB？
2. 你手上有没有哪个脚本，断了以后要从头翻日志？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **早上的报表又缺一行，查了一个钟头才知道断在哪**
> 每天六点，cron 跑 `morning.sh`：搬昨天的报名，查一遍，写进报表。三月四号那行没有。日志是一整本，三步混在一起。
> 验收：一眼看得出哪天、断在哪一步；前一步没好，后一步不开始；修好以后从断的地方接着跑。

人名和钱都是编的。

### 起始代码

先敲 `docker version`，看到 `Client` 和 `Server` 两段，就能用。用 Windows 的，在 Git Bash 里敲。

东西放进 `docker-signup`，在里面新建文件夹 `airflow`，再在 `airflow` 里建三个文件夹：`dags`、`sql`、`db`。没有 `docker-signup` 的，就在平时放练习的地方建一个。

这一套叫 `signup-airflow`。先看有没有撞名的，也看 8080 有没有人在用：

```bash
docker compose ls -a --filter name=signup-airflow
docker ps --filter publish=8080
```

都是空的，才往下做。有东西就换个名字，`compose.yaml` 第一行和后面的 `-p` 都跟着换，不碰原来的。这次会下载 Airflow 和 Postgres 的镜像，2026 年 12 月看，Airflow 那个压缩后约 300 MB，解开有 1.4 GB。

`Dockerfile`，官方的镜像，再加上连 Postgres 的那一包。后面那个网址是官方给的一张版本单子，照着装，才不会互相打架：

```dockerfile
FROM apache/airflow:slim-3.4.1-python3.13
RUN pip install --no-cache-dir "apache-airflow==3.4.1" "apache-airflow-providers-postgres==7.1.2" \
  --constraint "https://raw.githubusercontent.com/apache/airflow/constraints-3.4.1/constraints-3.13.txt"
```

`compose.yaml`：

```yaml
name: signup-airflow

services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: school
      POSTGRES_HOST_AUTH_METHOD: trust
    tmpfs: /var/lib/postgresql
    volumes:
      - ./db/setup.sql:/docker-entrypoint-initdb.d/setup.sql:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres -d school"]
      interval: 2s
      retries: 30

  airflow:
    build: .
    command: standalone
    environment:
      AIRFLOW__CORE__LOAD_EXAMPLES: "False"
      AIRFLOW__CORE__SIMPLE_AUTH_MANAGER_ALL_ADMINS: "True"
      AIRFLOW_CONN_SCHOOL: postgresql://postgres@db:5432/school
    ports:
      - "127.0.0.1:8080:8080"
    volumes:
      - ./dags:/opt/airflow/dags:ro
      - ./sql:/opt/airflow/sql:ro
    depends_on:
      db:
        condition: service_healthy
```

这里不用密码，页面也不用登录，是因为只有这台电脑自己进得来，里面又全是假的。真的不能这样。`standalone` 是官方给练习用的开法，全部塞在一个容器里，也不能拿去上班用。

`db/setup.sql`，数据库头一次开的时候会跑它：

```sql
CREATE TABLE online (id text PRIMARY KEY, course text NOT NULL, fee integer, signed_on date NOT NULL);
INSERT INTO online VALUES
  ('01', '英语', 480, '2026-03-01'), ('02', '数学', 520, '2026-03-02'), ('03', '英语', 480, '2026-03-02'),
  ('04', '编程', 1200, '2026-03-03'), ('05', '英语', 480, '2026-03-04'), ('06', '编程', NULL, '2026-03-04'),
  ('07', '数学', 520, '2026-03-05'), ('08', '数学', 520, '2026-03-05'), ('09', '英语', 480, '2026-03-05');
CREATE TABLE signups (id text, course text, fee integer, signed_on date);
CREATE TABLE report (day date, signups integer, fees integer);
```

`online` 是报名系统那边的，`signups` 是搬过来的，`report` 是给校长看的。

以前的 `morning.sh`，只读，不跑：

```bash
#!/bin/bash
psql -f sql/load.sql >> morning.log 2>&1
psql -f sql/check.sql >> morning.log 2>&1
psql -f sql/report.sql >> morning.log 2>&1
```

三句 SQL 已经改好，六点跑的时候，整理的是昨天。`sql/load.sql`：

```sql
DELETE FROM signups WHERE signed_on = '{{ macros.ds_add(ds, -1) }}';
INSERT INTO signups SELECT id, course, fee, signed_on FROM online WHERE signed_on = '{{ macros.ds_add(ds, -1) }}';
```

`sql/check.sql`，应该是“对”，有一笔没有价钱就是“不对”：

```sql
SELECT count(*) = 0 AS every_row_has_a_fee FROM signups
WHERE signed_on = '{{ macros.ds_add(ds, -1) }}' AND fee IS NULL;
```

`sql/report.sql`：

```sql
INSERT INTO report SELECT '{{ macros.ds_add(ds, -1) }}', count(*), coalesce(sum(fee), 0)
FROM signups WHERE signed_on = '{{ macros.ds_add(ds, -1) }}';
```

运行 `docker compose up -d --build`，头一次要几分钟。打开 `http://127.0.0.1:8080`，看得见 Airflow，还没有 DAG，就对了。查数据库用这句：

```bash
docker compose exec db psql -U postgres -d school -c 'SELECT * FROM report ORDER BY day'
```

### 跳过小题

1. （第 2 步）`check << load`，和 `load >> check`，一样吗？
2. （第 3 步）三步都绿，报表里那天却是 0 笔。先看哪一步的日志，看什么？
3. （第 4 步）查的那步红了，原因是搬过来的少一个价钱，已经在报名系统里补上了。只从“查”接着跑，会绿吗？

### 学完能做到

- 把一个脚本拆成几步，写成 DAG，说得出谁等谁。
- 从页面上找出断在哪天、哪一步，读那一步的日志。
- 修好以后，挑对从哪一步接着跑。

### 不讲

自动重试和补跑好几天（下一个主题）、出事通知人、正式的 Airflow 怎么装、步和步之间传东西。

### 依据

[Airflow：DAG](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html)、[Airflow：task 和它的状态](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html)、[Airflow：能写在 `{{ }}` 里的](https://airflow.apache.org/docs/apache-airflow/stable/templates-ref.html)、[Airflow：每一趟的日子](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html)、[Airflow：跑 SQL 的 task](https://airflow.apache.org/docs/apache-airflow-providers-common-sql/stable/operators.html)、[Airflow：自己加东西的镜像](https://airflow.apache.org/docs/docker-stack/build.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 读 `morning.sh`，画出三步和次序；说第二步坏了，第三步现在会怎样 | 说得出：照样跑，报表里会是一个少算的数 |
| 2 | 写 `dags/morning.py`，三步，六点 | 页面上有 `morning`，图上三个框，两根线 |
| 3 | 打开开关，跑三月四号和五号这两趟，找出断在哪 | 四号三步全绿，报表里有 `2026-03-03`；五号“查”红，“报表”没有开始，日志里看得见那句 SQL |
| 4 | 把价钱补上，从对的那一步接着跑 | 五号三步全绿；报表多一行 `2026-03-04`，2 笔，1680 |
| 5 | 写修改说明，答一条审查意见 | 说明里写着：在哪看，红了先点哪，修好从哪接 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 脚本里没有 `set -e`，`psql` 也没有让它碰到错就停，三句会一直跑到底。
- 提示：① 第二句只是打印出一个“不对”，谁在看？ ② 报表里那一行，收费会是多少？
- 过关前问：要是在脚本里补上 `set -e` 呢？
- 参考答案：会停了，好一些。可是断在哪还是要翻日志，修好以后还是要从头来。只有这点事的，这样也就够了。

**第 2 步**
- 只说要求：三个 task，名字 `load`、`check`、`report`，都连 `school`；每天六点；数据只到三月，写上 `end_date`，不然它会从今天一直跑下去。
- 提示：① 搬和写用 `SQLExecuteQueryOperator`，查用 `SQLCheckOperator`，头一格是“不对”它就红。 ② `template_searchpath="/opt/airflow/sql"`，后面就只写文件名。 ③ `catchup=False`，打开开关时不去补以前的。
- 新文件要等一会儿才出现，几十秒到几分钟。先自己念一遍，不用等：

```bash
docker compose exec airflow python dags/morning.py
```

- 什么也没打印，就是念得通。
- 过关前问：把 `load >> check >> report` 删掉，会怎样？
- 参考答案：三步一起开始。报表多半写在搬完以前，是空的，而且三个全绿。

**第 3 步**
- 开关：页面右上角那个，或者 `docker compose exec airflow airflow dags unpause morning`。
- 跑两趟：

```bash
docker compose exec airflow airflow dags trigger morning -l 2026-03-04T06:00:00+00:00
docker compose exec airflow airflow dags trigger morning -l 2026-03-05T06:00:00+00:00
```

- 提示：① 四号那趟，整理的是哪天的？ ② 五号先点哪个框？ ③ 日志里 `Test failed`，下面跟着那句 SQL，日子已经填好了，可以抄去数据库里跑。
- 请他抄出来，把 `count(*) = 0` 换成 `*`，看是谁。是 06 号，编程，没有价钱。
- 过关前问：“报表”那格写着 `upstream_failed`，日志里有什么？
- 参考答案：什么也没有，它没有开始过。

**第 4 步**
- 补上，在报名系统那边改：

```bash
docker compose exec db psql -U postgres -d school -c "UPDATE online SET fee = 1200 WHERE id = '06'"
```

- 先请他选从哪一步接。选“查”的，让他试，还是红。
- 提示：① “查”看的是哪张表？ ② 那张表是谁写进去的？
- 接着跑叫 clear：点 `load`，用右上角那个转圈的按钮，连后面的一起；或者

```bash
docker compose exec airflow airflow tasks clear morning -s 2026-03-05T06:00:00 -e 2026-03-05T06:00:00 -y
```

- 过关前问：以前红的那次，记录还在吗？
- 参考答案：在。点开“查”，每跑一次多一个号，最后一次是绿的，前面红的都还在，日志也留着。

**第 5 步**
- 修改说明，三五句：原来为什么难查；现在是哪三步；红了怎么看，从哪接；六点说的是哪里的六点。
- 审查意见：“三步太碎了，合成一个 task，一个文件跑到底，图上干净。”请他回。
- 提示：① 合起来，和 `morning.sh` 差在哪？ ② 那是不是越碎越好？
- 过关前问：该在哪儿切开？
- 参考答案：断了以后，你想从那儿接着跑的地方，就切一刀。两句 SQL 一定要一起成、一起不成的，放在一步里。
- 收拾：做下一个主题就留着；不做了，先敲 `docker compose ls -a --filter name=signup-airflow`，路径是自己这个文件夹，再敲 `docker compose -f compose.yaml -p signup-airflow down --rmi local`，这一套和自己做的镜像一起收。

### 跳过小题的答案（只给 AI 看）

1. 一样，都是先 `load`。整个文件里挑一种写。
2. 看“搬”，看 SQL 里填进去的是哪一天。一行也没有，“查”也是绿的，它只管有没有缺价钱。
3. 不会。“查”看的是搬过来的那份，要从“搬”开始接。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`dags/morning.py`：

```python
from datetime import datetime

from airflow.providers.common.sql.operators.sql import SQLCheckOperator, SQLExecuteQueryOperator
from airflow.sdk import DAG

with DAG(
    "morning",
    schedule="0 6 * * *",
    start_date=datetime(2026, 3, 1),
    end_date=datetime(2026, 3, 31),
    catchup=False,
    template_searchpath="/opt/airflow/sql",
):
    load = SQLExecuteQueryOperator(task_id="load", conn_id="school", sql="load.sql")
    check = SQLCheckOperator(task_id="check", conn_id="school", sql="check.sql")
    report = SQLExecuteQueryOperator(task_id="report", conn_id="school", sql="report.sql")
    load >> check >> report
```

### 常见错误（只给 AI 看）

- 在 DAG 文件的最外面连数据库、读大文件，它每念一遍都干一遍。
- 抄了 Airflow 2 的例子：`schedule_interval`、`execution_date`，3 里没有了。
- 以为 `{{ ds }}` 是昨天。3 里照今天这样写，是跑的那天。
- 看见橙的就去修橙的。
- 在 SQL 里写 `current_date`，补跑哪天都是今天。

### 讲清楚

1. 校长问：三月四号那行为什么没有？你怎么答，用两句话。
2. 英文试一句：What does Airflow give you that one cron script doesn't?

答案要点（只给 AI 看）：

1. 那天有一笔报名没有写价钱，检查的那步把它拦下来了，所以没有写进报表，免得少算。价钱已经补上，那一行现在有了。
2. I can see every step and every day, and a step doesn't start until the one before it has worked. When something fails, I read the log of that one step and carry on from there instead of starting over.

### 下一个主题

它自己会不会再试一次，漏掉的那几天怎么补，重跑会不会多算一份。
