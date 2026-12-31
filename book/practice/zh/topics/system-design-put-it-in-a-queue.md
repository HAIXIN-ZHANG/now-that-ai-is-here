---
name: 放进队列：人先走，活慢慢做
line: 药铺收了方子，给一张号，说，下午四点来拿。
need: 会用 Node.js 跑文件，知道每秒来几个、一个要多久怎么算
time: 约 55 分钟
out: 量出来的一张表：开几个做活的，最后一个人等多久；还有一句能对人说出口的“大约三分钟”
where: design-lab
checked: 2026-12-31
---
## 讲解

老街上的中药铺，替人煎药。

方子递进去，伙计看一眼，抓好，倒进砂锅。一锅要四十分钟。铺子里只有两口锅，两把椅子。

从前是等着的。一位老太太坐一把，她的菜坐一把。第三个来的，站在门口，把门挡住了，第四个以为没开门，走了。

后来掌柜裁了一沓纸，写上号。方子留下，号拿走。

### 换来的，和换不来的

门口一下子空了。来的人一分钟就能走，去买菜，去接孩子。

可是药没有煎得更快。还是两口锅，还是四十分钟。

队列就是那沓号。活先记下来，马上回一句“收到”，后面的人按自己的快慢一件一件做。它换来的是：来的人不用陪着等，一下子来很多，也不会把门挤坏。它换不来的是：总共能做多少。

所以放进去之前，先问一句：这件事，**他是不是现在就要答案？** 煎药不是，拿号就行。可是方子上有一味药，铺子里没有，这句话要当面说。收下来，四十分钟以后再告诉他做不了，他会把纸撕了。能马上看出来的，先看，看过了才给号。

### 早上多出来的，下午还

两口锅，一口四十分钟，一个钟头能煎三服。上午九点到十二点，每个钟头来五个人，下午每个钟头来一个：

```js
const canDo = 3; // 一个钟头煎得完几服
let waiting = 0;

for (let hour = 9; hour <= 15; hour += 1) {
  const came = hour < 12 ? 5 : 1;
  waiting = Math.max(0, waiting + came - canDo);
  console.log(hour + ' 点到 ' + (hour + 1) + ' 点，来了 ' + came + '，还剩 ' + waiting + ' 服');
}
```

打印出来：

```text
9 点到 10 点，来了 5，还剩 2 服
10 点到 11 点，来了 5，还剩 4 服
11 点到 12 点，来了 5，还剩 6 服
12 点到 13 点，来了 1，还剩 4 服
13 点到 14 点，来了 1，还剩 2 服
14 点到 15 点，来了 1，还剩 0 服
15 点到 16 点，来了 1，还剩 0 服
```

十二点人就不多了，可是一直到三点，锅都没有停过。上午欠下的，下午才还完。

看着页面上来的人少了，就以为没事了，这是常见的误会。那时候后面正忙着呢。

### 天天多一点的那种

上面那种，是一阵子多，一阵子少，队列正好把它抹平。

另一种是，从早到晚每个钟头都来四个。只多一个，不起眼。第一天关门的时候，还剩七服。第二天，十四服。到了礼拜六，今天的号要下个礼拜才拿得到药。

这种不是队的事，是锅的事。加锅，或者把四十分钟变成三十分钟，或者在门口贴一张：**今天的号发完了。** 贴出来不好看，可是比收下了又做不出来好。

有了队列，最怕的就是这个。没有队列的时候，门口挤不进去，谁都看得见。有了，外面干干净净，纸在里面越摞越高。

### 看最老的那一张

掌柜每天下班前翻一遍号。他不数有几张，他看最底下那张，是几点的。

二十张，也许一个钟头就煎完。三张，要是压在底下的那张是昨天的，就出事了，也许是方子掉到柜子后面去了，也许是一口锅裂了没人说。

所以程序里也盯这个数：排着的里面，等得最久的那个，等了多久。超过说好的时间，就响。

有一回真的翻到一张上个月的。方子还在，号也在，人没有来。

掌柜照着方子上的电话打过去。那边说，哦，早好了。

## 主题 · 放进队列：人先走，活慢慢做

### 开始前问

1. 你见过哪个网页，按下去以后转圈转了很久？最后你是等着，还是又按了一次？
2. 你按过“导出”“生成”这种按钮，它有没有告诉你要多久？准不准？

### 今天的票

先原样给对方看：

```text
RUN-77  完赛证书，去年终点线那里堵死了

跑完的人扫码，按一下，出一张能印的完赛证书，上面有名字和成绩。
去年一按，转圈，转好久，大家就一直按。
今年六千人跑。最忙的十分钟，会有一千二百个人冲线。
一张证书，服务器要画 1.3 秒。
- 按下去，马上要有回音
- 一般的人，两分钟里拿到就行，要跟他说大概多久
- 领奖台旁边站着的，十秒之内，主持人拿着话筒在等
要几台机器在后面画？
—— 老邱
```

比赛、人和数都是编的。

### 起始代码

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。不用装别的包。

到平时放练习的地方，不要在别的项目里。`design-lab` 是这一组合用的，还没有就建一个：

```bash
mkdir design-lab
```

里面再建一个 `queue`。它说已经有了，就换个名字，下一句也跟着换：

```bash
mkdir design-lab/queue
```

```bash
cd design-lab/queue
```

新建 `medal.mjs`，画证书的底图，真的一个点一个点算：

```js not-run
import { crc32, deflateSync } from 'node:zlib';

// 画一张证书的底图：一圈一圈的奖牌，存成 PNG。真的要算，所以真的要时间
export function draw(no, width = 3000, height = 2000) {
  const rows = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const far = Math.hypot(x - width / 2, y - height / 2);
      const ring = far < 750 ? 0.5 + Math.sin(far / 22 + no) / 2 : 1;
      const at = y * (width * 3 + 1) + 1 + x * 3;
      rows[at] = 250 - 40 * (1 - ring) - (y / height) * 20;
      rows[at + 1] = 240 - 90 * (1 - ring) - (x / width) * 20;
      rows[at + 2] = 225 - 190 * (1 - ring);
    }
  }
  const part = (name, data) => {
    const body = Buffer.concat([Buffer.from(name), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(rows, { level: 6 })), part('IEND', Buffer.alloc(0))]);
}
```

新建 `line.mjs`，今天要改的只有它：

```js not-run
// 下一个做谁的。现在是先来的先做
export function next(line) {
  return line.shift();
}

// 收下的时候，跟他说大概要等几秒。现在什么也没说
export function promise(line, one, workers, each) {
  return null;
}
```

新建 `race.mjs`，它装成终点线：

```js not-run
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { next, promise } from './line.mjs';
import { draw } from './medal.mjs';

const [way, ...numbers] = process.argv.slice(2);
const [workers = 1, rate = 20, seconds = 10] = numbers.map(Number);
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const now = () => performance.now() / 1000;

if (process.send) {
  // 后面做活的：给一个号，画一张，说好了
  process.on('message', (no) => { draw(no); process.send(no); });
} else {
  const started = now();
  writeFileSync('medal.png', draw(1));
  for (let i = 2; i <= 10; i += 1) draw(i);
  const each = (now() - started) / 10;
  console.log('画一张要 ' + each.toFixed(2) + ' 秒');

  const all = [];
  const line = [];
  let most = 0;
  let left = rate * seconds;
  let finish;
  const finished = new Promise((ok) => { finish = ok; });
  const done = (one) => { one.done = now(); left -= 1; if (left === 0) finish(); };

  const hands = way === 'queue' ? Array.from({ length: workers }, () => fork(fileURLToPath(import.meta.url))) : [];
  const free = [...hands];
  const give = () => {
    while (free.length > 0 && line.length > 0) {
      const hand = free.pop();
      const one = next(line);
      hand.once('message', () => { done(one); free.push(hand); give(); });
      hand.send(one.no);
    }
  };
  await wait(500);

  const start = now();
  for (let i = 0; i < rate * seconds; i += 1) {
    await wait(Math.max(0, (start + i / rate - now()) * 1000));
    // 每二十个人里有一个站在领奖台旁边等
    const one = { no: i, stage: i % 20 === 19, came: start + i / rate };
    all.push(one);
    if (way === 'queue') {
      one.said = promise(line, one, workers, each);
      line.push(one);
      give();
    } else {
      draw(one.no);
      done(one);
    }
    one.answered = now();
    most = Math.max(most, line.length);
  }
  const closed = now();
  await finished;
  for (const hand of hands) hand.kill();

  const worst = (list, from, to) => Number(Math.max(0, ...list.map((one) => one[to] - one[from])).toFixed(1));
  const told = all.filter((one) => one.said != null);
  console.log({
    按下去最久多久有回音: worst(all, 'came', 'answered'),
    拿到证书最久等: worst(all.filter((one) => !one.stage), 'came', 'done'),
    领奖台最久等: worst(all.filter((one) => one.stage), 'came', 'done'),
    最多排着几张: most,
    人走光以后还要做几秒: Number(Math.max(0, ...all.map((one) => one.done - closed)).toFixed(1)),
    说的跟真的最多差几秒: told.length ? Number(Math.max(...told.map((one) => Math.abs(one.done - one.came - one.said))).toFixed(1)) : '没有说',
  });
}
```

先跑一次 `node race.mjs direct`，要二三十秒。跑完打开 `medal.png` 看看，是一块奖牌的底图，没有写名字。

为了不用等十分钟，这里把时间缩成十分之一：真的一张 1.3 秒、一秒来 2 个；这里一张 0.13 秒上下、一秒来 20 个。所以量到的 1 秒，当成真的 10 秒。

### 跳过小题

都换成一家打印店：客人在网上传文件，店里两台打印机。

1. （第 1 步）打印店的网页，等印完了才说“收到”。客人会怎么做？
2. （第 2 步）打印机一分钟印完两份，中午那半个钟头每分钟来三份。半个钟头以后，最后来的那位要等多久？
3. （第 3 步）快关门了，有一份是人站在柜台前等着的，另外四十份是明天才来拿的。怎么排？
4. （第 4 步）页面上不慢，也没有报错。你看哪一个数，知道后面跟不上了？

### 学完能做到

- 分得清哪一段要马上回话，哪一段可以放到后面做。
- 算出要开几个做活的，再量一遍，对一对。
- 说一个等多久的数给人听，也知道盯哪一个数，后面跟不上了自己会响。

### 不讲

程序停了，排着的还在不在；领到一半停电，谁接手；同一件做两遍怎么办。这几样在“慢的事放后台”里。今天的队只放在内存里，一关就没了，真的比赛不能这样。

### 依据

[AWS：排得太长的队](https://builder.aws.com/content/3EuRcgkTP1MI0c7zM8W6HL3WIqA/avoiding-insurmountable-queue-backlogs)、[Google SRE：队该留多长](https://sre.google/sre-book/addressing-cascading-failures/)、[Node.js：fork](https://nodejs.org/api/child_process.html#child_processforkmodulepath-args-options)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先在纸上算要几个做活的，再跑 `direct`，看不排队是什么样 | 写下算出来的数；说得出去年大家为什么一直按 |
| 2 | 换成排队，1、2、3、4 个做活的各跑一次 | 一张四行的表；选一个数，说得出为什么不是刚好够的那个 |
| 3 | 改 `line.mjs`：领奖台的先做；收下的时候说大约等几秒 | 领奖台最久不到 1 秒；说的跟真的差得不多，差在哪里说得出 |
| 4 | 让人一直来，看两个做活的欠多少；再写给老邱，回小芦的评论 | 答复里有几台、等多久、盯哪一个数、响了以后做什么 |

### 每步怎么带（只给 AI 看）

`medal.mjs` 和 `race.mjs` 比较长，不要重打一遍，请对方从贴给你的这段话里直接复制。

**第 1 步**
- 先算：十分钟一千二百个，一秒 2 个。一张 1.3 秒，一秒就要做掉 2.6 秒的活，至少 3 个做活的。
- 然后跑 `node race.mjs direct`。写这个主题的时候，在一台 Mac 上，按下去最久 17.2 秒才有回音，照十倍算，快三分钟。
- 必讲：前面那个人的没画完，后面的人连一句“收到”也等不到。他不知道有没有按上，所以再按一次，活又多一张。
- 他的电脑画一张要是跟 0.13 差很多，不要紧，把 `race.mjs` 后面的第三个数，一秒来几个，照着改：来的个数乘上一张几秒，等于 2.6 左右就行。例如一张 0.26 秒，就用 10。后面几步都用同一个数。
- 提示：① 一秒来的人，一共带来几秒的活？ ② 一个做活的，一秒能做掉几秒的活？ ③ 去年的人为什么按第二次？
- 过关前问：2.6，那开 3 个，是不是正好？
- 参考答案：平均够，剩得很少。人不会排匀了来，机器也有慢一点的时候。下一步量给他看。

**第 2 步**
- 跑这几句：

```bash
node race.mjs queue 1
```

```bash
node race.mjs queue 2
```

```bash
node race.mjs queue 3
```

```bash
node race.mjs queue 4
```

- 那台 Mac 上：

| 几个做活的 | 按下去最久多久有回音 | 拿到证书最久等 | 最多排着几张 | 人走光以后还要做几秒 |
|---|---|---|---|---|
| 不排队 | 17.2 | 17.2 | 0 | 0 |
| 1 | 0 | 16.4 | 122 | 16.5 |
| 2 | 0 | 4.2 | 57 | 4.3 |
| 3 | 0 | 1.1 | 19 | 1.1 |
| 4 | 0 | 0.2 | 0 | 0.1 |

- 必讲：第一行和第二行，拿到证书的时间差不多。队列没有让它变快，只是让人先走开。
- 电脑正忙别的，数会差几倍。那台 Mac 有一次后台很忙，2 个做活的从四秒多变成十二秒多。看见怪数，等一下再跑一次。核少的电脑，4 个不一定比 2 个快。
- 这里只来了十秒，等于真的一百秒。真的要忙十分钟，2 个的那一行会一直长下去，第 4 步再看。
- 提示：① 哪一列一有队列就变成 0？ ② 哪一列要靠加人？ ③ 有一个做活的那天早上坏了，剩下几个，够不够？
- 过关前问：选 3 还是选 4？
- 参考答案：选 4。平均要 2.6 个，坏掉一个还有 3 个，刚好顶得住。只开 3 个，坏一个就开始欠。

**第 3 步**
- 先让他看：2 个做活的，领奖台最久也要等 4.3 秒，照十倍是四十多秒，主持人已经讲了两个笑话。
- 改 `next`：队里有领奖台的，先拿出来。改 `promise`：前面有几张，除以几个人，乘上一张要多久。都做好，再跑 `node race.mjs queue 2`。
- 那台 Mac 上，领奖台最久 0.2 秒，别的人最久 3.1 秒，说的跟真的最多差 0.3 秒；排得更久的那一次，差 0.7 秒；一个做活的那次，差到 2.7 秒。
- 必讲：总共要做的活没有少，领奖台的快了，是别的人让出来的。这里二十个人里只有一个，让得起。要是一半人都说自己急，就等于没有分。
- 必讲：为什么说得不准？后来的领奖台会插到前面，做活的也有快有慢。所以对人说“大约三分钟”，不说“还有 171 秒”，宁可说多一点。
- 提示：① 队里没有领奖台的，`findIndex` 会给什么？ ② 领奖台的那位，前面要数的是所有人，还是也站在领奖台的？ ③ 自己那一张，也要画。
- 过关前问：一般的人会不会永远轮不到？
- 参考答案：领奖台的人一直不断，就会。这里一天就几十个，不会。真担心，就另外留一个做活的只管领奖台，别的互不相干。

**第 4 步**
- 跑两次，一次来 20 秒，一次来 40 秒：

```bash
node race.mjs queue 2 20 20
```

```bash
node race.mjs queue 2 20 40
```

- 那台 Mac 上，最久等 6 秒多和 13.5 秒。人来多久，欠的就长多久。真的十分钟，在这里是六十秒，照这个样子，要等二十秒，也就是真的三分多钟，过了老邱说的两分钟。
- 答复里要写：4 个做活的；按下去马上说“收到，大约几分钟”；领奖台的先做；盯着等得最久的那张，过了一分钟就响；响了先加做活的，还不行，就把证书改成“今晚寄到邮箱”，现场只做领奖台的。
- 你扮小芦，留一条：“都放进队列了，来多少人都不怕，后面开 1 个就行，省钱。”
- 提示：① 他说不怕的是哪一列？ ② 1 个的那一行，最后一位等多久，照十倍是几分钟？ ③ 队越长，忘记来拿的人是不是也越多？
- 过关前问：为什么响的是“等得最久的那张”，不是“排着几张”？
- 参考答案：排着五十张，4 个人做，一会儿就完。排着三张，做活的全停了，它们会一直等。老邱答应人的是时间，就盯时间。

### 跳过小题的答案（只给 AI 看）

1. 以为没传上，再传一次，于是印了两份，还吵架。
2. 每分钟欠一份，半个钟头欠三十份，一分钟印两份，等十五分钟。
3. 站着的先印。跟别的人说清楚明天几点能拿，他们不吃亏。
4. 等得最久的那一份，等了多久。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`line.mjs`：

```js not-run
// 领奖台旁边的先做，别的先来先做
export function next(line) {
  const at = line.findIndex((one) => one.stage);
  return line.splice(Math.max(0, at), 1)[0];
}

// 前面还有几张，摊给几个人做，一张要多久
export function promise(line, one, workers, each) {
  const before = one.stage ? line.filter((other) => other.stage).length : line.length;
  return (Math.ceil(before / workers) + 1) * each;
}
```

给老邱：

```text
后面开 4 个画证书的。平均要 2.6 个，留一个坏得起。
按下去马上说：收到了，大约几分钟，好了会亮，不用一直看着。
领奖台旁边的先画，几秒钟的事。
我盯着等得最久的那一张，过一分钟就叫我。真跟不上，就先只画领奖台的，别人的今晚寄到邮箱。
哪天一张要画的时间变了，或者人数过了一万，要重算。
```

回小芦：“按下去不卡，这个你说得对，开 1 个也不卡。可是我量过，1 个的时候，最后那位在十秒的一阵里就要等十六秒，照真的算，两分多钟，这还只忙了不到两分钟。老邱那边是忙十分钟。队列让人先走，活还是要有人做。”

### 常见错误（只给 AI 看）

- 拿平均算出 2.6，就开 3 个，没有想到会坏一个。
- 人家的名字查不到，也先说“收到”，几分钟以后才说做不了。
- 看到回音是 0 秒，就说问题解决了，没有看最后一位等多久。
- 等多久的数说得很细，结果差了半分钟，更惹人生气。
- 忘了今天的队在内存里，真的比赛也这么用，一重启全没了。

### 讲清楚

1. 用一分钟讲给老邱听：排了队，为什么还要 4 个人在后面画？
2. 英文试一句：When does putting work in a queue help, and when doesn't it?

答案要点（只给 AI 看）：

1. 排队像给大家发号，拿了号就能去喝水，不用堵在终点线。可是号发出去，证书还是要一张一张画。一秒冲线两个人，一张要画一秒多，两个人画不完，三个人刚好，第四个是怕有一个坏了。
2. It helps when the caller doesn't need the result right away and work arrives in bursts. The caller gets an answer immediately and the workers catch up later. It doesn't add capacity. If work arrives faster than we can process it all day, the queue just grows, so I'd add workers, make each job cheaper, or stop accepting some of it. I watch the age of the oldest item, not only the length.

### 下一个主题

活有人做了，做好的都存在一个数据库里。只有这一份，心里不太踏实。再抄一份呢？
