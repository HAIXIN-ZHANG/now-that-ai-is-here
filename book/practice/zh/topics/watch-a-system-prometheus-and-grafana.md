---
name: Prometheus 和 Grafana：把数存起来，画成线
line: 水表上写着 1003。用得多不多？光看这个数，谁也不知道。
need: 做过“该量哪几个数”，会用 Compose 开几个容器
time: 约 60 分钟
out: 一页四张图，写成文件，删了容器再开也还在
where: courts-prometheus
checked: 2026-12-31
---
## 讲解

抄表的老贺，每个月来一次。

他不问你用得多不多。他蹲下来，看一眼水表，记下一个数，就走了。

### 只往上走的数

水表上那个数，从装上那天起，只加不减。单看一个月，1003，说不出什么。拿这个月减上个月，才知道用了多少。

程序里也有很多这样的数，叫计数器：一共来了几个请求，一共失败几次。它只管往上加，减法留给看的人做。

这样有个好处。老贺哪个月病了没来，下个月来，两个数一减，中间用掉的一滴也没少。要是表上写的是“这个月用了多少”，漏抄一次，那个月就没了。

有一年表坏了，换了块新的，从零走起：

```js
const readings = [980, 991, 1003, 4, 15];

let used = 0;
for (let i = 1; i < readings.length; i += 1) {
  const step = readings[i] - readings[i - 1];
  const add = step < 0 ? readings[i] : step; // 变小了，是换了新表，从零走起
  used += add;
  console.log(readings[i - 1] + ' 到 ' + readings[i] + '，用了 ' + add);
}
console.log('四个月一共 ' + used + '，直接拿头尾去减是 ' + (readings.at(-1) - readings[0]));
```

打印出来：

```text
980 到 991，用了 11
991 到 1003，用了 12
1003 到 4，用了 4
4 到 15，用了 11
四个月一共 38，直接拿头尾去减是 -965
```

程序每重开一次，就是换一次新表。Prometheus 里有个 `rate`，做的就是这道减法，看见数变小，知道是换了表，再除以秒，变成“一秒几次”。换表那一刻之前、最后一次抄表之后用掉的，它也不知道，会少算一点。

### 是他来，不是你去

老贺自己挨家走，不用你每个月打电话去报。

Prometheus 也是这样，隔几秒来敲一次门，看一眼 `/metrics` 上写着什么，记下来，带上时间。门没有人开，它也记一笔，那一笔叫 `up`，开了是 1，没开是 0。谁家出了事，它不用等谁来说。

水压就不一样了。压力有高有低，老贺来的时候看一眼，是多少记多少。两次中间冒过一下，又回去了，他不知道。排队的有几个，内存用了多少，都是这一种，看到的只是他来的那一刻。

### 问多长的一段

`rate(…[1m])`，方括号里是往回看多久。看得短，线一跳一跳；看得长，线平平的，出了事要过一会儿才翘起来。

再短也得装得下两次抄表。一次减不了。五秒来一次的，看一分钟，刚好。

### 从来没有的那一条

有一种空白，很容易看错。

失败从来没有发生过，就没有人去写“失败，0 次”，那一条根本不存在。问它，它不说零，它什么也不说，图上空着。表没装，和用了零吨，是两回事。

所以空着的图，先问一句，是没有事，还是没有人在量。

### 一格一格的盒子

老贺也帮人看水温。他不带温度计，带五个杯子，标着多少度以内。水倒进哪个杯子，就记哪个。

九成五的水在多少度以内？他说得出是在哪个杯子里，再往细里说，就是猜了，猜它在杯子里摆得很匀。所以图上写着 0.095 秒，真的可能是 0.04 秒，只是最小的那只杯子标着 0.1。

### 墙上那几条线

Grafana 自己什么也不记。它去问 Prometheus，把答案画成线。线好看，容易越画越多，画到第三十条，没有一条有人看。

一页四条，出事的时候从上往下看一遍，就够了。画成什么样，写进文件，跟代码放在一起。用手点出来的那一页，哪天容器没了，也就没了。

老贺今年退休。最后一次来，他抄完表，站起来，回头问，你家是不是有个龙头没关紧？

半夜他不在。可是这几个月，每个月都多出来一点。

## 主题 · Prometheus 和 Grafana：把数存起来，画成线

### 开始前问

1. `docker compose version` 打得出字吗？它现在能用多少内存？这次四个容器一共要将近 1 GB。
2. `/metrics` 里那个 `_total`，和 `courts_db_waiting`，有什么不一样？说不出的，先做“该量哪几个数”。
3. 电脑上 9090 和 3700 有没有别的东西占着？

全在自己电脑上，不用云，不花钱，也不用注册。第一次要下载 `prom/prometheus` 和 `grafana/grafana` 两个镜像，在电脑上一共占一个多 GB，还有 `node:24-slim`。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
老唐：/metrics 有了，可是要有人盯着刷才看得见。上礼拜四那回，
我想看三点钟是什么样子，已经没了。

小庄：存起来，画成线，放在值班那台屏幕上。别多，四条。

老唐：再加一条，别用手点。上次谁点出来一页，机器一换全没了。
```

`cd` 到平时放练习的地方，新建文件夹 `courts-prometheus`，已经有同名的，先看看里面是什么，别覆盖。

这一套也起名叫 `courts-prometheus`，写在 `compose.yaml` 第一行。先看有没有别的也叫这个：

```bash
env | cut -d= -f1 | grep '^COMPOSE_'
docker compose ls -a --filter name=courts-prometheus
docker info --format '{{.ID}}'
```

第一句打出来的，一个一个 `unset`，它们会改这一套的名字。那张表是空的，才往下做；有东西，就把第一行换成别的名字，不接着用，更不删。最后那一串是这个 Docker 的编号，记进笔记。每开一个新终端，第一句和最后一句都再敲一遍，没有名字，编号也一样，才接着做。

文件夹里放四个文件。

`app.mjs`，网站，`/metrics` 已经写好：

```js
import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

// 数据库是假的，一共四条连接，都占着就排队，排两秒还没轮到，就算了
const size = 4;
let inUse = 0;
const line = [];
const take = () => {
  if (inUse < size) { inUse += 1; return; }
  return new Promise((ok, no) => {
    const one = { ok, timer: setTimeout(() => { line.splice(line.indexOf(one), 1); no(new Error('busy')); }, 2000) };
    line.push(one);
  });
};
const give = () => {
  const next = line.shift();
  if (next) { clearTimeout(next.timer); next.ok(); } else inUse -= 1;
};
const ask = async (ms) => { await take(); try { await sleep(ms); } finally { give(); } };
const pages = { 'POST /book': 40, 'GET /report': 3000 };

const counts = new Map();
const add = (name, by = 1) => counts.set(name, (counts.get(name) ?? 0) + by);

createServer(async (req, res) => {
  const route = req.method + ' ' + req.url;
  if (route === 'GET /metrics') {
    res.setHeader('Content-Type', 'text/plain; version=0.0.4; charset=utf-8');
    const now = [['courts_db_size', size], ['courts_db_in_use', inUse], ['courts_db_waiting', line.length]];
    return res.end([...counts, ...now].map(([name, value]) => name + ' ' + value).join('\n') + '\n');
  }
  if (!pages[route]) return res.writeHead(404).end();
  const start = performance.now();
  let result = 'ok';
  try { await ask(pages[route]); } catch { result = 'busy'; }
  const seconds = (performance.now() - start) / 1000;
  add('courts_requests_total{route="' + route + '",result="' + result + '"}');
  for (const le of [0.1, 0.5, 1, 2, 5]) if (seconds <= le) add('courts_request_seconds_bucket{route="' + route + '",le="' + le + '"}');
  add('courts_request_seconds_bucket{route="' + route + '",le="+Inf"}');
  add('courts_request_seconds_sum{route="' + route + '"}', seconds);
  add('courts_request_seconds_count{route="' + route + '"}');
  res.end(result + '\n');
}).listen(3000);
```

`visitors.mjs`，一直来的客人：

```js
import { setTimeout as sleep } from 'node:timers/promises';

// 客人一直来，一秒十个。每四分钟里，有一分钟大屏在刷报表
const ask = (method, path) => fetch('http://app:3000' + path, { method }).then((r) => r.text()).catch(() => {});
for (let i = 0; ; i += 1) {
  ask('POST', '/book');
  const second = (i / 10) % 240;
  if (second >= 120 && second < 180 && i % 5 === 0) ask('GET', '/report');
  await sleep(100);
}
```

`compose.yaml`：

```yaml
name: courts-prometheus

services:
  app:
    image: node:24-slim
    init: true
    command: node /srv/app.mjs
    volumes: ["./app.mjs:/srv/app.mjs:ro"]
  visitors:
    image: node:24-slim
    init: true
    command: node /srv/visitors.mjs
    volumes: ["./visitors.mjs:/srv/visitors.mjs:ro"]
  prometheus:
    image: prom/prometheus:v3.17.0
    ports: ["127.0.0.1:9090:9090"]
    volumes: ["./prometheus.yml:/etc/prometheus/prometheus.yml:ro"]
  grafana:
    image: grafana/grafana:13.0.16-slim
    ports: ["127.0.0.1:3700:3000"]
    environment:
      GF_AUTH_ANONYMOUS_ENABLED: "true"
      GF_PLUGINS_PREINSTALL_DISABLED: "true"
      GF_ANALYTICS_REPORTING_ENABLED: "false"
      GF_ANALYTICS_CHECK_FOR_UPDATES: "false"
      GF_ANALYTICS_CHECK_FOR_PLUGIN_UPDATES: "false"
    volumes: ["./grafana:/etc/grafana/provisioning:ro"]
```

`grafana/datasources/prometheus.yml`，告诉 Grafana 去哪儿问：

```yaml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    uid: prom
    url: http://prometheus:9090
    isDefault: true
    jsonData:
      timeInterval: 5s
```

`prometheus.yml` 是第 1 步要自己写的。没有写好以前，先别 `docker compose up`，不然 Docker 会替你建一个叫这个名字的文件夹。

### 跳过小题

1. （第 2 步）一个网站的“一共来了几次”，昨天是 90 万，今天早上是 3 千。数据丢了吗？
2. （第 3 步）“付款失败几次”那张图，从上线到现在一直空白。能说从来没有失败过吗？
3. （第 4 步）五分钟抄一次的数，写成 `rate(…[1m])`，会看到什么？

### 学完能做到

- 写 `prometheus.yml`，让它来抄一个网站的数，看得出抄没抄到。
- 用 `rate` 把往上加的数变成一秒几次，算得出几成失败、九成五的人几秒以内，知道后一个是估的。
- 把一页图写成文件，容器删了再开，还在。

### 不讲

告警（下一个主题）、存很久要怎么放、几百台机器怎么自动找到、Grafana 的账号和权限。

### 依据

[Prometheus：设定](https://prometheus.io/docs/prometheus/latest/configuration/configuration/)、[Prometheus：rate 这些怎么算](https://prometheus.io/docs/prometheus/latest/querying/functions/)、[Prometheus：四种数](https://prometheus.io/docs/concepts/metric_types/)、[Prometheus：分盒子数快慢](https://prometheus.io/docs/practices/histograms/)、[Grafana：用文件摆好](https://grafana.com/docs/grafana/latest/administration/provisioning/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `prometheus.yml`，五秒来抄一次 `app:3000`。开起来，看它抄到没有 | `http://localhost:9090/targets` 上写着 UP；问 `up` 答 1 |
| 2 | 问一共订了几次，再问一秒几次。把网站重开一次，看两个数各怎么变 | 说得出为什么一个掉回零、一个没有变成负数 |
| 3 | 写出两句：说“稍后再试”的占几成，九成五的人几秒以内。等大屏刷报表的那一分钟再看 | 平常是 0，不是空白；忙的那一分钟，两条都翘起来，说得出哪条先翘 |
| 4 | 四张图写成文件，放进 `grafana/dashboards/`。删掉 Grafana 那个容器，再开 | 打开 `http://localhost:3700` 四张图还在；回老唐一句 |

### 清理

不花钱，可是四个容器一直在跑。在 `courts-prometheus` 里，先看一眼会删掉什么：

```bash
docker info --format '{{.ID}}'
docker compose ls -a --filter name=courts-prometheus
docker compose --dry-run -f compose.yaml -p courts-prometheus down -v
```

编号和开头记的一样，路径是自己这个文件夹，第三句列的全是 `courts-prometheus` 开头的，才把 `--dry-run` 去掉再敲一次，抄下来的数会一起删。带着它的时候写着 `Removed`，其实什么也没动。有一样不对，或者报了错，就停。开头换过名字的，`-p` 后面也换。镜像会留着，下一个主题还要用 `prom/prometheus`。

### 每步怎么带（只给 AI 看）

**通用**
- 每写一句，先请他说会答出几，再敲。
- 问的地方是 `http://localhost:9090`，上面一格写，按 Execute，Table 看数，Graph 看线。
- 客人每四分钟忙一次，从第二分钟忙到第三分钟。等的时候，可以先写下一步的。

**第 1 步**
- 先讲：谁来抄、多久一次、去哪家，三件，写成一个文件。
- 该写成这样：

  ```yaml
  global:
    scrape_interval: 5s
  scrape_configs:
    - job_name: courts
      static_configs:
        - targets: ["app:3000"]
  ```

- 该看到：Targets 上一家，UP。`up` 答 1。
- 提示：① 地址写 `app:3000`，不写 `localhost`，在 Prometheus 那个容器里，`localhost` 是它自己。 ② 设定写错了，它开了马上就停，看 `docker compose logs prometheus`。 ③ 已经建出一个叫 `prometheus.yml` 的文件夹的，先 `docker compose -f compose.yaml -p courts-prometheus down`，看清那个文件夹是空的，再删掉它。
- 过关前问：把 `app` 停掉，`up` 会没有了，还是会变成 0？
- 参考答案：变成 0，它来过，门没开，也记一笔。试一下，`docker compose stop app`，十秒后再问，看完 `docker compose start app`。

**第 2 步**
- 先讲：先看原来的数，再做减法。
- 必讲：`courts_requests_total`，然后 `rate(courts_requests_total{route="POST /book"}[1m])`。
- 该看到：第一句是几百几千，一直往上。第二句每秒九点多，客人是一秒十个，差一点是正常的，两次抄表中间的头尾是估出来的。
- `docker compose restart app`：第一句掉回几十。第二句会矮一阵，因为重开的那会儿真的没有人订得上，可是不会变成负数。换成 `delta(…[2m])` 再问一次，会看到负几百，它不管换没换表。
- 提示：① 问出来有好几行，是因为名字后面的标签不一样，用 `sum(...)` 加起来。 ② `[1m]` 写成 `[5s]`，什么也没有，一次抄表减不了。
- 过关前问：为什么不让网站自己算好“一秒几次”，直接写出来？
- 参考答案：几个人各自想看一分钟的、一个钟头的，都能从同一个数里减出来；漏抄一次，也补得回来。

**第 3 步**
- 先讲：占几成，是两个“一秒几次”相除。
- 该写成：

  ```text
  (sum(rate(courts_requests_total{route="POST /book",result="busy"}[1m])) or vector(0))
    / sum(rate(courts_requests_total{route="POST /book"}[1m]))

  histogram_quantile(0.95, sum by (le) (rate(courts_request_seconds_bucket{route="POST /book"}[1m])))
  ```

- 该看到：第一句不写 `or vector(0)`，刚开的时候是空的，还没有人碰到过 `busy`。写了以后是 0。忙起来，爬到三成到五成。
- 第二句平常是 0.095。忙的时候爬到 4 秒多，其实没有人等到 4 秒，最多排两秒就放弃了。他们落在 2 到 5 那个盒子里，它猜在里面摆得很匀。
- 哪条先翘：`courts_db_waiting` 最先，它看的是此刻。另外两条要等人排完了、走了才记得上，又是看一分钟里的，晚一点，差不多一起。
- 提示：① `by (le)` 不能少，少了盒子就混在一起。 ② 忙的那一分钟还没到，看一眼 `courts_db_in_use`，变成 4 就是到了。
- 过关前问：想把 0.095 看得更准，该动哪里？
- 参考答案：动网站里那几个盒子的边，加一个 0.05。在这边怎么写都没有用，没记下来的，算不出来。

**第 4 步**
- 先讲：用手点一张也行，点完它就只活在那个容器里。写成文件，才跟着 Git 走。
- 文件两个。`grafana/dashboards/courts.yml` 说去哪儿找：

  ```yaml
  apiVersion: 1
  providers:
    - name: courts
      type: file
      options:
        path: /etc/grafana/provisioning/dashboards/files
  ```

  `grafana/dashboards/files/courts.json` 是那一页。JSON 很长，可以请 AI 照第 2、3 步问过的句子写出来，请他逐句对，再加一张，两条线，`courts_db_in_use` 和 `courts_db_waiting`。每张图要有 `datasource` 的 `uid`，这里是 `prom`，和设定文件里的一样；占几成的那张，单位写 `percentunit`。
- `docker compose restart grafana`，等十几秒，打开 `http://localhost:3700`，在 Dashboards 里找“羽毛球馆”。
- 该看到：四张图，忙的那一分钟，后三张一起翘起来。再 `docker compose rm -sf grafana`，`docker compose up -d grafana`，还在。
- 提示：① 不用登录，这里开着谁都能看，只有自己电脑进得来；真的放出去，要有账号。 ② 图是空的，先把那一句拿到 9090 去问，问得出，再看 `uid`。 ③ 改了 JSON 没有变，看 `docker compose logs grafana` 里有没有说读不懂。
- 设定里关掉了三样：自己装插件、查新版、往外报用了什么。不关，它一开起来就会去网上装几个这里用不着的。
- 回老唐的样子：“四条线在值班屏幕上，五秒抄一次。上礼拜四的找不回来了，从今天起有。画面是文件，在 Git 里，容器删了再开还在，试过。抄下来的数默认留十五天，要留更久再说。九成五那条是估的，看它翘没翘，别拿它跟客人对秒数。”
- 过关前问：`docker compose down -v` 以后，图还在不在，线还在不在？
- 参考答案：图在，文件写着。线没了，抄下来的数在 Prometheus 的数据卷里，跟着删了。

### 跳过小题的答案（只给 AI 看）

1. 多半没有，是程序重开了，从零走起。用 `rate` 看就好。
2. 不能。先看有没有人在量，也许那条数从来没有被写出来过。
3. 什么也没有。一分钟里装不下两次抄表。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。这个小程序写出 `courts.json`：

```js
import { writeFileSync } from 'node:fs';

const book = 'courts_requests_total{route="POST /book"}';
const busy = 'courts_requests_total{route="POST /book",result="busy"}';
const box = 'courts_request_seconds_bucket{route="POST /book"}';
const panels = [
  ['每秒订场几次', 'reqps', ['sum(rate(' + book + '[1m]))']],
  ['说“稍后再试”的占几成', 'percentunit', ['(sum(rate(' + busy + '[1m])) or vector(0)) / sum(rate(' + book + '[1m]))']],
  ['九成五的人几秒以内', 's', ['histogram_quantile(0.95, sum by (le) (rate(' + box + '[1m])))']],
  ['数据库：占着几条，几个在排队', 'short', ['courts_db_in_use', 'courts_db_waiting']],
].map(([title, unit, queries], i) => ({
  id: i + 1,
  type: 'timeseries',
  title,
  datasource: { type: 'prometheus', uid: 'prom' },
  gridPos: { x: (i % 2) * 12, y: Math.floor(i / 2) * 8, w: 12, h: 8 },
  fieldConfig: { defaults: { unit, min: 0 }, overrides: [] },
  targets: queries.map((expr, n) => ({ refId: 'AB'[n], expr, legendFormat: queries.length > 1 ? '{{__name__}}' : title })),
}));
writeFileSync('grafana/dashboards/files/courts.json', JSON.stringify({
  uid: 'courts', title: '羽毛球馆', timezone: 'browser', refresh: '5s', time: { from: 'now-15m', to: 'now' }, schemaVersion: 39, panels,
}, null, 2) + '\n');
```

### 常见错误（只给 AI 看）

- 直接把 `_total` 画出来，一条一直往上的线，看不出忙不忙。
- 先 `sum` 再 `rate`，网站重开的时候会冒出一根假的尖。
- 空白的图当成零。
- 把 0.095 秒当成量出来的。
- 用会员号当标签，每个人一条线，几天就把它撑垮了。

### 讲清楚

1. 讲给小庄听：网站重开以后，“一共订了几次”掉回零，为什么那条“一秒几次”的线没有跟着掉到负数？
2. 英文试一句：Why does Prometheus use counters that only go up, instead of storing requests per second?

答案要点（只给 AI 看）：

1. 就像换了一块新水表。它看到数变小了，知道是从零走起，就从零开始算，不拿新的去减旧的。换表前后那一小会儿，会少算一点。
2. A counter keeps the full total, so if one scrape is missed, nothing in between is lost. Anyone can work out a rate over one minute or one hour from the same number. If the app restarts, the counter goes back to zero, and rate() notices that and handles it. A gauge, like queue length, only shows the moment it was scraped.

### 下一个主题

线有了，可是半夜没有人看屏幕。下一个主题挑出值得把人叫醒的那几件。
