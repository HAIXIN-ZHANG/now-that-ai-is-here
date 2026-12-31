---
name: 值得把人叫醒的告警：三十个晚上，白叫了二十九次
line: 铃响在零下三度。那时候再点火盆，来不及了。
need: 做过“该量哪几个数”，看得懂 JavaScript 里的数组和函数
time: 约 60 分钟
out: 一条在三十个晚上里试过的规则，和一句半夜看得懂的话
where: courts-alerts
checked: 2026-12-31
---
## 讲解

沈家的橘园在半山，最怕三月里的倒春寒。花开了，一夜霜，这一年就没了。

园子最低的地方，挂了一支温度计，牵一根线到床头，接一个铃。

头一年，铃设在零下三度响。

### 响得太晚

它真的响了。沈伯跑出去，花瓣已经是透明的。

零下三度，是出事的样子，不是要出事的样子。点一圈火盆，要四十分钟。所以铃得响在还来得及的时候，早到够他把那件事做完。

设一条告警，先问的不是到几度。先问，响了以后，我要做什么，做那件事要多久。答不上来，就不要牵这根线。半夜醒了，坐在床边，什么也做不了，还不如睡着。

### 响得太多

第二年，改成两度就响。

三月的风一阵一阵，两度，三度，又两度。一晚上响了九回。到了第四晚，沈伯把枕头压在铃上。

一阵风不算。连着十分钟都在两度以下，才算。再加一句，还在往下掉的才算。这样会晚十分钟知道，换来的是响起来的时候，他真的会起来。

次数少的时候，比例也会骗人。园子里两棵树，冻了一棵，说起来是一半。网站半夜一分钟来两个人，一个没成，也是失败五成。所以光说几成不够，还得说至少几个。

一个快的不够用，还要一个慢的。有一种冷，不到两度，三度，可是一晚上都是三度，花照样伤。快的那条看十分钟，掉得厉害就响；慢的那条看一个钟头，掉得不多，可是一直没有上来，也响。

### 不响的那一晚

第三年，铃一声没响。沈伯睡得很好。早上起来，满园的霜。

线让山老鼠咬断了。

没有响，有两种意思，没有事，和铃坏了。看着一样。所以傍晚他要去摇一下那根线，听铃响不响。网站也一样，一个人都进不来的时候，一次失败也没有，数出来是漂亮的零。得有个人从外面，隔几分钟来敲一次门。

### 看花，别看风车

隔壁园子的告警接在风车上，风大就响。风大的晚上，多半没有霜，没有风的晚上才有。

处理器忙到九成，也是风车。它忙，多半说明备份在跑。花冻没冻，才是要紧的：客人订不订得上，等多久。机器里头的那些数，留着起来以后再看，用来找原因，别用来叫人。

### 铃上贴的那张纸

铃底下贴着一张纸，是沈伯自己写的，字很大。

两度，十分钟了。先去看东边第三排。火盆在棚子左手边。打电话给阿松，他家近。

人半夜刚醒的那几分钟，是想不起来的。响的时候该带着三样：出了什么事，先去看哪儿，找不到人的时候找谁。

写完这张纸，他又拿掉了两根线，一根是土太干，一根是水槽满了。那两样，早上看也不迟。

那年三月，铃响过两回。第一回真有霜，第二回没有。沈伯在园子里站了一会儿，看了看天，说，也好，看了会儿星星。

## 主题 · 值得把人叫醒的告警：三十个晚上，白叫了二十九次

### 开始前问

1. 半夜被手机叫醒过吗？起来以后，做了什么？
2. 你手机里，有没有哪个通知已经被你关掉了？为什么关的？
3. 会写 `filter`、`reduce` 这样的函数吗？

全在自己电脑上做，不花钱，也不会真的给谁发消息。第 4 步要用 `prom/prometheus` 这个镜像，没有的要先下载三百多 MB。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
小庄：我上个月值夜，叫醒我三十次，二十九次什么事也没有。

老唐：第 4、17、26 晚都真的出过事，没有一次叫你。第 11 晚叫了，
是坏了两个钟头以后，碰巧。

小庄：那这条规则在干嘛？
```

现在的规则是：处理器超过 80%，就叫。

`cd` 到平时放练习的地方，新建文件夹 `courts-alerts`，已经有同名的，先看看里面是什么，别覆盖。里面放三个文件。

`nights.mjs`，上个月那三十个晚上：

```js
// 三十个晚上，从九点到第二天早上六点，一分钟一行。数是编的，每次都一样
let seed = 7;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const clock = (m) => String((21 + Math.floor(m / 60)) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

// 真的出了事的四回：哪一晚、从第几分钟到第几分钟
export const troubles = [
  { night: 4, from: 310, to: 345, what: '数据库连接占满' },
  { night: 11, from: 180, to: 360, what: '一台坏了，一直有一小部分人订不上' },
  { night: 17, from: 360, to: 430, what: '网址打不开，一个人也进不来' },
  { night: 26, from: 90, to: 110, what: '付款公司没有回应' },
];
const during = (night, m) => troubles.findIndex((t) => t.night === night && m >= t.from && m < t.to);

export const nights = Array.from({ length: 30 }, (_, i) => {
  const night = i + 1;
  const blip = night % 3 === 0 ? 340 + Math.floor(random() * 60) : -1; // 重开网站的那一两分钟
  return Array.from({ length: 540 }, (_, m) => {
    const busy = m < 150 ? 40 : m < 210 ? 15 : m < 450 ? 4 : 12; // 夜里越来越少人
    let requests = Math.round(busy * (0.6 + random() * 0.8));
    let share = random() < 0.012 ? 0.4 : 0.002;
    let door = 1;
    const cpu = m >= 300 && m < 322 ? 90 + random() * 8 : 15 + random() * 20; // 两点备份
    if (m === blip || m === blip + 1) { share = 0.9; door = 0; }
    const t = during(night, m);
    if (t === 0) share = 0.5;
    if (t === 1) share = 0.2;
    if (t === 2) { requests = 0; door = 0; }
    if (t === 3) share = 0.95;
    let failed = 0;
    for (let n = 0; n < requests; n += 1) if (random() < share) failed += 1;
    // door：从外面打开网址，打得开是 1
    return { time: clock(m), cpu: Math.round(cpu), requests, failed, door };
  });
});
```

`replay.mjs`，把三十个晚上重放一遍，看你的规则什么时候会叫：

```js
import { nights, troubles } from './nights.mjs';
import { wake } from './rule.mjs';

const show = process.argv.includes('all');
let rings = 0;
let empty = 0;
const first = new Map();
nights.forEach((minutes, i) => {
  let quiet = 15;
  for (let m = 60; m < minutes.length; m += 1) { // 十点开始值夜
    const now = Boolean(wake(minutes.slice(m - 59, m + 1))); // 只给它看最近一个钟头，最后一行是这一分钟
    if (now && quiet >= 15) { // 响过以后，连着一刻钟没事，才算完
      rings += 1;
      const t = troubles.find((one) => one.night === i + 1 && m >= one.from && m < one.to + 5);
      if (t && !first.has(t)) first.set(t, m - t.from);
      if (!t) empty += 1;
      if (show) console.log('第 ' + (i + 1) + ' 晚 ' + minutes[m].time + (t ? '  ' + t.what : '  白叫'));
    }
    quiet = now ? 0 : quiet + 1;
  }
});
console.log('三十个晚上，叫醒 ' + rings + ' 次，白叫 ' + empty + ' 次');
for (const t of troubles) console.log((first.has(t) ? '叫了，晚了 ' + String(first.get(t)).padStart(3) + ' 分钟' : '没有叫         ') + '  第 ' + t.night + ' 晚，' + t.what);
```

`rule.mjs`，就改这一个：

```js
// last 是最近六十分钟，最后一行是这一分钟。每行有 time、cpu、requests、failed、door
export const wake = (last) => last.at(-1).cpu > 80;
```

敲 `node replay.mjs`，几秒就放完三十晚。想看每一次是几点，敲 `node replay.mjs all`。

### 跳过小题

1. （第 1 步）一条告警说“硬盘用到 70%”，照现在的速度，还要四个月才满。该不该半夜叫？
2. （第 2 步）凌晨四点，一分钟里来了 1 个人，没成。失败率百分之百，要不要叫？
3. （第 3 步）一整晚没有一条失败的记录，能放心吗？

### 学完能做到

- 先写“响了以后做什么”，再决定要不要设。
- 写一条看客人、看一段时间、也看人数的规则，用过去的晚上试过。
- 说得出白叫和漏叫各要付什么，为什么那个数定在那里。

### 不讲

值班怎么轮、发到手机的服务怎么接、SLO 和错误预算（下面依据里有一篇讲得很细）、AWS 上怎么设（在“CloudWatch”那个主题里）。

### 依据

[Google SRE：什么值得叫人](https://sre.google/sre-book/monitoring-distributed-systems/)、[Google SRE：快的和慢的一起看](https://sre.google/workbook/alerting-on-slos/)、[Prometheus：告警怎么设](https://prometheus.io/docs/practices/alerting/)、[Prometheus：告警的规则](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/)、[Prometheus：给规则写测试](https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 原样重放一遍，看是几点叫的。再写下：半夜真的要起来的，是哪几种事 | 说得出那三十次是谁惹的；写了三种以内 |
| 2 | 改成看客人：订不上的占几成。先看这一分钟，再改成看一段时间，加上至少几个人 | 白叫不超过两次，第 4、26 晚都在十分钟内叫了 |
| 3 | 第 11 晚只坏一小部分，第 17 晚一个人也进不来，各补一条 | 四晚都叫了，白叫还是不超过两次 |
| 4 | 写成 Prometheus 的规则，配上半夜看得懂的话，用 `promtool` 测。回小庄 | 测试通过；故意改坏一处，测试会红 |

### 清理

不花钱，没有东西开着。镜像会留着，不要了，敲 `docker rmi prom/prometheus:v3.17.0`。

### 每步怎么带（只给 AI 看）

**通用**
- 每改一次，先请他猜会叫几次，再重放。
- 不要他调到刚好白叫 0 次就高兴。这三十晚是已经知道答案的，下个月不一样，留一点余地。
- `nights.mjs` 里写着哪晚出事，他看见了没有关系，规则不能拿第几晚来判断。

**第 1 步**
- 先讲：先看它现在在叫什么。
- 该看到：30 次，白叫 29 次，每晚都是 02:00。两点在备份，处理器自然忙。只有第 11 晚碰巧撞上，晚了 120 分钟。
- 他写的三种，大约是：很多人订不上；有一部分人一直订不上；网站打不开。处理器忙、硬盘七成，都可以早上看。
- 提示：① 敲 `node replay.mjs all`，看时间那一栏。 ② 每写一种，后面接一句“我起来以后先……”，接不下去的划掉。
- 过关前问：把 80 改成 98，是不是就不会白叫了？
- 参考答案：是不叫了，三十晚一次也不叫，那四回也不叫。它看的是风车，数字怎么调都不对。

**第 2 步**
- 先讲：先写最直的一句，看它错在哪儿，再往上加。
- 该看到：
  - 只看这一分钟，超过一成就叫：194 次，白叫 192 次。第 4 晚反而写着没有叫，因为它前一会儿刚白叫过，真的来了，没有人当是新的。
  - 看十分钟，超过一成：24 次，白叫 21 次。
  - 看十分钟，超过三成，而且至少 8 个人：5 次，白叫 0 次，第 4 晚晚了 6 分钟，第 26 晚晚了 3 分钟。
- 提示：① 先写一个 `sum(rows, key)`，把几行里的一样加起来，几成是两个和相除，不是把每分钟的几成拿来平均。 ② 每三晚重开一次网站，坏一两分钟，不用叫人。 ③ 三和八是试出来的，请他说出往上调、往下调各会怎样。
- 他会看到第 11 晚也叫了，可是晚了 39 分钟，这是碰巧，下一步再好好管它。
- 过关前问：晚了 6 分钟，这 6 分钟里有人订不上。值不值？
- 参考答案：这里值，换来的是不白叫。要是一分钟都等不起，就不能靠叫醒人，要靠程序自己退回去。

**第 3 步**
- 先讲：快的一条已经有了，再要一条慢的，一条看门的。
- 慢的：看整整六十分钟，超过半成，而且至少 25 个人。第 11 晚从晚 39 分钟变成 17 分钟上下。
- 看门的：`door` 是从外面打开网址，连着五分钟都是 0。第 17 晚，4 分钟就叫。
- 该看到：四晚都叫，一共五次上下，白叫一次上下。
- 提示：① 第 17 晚，`failed` 和 `requests` 都是 0，零除以零，比什么都不成立，所以前面两条永远不会响。 ② 看门的为什么不写一次就叫？重开的那两分钟，也打不开。
- 过关前问：慢的那条，设到百分之一行不行？
- 参考答案：会多叫。平常就有零星失败，还有每三晚的重开。先问，百分之一的人订不上一整晚，你起来以后能做什么；做不了，就早上看。
- 看门的那个，自己坏了怎么办？也要有人看它，最简单的是每天固定响一次白天的，没响就去查。

**第 4 步**
- 先讲：刚才那三句，换一种写法交给真的工具。要紧的是后面那句话。
- 建两个文件。`rules.yml`：

  ```yaml
  groups:
    - name: courts
      rules:
        - alert: CourtsBookingFailing
          expr: |
            sum(rate(courts_requests_total{route="POST /book",result="busy"}[10m]))
              / sum(rate(courts_requests_total{route="POST /book"}[10m])) > 0.3
            and sum(increase(courts_requests_total{route="POST /book",result="busy"}[10m])) >= 8
          labels:
            wake: "yes"
          annotations:
            say: 十分钟里三成以上的人订不了场。先看数据库连接满没满，再看今晚换过什么。
        - alert: CourtsNotAnswering
          expr: up{job="courts"} == 0
          for: 5m
          labels:
            wake: "yes"
          annotations:
            say: 网站五分钟没有应门。先从自己手机上打开看看。
  ```

  名字用英文，那句话用中文。`for: 5m` 是连着五分钟都这样才算。
- `rules.test.yml` 请他自己写头一个，AI 帮着补格式：

  ```yaml
  rule_files: [rules.yml]
  evaluation_interval: 1m
  tests:
    # 一分钟来四个人，第三十分钟起一半失败
    - interval: 1m
      input_series:
        - series: 'courts_requests_total{job="courts",route="POST /book",result="ok"}'
          values: '0+4x30 122+2x30'
        - series: 'courts_requests_total{job="courts",route="POST /book",result="busy"}'
          values: '0x30 2+2x30'
      alert_rule_test:
        - eval_time: 30m
          alertname: CourtsBookingFailing
          exp_alerts: []
        - eval_time: 45m
          alertname: CourtsBookingFailing
          exp_alerts:
            - exp_labels: { wake: "yes" }
              exp_annotations: { say: 十分钟里三成以上的人订不了场。先看数据库连接满没满，再看今晚换过什么。 }
    # 重开两分钟，不叫；一直没应，第五分钟叫
    - interval: 1m
      input_series:
        - series: 'up{job="courts"}'
          values: '1x10 0x1 1x10 0x20'
      alert_rule_test:
        - eval_time: 12m
          alertname: CourtsNotAnswering
          exp_alerts: []
        - eval_time: 30m
          alertname: CourtsNotAnswering
          exp_alerts:
            - exp_labels: { wake: "yes", job: courts }
              exp_annotations: { say: 网站五分钟没有应门。先从自己手机上打开看看。 }
  ```

  `0+4x30` 是从 0 开始，每次加 4，加 30 次；`0x30` 是 30 次都是 0。
- 跑：`docker run --rm -v "$PWD:/work:ro" -w /work --entrypoint promtool prom/prometheus:v3.17.0 test rules rules.test.yml`，写着 `SUCCESS`。把 `for: 5m` 改成 `1m` 再跑，会红，写着第 12 分钟不该叫却叫了。看完改回来。
- 提示：① YAML 看缩进，差一格就读不懂，先跑 `check rules rules.yml`。 ② 测试红了，先看是规则错，还是期望写错。 ③ 真的发到手机，还要接上 Alertmanager 或者别的服务，这里没有接。
- 那句话请他念一遍，想着自己是凌晨三点：出了什么事，先看哪儿。写着“CPU anomaly detected”的，请他重写。
- 给小庄的样子：“处理器那条拿掉了，它每晚两点跟着备份响。换成三条，都看客人：十分钟里三成以上订不上；一个钟头里半成以上一直订不上；网址五分钟打不开。拿上个月三十晚重放，叫 5 次，4 次是真的，1 次是白的，最慢的晚了 17 分钟。Prometheus 里先放了头一条和看门的，慢的那条还没写进去，也还没接到手机。两个礼拜以后一起看一次，白叫了什么，就改什么。”
- 过关前问：测试全绿，是不是说明今晚出事一定会叫醒他？
- 参考答案：不是。只说明规则这句写得对。从规则到他的枕头边，还有好几段：有没有人抄到数，发消息的服务通不通，手机有没有静音。要从头到尾真的响一次。

### 跳过小题的答案（只给 AI 看）

1. 不该。早上看也来得及，记一张票。
2. 只有这一个，不叫。连着来几个都没成，再叫。
3. 不能。也许一个人都进不来，也许没有人在量。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`rule.mjs`：

```js
const sum = (rows, key) => rows.reduce((n, row) => n + row[key], 0);

export function wake(last) {
  const ten = last.slice(-10);
  const fast = sum(ten, 'failed') >= 8 && sum(ten, 'failed') / sum(ten, 'requests') > 0.3;
  const slow = sum(last, 'failed') >= 25 && sum(last, 'failed') / sum(last, 'requests') > 0.05;
  const shut = last.slice(-5).every((row) => row.door === 0);
  return fast || slow || shut;
}
```

### 常见错误（只给 AI 看）

- 把每分钟的失败率拿来平均，一分钟两个人的那种，和一分钟四十个人的算得一样重。
- 只加时间，不加人数，夜里还是一直叫。
- 为了不白叫，把数调得很高，真的那几回也不叫了。
- 规则里写死了时间，“两点到两点半不算”，备份改了时间又开始叫。
- 告警的话里只有数字，没有先去看哪儿。

### 讲清楚

1. 讲给小庄听：处理器忙到九成，听起来很要紧，为什么不叫你？
2. 英文试一句：What makes an alert worth waking someone up for?

答案要点（只给 AI 看）：

1. 忙是因为它在备份，客人照样订得上，你起来也没有事可做。上个月真出事的四回，它有三回一点也不忙。要叫你的，是客人订不上的时候。
2. Users are affected right now, a person has to act, and it can't wait until morning. So I alert on failed or slow requests, not on CPU. I require it to last a few minutes and to involve a minimum number of users, and the message says what's wrong and where to look first. Everything else can be a ticket.

### 下一个主题

铃响了，人也起来了。头半个钟头先做什么，谁来做，下一个主题演一遍。
