---
name: 时间和时区怎么存
line: 说好上午十点。可没说是谁的十点。
need: 会建表和写 WHERE
time: 约 45 分钟
out: 一张在哪个城市看都不会错的上课时间表
where: signup-db
checked: 2026-12-30
---
## 讲解

搬到墨尔本以后，和姥姥说好，每周日早上九点视频。

第一个周日，九点整打过去，姥姥秒接，头发梳得整整齐齐。聊到一半她打了个哈欠。你往她身后看，窗户还是黑的。

她那里是六点。她五点就起来了，没好意思说。

“九点”不是一个时刻，是墙上钟的样子。每个城市的墙上挂着不同的钟。

### 一个时刻，很多个钟

真正只有一个的，是姥姥接起电话的那一瞬间。墨尔本的钟说九点，上海的钟说六点，大家说的都是它。

全世界约好了一把共同的尺子，叫 UTC。墨尔本夏天比它早十一个小时，冬天早十个；上海一年到头早八个。把那个瞬间记在这把尺子上，谁要看，再换成谁墙上的样子。

Postgres 有两种装时间的列，名字很像，差别就在这里：

- `timestamp`：抄下墙上的字，“1 月 10 日 9 点”，不管是谁的墙。
- `timestamptz`：记下那个瞬间。全名是 `timestamp with time zone`。

第二个名字有点骗人。它并不记你是哪个时区，进来的时候按尺子换算好就存，原来是墨尔本还是上海，忘得干干净净。拿出来的时候，按当前连接的时区显示。

```sql
SET timezone = 'Asia/Shanghai';
SELECT timestamptz '2027-01-10 09:00 Australia/Melbourne' AS 一月,
       timestamptz '2027-04-11 09:00 Australia/Melbourne' AS 四月;
```

一月那个显示成上海的 6 点，四月那个是 7 点。墨尔本的钟都是九点，姥姥却能多睡一个小时，因为四月初那边的夏令时结束了。

已经发生的事，什么时候下的单、什么时候付的钱、什么时候改的，一律用 `timestamptz`。

### 光写数字，它就得猜

存 `'2027-01-10 09:00'`，后面什么也不带，数据库会当成当前连接那个时区的九点。你电脑上是墨尔本，服务器上多半是 UTC，同一句话，在两个地方存出来差十一个小时，两边都不报错。

所以交给它的时候带上时区，程序里最稳的写法是 `2027-01-09T22:00:00Z`，末尾的 `Z` 就是 UTC。JavaScript 的 `toISOString()` 给的就是它。Python 里要用带时区的，`datetime.now(timezone.utc)`。

反过来，把 `+11` 写进一个 `timestamp` 的列，它也不报错，只是默默把 `+11` 扔了。

### 时区用城市名，别用数字

`+11` 只说了现在差几小时。`Australia/Melbourne` 说的是一整套规矩：哪天拨快，哪天拨回来，历史上改过几次。缩写更靠不住，CST 在美国是一个时间，在中国又常被当成另一个。

有了城市名，显示的时候换一下就行：

```sql
SELECT timestamptz '2027-01-09 22:00:00+00' AT TIME ZONE 'Asia/Shanghai' AS 上海的钟;
```

`AT TIME ZONE` 有两个方向，刚好相反。给它一个瞬间，它交出那个城市墙上的字；给它墙上的字，它交出那个瞬间。用之前看一眼手里拿的是哪一种，不然会来回多换一次，差出二十几个小时来，也是有的。

### 七天，不总是一百六十八个小时

每周一次的视频，下一次是哪一刻？很容易写成加上 168 个小时。平时没事，碰上拨钟的那个周末，墨尔本的九点就变成八点，或者十点。

人心里想的是“还是那个时候”，那就让日子加七天，钟点不动。

以后才发生、又跟着当地的钟走的事，最好存三样：哪一天、墙上几点、哪个城市。真要用的时候再换算成瞬间。因为拨钟的规矩是人定的，会改。今天就换算好存进去，明年规矩一变，那个瞬间还在老地方，大家都已经按新的钟出门了。

### 有些事，本来就没有钟点

生日就是生日，用 `date`。存成某天的零点，换个时区一看，早了一天，谁都不高兴。

“今天一共多少单”也是个时区问题。谁的今天？定好城市，再圈出头尾：从今天零点算起，到明天零点之前，写成 `>=` 和 `<`。别用 `BETWEEN`，它把尾巴也算进去，明天零点整的那一单，两天的账上都有。

| 看到的 | 多半是 |
|---|---|
| 整整差八、十、十一个小时 | 少带了时区，或者多换了一次 |
| 生日早了一天 | 把日子存成了时刻 |
| 一年里有半年差一个小时 | 时区写成了固定的 `+10`，没跟上拨钟 |

## 主题 · 时间和时区怎么存

### 开始前问

1. 有没有因为时区，错过或者早到过一次？
2. `signup-db` 文件夹还在吗？装的时候走的是哪条路：Postgres.app、Windows 安装程序，还是 Docker？

### 起始代码

SQL 和 Postgres 这一组共用一个文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来：这一组会删表重建，不能删到别人的库里去。没有这个文件夹，或者连不上的，先去做这一组的第一个主题“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。运行时 `NOTICE` 开头的几行是提醒，不是报错，比如第一次会说要扔的旧表本来就没有。

新建 `time.sql`。同一个时间，存进两种列；下面五条报名，时间都是 UTC：

```sql
DROP TABLE IF EXISTS ts_sessions, ts_signups;

CREATE TABLE ts_sessions (
  id integer PRIMARY KEY,
  course text NOT NULL,
  starts_plain timestamp NOT NULL,
  starts_at timestamptz NOT NULL
);

INSERT INTO ts_sessions VALUES
  (1, '英语', '2027-02-06 10:00+11', '2027-02-06 10:00+11');

CREATE TABLE ts_signups (
  id integer PRIMARY KEY,
  student text NOT NULL,
  created_at timestamptz NOT NULL
);

INSERT INTO ts_signups VALUES
  (1, '小林', '2027-02-05 12:30Z'),
  (2, '王小周', '2027-02-05 13:30Z'),
  (3, '陈晨', '2027-02-05 22:00Z'),
  (4, '阿May', '2027-02-06 12:59Z'),
  (5, '李雷', '2027-02-06 13:00Z');
```

运行 `psql -f time.sql`。学校在墨尔本，二月是夏令时，比 UTC 早 11 个小时。`Z` 就是 UTC。

### 跳过小题

1. （第 1 步）`timestamptz` 存不存你当时的时区？
2. （第 2 步）时区写 `+11`，还是写 `Australia/Melbourne`？为什么？
3. （第 3 步）查“2 月 6 日的报名”，用 `BETWEEN 2 月 6 日零点 AND 2 月 7 日零点`，有什么不好？
4. （第 4 步）每周六上午十点的课，下一次等于这一次加 168 小时吗？

### 学完能做到

- 存一个时刻用 `timestamptz`，说得出它记了什么、没记什么。
- 按某个城市显示，按某个城市的一天来数。
- 以后每周的课，存日子、钟点和城市，换季也不会差一小时。

### 不讲

日历重复规则怎么写、前端怎么选时间、闰秒。

### 依据

[Postgres：日期和时间类型](https://www.postgresql.org/docs/current/datatype-datetime.html)、[Postgres：AT TIME ZONE](https://www.postgresql.org/docs/current/functions-datetime.html#FUNCTIONS-DATETIME-ZONECONVERT)、[IANA：时区数据库](https://www.iana.org/time-zones)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建 `zones.sql`：先 `SET timezone = 'Australia/Melbourne';` 查一遍 `ts_sessions`，再换成 `'Asia/Shanghai'` 查一遍 | `starts_plain` 两次都是 10:00；`starts_at` 一次是 10:00，一次是 07:00；说得出哪一列在上海看是错的 |
| 2 | 不改连接的时区，一句话同时列出这节课在墨尔本、珀斯和上海墙上的时间 | 10:00、07:00、07:00；说得出为什么不直接减三个小时 |
| 3 | 数墨尔本 2 月 6 日这一天的报名；再照 UTC 的 2 月 6 日数一次 | 墨尔本是 3 条：王小周、陈晨、阿May；UTC 是 2 条：阿May、李雷；指得出 00:00 整的那条算哪天 |
| 4 | 编程课每周六墨尔本上午 10 点，算 2027 年 10 月 2 日和 9 日各是哪一刻；先加 168 小时，再用日子、钟点和城市来算 | 加 168 小时的，到 9 日成了 11:00；另一种还是 10:00，换成 UTC 是 10 月 2 日 00:00 和 10 月 8 日 23:00 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他猜，换了时区以后，两列哪列会变。
- 必讲：`timestamp` 抄的是墙上的字，写进去的 `+11` 被悄悄扔了。`timestamptz` 按 UTC 记下那一刻，显示的时候按连接的时区换。它不记原来是哪个时区。
- 提示：① 看时间后面有没有 `+11`、`+08`。 ② 上海的学生要几点上线？ ③ 哪一列告诉了他？
- `SET timezone` 只管这一次连接，写在文件里正好，不会改到别处。
- 过关前问：那要不要另外存一列“用户在哪个城市”？
- 参考答案：要按他的城市显示，就在用户那里存一个城市名。每条记录里不用存。

**第 2 步**
- 先讲：`AT TIME ZONE '城市'`，给它一个瞬间，它交出那个城市墙上的字。
- 没写过的，先给另一个例子：`SELECT now() AT TIME ZONE 'Europe/Paris';`。
- 必讲：城市名带着拨钟的规矩。珀斯没有夏令时，全年 `+8`，城市名是 `Australia/Perth`。
- 提示：① 用 `starts_at`，不用 `starts_plain`。 ② 一句 `SELECT` 里写三个，各起一个名字。 ③ 交出来的后面没有 `+08`，因为它已经是墙上的字了。
- 过关前问：为什么不写“减三个小时”？
- 参考答案：四月以后墨尔本回到 `+10`，和上海只差两小时，写死的三就错了。

**第 3 步**
- 只说要求，不给写法。先请他在纸上把五个 UTC 时间换成墨尔本的。
- 五条依次是：2 月 5 日 23:30，6 日 00:30，6 日 09:00，6 日 23:59，7 日 00:00。
- 必讲：头用 `>=`，尾用 `<`：`created_at >= timestamptz '2027-02-06 00:00 Australia/Melbourne' AND created_at < timestamptz '2027-02-07 00:00 Australia/Melbourne'`。
- 提示：① UTC 那次，把城市换成 `UTC`。 ② 李雷是 7 日零点整，算 7 日的。 ③ 换成 `BETWEEN` 试试，会多出谁？
- 写成 `(created_at AT TIME ZONE 'Australia/Melbourne')::date = '2027-02-06'` 也对，好读，只是给 `created_at` 建的普通索引就用不上了。
- 过关前问：老板在墨尔本，报表上写“2 月 6 日 2 条”，他会怎么说？
- 参考答案：他会说少了。报表要写明按哪里的一天算，默认按学校所在的城市。

**第 4 步**
- 先跑加小时的那种：

  ```sql
  SET timezone = 'Australia/Melbourne';
  SELECT timestamptz '2027-10-02 10:00 Australia/Melbourne' + interval '168 hours' AS 加小时;
  ```

- 必讲：2027 年 10 月 3 日凌晨，墨尔本的钟拨快一小时，那一周只有 167 个小时。每周的课，跟着墙上的钟走，不跟着秒表走。
- 再请他建一张 `ts_weekly`，存 `day date`、`start_time time`、`zone text` 三样，放进两行，再算。提示：① `day + start_time` 得到墙上的字。 ② 后面接 `AT TIME ZONE zone`，得到瞬间。 ③ 想看 UTC，前面加一句 `SET timezone = 'UTC';`。
- 参考写法：`SELECT day, (day + start_time) AT TIME ZONE zone AS starts_at FROM ts_weekly ORDER BY day;`。
- 写成 `+ interval '7 days'` 也能得到 10:00，可它看的是连接的时区。连接是 UTC 时，结果又会变成墨尔本的 11:00。请他试一次。
- 收尾：`DROP TABLE ts_sessions, ts_signups, ts_weekly;`，都是练习的表。
- 过关前问：两年后的课，为什么不现在就算好瞬间存进去？
- 参考答案：夏令时的规矩会改。存日子、钟点和城市，规矩变了，再算一次还是对的。要排序、要发提醒，可以另存一列算好的，规矩变了就重算。

### 跳过小题的答案（只给 AI 看）

1. 不存。它按 UTC 记下那一刻，显示时再换。
2. 写城市名。`+11` 只在夏令时对，城市名带着换季的规矩。
3. 尾巴也算进去了，2 月 7 日零点整的那条会被数两天。
4. 换季那一周不等。要加日子，钟点不动。

### 常见错误（只给 AI 看）

- 看见时间差了十一个小时，就在代码里加减 11。先查是存错了还是显示错了，不然冬天又错。
- 用 `AT TIME ZONE` 换了两次，越换越远。
- 生日、开课日期存成 `timestamptz`，换个地方看就差一天。没有钟点的，用 `date`。
- 在自己电脑上都对，部署以后都错：两边的默认时区不一样。时间里总带上时区。

### 讲清楚

1. 学生说提醒早到了一个小时，以前好好的，最近两周才开始，你会先看哪里？
2. 英文试一句：What does `timestamptz` actually store?

答案要点（只给 AI 看）：

1. 多半是夏令时换季。看代码是不是写死了 `+10`、`+11`，或者用加 168 小时来算下一次。改成用城市名和当地的钟点来算。
2. A single moment, kept in UTC. It does not remember the original time zone; it only converts when it reads and shows the value.

### 下一个主题

先到这里，SQL 和 Postgres 这一组都有了。`signup-db` 留着，设计表那一组接着用。
