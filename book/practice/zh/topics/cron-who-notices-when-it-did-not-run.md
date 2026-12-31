---
name: 没有消息：它没跑，谁会知道
line: 到了发个消息。没有收到，是没到，还是忘了？
need: 做过“第一个 cron”，会写 SELECT 和 CASE
time: 约 55 分钟
out: 一本每晚自己记的流水，和一个会替它喊人的检查
where: signup-db
checked: 2026-12-30
---
## 讲解

我出门坐夜车，妈妈说，到了发个消息。

第二天早上八点，她没有收到。她先想，手机没电了。再想，忘了。九点，她打给我，没人接。九点一刻，打给我舅舅，舅舅在另一个城市，什么也不知道，也开始着急。

我在宿舍睡觉，睡得很好。

### 坏了会喊，没跑不会

夜里的活，坏了有报错，写在日志里，写得好的还会发个消息。可是有一种情形，它一声不吭：根本没有跑。

机器没开，定时的那行被人删了，换了服务器忘了搬过去。没有跑，就没有报错，也没有日志。日志停在九天以前，那天写的是，做完了。

想靠“跑坏了发消息”来知道它没跑，是办不到的。要发消息的，正好是没起来的那个。

### 每天都说成功，也不行

那就让它每晚做完，发一条“成功”。头一个礼拜，大家都看。第二个礼拜，看见就划掉。第三个月，哪天没有来，没有人发现。人记得住来了什么，记不住没来什么。

所以要倒过来。好的时候不出声，**该来没来，有人去喊。** 喊的那个，不能是它自己，得是另外一个，平常不干别的，只看一眼钟。

### 它看什么

每晚的活，自己记一本流水：几点开始，几点做完，做了多少。看钟的那个，只看这本子，对着约好的时间。

楼下的小邮局每天要来四趟车，现在是早上九点，约好八点以前都得到：

```sql
WITH vans (van, left_at, arrived_at, parcels) AS (
  VALUES ('东线', '06:00'::time, '07:10'::time, 42), ('西线', '06:00', NULL, NULL),
         ('南线', '06:30', '07:40', 0), ('北线', NULL, NULL, NULL)
)
SELECT van, CASE
  WHEN left_at IS NULL THEN '没有出门'
  WHEN arrived_at IS NULL THEN '出了门，没有到'
  WHEN parcels = 0 THEN '到了，是空的'
  ELSE '好的' END AS 怎么样
FROM vans;
```

打印出来：

```text
 van  |     怎么样     
------+----------------
 东线 | 好的
 西线 | 出了门，没有到
 南线 | 到了，是空的
 北线 | 没有出门
(4 rows)
```

四种，要做的事不一样。没有出门，去看定时和机器。出了门没有到，去看日志断在哪。到了是空的，去看它前面那一家，多半是人家没送来。都说成“失败了”，接到的人还得从头查。

有一样顺便说：这张表里的北线，是因为约好了有四趟，名单上写着，才看得出它没来。光翻流水，它一个字也没有。**名单要另外写着，不能从流水里来。**

### 喊的时候，说什么

半夜收到一条“任务失败”，谁也不知道要不要起来。写四样：哪一件，从什么时候起没有，会耽误谁，先看哪里。能等到早上的，就早上再发。

“什么时候起没有”比“现在没有”有用得多。停了一晚，和停了九晚，要做的事不是一回事，看见九，人就坐直了。

还要想好发给谁。发到一个五十个人的群里，每个人都以为别人在看。写一个人，或者今天轮到的那个。

### 看钟的那个，要是也停了

它也会停。所以别把它放在同一台机器上，不然机器一关，两个一起没了。有现成的服务专门做这个，每晚的活做完去它那儿报个到，没去，它来找你。道理是一样的。

不想多要一台机器的，至少放到别人的手机上：谁早上第一个到，让他看一眼那本子。土，管用。

再往上，还可以有一个看它的。看到第三层，就差不多了。最后总有一个人，早上来了，习惯看一眼。

九点四十，我醒了，看见十一个没接的电话。我妈接起来，第一句是，你吃了没有。

## 主题 · 没有消息：它没跑，谁会知道

### 开始前问

1. 做过“第一个 cron”吗？
2. 你有没有哪件事，是靠“没人来说，就是没事”的？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **备份停了九天，没有人知道**
> 每晚有四件活。备份那件，换机器的时候忘了搬，停了九天，昨天要用才发现。它坏了是会发消息的，可是一条也没收到。
> 验收：以后哪件当晚没好，早上八点以前有人知道；说得出是没起来、断在中间，还是做了个空的；都好的时候，不发消息。

都是编的。今天不真的发消息，写到屏幕上就行。

### 起始代码

用的是 SQL 那一组的文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，不能建到别人的库里去。没有这个文件夹，或者连不上的，先去做“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_watch'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_watch` 也跟着换。后面建的、删的，都只在这一格里。做完不想留了，敲 `psql -c 'DROP SCHEMA lesson_watch CASCADE'`，这一格里的东西就都没了，别的不动。

在 `signup-db` 里建一个小文件夹 `watch`，已经有同名的，就换个名字。`watch/seed.sql`：

```sql
SET search_path TO lesson_watch;
DROP TABLE IF EXISTS job_runs, jobs;
CREATE TABLE job_runs (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job text NOT NULL, started_at timestamp NOT NULL, finished_at timestamp, rows integer
);
INSERT INTO job_runs (job, started_at, finished_at, rows) VALUES
  ('备份', '2026-03-01 03:00', '2026-03-01 03:20', 5120),
  ('收费汇总', '2026-03-09 02:00', '2026-03-09 02:01', 31), ('收费汇总', '2026-03-10 02:00', '2026-03-10 02:01', 29),
  ('名单导入', '2026-03-09 01:00', '2026-03-09 01:02', 12), ('名单导入', '2026-03-10 01:00', '2026-03-10 01:01', 0),
  ('发提醒', '2026-03-09 06:00', '2026-03-09 06:05', 8), ('发提醒', '2026-03-10 06:00', NULL, NULL);
```

`watch/look.sql`，现在大家是这么看的：

```sql
SELECT job, started_at, finished_at, rows FROM lesson_watch.job_runs
WHERE started_at >= '2026-03-10' ORDER BY started_at;
```

今天假装是三月十号早上八点。运行 `psql -f watch/seed.sql`，再 `psql -f watch/look.sql`。

### 跳过小题

1. （第 1 步）换了一台新机器，脚本的文件夹整个搬了过去，当晚什么也没有。先看哪里？
2. （第 2 步）名单上有五件，昨晚的流水里有六件。多出来的那件，要管吗？
3. （第 4 步）看钟的放在另一台机器上，发消息却要靠干活的那台转出去。那台停了，收得到消息吗？

### 学完能做到

- 分清坏了、没跑、做了个空的，说得出各先看哪里。
- 写一份名单和一句检查，该来没来的自己冒出来。
- 写一条别人半夜看得懂的消息。

### 不讲

消息真的怎么发出去、值班怎么排、现成的监控服务怎么配、Airflow 自带的提醒。

### 依据

[Postgres：CASE](https://www.postgresql.org/docs/current/functions-conditional.html)、[Postgres：LATERAL](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-LATERAL)、[Google SRE：该喊人的才喊人](https://sre.google/sre-book/monitoring-distributed-systems/)、[Bash 的手册，找 EXIT STATUS 那一段](https://man7.org/linux/man-pages/man1/bash.1.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看 `look.sql` 打出来的三行，说今早有几件不对，再说你是怎么知道备份的 | 说得出：备份不在里面，是单子上写了才知道 |
| 2 | 写一张名单 `jobs`：哪几件，几点以前要好，空的算不算；写 `check.sql`，每件一行 | 四行：备份没起来，发提醒没做完，名单导入是空的，收费汇总好的 |
| 3 | 只打出不对的，写 `check.sh`：有，就打消息，离开时留 1；没有，不出声，留 0 | 三条消息，每条四样；把三件修好再跑，屏幕上什么也没有 |
| 4 | 让一件活自己记流水：开始记一笔，做完再补；故意断在中间；想看钟的放哪儿 | 断的那次，流水里有开始没有做完；说得出为什么不能和干活的放一起 |
| 5 | 写修改说明，答一条审查意见 | 写着谁收，几点以前，收到先看哪里 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 三行：名单导入 0，收费汇总 29，发提醒没有做完的时间。
- 先问他觉得哪件不对。多半说发提醒，有的会说 0。备份要是没说，问他：一共该有几件？
- 过关前问：备份那件活写好了“坏了就发消息”，为什么没有用？
- 参考答案：发消息的那几行，也在它自己的脚本里。它没起来，那几行也没起来。

**第 2 步**
- 只说要求：名单里有名字、`due_by` 几点以前、`empty_ok` 空的行不行、耽误谁、先看哪里。
- 名单导入：不行，教室每天都有。发提醒：可以，有的日子真没有人要提醒。
- 提示：① 从名单出发，左接流水，没有的才露得出来。 ② 只看今天开始的那一次，`:'now'` 从外面给，别写 `now()`，不然没法试。 ③ `CASE` 的次序：先问有没有，再问做完没有，再问是不是空的。
- 过关前问：六点的活，早上五点来看，算不算没起来？
- 参考答案：还没到约好的时候，不算。所以要比 `due_by`，没到点的不说话。

**第 3 步**
- 只说要求：`check.sh` 收一个时间，`./watch/check.sh '2026-03-10 08:00'`。
- 一条消息四样：哪一件，怎么了，会耽误谁，先看哪里。
- 提示：① `psql -At` 打出来是空的，就是都好。 ② `exit 1`，别的程序才知道有事。
- 看它安静：把三件都补上今天做完的，再跑，没有字，`echo $?` 是 0。那几句写进 `watch/all_good.sql`。
- 过关前问：一直没有字，怎么知道是都好，还是检查自己坏了？
- 参考答案：单看屏幕，分不出来。所以每隔一阵，故意弄坏一件，看它喊不喊。也要有别的看着它，就是下一步。

**第 4 步**
- 写一个 `watch/job.sh`，假装是收费汇总：开始先 `INSERT` 一行，拿到 `id`；干活，`sleep 2` 代替；做完 `UPDATE` 那一行，写上几行。
- 提示：① `INSERT … RETURNING id`，`psql -qAt` 拿到的就是号。 ② 断在中间：把 `sleep 2` 换成 `false`，有 `set -e`，它就停在那儿。
- 开始那笔和干活不能放在一个事务里，不然断了，连开始都没有了。
- 放哪儿：请他说三种坏法，机器关了、数据库停了、定时被人删了，看钟的放在哪儿，才都看得见。
- 过关前问：数据库停了，`check.sh` 会怎样？
- 参考答案：它连不上，自己报错，离开时不是 0。只要有人看它留下的那个数，也算喊了。最怕的是写成：查不到，就当没有。请他试一次：把 `pg.sh` 里的库名临时改成 `nope`，跑，看它是不是安静地过去了，试完改回来。

**第 5 步**
- 修改说明，三五句：为什么九天没人知道；名单在哪，加一件新的活要做什么；谁收，几点以前；看钟的放在哪台；它还看不见什么。
- 审查意见：“还是每晚发一条成功吧，看着放心。检查这种东西，万一自己坏了呢。”请他回。
- 提示：① 备份停的那九天，别的三件的成功每晚都来，有没有人发现少了一条？ ② 他担心的那半，怎么办？
- 过关前问：有没有哪种“成功”，值得每天发？
- 参考答案：有，一天一条，写着四件里好了几件，每件做了多少，固定几点发，有一个人看。这样没收到那一条，那个人会觉得不对。四件各发各的，就没有人数。

### 跳过小题的答案（只给 AI 看）

1. 看新机器定时的表上有没有那一行。它不在脚本的文件夹里，要另外搬。
2. 要，问清是谁加的，补进名单。不在名单上，哪天不跑了也没有人知道。
3. 收不到，消息那条路也断了。它要能自己发出去。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`watch/jobs.sql`：

```sql
SET search_path TO lesson_watch;
DROP TABLE IF EXISTS jobs;
CREATE TABLE jobs (job text PRIMARY KEY, due_by time NOT NULL, empty_ok boolean NOT NULL, hurts text NOT NULL, look_at text NOT NULL);
INSERT INTO jobs VALUES
  ('备份', '04:00', false, '今天出事，只能退回上一次备份', '那台机器的 crontab 里有没有它'),
  ('收费汇总', '03:00', false, '财务早上九点要用', 'fees.log 的最后一段'),
  ('名单导入', '02:00', false, '前台看不到昨天的新报名', '教室那边昨晚传了没有'),
  ('发提醒', '07:00', true, '今天上课的人没收到提醒', 'remind.log 断在哪一位');
```

`watch/check.sql`：

```sql
SELECT j.job || '：' || state || '。会耽误：' || j.hurts || '。先看：' || j.look_at
FROM lesson_watch.jobs j
LEFT JOIN LATERAL (
  SELECT * FROM lesson_watch.job_runs r
  WHERE r.job = j.job AND r.started_at >= (:'now')::timestamp::date AND r.started_at < (:'now')::timestamp
  ORDER BY r.started_at DESC LIMIT 1
) AS last ON true
CROSS JOIN LATERAL (SELECT CASE
  WHEN last.id IS NULL THEN '今天没有起来，上一次做完是 ' || coalesce(
    (SELECT max(finished_at)::text FROM lesson_watch.job_runs r WHERE r.job = j.job), '从来没有')
  WHEN last.finished_at IS NULL THEN '开始了，没有做完'
  WHEN last.rows = 0 AND NOT j.empty_ok THEN '做完了，是空的'
END AS state) AS s
WHERE state IS NOT NULL AND (:'now')::timestamp::time >= j.due_by
ORDER BY j.due_by;
```

`watch/check.sh`：

```bash
#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
source ./pg.sh
now=${1:-$(date '+%F %T')}
bad=$(psql -At -v ON_ERROR_STOP=1 -v now="$now" < watch/check.sql)
if [ -n "$bad" ]; then
  echo "$bad"
  exit 1
fi
```

`watch/job.sh`：

```bash
#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
source ./pg.sh
id=$(echo "INSERT INTO lesson_watch.job_runs (job, started_at) VALUES ('收费汇总', now()) RETURNING id" | psql -qAt -v ON_ERROR_STOP=1)
sleep 2
rows=29
echo "UPDATE lesson_watch.job_runs SET finished_at = now(), rows = $rows WHERE id = $id" | psql -q -v ON_ERROR_STOP=1
```

`check.sql` 和“每件一行”的那版只差最后一个 `WHERE`。

### 常见错误（只给 AI 看）

- 从流水出发去查，没起来的那件永远不在里面。
- 查的时候出了错，当成“没有不对的”，安静地过去了。
- 四种都叫“失败”，收到的人不知道先看哪里。
- 一有事就发给全部的人，半夜两点。
- 名单里加了新的活，忘了写谁会被耽误，喊了也没有人理。

### 讲清楚

1. 校长问：备份停了九天，怎么会没有人知道？你怎么答？
2. 英文试一句：A job failed silently for nine days. How do you make sure you notice next time?

答案要点（只给 AI 看）：

1. 换机器的时候，那件活没有搬过去，所以它一次也没起来。原来只有它自己坏了才会发消息，没起来，就没有人发。现在另有一个检查，每天早上八点以前对着名单看一遍，谁没来就喊人。今天先补一次备份，再试着恢复一遍，做完告诉您。
2. The job never started, so it couldn't report its own failure. Now each job records when it starts and finishes, and a separate check compares that with a list of what should have run. It stays quiet when all is well and tells one person when something is missing.

### 下一个主题

一件等一件，十几件连在一起，中间断了从哪儿接：把次序和重跑都交给 Airflow。
