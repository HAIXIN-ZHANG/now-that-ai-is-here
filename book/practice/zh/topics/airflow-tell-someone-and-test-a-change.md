---
name: 鱼竿上的铃铛：出事有人知道，改了先试
line: 鱼来过，饵没了，铃铛没有响。
need: 做过前两篇，会一点 Python 的函数
time: 约 60 分钟
out: 一条写得清楚的告警，和一个改 DAG 之前先跑的检查
where: docker-signup
checked: 2026-12-31
---
## 讲解

舅舅带我去水库钓鱼。竿子架好，竿尖上夹一个小铃铛，鱼一咬，竿子一抖，它就响。人可以去树底下躺着。

躺到四点，没有响过。舅舅收线，钩上的饵没有了，干干净净。

他拿起铃铛摇了一下。没有声音，里面那颗小珠子早就掉了。

### 没有响，不等于没有鱼

早上的流程红了，页面上看得见。可是谁会在六点零三分，坐在那儿看那个页面？

所以要有个铃：哪一步红了，发一条出去。在 Airflow 里，给它一个函数，红的时候它替你叫，叫 callback：

```python
def ring(context):
    ti = context["ti"]
    print(f"有动静：{ti.task_id}，{context['ds']}，{context['exception']}")

with DAG("fishing", schedule="0 9 * * *", start_date=datetime(2026, 2, 1), catchup=False,
         default_args={"on_failure_callback": ring}):
    cast = BashOperator(task_id="cast", bash_command="exit 3")
```

跑这一天，日志里有一句：

```text
有动静：cast，2026-02-16，Bash command failed. The command returned a non-zero exit code 3.
```

`context` 里装着这一趟的事：哪条流程，哪一步，哪天的，为什么。真的用起来，`print` 换成发给今天值班的那个人。

写在 `default_args` 里，每一步都有。它只在真的红了才叫，重试的那几次不算。重试也想知道，另有一个 `on_retry_callback`，多半不用，太吵。

### 说什么，说给谁

只写“任务失败”，半夜看到的人不知道要不要起床。要写的不多：哪一步，哪天的，哪句报错，会耽误谁，点哪里看。

报错可以很长，截一段就够。里面要是带着学生的名字和电话，就别整段发到群里去。

也别每条都响。一趟三步，前面一步红，后面两步是被连累的，不用各响一声。Airflow 在这里很懂事，被连累的那几步没有真的跑，它不叫。

### 它自己倒了呢

铃铛夹在竿子上，竿子让人拿走了，铃铛也不会响。Airflow 自己停了，它的 callback 当然也停了，一片安静，跟都好着的时候一样。

所以还要有一个不在它里面的，每天早上看一眼：今天那一行出来了没有。这件事在“没有消息”那一篇里做过。两边都要有，一个管坏了，一个管没跑。

### 夹上以后，自己弹一下

没有响过的铃，不知道它响不响。装好了，故意弄坏一次，看手机上有没有。以后每次改了写法，再弹一下。

改 DAG 也是一样的道理。它是代码，可是跑起来碰的是真的表。上去才发现少一个括号，明天早上六点就没有报表。上去以前，有三道，从便宜的到贵的：

1. **念得通。** 把每个文件念一遍，有没有语法错，名字有没有撞。一秒钟的事。
2. **守规矩。** 每一步有没有写铃，文件在不在。写成一个小检查，每次改都跑。
3. **真的跑一天。** 对着一个假的库，挑一天，从头跑到尾。`airflow dags test` 就是做这个的，不用等到六点。

第三道要看清楚连的是哪个库。它是真跑，不是演，连着真的，写进去的就是真的。

后来换了个新铃铛，舅舅每次夹上去，都先用手指弹一下竿尖。那天响了七次，六次是风。

## 主题 · 鱼竿上的铃铛：出事有人知道，改了先试

### 开始前问

1. 前两篇做过吗？`failed` 和 `upstream_failed` 差在哪？
2. 你管的东西里，上一次报警响是什么时候？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **星期一早上没有报表，到十点才有人发现**
> 周五下午有人改了 `morning.py`，少了一个括号，直接放上去了。Airflow 念不出来，就没有新的东西跑。上上周也红过一次，页面上红了两天。
> 验收：哪一步红了，马上有一条看得懂的话；改 DAG 以前敲一句就知道念不念得通；在假的库里跑过一天，才放上去。

都是编的。今天不真的发消息，写进一个文件就行。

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

`dags/morning.py` 和 `sql/report.sql` 用上一个主题“做完的样子”，重试也留着。没有做上一个主题的，把那两处照抄过来。打开开关：

```bash
docker compose exec airflow airflow dags unpause morning
```

再建一个文件夹 `tests`，和 `dags` 并排。

### 跳过小题

1. （第 1 步）“搬”配了两次重试，每次隔 20 秒，三次都不成。从第一次断，到铃响，至少隔多久？
2. （第 2 步）有一天一笔报名也没有搬过来，三步都绿。铃会响吗？
3. （第 3 步）数据库停着，`check_dags.py` 还能跑吗？

### 学完能做到

- 给每一步配上铃，写一条别人半夜看得懂的话，亲眼看它响过。
- 写一个小检查，改完 DAG 就跑，念不通、没有铃的都拦下来。
- 在假的库里跑一天，确认没有碰到真的。

### 不讲

发到具体哪个聊天软件、值班怎么排、超时和跑得太慢的提醒、把 DAG 自动放上服务器、给 Python 的 task 写单元测试。

### 依据

[Airflow：callback](https://airflow.apache.org/docs/apache-airflow/stable/administration-and-deployment/logging-monitoring/callbacks.html)、[Airflow：怎么测 DAG](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html)、[Airflow：dags test](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/debug.html)、[Postgres：照着一个库建一个新的](https://www.postgresql.org/docs/current/manage-ag-templatedbs.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `tell_someone`，每一步都配上，写进 `/tmp/alerts.txt`；跑五号那趟，让它响 | 文件里正好一条，写着哪一步、哪天、为什么；“报表”没有响 |
| 2 | 把那条改到别人看得懂；说出它听不见的是哪种坏法 | 五样都有；说得出 Airflow 停了要靠谁 |
| 3 | 写 `tests/check_dags.py`，弄坏两次：少一个括号，去掉铃 | 两次都红，说得出是哪个文件、哪一步 |
| 4 | 建一个假的库，对着它跑一天；看真的那边动没动 | 假的那边多一行 `2026-03-02`，真的那边一行没多 |
| 5 | 写修改说明，答一条审查意见 | 写着改 DAG 以前敲哪几句，响了谁看 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 只说要求：函数收一个 `context`；写一行进 `/tmp/alerts.txt`；放进 `default_args`。
- 改完等 Airflow 重新念过，页面上版本号变了，再跑：

```bash
docker compose exec airflow airflow dags trigger morning -l 2026-03-05T06:00:00+00:00
docker compose exec airflow cat /tmp/alerts.txt
```

- Windows 的 Git Bash 会把 `/tmp` 改成别的，在前面加 `MSYS_NO_PATHCONV=1`。
- 提示：① `context["ti"]` 里有 `dag_id`、`task_id`、`try_number`。 ② 为什么，在 `context["exception"]`。 ③ 有三步，为什么只有一条？
- 过关前问：`callback` 自己写错了，会怎样？
- 参考答案：那一步照样是红的，只是没有响，错写在日志里。所以要亲眼看它响过一次。

**第 2 步**
- 五样：哪一步，哪天的，哪句报错（截前 200 个字），会耽误谁，点哪里看。
- 提示：① “哪天的”，写跑的那天，还是数据的那天？报表的人认得哪个？ ② 会耽误谁，可以写在 task 的 `doc_md` 里，也可以先写死一句。
- 过关前问：容器停了的那天，谁来喊？
- 参考答案：不在这个容器里的一个检查，几点以前要看到昨天那一行。没有，就喊。

**第 3 步**
- 只说要求：把 `dags` 里的全念一遍，有念不通的就停；每一个 task 都要有铃。
- 提示：① `DagBag` 会把一个文件夹全念一遍。 ② 念不通的在 `import_errors` 里。 ③ 用 `assert`，后面写一句人话。
- 这样跑，`tests` 不用放进容器：

```bash
docker compose exec -T airflow python - < tests/check_dags.py
```

- 去掉铃那次，把 `default_args` 那一行拿掉。两次看完都改回来。
- 页面上也有念不通的提示，不过要等它下一次去念，可能晚几分钟。自己敲这一句，马上就知道。
- 过关前问：这一句，除了自己敲，还可以放在哪？
- 参考答案：推上去以后的自动检查里。红的合不进去，周五下午也一样。

**第 4 步**
- 照着真的建一个假的，再把报表清空，好认：

```bash
docker compose exec db psql -U postgres -c 'CREATE DATABASE school_test TEMPLATE school'
docker compose exec db psql -U postgres -d school_test -c 'DELETE FROM report'
```

- 说有人正连着 `school`，等几秒再敲。
- 对着假的跑三月三号那一趟，连哪个库，在这一句里换掉：

```bash
docker compose exec -e AIRFLOW_CONN_SCHOOL=postgresql://postgres@db:5432/school_test airflow airflow dags test morning 2026-03-03T06:00:00
```

- 提示：① 看最后一行的 `state=`。 ② 两个库的 `report` 各查一遍。
- 要先讲清楚：它在 Airflow 自己的本子上也会记一笔，同一天原来有一趟的，会被换掉。所以挑没有跑过的日子。真的上班，测试用的是另外一套 Airflow。
- 过关前问：忘了写 `-e` 那一段，会怎样？
- 参考答案：写进真的里面。所以有的人干脆让自己电脑上的那套，根本连不到真的库。

**第 5 步**
- 修改说明，三五句：星期一是怎么回事；现在哪一步红了会说什么，说到哪；改 DAG 以前敲哪两句；它听不见什么。
- 审查意见：“成功也发一条吧，每步都发，这样大家放心。”请他回。
- 提示：① 三步，一天三条，一个月以后谁还看？ ② 他担心的是什么？
- 过关前问：有没有一条“成功”值得发？
- 参考答案：有，整条流程一天一条，写着几笔、多少钱，发到看报表的人那里。少了哪天，他会来问。每一步都发，就没有人看了。
- 收拾：先照开头那两句看一眼，对得上，再敲 `docker compose -f compose.yaml -p signup-airflow down --rmi local`。

### 跳过小题的答案（只给 AI 看）

1. 四十秒，加上三次各跑了多久。
2. 不会，没有一步是坏的。想知道，得另外写一条查，看有没有行。
3. 能。它只念文件，一步也没有真的跑，不用连库。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`dags/morning.py`：

```python
from datetime import datetime, timedelta

from airflow.providers.common.sql.operators.sql import SQLCheckOperator, SQLExecuteQueryOperator
from airflow.sdk import DAG


def tell_someone(context):
    ti = context["ti"]
    lines = [
        f"{ti.dag_id} 的 {ti.task_id} 没有成，{context['ds']} 早上那趟，试了 {ti.try_number} 次",
        f"原因：{str(context['exception'])[:200]}",
        "会耽误：校长九点看的昨日报表",
        f"看这里：http://127.0.0.1:8080/dags/{ti.dag_id}",
    ]
    with open("/tmp/alerts.txt", "a") as file:
        file.write("\n".join(lines) + "\n\n")


with DAG(
    "morning",
    schedule="0 6 * * *",
    start_date=datetime(2026, 3, 1),
    end_date=datetime(2026, 3, 31),
    catchup=False,
    template_searchpath="/opt/airflow/sql",
    default_args={"on_failure_callback": tell_someone},
):
    load = SQLExecuteQueryOperator(
        task_id="load", conn_id="school", sql="load.sql", retries=2, retry_delay=timedelta(seconds=20)
    )
    check = SQLCheckOperator(task_id="check", conn_id="school", sql="check.sql")
    report = SQLExecuteQueryOperator(task_id="report", conn_id="school", sql="report.sql")
    load >> check >> report
```

`tests/check_dags.py`：

```python
from airflow.dag_processing.dagbag import DagBag

bag = DagBag("/opt/airflow/dags")
assert not bag.import_errors, bag.import_errors
for dag in bag.dags.values():
    for task in dag.tasks:
        assert task.on_failure_callback, f"{dag.dag_id}.{task.task_id} 出了事没有人知道"
print("ok:", len(bag.dags), "dag")
```

### 常见错误（只给 AI 看）

- 写了铃，从来没有听它响过。
- 把整段报错和里面的学生信息一起发到大群里。
- 只在页面上看有没有红，周末没有人看。
- `dags test` 连着真的库，报表里多出一天。
- 检查里只数有几个 DAG，念不通的那个根本不在里面，数也没人记得应该是几。

### 讲清楚

1. 主管问：周五改的那一下，以后怎么保证不再出？你怎么答？
2. 英文试一句：How do you test a change to a DAG before it goes live?

答案要点（只给 AI 看）：

1. 改完先敲一句，念不通、没有铃的，当场就红。再对着假的库跑一天，看数对不对。这两样以后放进自动检查，红的合不进去。万一还是漏了，早上会有一条消息，另外有个检查看着那一行有没有出来。
2. First I load every DAG file in a check that fails on import errors. Then I run one day from start to finish with `airflow dags test`, pointed at a test database. Only after that do I merge it.

### 下一个主题

数据多到一台电脑拿不动了：Spark 和 pandas 差在哪。
