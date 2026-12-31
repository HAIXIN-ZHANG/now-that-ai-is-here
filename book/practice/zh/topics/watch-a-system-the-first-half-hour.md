---
name: 出事的头半个钟头：先分好谁来带，再去查
line: 孩子不见了。最先要做的，不是所有人一起往海里跑。
need: 知道发布、开关和数据库连接是什么，不用写代码
time: 约 45 分钟
out: 一张贴在屏幕边上的半页纸，和两回演练的时间线
where: courts-incident
checked: 2026-12-31
---
## 讲解

下午四点，沙滩上有个妈妈站起来，喊了一声小满。

没有人应。

旁边的人都站了起来。有人往东跑，有人往西跑，三个人下了海。跑了五分钟，往东的又碰到往西的，都说没有，问，那边有人看过吗？

不知道。

### 有一个人不跑

救生员阿茂爬上高脚椅，没有下来。

他说，我来带。你们两个，从这里往东，走到礁石。你们，往西，走到小卖部。海里的上来，留两个。你陪着妈妈，哪儿也别去。找到没找到，都回来跟我说。

他自己一步也没跑。站在上面，看得见哪儿有人，哪儿还没有人。

程序出事的时候，来帮忙的人越多，越要有一个这样的人。他不去查，也不去改，只管三件：现在怎么样，谁在做什么，下一步是什么。谁想动一样东西，先跟他说一声。不然一个人在退版本，另一个人在加连接，数变了，谁也说不出是哪一下弄的。

人少的时候，一个人兼着做也行。只是要说出口，现在是我在带。

### 先让它停

要紧的是孩子，不是弄清楚他为什么走开。

网站也一样。先让客人订得上，原因可以晚一点再查。有几样东西，不用知道原因就能做：把刚换上去的退回来，把刚打开的开关关掉，把不要紧的那一块先停了。

挑哪一样，先看时间。头一个出错是几点，那之前最近动过的是什么。改过三样，就从离得最近的那一样试起，一次只动一样，动完等一等，看数变没变。

重开一次，常常会好几分钟，然后又坏。好的那几分钟，很容易让人散了。

### 每十分钟，出一次声

妈妈身边那个人，每隔一会儿就说一句。东边走到礁石了，没有。西边还在走。救生艇出去了。

没有找到，也说。

不出声的那十分钟，最难熬，人会自己编出一个结果来。往外说的话，用不着多，四样：出了什么事，谁受影响，我们在做什么，下次几点再说。不知道原因，就说还不知道。别说“马上就好”，马上是多久，谁也没有数。

说的人和查的人，最好不是同一个。一边查一边回消息，两样都做不好。

### 顺手记下几点

高脚椅旁边有块小黑板，阿茂让人把每件事写上去，前面写时间。

16:02 东边两个人出发。16:06 海里的人上来了。16:09 小卖部说见过一个戴黄帽子的。

当时嫌麻烦。过了二十分钟，他低头看一眼，知道哪儿已经看过两遍，哪儿还没有人去。明天要写这一天，也全靠它。

### 找到了，也再等一下

16:20，对讲机响了，在小卖部后面，跟一只猫在一起。

阿茂没有马上从椅子上下来。他等去东边的都走回来，数了一遍人头，一个不少，才下来。

数回到零，也多看一会儿，再说好了。

小满问妈妈，你们怎么都湿了。

## 主题 · 出事的头半个钟头：先分好谁来带，再去查

### 开始前问

1. 碰到过一件急事，好几个人一起动手，结果更乱的吗？
2. 网站最近一次出事，头一个知道的是谁，客人听到的头一句话是什么？
3. 手边有没有五六分钟，中间不会被打断？演练有计时。

全在自己电脑上做，不花钱。出事的是一个假网站，弄坏了也没关系。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。今天是你值班。前台的阿凯，值班群里的小庄，还有老板，都会在演练里说话。

先敲 `node -v`，要 22.18 以上。`cd` 到平时放练习的地方，新建文件夹 `courts-incident`，已经有同名的，先看看里面是什么，别覆盖。新建 `incident.mjs`，原样存进去，先别读，里面写着答案：

```js
import { writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

// 一次演练：里面的一分钟，外面是十秒。FAST=1 跑得更快，只是测试用的
const tick = process.env.FAST ? 60 : 10_000;
let minute = 0;
let photowall = true;
let connections = 4;
let down = 0;       // 还要停几分钟
let calm = 0;       // 重开以后，能好几分钟
let failing = 45;   // 每一百个人，几个订不上
let hurt = 0;
let lead = '';
let writer = '';
let lastSaid = 0;
let firstSaid = 0;
let goodSince = 0;
let longest = 0;
const later = [];
const story = [];

const clock = (m = minute) => '14:' + String(12 + m).padStart(2, '0');
const tell = (text) => { story.push(clock() + '  ' + text); console.log(clock() + '  ' + text); };
const soon = (minutes, act) => later.push({ at: minute + minutes, act });

const things = {
  rollback() {
    tell('开始退回 1.7');
    soon(2, () => { down = 2; tell('网站停下来换版本，这会儿谁也打不开'); });
    soon(5, () => tell('退回去了，现在是 1.7'));
  },
  restart() {
    tell('重开网站');
    down = 1;
    calm = 6;
  },
  connections() {
    tell('数据库连接从 ' + connections + ' 条加到 40 条');
    connections = 40;
  },
  photowall() {
    tell('首页照片墙，关掉');
    soon(1, () => { photowall = false; });
  },
};

const commands = {
  look() {
    const busy = photowall && !calm;
    console.log('  一分钟订场 60 次上下，' + (down ? '网站没有应' : failing + '% 说“稍后再试”') + '，头一个失败在 14:03');
    console.log('  数据库：连接 ' + (busy ? connections : 1) + '/' + connections + '，排队 ' + (busy ? 21 : 0) + (connections > 4 && photowall ? '，数据库自己的处理器 100%' : ''));
    console.log('  占连接最久的：' + (photowall ? 'GET /photowall，每次 2.8 秒，一分钟 70 次' : '没有特别久的'));
  },
  changes() {
    console.log('  13:30  发布 1.8：页脚换了一行字，订场的按钮大了一点');
    console.log('  14:02  后台打开了一个开关：首页照片墙');
    console.log('  14:05  阿凯改了价目表，六号场周末贵两块');
  },
  lead(name) { if (!name) return console.log('  lead 后面写名字'); lead = name; tell(lead + '来带这一次，别人要动什么，先跟' + lead + '说'); },
  writer(name) { if (!name) return console.log('  writer 后面写名字'); writer = name; tell(writer + '负责往外说，隔一会儿说一次'); },
  say(text) {
    if (!text) return console.log('  say 后面写你要说的话');
    tell('往外说：' + text);
    longest = Math.max(longest, minute - lastSaid);
    lastSaid = minute;
    firstSaid ||= minute || 1;
  },
  note(text) { tell('记一笔：' + text); },
  do(what) {
    if (!Object.hasOwn(things, what)) return console.log('  能做的：' + Object.keys(things).join('、'));
    things[what]();
  },
  help() { console.log('  look 看数  changes 今天改过什么  lead 名字  writer 名字  say 往外说的话  note 记一笔  do ' + Object.keys(things).join('/') + '  over 结束'); },
  over() { end(); },
};

function people() {
  if (minute === 0) tell('阿凯：连着三个人打电话来，说订不了场，一直“稍后再试”');
  if (minute === 3) tell('老板：听说网站坏了？');
  if (minute === 7 && !goodSince) {
    if (lead) tell('小庄：' + lead + '，我想把数据库连接加到 40 条，行吗？（没有你点头，他不动）');
    else { tell('小庄：我把数据库连接加到 40 条试试'); if (connections === 4) things.connections(); }
  }
  if (minute === 10 && !goodSince) tell('阿凯：前台站了六个人，我该跟他们说什么？');
  if (minute - lastSaid === 12 && !goodSince) tell('老板：有没有人能告诉我现在怎么样了？');
}

function world() {
  for (const one of later.filter((l) => l.at === minute)) one.act();
  if (down) { failing = 100; down -= 1; } else if (!photowall) failing = 0;
  else if (calm) { calm -= 1; failing = 5 + (6 - calm) * 5; } else failing = connections > 4 ? 70 : 45;
  hurt += Math.round(60 * failing / 100);
  if (failing === 0 && !goodSince) { goodSince = minute; tell('失败的回到 0'); }
}

function end() {
  clearInterval(timer);
  longest = Math.max(longest, minute - lastSaid);
  const last = [
    '一共 ' + minute + ' 分钟，' + hurt + ' 次没订上',
    goodSince ? '第 ' + goodSince + ' 分钟停下来的' : '到最后也没有停下来',
    firstSaid ? '第 ' + firstSaid + ' 分钟头一次往外说，最长 ' + longest + ' 分钟没有人出声' : '从头到尾没有往外说过一句',
    lead ? '带的人：' + lead : '没有人说是自己在带',
  ];
  console.log('\n' + last.join('\n'));
  writeFileSync('timeline.md', '# 时间线\n\n' + story.map((l) => '- ' + l).join('\n') + '\n\n' + last.map((l) => '- ' + l).join('\n') + '\n');
  console.log('都记在 timeline.md 里');
  process.exit(0);
}

console.log('打 help 看有哪些命令。里面一分钟，外面十秒。\n');
people();
const timer = setInterval(() => {
  minute += 1;
  world();
  people();
  if (minute >= 40) end();
}, tick);
createInterface({ input: process.stdin }).on('line', (line) => {
  const [name, ...rest] = line.trim().split(' ');
  if (!name) return;
  if (Object.hasOwn(commands, name)) commands[name](rest.join(' ').trim());
  else console.log('  没有这个命令，打 help');
});
```

敲 `node incident.mjs`，它就开始了。里面的一分钟，外面是十秒，最多四十分钟。打 `help` 看有哪些命令，想停就打 `over`。每一回都会写一份 `timeline.md`，新的盖掉旧的，要留的先改名。

### 跳过小题

1. （第 1 步）三个人同时在修一个网站，各改了一样，网站好了。你知道是哪一样修好的吗？有什么要紧？
2. （第 2 步）出事十五分钟了，还不知道原因。要不要跟客人说点什么？
3. （第 3 步）重开网站以后好了三分钟。能说修好了吗？

### 学完能做到

- 出事的头两分钟，说出谁在带、谁往外说。
- 从“头一个出错是几点”和“今天改过什么”里，挑出先试哪一样，一次一样。
- 不知道原因的时候，也写得出一句老老实实的话。

### 不讲

怎么找真正的原因、值班表怎么排、事后怎么写（下一个主题）、发版出了事怎么退（在“发版出事了，先退回去”那个主题里）。

### 依据

[Google SRE：出事的时候怎么分工](https://sre.google/sre-book/managing-incidents/)、[Google SRE：三次真的事故](https://sre.google/workbook/incident-response/)、[PagerDuty：出事时的做法](https://response.pagerduty.com/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 什么也不准备，来一回。把 `timeline.md` 改名叫 `timeline-1.md` | 说得出几分钟停下来的、几次没订上、最长几分钟没有人出声 |
| 2 | 写半页纸 `FIRST-30.md`：头两分钟、头十分钟、停下来以后，各做什么；往外说的话先写好一个空格子 | 贴在屏幕边上看得完；每一条都是动作，不是“要冷静” |
| 3 | 照着那半页纸，再来一回，改名叫 `timeline-2.md`。两回摆在一起 | 头一次出声在三分钟以内，十分钟以上的安静没有了，每次只动一样 |
| 4 | 写两条收尾的话，一条给老板，一条给老唐。纸上哪一条没用上，划掉 | 给老板的没有术语；给老唐的写着还没弄清的是什么 |

### 清理

不花钱，没有东西开着。`timeline-1.md` 和 `timeline-2.md` 留着，下一个主题可以拿来写。

### 每步怎么带（只给 AI 看）

**通用**
- 演练的时候你不要出声，也不要提示命令。他停下来问，就说“现在是你值班”。
- 每一回完了再聊。先请他自己说哪一刻最慌。
- 答案别提前告诉他：是 14:02 打开的首页照片墙，每打开一次首页就占一条连接将近三秒。
- 第二回他已经知道原因了，看的不是查得快不快，看的是有没有人带、有没有出声、有没有一次只动一样。

**第 1 步**
- 先讲：只有一句，今天你值班，出什么事都算你的。
- 命令有这些：`look` 看数，`changes` 看今天改过什么，`do` 后面接 `rollback`、`restart`、`connections`、`photowall`，`say` 往外说，`lead` 和 `writer` 后面写名字，`note` 记一笔。
- 多半会看到：
  - 先退版本。退的时候网站停两分钟，谁也打不开，退完一样坏。
  - 重开。好五六分钟，又慢慢坏回去。
  - 没有人带的话，第 7 分钟，小庄自己把连接加到 40 条，数据库撑不住，失败从 45% 变成 70%。
  - 老板第 3 分钟就来问了，没有人回，第 12 分钟又问一次。
- 乱着来，三四十分钟，一千多次没订上，很平常。别让他觉得考砸了。
- 过关前问：这四十分钟里，你有几分钟是在等，几分钟是在猜？
- 参考答案：没有标准的。多半会发现，动手很快，动手以前没有看过“头一个失败在几点”。

**第 2 步**
- 先讲：写给凌晨三点的自己看，所以短，都是动作。
- 样子：

  ```text
  头两分钟
  - 说出口：我在带。人不够，往外说也先是我
  - 往外说第一句，用下面的空格子
  - 看数：坏到几成，头一个出错是几点

  头十分钟
  - 今天改过什么？从离出错最近的那一样试起，先关、先退，不先修
  - 一次一样，动完等两分钟，看数
  - 谁要动，先跟带的人说
  - 十分钟到了，不管有没有进展，说一次

  停下来以后
  - 再看十分钟
  - 说一声好了，几点到几点，还有什么没弄清
  - 时间线存好，约明天写

  空格子：____ 点起，____ 的人 ____ 不了。我们正在 ____。____ 点再说一次。
  ```

- 提示：① “保持冷静”“尽快定位”删掉，写不出动作的都删。 ② 一个人值班，带和说都是他，那就写定几分钟说一次，用手机定时。 ③ 找不到人的时候打给谁，也写上。
- 过关前问：为什么写“先关、先退，不先修”？
- 参考答案：关和退是回到昨天好好的样子，几分钟就有结果。修是写新的东西，急着写的，最容易再坏一样。

**第 3 步**
- 先讲：这回看的是那张纸好不好用。
- 该看到：`look` 上写着头一个失败在 14:03，`changes` 里 14:02 打开了照片墙，13:30 发布的隔了半个钟头。先 `do photowall`，两分钟后失败回到 0，只有一两百次没订上。有人带的时候，小庄会先问，不点头他不动。
- 照片墙关掉以后，他要是马上打了 `over`，问他：你怎么知道它不会再回来？
- 提示：① 两回并排看：第几分钟头一次出声，最长安静多久，动了几样。 ② 比的是做法，不是哪回手快。
- 过关前问：要是 14:02 那个开关关不掉，下一样试什么？
- 参考答案：先退 1.8 也行，或者先停掉首页。都会有人受影响，先挑受影响少的、退得回来的。加连接放到后面，它是往已经撑不住的地方再加人。

**第 4 步**
- 给老板的样子：“下午 2 点 03 分到 2 点 18 分，差不多一半的人订不了场，一百多次。首页新加的照片墙拖住了订场，已经关掉，现在都订得上。照片墙先不开。订不上的人，阿凯正在一个个回电话。明天中午以前，把为什么写给你。”次数用他自己跑出来的，再说明一句，电话打来以前那九分钟没有数进去。
- 给老唐的样子：“14:02 打开照片墙，14:03 起失败。`GET /photowall` 每次占一条连接 2.8 秒，一分钟 70 次，四条连接不够分。14:17 关掉，14:18 回到 0，看到 14:28 没有再来。没弄清的：为什么要 2.8 秒；打开前在测试站试过没有；为什么是客人先打电话来，告警没有响。时间线附在后面。”
- 提示：① “造成不便，敬请谅解”删掉，换成接下来做什么。 ② “应该好了”不行，写看了多久。
- 过关前问：给老板的那条，要不要写是谁打开的？
- 参考答案：不用。写开关打开了就够。写了名字，下次出事，头一个知道的人会先想要不要说。

### 跳过小题的答案（只给 AI 看）

1. 不知道。下次再坏，不知道该做哪一样，那两样多余的改动也还留在上面。
2. 要。说清楚谁受影响、正在查、几点再说一次，原因就说还不知道。
3. 不能。重开常常只好一会儿，要看过平常会坏的那段时间，还要说得出为什么会好。

### 常见错误（只给 AI 看）

- 一上来就看代码，十分钟没有跟任何人说话。
- 看到今天有发布，就先退发布，没有看头一个出错是几点。
- 同时动两样，好了，不知道是哪一样。
- 数一回到零就宣布好了，五分钟后又说不好意思。
- 带的人自己钻进去查，谁也不知道现在怎么样了。

### 讲清楚

1. 讲给老板听：出事的时候，你为什么有十分钟没有在修，在写消息？
2. 英文试一句：You're on call and bookings start failing. What do you do in the first ten minutes?

答案要点（只给 AI 看）：

1. 不说话的时候，阿凯不知道怎么回客人，小庄会自己去试，三个人各改各的。那两句话花一分钟，换来大家只动一样，动完知道有没有用。
2. I say that I'm leading, and I send a short update: what's broken, who's affected, and when I'll write again. Then I check when the first failure happened and what changed just before it. I undo the closest change first, one thing at a time, and watch the numbers. Finding the root cause can wait until people can book again.

### 下一个主题

停下来了，时间线也有了。明天怎么把它写下来，让下一次不会一样，又不变成找是谁的错？
