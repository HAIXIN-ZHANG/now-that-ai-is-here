---
name: 合起来做：预算少一半
line: 都说先砍 AI。翻开账一看，它一个月不到两美元。
need: 有第 2 版做完的报名接口，看得懂对象、`map` 和 `filter`
time: 约 75 分钟
out: 一份算得出来的月账、一张办得到的省法单子，和一页写明放弃了什么的决定
where: signup-api
checked: 2026-12-30
---
## 讲解

三个人合租，其中一个下个月要换工作，工资少一截。大家说好，每个月的开销减一千。

会开了一个晚上。前四十分钟，都在说卷纸。

有人用的是带花的那种，有人觉得没必要。最后举手表决，换便宜的，一个月省十五。

### 把单子念出来

散会以前，总算有人去翻了账。

```js
const bill = { 卷纸: 40, 网: 120, 水电: 360, 打扫: 480, 车位: 800, 房租: 4200 };
const lines = Object.entries(bill).sort(([, a], [, b]) => b - a);
for (const [what, cost] of lines) console.log(cost, what);
```

存成 `flat.mjs`，用 `node flat.mjs` 跑一下：

```text
4200 房租
800 车位
480 打扫
360 水电
120 网
40 卷纸
```

念到第二行，屋里静了一下。

三个人里，没有一个会开车。车位是上一批租客留在合同里的，每个月跟着房租一起走，谁也没问过。

网站的账也常常是这样。最显眼的那样东西，天天有人说它贵；真正贵的，是当初照着别人的图纸一起装上的。图纸上画的是十台机器的网站，你只有一台。

### 凑一凑，看办不办得到

车位退掉，省八百，还差两百。剩下的，每一样能省多少，也写下来。接着写在 `flat.mjs` 后面：

```js continues
const saves = { 换卷纸: 15, 换慢一点的网: 70, 夜里不开暖气: 120, 自己打扫: 480, 退车位: 800 };
const plans = [
  ['换卷纸', '换慢一点的网', '夜里不开暖气', '自己打扫'],
  ['退车位', '自己打扫'],
  ['退车位', '换卷纸', '换慢一点的网', '夜里不开暖气'],
];
for (const plan of plans) {
  const saved = plan.reduce((sum, way) => sum + saves[way], 0);
  console.log(saved, saved >= 1000 ? '够' : '不够', plan.join('、'));
}
```

多出来三行：

```text
685 不够 换卷纸、换慢一点的网、夜里不开暖气、自己打扫
1280 够 退车位、自己打扫
1005 够 退车位、换卷纸、换慢一点的网、夜里不开暖气
```

第一种最辛苦，什么都忍了，还是不够。

后两种都够。选哪一种，账上看不出来了。

### 省下来的，有人在付

自己打扫，四百八没有消失，变成了每个星期天的上午，三个人轮着来。轮到出差的那位，就变成一池子没洗的碗。

夜里不开暖气，两个人说没问题。第三个人的房间朝北。

所以单子后面还要再写两栏：**放弃了什么，谁会先发现。**先发现的那个人，常常不在开会的地方。网站夜里关门，开会的人都睡了，十一点半下班、想给孩子报个名的那位，还醒着。

车位那一行倒是干净。退掉它，眼下谁也发现不了。只有一件事要记着：哪天有人买了车，得重新去租。

### 晚饭吃什么

有一位很会过日子，连回消息的工夫也想省。他设了一个自动回复，消息里有“晚饭”两个字，就回：今晚吃面。

“晚饭吃什么？”——今晚吃面。很好。

“晚饭我不回来了。”——今晚吃面。

“你记得上次晚饭谁付的钱吗？”——今晚吃面。

认得两个字，不等于看懂了一句话。后来他改了：整句话问的就是晚饭吃什么，别的一个字也没有，才自动回。多一个字，就留着自己看。这样省下的少了，也没有人再被请去吃面。

有些省法，省得不多，错得不少。值不值得做，要先拿一叠真的消息试一遍，数一数。

### 贴在冰箱上

最后定下来的，写成一张纸，贴在冰箱上：退车位，自己打扫，每月省一千二百八。哪天工资又变了，或者有一个月三个人都没空打扫，就再开一次会。写上日期，因为价钱会变。

卷纸没有换。十五块钱，后来谁也没有再提。

## 主题 · 合起来做：预算少一半

### 开始前问

1. 第 2 版的接口做完了吗？`node desk.ts` 开得起来，看得到三门课吗？
2. 要是让它一整年开着，你猜每个月最贵的是哪一样？先写下来，等会儿对。
3. 第 3 版的助手做过吗？没做过也行，第 4 步有一小段跳过。

### 起始代码

**这次什么也不租，不花钱，也不用登录 AWS。** 算的是一笔账：这个网站要是一直开着，一个月多少钱；然后预算砍掉一半，再选一次。

假设有人照着网上的一张图，给它配了这些。价格是 `us-east-1` 的标价，2026-12-30 从官方页面上看的，美元，不含税，也不算新账户的免费额度：

| 是什么 | 单价 | 用多少 | 价格页 |
|---|---|---|---|
| 应用的机器，`t3.micro` | 每小时 0.0104 | 一台，一直开着 | [EC2](https://aws.amazon.com/ec2/instance-types/t3/) |
| 机器的公网地址 | 每小时 0.005 | 一个 | [VPC](https://aws.amazon.com/vpc/pricing/) |
| 机器的硬盘，`gp3` | 每 GB 每月 0.08 | 8 GB | [EBS](https://aws.amazon.com/ebs/pricing/) |
| 替你养的数据库，`db.t4g.micro` | 每小时 0.016，硬盘每 GB 每月 0.115 | 一台，20 GB | [RDS](https://aws.amazon.com/rds/postgresql/pricing/) |
| 负载均衡，站在门口分客人 | 每小时 0.0225 | 一个 | [负载均衡](https://aws.amazon.com/elasticloadbalancing/pricing/) |
| 负载均衡的公网地址 | 每小时 0.005 | 至少要放在两处，所以两个 | [VPC](https://aws.amazon.com/vpc/pricing/) |
| 域名解析 | 每月 0.50 | 一个域名 | [Route 53](https://aws.amazon.com/route53/pricing/) |
| 问模型，最便宜的一档 | 每一百万 token，读 0.10，写 0.50 | 看有多少人问 | [一家](https://platform.claude.com/docs/en/about-claude/pricing)、[另一家](https://developers.openai.com/api/docs/pricing) |

有几样没有写进去：负载均衡按流量还有一笔，人少，先当它是零；往外送的数据，每个月头 100 GB 不收；买域名是按年付的，另算。

接着用 `signup-api`。新建四个文件，已经有同名的，先看是不是要留的，要留就换个名字。

`bill.ts`，先写了两行，剩下的等会儿补：

```ts
// 美元，不含税。us-east-1 的标价，2026-12-30 从官方价格页抄的。
const hours = 730; // 一个月平均有几个小时

// 这三个数是猜的，猜错了，账跟着变。
const asksPerDay = 200; // 一天有人问几次
const readPerAsk = 2000; // 问一次，模型读几个 token
const writePerAsk = 200; // 问一次，模型写几个 token

const asks = asksPerDay * 30;
const bill = {
  应用的机器: 0.0104 * hours,
  机器的公网地址: 0.005 * hours,
  // 还差六行，照表补上
};

const total = Object.values(bill).reduce((sum, cost) => sum + cost, 0);
const lines = Object.entries(bill).sort((a, b) => b[1] - a[1]);
for (const [what, cost] of lines) console.log(cost.toFixed(2).padStart(6), what);
console.log(total.toFixed(2).padStart(6), '合计');
```

`asked.ts`，二十句问话，都是编的：

```ts
// 二十句问话，都是编的。want 是只看位子就答得对的那几门课；null 是光看位子答不了。
export const asked: { question: string; want: string[] | null }[] = [
  { question: '英语还有位子吗', want: ['英语'] },
  { question: '周日还有位子吗？', want: ['英语'] },
  { question: '数学满了吗', want: ['数学'] },
  { question: '周六的课还有位子吗', want: ['数学', '编程'] },
  { question: '编程课还剩几个位子？', want: ['编程'] },
  { question: '还有位子吗', want: ['英语', '数学', '编程'] },
  { question: '周六的数学还有几个位子', want: ['数学'] },
  { question: '编程还有位子没有', want: ['编程'] },
  { question: '数学还报得上吗', want: ['数学'] },
  { question: '英语和编程还有位子吗', want: ['英语', '编程'] },
  { question: '除了周日，还有位子吗', want: ['数学', '编程'] },
  { question: '英语要带什么书', want: null },
  { question: '周日能带弟弟来吗', want: null },
  { question: '数学满了能排队吗', want: null },
  { question: '编程难不难，没学过行吗', want: null },
  { question: '周六下雨还上课吗', want: null },
  { question: '报了英语，能换成数学吗', want: null },
  { question: '孩子六岁，英语还有位子吗', want: null },
  { question: '老师姓什么', want: null },
  { question: '怎么退费', want: null },
];
```

`quick.ts`，照最容易想到的写：问句里有课名，或者有周几，就把那几门课的位子报给他，不去问模型：

```ts
export type Row = { name: string; time: string; left: number };

// 只看位子就答得了的，交出那几门课；答不了的，交出 null，去问模型。
export function quick(question: string, courses: Row[]): Row[] | null {
  const rows = courses.filter((c) => question.includes(c.name) || question.includes(c.time.slice(0, 2)));
  return rows.length > 0 ? rows : null;
}
```

`try.ts`，拿二十句话去考它：

```ts
import { asked } from './asked.ts';
import { quick, type Row } from './quick.ts';

const url = `http://127.0.0.1:${process.env.PORT ?? 3000}/api/courses`;
const courses = (await (await fetch(url)).json()) as Row[];

const count = { 答对: 0, 答错: 0, 交给模型: 0 };
for (const { question, want } of asked) {
  const rows = quick(question, courses);
  const got = rows && rows.map((row) => row.name).join('、');
  const result = got === null ? '交给模型' : got === want?.join('、') ? '答对' : '答错';
  count[result] += 1;
  if (result === '答错') console.log('答错：' + question + ' → ' + got);
}
console.log(count);
```

`tsconfig.json` 的 `include` 里，加上 `"bill.ts", "asked.ts", "quick.ts", "try.ts"`。`compilerOptions` 里还没有 `"allowImportingTsExtensions": true` 的，也加上，不然 `npx tsc` 会嫌 `./quick.ts` 带着 `.ts`。

敲 `node bill.ts`，看到两行和一个合计 11.24，就能开始。

### 跳过小题

1. （第 1 步）一个月里一个人也没来，哪几行还是要付？
2. （第 2 步）预算少一半，先从哪一行看起？
3. （第 4 步）问句里有“英语”，就报英语的位子。错在哪儿？

### 学完能做到

- 把每个月的钱一行行算出来，改一个猜的数，总数跟着变。
- 找出所有办得到的省法，说得出哪一样非动不可。
- 每一种省法，都说得出放弃了什么，谁会先发现。
- 用一叠问句试出一个省钱的主意会不会答错，再决定值不值得做。

### 不讲

包年的折扣、自动加减机器、公司里怎么报预算、别家云的价钱。

### 依据

[AWS：负载均衡至少要两个可用区](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/application-load-balancers.html)、[AWS：公网地址怎么收钱](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-ip-addressing.html)、[AWS：停下和再开一台机器](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Stop_Start.html)、[AWS：RDS 的常见问题，备份那一段](https://aws.amazon.com/rds/faqs/)、[AWS：机器往外送数据的价钱](https://aws.amazon.com/ec2/pricing/on-demand/)、[AWS：证书的价钱](https://aws.amazon.com/certificate-manager/pricing/)、[Caddy：自动办证书](https://caddyserver.com/docs/automatic-https)。各样的单价，看上面表里的价格页。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把 `bill.ts` 剩下的六行补上；挑两行，打开价格页对一对；再把每天问的次数从 200 改成 2000 | 合计 51.89；说得出最贵的是哪一行，和开始前猜的一样不一样；改成 2000 以后，只有问模型那一行变了，变成 18.00；看完改回 200 |
| 2 | 写下四种省法各省多少，让程序把所有搭配都试一遍，只打出一半以内的 | 一半是 25.94；办得到的有六种；说得出它们都有哪一样，也说得出不要助手一个月省多少 |
| 3 | 给四种省法各填两格：放弃了什么，谁会先发现 | 四行都填了，每一行都有一个人和一个时刻，没有一行写着“没有影响” |
| 4 | 试一个省钱的主意：只问位子的，不问模型。先跑一次 `try.ts`，再改 `quick.ts` | 一开始答错 9 句；改完答错 0 句，答对的不少于 8 句；自己再加五句，也没有答错；说得出这样一个月省几毛钱 |
| 5 | 从办得到的里面选一种，写成一页 `budget.md` | 上面有五样：选了哪种、省到多少、放弃了什么、谁会先发现、什么时候重新选。写着查价格的日期 |

### 每步怎么带（只给 AI 看）

这个主题没有标准答案。选哪一种都行，只看他说不说得出放弃了什么。不要替他选，也不要说哪种更专业。

**第 1 步**
- 先讲：先别敲，请他把猜的那一行念出来。很多人猜的是问模型。
- 必讲：账分两种。一种一直在走，一个人不来也要付：机器、地址、硬盘、数据库、负载均衡、域名解析。一种跟着人走，来一次算一次：问模型。
- 必讲：负载均衡自己也要公网地址，至少两个，账单上写在另一行里。只看它自己的价格页，看不见这一笔。
- 问一次读 2000、写 200 个 token，是我们猜的：问一次要来回两趟，每一趟都带着说明和工具的单子。做过第 3 版、存过用量的，换成自己的数。
- 提示：① 每小时的，乘 `hours`。 ② 数据库是两样加起来。 ③ 模型的价钱是每一百万 token，算完要除以一百万。
- 单价和今天的页面不一样，用今天的，把文件最上面的日期也改掉，后面的数都会跟着变，重新跑一遍为准。价格页要自己选地区，默认的不一定是 `us-east-1`。
- 过关前问：要是换成一档贵十倍的模型，哪一行变，变成多少？
- 参考答案：只有问模型那一行，从 1.80 变成 18.00，和每天问 2000 次一样，成了最贵的一行。

**第 2 步**
- 先讲：请他先挑一样最想砍的，看看砍完够不够一半。
- 四种省法：不要负载均衡，它的两个地址也跟着不要；数据库搬回自己的机器；夜里十一点到早上七点关门；不要助手。
- 必讲：四样东西，每一样可以要，可以不要，一共 16 种搭配。让程序全试一遍，比自己挑着试放心，不会漏。
- 提示：① 夜里关八个小时，省的是机器那一行的三分之一。地址要留着，不然第二天早上换了一个，域名就指错了；留着就照收。 ② 从 `[[]]` 开始，一样一样加进来，看“做完的样子”里那一句 `for`。 ③ 不会写的，先用纸画出三样东西的 8 种，再写成代码。
- 必讲：没有一种不动负载均衡就办得到。不要助手，一个月只省 1.80。
- 他想加自己的省法，就加一行。比如数据库夜里也停，省下的是它按小时的那一份，硬盘照收。或者整套换成打包的小机器，官方页面写着[每月 5 美元起，地址和硬盘都在里面](https://aws.amazon.com/lightsail/pricing/)；那一档只有 0.5 GB 内存，装不装得下应用和数据库，我们没有试过。
- 过关前问：不要负载均衡，加上不要助手，为什么还是不够？
- 参考答案：省下 25.53，剩 26.36，比一半多几毛钱。差一点也是没到，这就是要让程序去算的缘故。

**第 3 步**
- 先讲：省下来的钱，换成了另一样东西，由某个人来付。请他先找那个人。
- 参考（不要直接给，他先写）：

| 省法 | 放弃了什么 | 谁会先发现 |
|---|---|---|
| 不要负载均衡 | 以后加第二台机器，要重新装上；证书原来由它拿着，现在要自己的机器去办、去续 | 眼下没有人。证书没续上的那天，是第一个打开网页的人 |
| 数据库搬回自己的机器 | 每天的备份、补丁、换坏硬盘，都归自己；机器坏了，名单也在里面 | 半夜被叫醒的自己 |
| 夜里关八个小时 | 夜里打不开，报不了名；做过寄信那个主题的，信也要等到早上 | 十一点半才下班的家长 |
| 不要助手 | 问规矩、问位子，又要打电话 | 前台接电话的人 |

- 必讲：只有一台机器的时候，负载均衡分不了客人，那台坏了，它也没有别处可送。它这时候主要是拿着证书站在门口。证书可以让机器自己办，例如 Caddy 会自动去办、自动续，条件是域名指着这台机器、80 和 443 两个口开着、它存证书的地方重开以后还在。这件事今天不动手，也没有试过。
- 他写“没有影响”的，请他说出一个具体的人，在一个具体的时候。说不出来，再想想那样东西当初是为谁装的。
- 过关前问：数据库搬回来以后，上哪儿去找一份真的能用的备份？
- 参考答案：要自己做，而且要真的恢复过。做过“名单没了，找得回来”的，那条试备份的命令现在就用得上；没做过的，先别搬。

**第 4 步**
- 先讲：另开一个终端开着 `node desk.ts`，再跑 `node try.ts`。请他先看答错的那几句，念出声。
- 必讲：答错的比答对的还多，9 句对 8 句。它认得“英语”两个字，就以为人家问的是英语的位子。拿不准就交给模型，顶多花一点钱；抢着答错了，人家就白跑一趟。
- 要的写法：看懂一样，拿掉一样。先拿掉句尾那句“还有位子吗”，再拿掉周几，再拿掉课名，最后一个字也不剩，才敢答。剩下一个字，就交出 `null`。
- 提示：① 先把标点和空格去掉。 ② 句尾的说法列一张小单子，五六种就够。 ③ “的”和“课”可以放过。
- 改完以后，“孩子六岁，英语还有位子吗”应该交给模型。它问的也许是六岁能不能上。
- 请他自己加五句，至少两句是故意来捣乱的。答错了，就再改。
- 算钱：20 句里有 8 句不用问，问模型那一行省四成，一个月约 0.72 美元。这二十句是编的，真的问句里占几成，要看自己存下来的。
- 必讲：钱是省不出多少的。它有别的好处：回得快，模型停了、今天的次数用完了，位子照样问得到。也有别的坏处：多一段要养的代码，有新说法就要改。做不做，由他定，不做也算学完这一步。
- 做过第 3 版助手的，可以接进去。没做过的跳过。`ask.ts` 最上面加 `import { quick } from './quick.ts';`，再把这几行放在 `try {` 下面、`for` 前面。变量名照他自己的写：

```ts
    const plain = quick(checked.data.question, await findCourses());
    if (plain) {
      const answer = plain.map((c) => (c.left > 0 ? `${c.name}还有 ${c.left} 个位子` : `${c.name}满了`)).join('，') + '。';
      return { status: 200, body: { answer, rows: plain, sources: [] }, used };
    }
```

  问一句“编程满了吗”，回得比原来快。用 `MODEL_CALLS_PER_DAY=0 node desk.ts` 开，一次模型也不许问，这一句还是答得上来，“英语要带什么书”就说今天问得够多了。页面上要是写着“AI 回答”，这几句不是 AI 说的，怎么标，由他定。
- 过关前问：二十句都没答错，能说它不会答错吗？
- 参考答案：不能，只说明这二十句没错。上线以后，把它自己答的那些问句也留一份，隔几天翻一翻。

**第 5 步**
- 先讲：一页就够。写给三个月以后的自己，那时候已经忘了为什么这么选。
- `budget.md` 五样，由他写：选了哪种；从多少省到多少；放弃了什么；谁会先发现；什么时候重新选。最下面写查价格的日期，和三个猜的数。
- 必讲：“什么时候重新选”要写成看得出来的事。“人多了再说”看不出来，“要开第二台机器的那天”“一个月问模型超过 15 美元”看得出来。
- 看他写的：数字和 `bill.ts` 打出来的一样吗？放弃的那一栏，是不是把第 3 步里的人写进去了？
- 过关前问：要是有人问，为什么不选最省的那种，你怎么说？
- 参考答案：最省的那种，剩 9.85，每一样都放弃了：夜里打不开，备份自己管，也没人回答问题。预算只要求一半，多省的那些，没有人要。

### 跳过小题的答案（只给 AI 看）

1. 机器、地址、硬盘、数据库、负载均衡和它的地址、域名解析，都照付。只有问模型是零。
2. 从最贵的那一行看起，先问它现在在替谁做事。
3. 有“英语”两个字，问的可能是带什么书。要整句都看懂，问的只是位子，才能自己答。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`bill.ts` 里的账：

```ts
const bill = {
  应用的机器: 0.0104 * hours,
  机器的公网地址: 0.005 * hours,
  机器的硬盘: 0.08 * 8,
  替你养的数据库: 0.016 * hours + 0.115 * 20,
  负载均衡: 0.0225 * hours,
  负载均衡的两个公网地址: 0.005 * 2 * hours,
  域名解析: 0.5,
  问模型: (asks * readPerAsk * 0.1 + asks * writePerAsk * 0.5) / 1_000_000,
};
```

`bill.ts` 最后面：

```ts
type Way = { what: string; saves: number };
const ways: Way[] = [
  { what: '不要负载均衡', saves: bill.负载均衡 + bill.负载均衡的两个公网地址 },
  { what: '数据库搬回自己的机器', saves: bill.替你养的数据库 },
  { what: '夜里关八个小时', saves: bill.应用的机器 / 3 },
  { what: '不要助手', saves: bill.问模型 },
];

// 每一样可以要，可以不要。从什么都不动开始，一样一样加进来。
let plans: Way[][] = [[]];
for (const way of ways) plans = [...plans, ...plans.map((plan) => [...plan, way])];

const half = total / 2;
console.log('\n一半是 ' + half.toFixed(2) + '，办得到的：');
for (const plan of plans) {
  const left = total - plan.reduce((sum, way) => sum + way.saves, 0);
  if (left <= half) console.log(left.toFixed(2).padStart(6), plan.map((way) => way.what).join(' + '));
}
```

打出来的：

```text
 16.43 负载均衡
 13.98 替你养的数据库
  7.59 应用的机器
  7.30 负载均衡的两个公网地址
  3.65 机器的公网地址
  1.80 问模型
  0.64 机器的硬盘
  0.50 域名解析
 51.89 合计

一半是 25.94，办得到的：
 14.18 不要负载均衡 + 数据库搬回自己的机器
 25.63 不要负载均衡 + 夜里关八个小时
 11.65 不要负载均衡 + 数据库搬回自己的机器 + 夜里关八个小时
 12.38 不要负载均衡 + 数据库搬回自己的机器 + 不要助手
 23.83 不要负载均衡 + 夜里关八个小时 + 不要助手
  9.85 不要负载均衡 + 数据库搬回自己的机器 + 夜里关八个小时 + 不要助手
```

`quick.ts`：

```ts
export type Row = { name: string; time: string; left: number };

const endings = ['还有位子吗', '还有位子没有', '还有几个位子', '还剩几个位子', '满了吗'];

// 只看位子就答得了的，交出那几门课；答不了的，交出 null，去问模型。
export function quick(question: string, courses: Row[]): Row[] | null {
  let rest = question.replace(/[\s，。？！,.?!]/g, '');
  const ending = endings.find((words) => rest.endsWith(words));
  if (!ending) return null;
  rest = rest.slice(0, -ending.length);

  const day = rest.match(/^周[一二三四五六日]/)?.[0] ?? '';
  rest = rest.slice(day.length).replace(/^的/, '');
  const name = courses.find((c) => rest.startsWith(c.name))?.name ?? '';
  rest = rest.slice(name.length).replace(/^课/, '');
  if (rest !== '') return null; // 还剩下没看懂的字，不敢答

  const rows = courses.filter((c) => c.time.startsWith(day) && (name === '' || c.name === name));
  return rows.length > 0 ? rows : null;
}
```

改完以后，`node try.ts` 打出来的是 `{ '答对': 8, '答错': 0, '交给模型': 12 }`。

### 常见错误（只给 AI 看）

- 合计是 44.59：漏了负载均衡的两个公网地址。
- 问模型那一行大得吓人：忘了除以一百万。
- 办得到的有十六种：比大小的时候拿的是省下的钱，应该拿剩下的。
- 夜里关门，连地址和硬盘的钱也一起减了：关着的时候，这两样照收。
- `try.ts` 说 `fetch failed`：`desk.ts` 没有开着，或者换过端口。开在 3005 的，写成 `PORT=3005 node try.ts`。
- 答错 0 句，答对也是 0 句：全交给模型了。那五六种最常见的问法，还是要自己答。
- 为了多答几句，加了一条又一条规矩：每加一条，把二十句重跑一遍。多答对一句，换来一句答错，不划算。

### 讲清楚

1. 用一分钟说：这个网站一个月花多少，预算少一半，你选了哪种，放弃了什么？
2. 英文试一句：Your budget was cut in half. What did you give up, and who will notice first?

答案要点（只给 AI 看）：

1. 有总数，有最贵的那一行。说得出为什么一定要动负载均衡，再说自己选的那一种，放弃的东西和先发现的人，最后说什么时候会改主意。选的和我们不一样也对。
2. I dropped the load balancer, because we only have one machine, and moved the database back onto it. We went from about 52 dollars a month to about 14. Backups are my job now, so I'll be the first to notice if something breaks at night. I'd choose again on the day we need a second machine.

### 下一个主题

钱少了一半，网站还开着。接下来换一头：人多十倍，先撑不住的是哪里？
