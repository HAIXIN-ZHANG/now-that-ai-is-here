---
name: 信封背面算一算：这到底算多，还是算少
line: 掌勺的师傅要了张红包，在背面写了四行字。
need: 看得懂简单的 SQL，会用终端，电脑上有 Docker
time: 约 50 分钟
out: 一张半页纸的估算，写着哪一样先满、哪天满，还有一张真造出来的表来对账
where: design-lab
checked: 2026-12-31
---
## 讲解

村里办喜事，流水席，院子里摆不下，桌子一直放到路上。

主人家问掌勺的师傅，肉要买多少。师傅要了一个红包，翻过来，跟人借了支笔。

四十桌，一桌十个人，四百。一个人算三个丸子，一千二。一斤肉搓二十个，六十斤。

他把红包还给人家，说，买七十斤。

前后没有一分钟。

### 不是算得准，是没有算错一位

那天到底来了四百二十个人，还是三百九十个，不要紧。要紧的是，他没有说成七斤，也没有说成七百斤。

写网站也常要这样算一下。一天来一百万次，听着吓人，算到每一秒，是十几次。一份记录才几十个字，听着没什么，一年下来，可能把硬盘塞满了。凭感觉，两头都会错，而且错的往往不是一倍，是一百倍。

算之前，手边放几个好记的数：

| 是什么 | 大概 |
|---|---|
| 一天 | 八万六千四百秒，当作十万 |
| 一天一百万次 | 平均一秒十几次 |
| 最忙的时候 | 常常是平均的五倍、十倍，看是什么生意 |
| 网速写的 100 M | 是比特，除以八，一秒十来 MB |

最后一行坑过很多人。英文里小写的 b 是比特，大写的 B 是字节，差八倍。

### 四个摄像头

小区门口要装四个摄像头，录下来的留三十天。物业问，买多大的硬盘。

摄像头的盒子上写着，每秒 2 兆比特：

```js
const cameras = 4;
const megabits = 2; // 每个每秒多少兆比特
const days = 30;

const perDay = (megabits / 8) * 86400 / 1000; // GB
console.log('一个摄像头，一天', perDay, 'GB');
console.log('四个，三十天', (cameras * days * perDay) / 1000, 'TB');
```

打印出来：

```text
一个摄像头，一天 21.6 GB
四个，三十天 2.592 TB
```

去跟物业说的时候，不要说 2.592，说“不到三个 T，买四个 T 的”。小数点后面那三位，是从一个“大概 2 兆”里算出来的，写得越细，越像真的。

### 一步一步写，才有人能帮你找错

师傅那四行，每行一个数，下一行从上一行来。主人家看了一眼，说，我们这边一桌坐十二个。他把“十”划掉，往下重算一遍就好了。

只写一个“七十斤”，谁也不知道该从哪儿改。

所以写三样：哪些是问来的，哪些是查来的，哪些是猜的。哪一个猜的数一动，结果跟着动得最厉害，就先去弄清楚那一个。丸子一斤搓二十个还是二十二个，不用管。一桌几个人，去问。

### 问一句：哪一样先不够

院子里那天要的不只是肉。灶有几个，碗有多少，板凳够不够。肉买得再准，锅只有一口，前十桌吃完了，后三十桌还在等。

一台机器也有几样东西：算得多快，内存多大，硬盘装多少，网一秒能送多少。每一样都粗粗算一行，挑出最先不够的那一样，心思就花在它身上。剩下的，写一句“还早”，放过去。

### 算完，拿真的称一称

有一样东西，坐着想是想不出来的：你漏了什么。

师傅说，头一回给人办席，他也是这么算，肉一点不差。开席了才发现，没有算油。

所以算完了，挑一个最不放心的数，做一点点真的出来，称一下。造一天的数据，看它占多大。录十分钟，看文件有多大。跟纸上差一成两成，过。差了几倍，那就好了，今天知道，比开席那天知道强。

那次喜事，后来剩了九斤肉。主人家说，算得不准嘛。

师傅说，第二天早上帮忙收桌子的那十几个人，你打算给他们吃什么？

## 主题 · 信封背面算一算：这到底算多，还是算少

### 开始前问

1. 你有没有碰过，硬盘或者内存满了，前一天还好好的？
2. 你做过的网站，一天大概多少次访问？没看过就猜一个，猜的也行。

### 今天的票

先原样给对方看：

```text
COLD-12  冷藏车的温度，服务器装不装得下

我们三百辆冷藏车，车厢里要装温度计，每十秒报一次：几号车，几点，多少度，在哪儿。
客户的合同写了，每一次的读数都要留两年，哪天说鱼化过了，要拿得出来。
调度室五个人看，点开一辆车，看它这一个钟头的温度。
现在那台服务器，硬盘还空着 180 GB。装得下吗？装不下买多大的？
礼拜五要下单。明年春天可能加到六百辆。
—— 老段
```

车队、人和数都是编的。

### 起始代码

先敲 `docker version`，要看得到 Server 那一段；没有，就先把 Docker 打开。电脑上要空出 2 GB，今天会真的造两百多万行。

到平时放练习的地方，不要在别的项目里。`design-lab` 是这一组合用的，还没有就建一个：

```bash
mkdir design-lab
```

里面再建一个 `size`。它说已经有了，就换个名字，下一句也跟着换：

```bash
mkdir design-lab/size
```

```bash
cd design-lab/size
```

看看 `design-pg` 这个名字有没有人用：

```bash
docker ps -a --filter name=design-pg
```

下面只有一行表头，就是没有。已经有一个，不开它，也不删它，换个名字，后面的都跟着换。再开一个 Postgres，头一次要下载，几百 MB，请 AI 先问你一句：

```bash
docker run --name design-pg --network none -e POSTGRES_HOST_AUTH_METHOD=trust -d postgres:18-alpine
```

它没有密码，所以也没有给它接网：`--network none`，外面谁也连不上，只能用 `docker exec` 进去。真的数据库不能这样开。

过几秒，敲这一句，看到 `accepting connections` 就好了：

```bash
docker exec design-pg pg_isready -U postgres
```

新建 `day.sql`，它造出整整一天的读数，第 2 步再用：

```sql
DROP TABLE IF EXISTS readings;

CREATE TABLE readings (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  truck integer NOT NULL,
  at timestamptz NOT NULL,
  celsius real NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL
);
CREATE INDEX readings_truck_at ON readings (truck, at);

INSERT INTO readings (truck, at, celsius, lat, lng)
SELECT truck, at, -18 + random() * 2, 30 + random(), 120 + random()
FROM generate_series(timestamptz '2026-12-01 00:00+08', timestamptz '2026-12-01 23:59:50+08', interval '10 seconds') AS at,
     generate_series(1, 300) AS truck;

VACUUM ANALYZE readings;
```

新建 `size.sql`，它来称：

```sql
SELECT count(*) AS rows,
       pg_size_pretty(pg_table_size('readings')) AS data,
       pg_size_pretty(pg_indexes_size('readings')) AS indexes,
       round(pg_total_relation_size('readings') / count(*)::numeric) AS bytes_per_row
FROM readings;
```

再建一个空的 `envelope.md`，算的都写在里面。先算，不要先跑。

### 跳过小题

都换成一家健身房：两千个会员，每次进门刷一下卡，记一行，留五年。

1. （第 1 步）一天大概多少行，一秒多少行？一个人一天来不了两次，先写你猜的。
2. （第 1 步）这台机器，算、内存、硬盘、网，哪一样先不够？还是都早？
3. （第 2 步）一行里的几个字加起来 20 个字节，表里一行会不会就占 20？
4. （第 3 步）老板说，五年太长了，只留每个月来了几次行不行。你先问哪一句？

### 学完能做到

- 用整数，在半页纸上算出一天多少行、一秒几次、两年多大。
- 说得出一台机器的几样东西里，哪一样先不够，大概哪一天。
- 造一天真的数据来对账，找出纸上漏算了什么。

### 不讲

分区怎么建、旧数据怎么搬走、时间序列专用的数据库、云上硬盘的价钱。

### 依据

[Google SRE：把设计算成数](https://sre.google/workbook/non-abstract-design/)、[Postgres：一页里怎么放](https://www.postgresql.org/docs/current/storage-page-layout.html)、[Postgres：量大小的几个函数](https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADMIN-DBSIZE)、[Postgres：数字各占几个字节](https://www.postgresql.org/docs/current/datatype-numeric.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 不开电脑算：一天多少行、一秒几行、一行几个字节、两年多大。再把算、内存、硬盘、网各写一行 | `envelope.md` 里每个数旁边写着问来的、查来的，还是猜的；写了一句“装得下”或“装不下” |
| 2 | 用 `day.sql` 造一整天，用 `size.sql` 称 | 写出真的一行多大，是纸上的几倍，说得出多出来的是什么 |
| 3 | 用 `smaller.sql` 试两种省法，各称一次 | 一张三行的表：一天多大，两年多大，丢了什么 |
| 4 | 给老段回一封短信：装不装得下，买多大，为什么；再回小岑的评论。最后收尾 | 信里最多五个数，有一句“哪个数变了要重算” |

### 每步怎么带（只给 AI 看）

`day.sql`、`size.sql` 和第 3 步的 `smaller.sql` 不要重打一遍，请对方从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：全用整数。一天当作十万秒，每十秒一次就是一万次。
- 他要是一上来就想跑 SQL，请他先写一个数。写错了没关系，没有写就看不出自己漏了什么。
- 参考的算法：300 辆 × 一万次 = 三百万行一天，偏大一点，不要紧。一秒三十行。一行：车号 4、时间 8、温度 4、两个坐标各 8，再加一个编号 8，40 个字节。三百万 × 40 = 120 MB 一天。两年 730 天，差不多 90 GB。
- 所以照纸上算，180 GB 装得下，还空一半。先不要说这个数后面会翻。
- 四样各一行：一秒写三十行，很少；五个人看，更少；一个钟头的读数才 360 行，内存和网都早。先不够的是硬盘。
- 提示：① 一辆车一天报几次？ ② 每一列是什么类型，去“依据”最后一条里查它几个字节。 ③ 调度室那五个人，一天点多少下？算不算得上一个数？
- 过关前问：一秒三十行是平均。这里要不要乘上五倍、十倍，算最忙的时候？
- 参考答案：不用乘那么多。车是照钟点报的，白天黑夜一个样。可是有一种忙要想到：信号断了半个钟头，一接上，把攒的一起送来。

**第 2 步**
- 运行：

```bash
docker exec -i design-pg psql -U postgres < day.sql
```

```bash
docker exec -i design-pg psql -U postgres < size.sql
```

- 头一次会提醒一句 `readings` 不存在，不是报错。Windows 的 PowerShell 不认 `<`，用 Git Bash。
- 写这个主题的时候，量出来是这样，他的应该很接近：

```text
  rows   |  data  | indexes | bytes_per_row 
---------+--------+---------+---------------
 2592000 | 189 MB | 134 MB  |           131
```

- 131，纸上写的是 40，三倍多。一天 323 MB，两年 230 GB，180 装不下了。
- 多出来的有三样，先请他猜：每一行前面有二十多个字节的行头，记着谁写的、还算不算数；每行在页里还要占一个小小的位子；两个索引加起来，快跟表一样大了。
- 必讲：这还只是表。数据库自己的日志、备份、别的表，都不在这个数里。
- 提示：① `data` 除以行数是多少？跟 40 比。 ② `indexes` 是为了什么建的？ ③ 哪一个索引，今天的票里没有人要用？
- 过关前问：纸上错了三倍，那第 1 步白算了吗？
- 参考答案：没有白算。行数对，一秒三十行对，先不够的是硬盘也对。错的那一个，也因为写在纸上，才看得出错在哪儿。

**第 3 步**
- 新建 `smaller.sql`：

```sql
DROP TABLE IF EXISTS slim, five_minutes;

CREATE TABLE slim (
  truck integer NOT NULL,
  at timestamptz NOT NULL,
  celsius real NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  PRIMARY KEY (truck, at)
);
INSERT INTO slim SELECT truck, at, celsius, lat, lng FROM readings ORDER BY id;

CREATE TABLE five_minutes (
  truck integer NOT NULL,
  since timestamptz NOT NULL,
  coldest real NOT NULL,
  warmest real NOT NULL,
  PRIMARY KEY (truck, since)
);
INSERT INTO five_minutes
SELECT truck, date_bin('5 minutes', at, '2026-01-01') AS since, min(celsius), max(celsius)
FROM readings GROUP BY truck, since ORDER BY since, truck;

VACUUM ANALYZE slim, five_minutes;

SELECT name, count, pg_size_pretty(bytes) AS one_day, pg_size_pretty(bytes * 730) AS two_years
FROM (
  SELECT 'readings' AS name, (SELECT count(*) FROM readings), pg_total_relation_size('readings') AS bytes
  UNION ALL SELECT 'slim', (SELECT count(*) FROM slim), pg_total_relation_size('slim')
  UNION ALL SELECT 'five_minutes', (SELECT count(*) FROM five_minutes), pg_total_relation_size('five_minutes')
) AS t ORDER BY bytes DESC;
```

- 运行方法跟上一步一样。`slim` 是拿掉编号，用“车号加时间”当主键，少一个索引。`five_minutes` 是每五分钟只留最冷和最热。
- 量出来的：

```text
     name     |  count  | one_day | two_years 
--------------+---------+---------+-----------
 readings     | 2592000 | 323 MB  | 230 GB
 slim         | 2592000 | 247 MB  | 176 GB
 five_minutes |   86400 | 7552 kB | 5384 MB
```

- `slim` 少了四分之一，读数一条没丢，还多了一样好处：同一辆车同一秒报两遍，第二遍进不来。
- `five_minutes` 小得多，可是合同写的是每一次读数。它不能代替，只能另外放着，看一整个月的时候用它，快。
- 提示：① 合同里那句话，再读一遍。 ② 176 和 180，差的那一点，够不够？ ③ 明年春天那句，乘进去了没有？
- 过关前问：索引占这么多，都拿掉行不行？
- 参考答案：不行。没有它，调度室点一辆车，要把整张表从头翻到尾。在那台 Mac 上，一天的数据，有索引不到一毫秒，没有要三十多到五十毫秒。放满两年，要翻的是七百三十倍。

**第 4 步**
- 参考的算法：六百辆，`slim` 两年是 352 GB。不能放到满，留三成空的，要 500 GB 出头，所以买 1 TB 的。备份另外放，不跟它挤在一块盘上。
- 也可以先买 500 GB，写明白六百辆那天要再加。两种都对，看老段哪一样更怕麻烦。价钱他自己去问，你不要报。
- 你扮小岑，留一条：“先用着呗，满了再说，说不定到时候硬盘更便宜。”
- 必讲：他有一半对，今天不买，车也照样跑。可是满了的那一刻，新的读数写不进去，恰好是客户要的东西。真想等，也行，算出等到哪一天，设一个提醒，到七成就响。
- 提示：① 180 GB，每天 247 MB，几天满？要是六百辆呢？ ② 老段不认识“索引”，这个词能不能不出现？ ③ 哪一个数是你猜的？
- 过关前问：信里要不要写“每行 100 字节”？
- 参考答案：不用。他要的是够不够、买多大、哪天之前。算法放在下面，谁想看谁看。
- 收尾：今天新建的 `design-pg` 才删，这一句连里面的数据一起删，没有后悔药。名字换过的，写自己的：

```bash
docker rm -f -v design-pg
```

### 跳过小题的答案（只给 AI 看）

1. 差不多一半人来，一千行。一天十万秒，一秒不到一行。最忙的是下班后那一两个钟头，也就一分钟十来个。
2. 都早。五年不到两百万行，几百 MB。写一句“还早”，就过去。
3. 不会，会大几倍。行头和索引都没有算。
4. 问他留着是给谁看、看什么。会员来吵“我那天明明来过”，只有每月次数就答不了。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`envelope.md`：

```text
问来的：300 辆，10 秒一次，每一次都留两年。明年春天可能 600 辆
查来的：时间 8 字节，温度 4，坐标两个 8，车号 4，编号 8
猜的：每辆车一天二十四小时都在报

一天 300 × 10000 = 三百万行，一秒 30 行
一行 40 字节，一天 120 MB，两年 90 GB        ← 称出来是 131 字节，两年 230 GB
算：一秒写 30 行，还早
内存：一次看 360 行，还早
网：还早
硬盘：先不够的是它

拿掉编号：一天 247 MB，两年 176 GB。六百辆 352 GB
```

给老段：“现在这块盘装不下两年。三百辆车，两年要一百八十来 GB，刚好顶满，明年六百辆就要三百五。请买 1 TB 的，连备份另外要一块。每一次读数都留着，合同那一条没有问题。加到六百辆以上，或者改成五秒一次，要重算，告诉我一声。”

回小岑：“我也想过。照三百辆算，七百多天满，加到六百辆，一年就满。满的那天，新的读数进不来，偏偏合同要的就是它。要是晚点买，我就设个提醒，到七成叫我们，你看这样行不行。”

### 常见错误（只给 AI 看）

- 把 8,640 × 300 × 730 一位一位算准，花了十分钟，一行的大小却随手写了个 10。
- 比特和字节混着用。
- 算出来 176，盘是 180，就说装得下。
- 看到 `five_minutes` 最小就选它，忘了合同。
- 拿这一天的速度，去保证两年以后还是这么快。今天称的是大小，不是快慢。

### 讲清楚

1. 用一分钟讲给老段听：为什么纸上算装得下，真的却装不下？
2. 英文试一句：How do you estimate storage for a new feature?

答案要点（只给 AI 看）：

1. 纸上只算了读数自己那几个数，好比只算了鱼，没有算箱子和冰。数据库给每一条都要包一层，还要做一份目录，好让调度室一点就看到。连包带目录，是原来的三倍多。
2. I start with rows per day: how many things, how often. I multiply by bytes per row, then by how long we keep it. That gives me a rough number on paper. Then I load one real day and measure it, because indexes and row overhead usually make it a few times bigger. I leave some headroom, and I write down which assumption would change the answer.

### 下一个主题

算出来了，也买得起一台机器。那这一台，撑到什么时候算撑不住？
