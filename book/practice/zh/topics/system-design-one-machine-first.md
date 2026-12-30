---
name: 先用一台机器，撑到什么时候要第二台
line: 牙医只有一位，躺椅加到了两张。
need: 会用 Node.js 写一个简单的接口，会用终端
time: 约 55 分钟
out: 一条自己量出来的弯，和一句写得明白的话：什么时候要第二台
where: design-lab
checked: 2026-12-31
---
## 讲解

我们那条街上，看牙的只有一位高医生，一间屋，一张躺椅。

打了麻药，要等十分钟才发作。这十分钟里，病人躺着，看天花板，高医生坐在旁边，也看天花板。门口坐着六个人。

后来他又买了一张椅子，放在隔壁那间储物室里。这边打完麻药，他过去看那边。

医生还是一位。门口剩两个人了。

### 先看手有没有闲着

一台机器不够快，最先想到的是再买一台。买之前，先看一眼现在这台，是真忙，还是在看天花板。

现在的电脑，里面都不止一个核，好比一间诊所里坐着好几位医生。可是一个普通的 Node.js 程序，算东西的时候只用一个。别的几位坐着，不是偷懒，是没有人叫他们。

同一个程序，在同一台机器上多开几份，大家合用一个门口，来一个分一个，这是最便宜的“加人”。多数语言、多数框架都有现成的办法，叫法不一样，worker、process、instance。

### 不是一条线，是一个弯

那，忙到几成算是满了？

很多人以为是十成。九成九都还行，过了十成才垮。

人不是排好了时间来的，一会儿没人，一会儿来三个，有的补一颗就走，有的要拔智齿。把这种不凑巧算进去，等的时间大概是这样。假设看一位平均要二十分钟：

```js
const each = 20; // 看一位，平均几分钟

for (const busy of [50, 80, 90, 95]) {
  console.log('忙到 ' + busy + '%，前面平均等 ' + Math.round((each * busy) / (100 - busy)) + ' 分钟');
}
```

打印出来：

```text
忙到 50%，前面平均等 20 分钟
忙到 80%，前面平均等 80 分钟
忙到 90%，前面平均等 180 分钟
忙到 95%，前面平均等 380 分钟
```

从五成到八成，还能忍。从九成到九成五，只多忙了一点点，等的人多坐了三个多钟头。它是一条弯上去的线，弯的地方在十成前面很远。

这是照书上最简单的一种排队算的，真的诊所不会一分不差。样子是对的：**快满的时候，再多来一点点，就慢很多**。

所以“撑得住”要量到弯的地方为止，再退回来一截，留给下雨天和旁边那家诊所关门的那天。

### 加了人，才看出什么是一个人的

高医生脑子里记着很多事。王老师的左边不能碰，小周怕疼要先说笑话，今天已经看到第几位。只有他一位的时候，这样最快，不用翻本子。

后来他请了一位罗医生。第一天，罗医生问，下一位，几号？

两个人同时喊了十四号。

程序也一样。写在变量里的，存在本机文件夹里的，都是这一份自己的脑子。只有一份的时候，对得不能再对。开第二份那天，才知道哪些原来是大家的。

要放到一个大家都看得到的地方。数据库、Redis，都行。这件事做完了，再开几份、开在几台机器上，才随你高兴。

### 第二台，常常不是因为慢

有一天高医生自己牙疼，肿得张不开嘴。诊所关了三天。

那三天门口一个人也没有排，不忙，一点也不忙。

所以要第二台，有两种不同的理由。一种是忙，核都用上了，还是到了弯的地方。另一种是，这一台没了，事情就停了，而你停不起。第二种跟人多人少没有关系，一天只来十个人，也可能停不起。

两种理由，买的东西看着一样，都是多一台。可是照着第一种买的，常常两台都放在同一间屋里，接在同一个插座上。停电那天，一起黑了。

第二台也不是白来的。门口要有人指路，两边的东西要一样，出了事，要先弄清楚是哪一台。

高医生肿着脸去看的牙。看的是罗医生。

躺下去，灯一开，他说，左边那颗，你先别碰。罗医生说，知道，本子上写着呢。

## 主题 · 先用一台机器，撑到什么时候要第二台

### 开始前问

1. 你自己的电脑有几个核？不知道没关系，等一下就看到了。
2. 你做过的后端，有没有什么东西只记在变量里？重启以后它去了哪里？

### 今天的票

先原样给对方看：

```text
WATER-31  早上七点，排路线的那个页面

我们送桶装水。每天早上七点，师傅们打开手机，按一下“排路线”，
它把今天九个地方排个先后，走最短的，再给一个今天的单号。
现在六百位师傅，差不多十五秒里全按完。明年开春再开两个城，一共一千五百位。
按下去，一秒里要看得到。
上个月机房停电四十分钟，六百个人站在院子里等，水站的电话被打爆了。
要几台机器？
—— 老邹
```

人和数都是编的。

### 起始代码

先敲 `node -v`，要 22 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。不用装别的包。

到平时放练习的地方，不要在别的项目里。`design-lab` 是这一组合用的，还没有就建一个：

```bash
mkdir design-lab
```

里面再建一个 `one-machine`。它说已经有了，就换个名字，下一句也跟着换：

```bash
mkdir design-lab/one-machine
```

```bash
cd design-lab/one-machine
```

新建 `route.mjs`，排路线的就是它。后面写几，就开几份，合用一个门口：

```js
import cluster from 'node:cluster';
import http from 'node:http';

const workers = Number(process.argv[2] ?? 1);

if (cluster.isPrimary) {
  for (let i = 0; i < workers; i += 1) cluster.fork();
  cluster.on('exit', () => process.exit(1));
  console.log('开了：http://127.0.0.1:4100，' + workers + ' 个进程');
} else {
  let today = 0; // 今天排到第几张了
  http.createServer((req, res) => {
    const stops = JSON.parse(new URL(req.url, 'http://127.0.0.1').searchParams.get('stops'));
    const metres = shortest(stops);
    today += 1;
    res.end(JSON.stringify({ no: today, metres }));
  }).listen(4100, '127.0.0.1');
}

// 从水站 [0, 0] 出发，每一种先后都走一遍，挑最短的
function shortest(stops) {
  let best = Infinity;
  const walk = (from, left, sofar) => {
    if (left.length === 0) best = Math.min(best, sofar);
    for (const to of left) walk(to, left.filter((stop) => stop !== to), sofar + Math.hypot(to[0] - from[0], to[1] - from[1]));
  };
  walk([0, 0], stops, 0);
  return Math.round(best);
}
```

新建 `knock.mjs`，它装成师傅们，按钟点来，不等前一个走：

```js
import http from 'node:http';

const rates = process.argv.slice(2).map(Number);
const seconds = 5;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const stops = () => Array.from({ length: 9 }, () => [Math.round(Math.random() * 3000), Math.round(Math.random() * 3000)]);

function ask() {
  const start = performance.now();
  return new Promise((ok) => {
    const req = http.get('http://127.0.0.1:4100/?stops=' + JSON.stringify(stops()), { agent: false, timeout: 10_000 }, async (res) => {
      let body = '';
      for await (const chunk of res) body += chunk;
      ok({ ms: performance.now() - start, no: JSON.parse(body).no });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', () => ok({ failed: true }));
  });
}

// 按钟点来，不等前一个走
for (const rate of rates) {
  const all = [];
  const start = performance.now();
  for (let i = 0; i < rate * seconds; i += 1) {
    await wait(Math.max(0, start + (i * 1000) / rate - performance.now()));
    all.push(ask());
  }
  const came = await Promise.all(all);
  const good = came.filter((one) => !one.failed);
  const ms = good.map((one) => one.ms).sort((a, b) => a - b);
  const at = (part) => Math.round(ms[Math.floor(ms.length * part)] ?? NaN);
  console.log({ 一秒来: rate, 一半人等: at(0.5), 最慢那二十分之一: at(0.95), 没等到: came.length - good.length, 撞号: good.length - new Set(good.map((one) => one.no)).size });
}
```

开一个终端运行 `node route.mjs 1`，不要关。它说 4100 被占了，就把两个文件里的 4100 都换成 4101。另开一个终端，也进到这个文件夹，后面的 `knock.mjs` 都在这边跑。停掉 `route.mjs`，是到它那个终端按 Ctrl 和 C。

### 跳过小题

都换成一家图书馆：读者在网页上搜书，后面有一台机器。

1. （第 1 步）馆长说，机器忙到九成了，还有一成，不急。你怎么说？
2. （第 2 步）机器有八个核，程序只用满一个。先买机器，还是先做别的？
3. （第 3 步）程序把“今天第几位访客”记在变量里。开成三份以后，页面上那个数会怎样？
4. （第 4 步）晚上十点到早上七点没有人搜书，那时候停了要不要紧？凭什么说？

### 学完能做到

- 量出一台机器从哪里开始变慢，说得出那是一个弯，不是一条线。
- 先把同一台机器的核用上，也找得出加了几份以后，哪些东西不对了。
- 把“要第二台”写成一句话，写明是因为忙，还是因为停不起。

### 不讲

负载均衡怎么建、自动加减、把计算本身改快、容器和 Kubernetes。

### 依据

[Node.js：cluster](https://nodejs.org/api/cluster.html)、[Node.js：能同时跑几份](https://nodejs.org/api/os.html#osavailableparallelism)、[十二要素：进程不记事](https://12factor.net/zh_cn/processes)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先算一秒来几个，再对着一份 `route.mjs` 量，一直量到它弯上去 | 一张表，说得出从一秒几个开始变慢，跟现在、明年各差多远 |
| 2 | 换成 4 份，再量一遍 | 说得出弯的地方挪到了哪里；没量到，也写“到 160 还没有弯” |
| 3 | 看“撞号”那一列，找出原因，改好 | 4 份一起跑，撞号是 0 |
| 4 | 一边量一边把 `route.mjs` 停掉，再给老邹写答复，回小麦的评论 | 答复里写着要几台，每一台是因为什么；还有一句什么时候要再加 |

### 每步怎么带（只给 AI 看）

两个文件不要重打一遍，请对方从贴给你的这段话里直接复制。

**第 1 步**
- 先算：六百位，十五秒，一秒 40 个。明年一千五百位，一秒 100 个。
- 看自己有几个核：

```bash
node -e "console.log(os.availableParallelism())"
```

- 量：

```bash
node knock.mjs 20 40 60
```

- 每一种来五秒。“最慢那二十分之一”，是一百个人里倒数第五个等了多少毫秒。
- 写这个主题的时候，在一台 12 个核的 Mac 上：

| 几份 | 一秒来 | 一半人等 | 最慢那二十分之一 | 撞号 |
|---|---|---|---|---|
| 1 | 20 | 22 | 23 | 0 |
| 1 | 40 | 24 | 46 | 0 |
| 1 | 60 | 927 | 1388 | 0 |

- 必讲：这几个数只说明那台 Mac 那一刻。同一台电脑，旁边开着别的程序在忙，一秒 40 个的时候，最慢的等到了 584 毫秒。他的电脑可能快一倍，也可能慢一半，要拿他自己量的来说。
- 他的电脑到 60 还没有弯，就往上加，80、120；20 就弯了，就往下减，5、10。要找到弯在哪儿。
- 提示：① 排一次大约要多少毫秒？一秒装得下几次？ ② 从哪一行开始，后来的人等得比前面的久？ ③ 40 离弯的地方，有多远？
- 过关前问：在自己电脑上量到了 40，能不能跟老邹说“服务器撑得住”？
- 参考答案：不能。服务器的核不一样，上面还开着别的。量出来的样子可以用，数要到真的那台上再量一遍，还要留一截。

**第 2 步**
- 停掉，换成 `node route.mjs 4`，再量：

```bash
node knock.mjs 40 60 100 160
```

- 那台 Mac 上，量了几遍，40 到 160，一半的人都等二十毫秒出头，最慢的二十到五十，没有量到弯。
- 核少的电脑，4 份不一定比 2 份快，敲门的那个程序自己也要占一个。照实写。
- 提示：① 单个人等的时间，比一份的时候短了没有？ ② 没有短，那多开几份，帮到的是什么？ ③ 明年的 100，过得去吗？
- 过关前问：开 100 份，是不是更快？
- 参考答案：不会。真正在算的，最多跟核一样多。多出来的轮流用，每一份还要占内存。

**第 3 步**
- 先让他自己看见“撞号”。不要先说原因，请他在 `route.mjs` 里找，今天第几张，是记在谁那里的。
- 提示：① 4 份，每一份从几开始数？ ② 现在这四份里，有没有一个是大家都认得、又只有一个的？ ③ `cluster` 里，`process.send` 往上说，`worker.send` 往下说。
- 必讲：发号的只留一处。同一台机器里，可以留在带头的那个进程。以后有两台机器，带头的也变成两个，又会撞，那时候就要放进数据库。
- 过关前问：带头的那个进程重启了，号从几开始？
- 参考答案：又从 1 开始，跟早上发过的撞。放进数据库，重启不会丢，两台机器也能一起用。这一条要写进给老邹的答复。

**第 4 步**
- 一个终端跑 `node knock.mjs 20`，两秒以后，到另一个终端按 Ctrl 和 C。看“没等到”那一列。那台 Mac 上，一百个里有六十个没等到。
- 请他把两种理由分开想：忙，和停不起。
- 参考的答复，见“做完的样子”。结论是两台，而且不在同一个电源上。不是因为慢，一台开几份，明年的人数多半也够；是因为停电那四十分钟。
- 你扮小麦，留一条：“一台开 4 份就够快了，再买一台，平时不是白放着？”
- 必讲：快的那一半，他说得对。白放着也对，买的就是停电的那四十分钟。真觉得贵，也有别的办法：前一天晚上就把路线排好，发到师傅手机上，早上停了也能出门。这个办法请他自己掂量，九个地方是不是前一天晚上就定了？
- 提示：① 上个月停电，老邹真正着急的是什么？ ② 第二台放在哪里，停电的时候才有用？ ③ 发号的那一处，也要跟着搬到哪里？
- 过关前问：有了两台，每一台平时最多忙到几成才算安全？
- 参考答案：不到一半。一台没了，另一台要接得住全部。两台都忙到七成，倒了一台，另一台也跟着倒。

### 跳过小题的答案（只给 AI 看）

1. 弯的地方多半已经过了。去看读者等了多久，尤其是最慢的那几个，不要等到十成。
2. 先在这一台上多开几份，再量。
3. 三份各数各的，刷新一次，数会跳来跳去，还比真的少。
4. 要去问，不能猜。也许半夜有机器来搬数据，也许真的没人用，那修理就放在那时候。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`route.mjs` 改两处。带头的那边，在 `cluster.on('exit', …)` 下面加：

```js continues
  let today = 0; // 只有这里记
  cluster.on('message', (worker, id) => { today += 1; worker.send({ id, no: today }); });
```

干活的那边，拿掉 `let today = 0`，换成：

```js continues
  let asked = 0;
  const waiting = new Map();
  process.on('message', ({ id, no }) => { waiting.get(id)(no); waiting.delete(id); });
  const takeNo = () => new Promise((ok) => { asked += 1; waiting.set(asked, ok); process.send(asked); });
```

`createServer` 里的函数前面加 `async`，拿掉 `today += 1`，回话的那一句换成：

```js continues
    res.end(JSON.stringify({ no: await takeNo(), metres }));
```

给老邹：

```text
要两台，放在两处，不用同一路电。

快不快，一台就够：同一台里开 4 份，我在自己电脑上量，一秒来 160 个也不慢，明年是一秒 100 个。
真的服务器买来以后，要再量一遍，这个数不能直接搬过去。
第二台是为了停电。上个月那四十分钟，再快的一台也没有用。
单号要搬进数据库，不然两台会发出一样的号。数据库也要想好停电怎么办，这个另外开一张票。
什么时候再加：早上最慢的那些人等过半秒，或者哪一台平时忙过四成。
```

回小麦：“快这一半我同意，所以没有为它买。第二台平时是闲着，停电那天不闲。要是能前一天晚上就把路线发到手机上，我也愿意不买，我去问老邹，九个地方几点定下来。”

### 常见错误（只给 AI 看）

- 等前一个回来了才放下一个，怎么量都不慢。
- 只看一半的人等多久，不看最慢的那些。
- 看到撞号，就把号改成随机的一长串，师傅在电话里念不出来。
- 第二台跟第一台放在一起，还说是为了停电。
- 量完说“一秒能撑 160 个”，不说是哪台电脑、量到哪里就停了。

### 讲清楚

1. 用一分钟讲给老邹听：一台明明够快，为什么还要第二台？
2. 英文试一句：When would you add a second server?

答案要点（只给 AI 看）：

1. 早上按下去，一台机器里多开几份，就来得及。可是它跟六百位师傅一样，都要靠那一路电。停了，再快也没有。第二台放在别处，平时分着干，一台没了，另一台接着排。
2. For one of two reasons. Either the first machine is busy on every core and response times are starting to climb, or I can't afford to be down when it fails. Before that, I'd run more processes on the machine I have, and move anything kept in memory to a shared store, so a second server gives the same answers.

### 下一个主题

机器够了，可是八百个人问的都是同一句，每一次都从头算一遍。能不能记下来？
