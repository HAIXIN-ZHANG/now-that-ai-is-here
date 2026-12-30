---
name: 负载均衡和自动加减（只讲想法）
line: 人多了自动加。加好的时候，人已经走了。
need: 知道一个后端可以同时开好几份；会用 Node.js 跑一个文件
time: 约 45 分钟，不用账户，不花钱
out: 一张四种开法的对比表，和一段“我们该怎么设”的说明
checked: 2026-12-30
---
## 讲解

渡口有三条船，一位管渡口的大爷，坐在竹椅上。

来一拨人，他抬手一指，那条。再来一拨，指下一条。没有人问为什么，上了船就走。

中间那条开始漏水。船家自己不说，舀着水照样划。大爷也不问，他每隔一会儿喊一声，中间那条要是没应，他记着；第二声还没应，往后就不往那边指了。

那天有一拨人，是在第一声和第二声中间上的船。

### 指路的人

同一个后端开了三份，得有人站在前面，把来的请求分过去，这就是负载均衡，load balancer。外面的人只认得它一个地址，后面有几份、换了哪几份，都不知道。

AWS 上给网页和接口用的那种，叫 Application Load Balancer，常写 ALB。平常它一份一份轮着分。

它也会喊话，叫 health check，健康检查：隔一会儿去敲每一份的一个网址，连着几次不对，就不往那儿分，好了再分回来。

存成 `ferry.mjs`，用 `node ferry.mjs` 跑一下。第五拨来的时候，小船刚开始漏：

```js
const boats = ['大船', '小船', '新船'].map((name) => ({ name, dry: true, silent: 0 }));
let turn = 0;
const trips = [];

for (let group = 1; group <= 9; group += 1) {
  if (group === 5) boats[1].dry = false;
  for (const boat of boats) boat.silent = boat.dry ? 0 : boat.silent + 1;
  const fit = boats.filter((boat) => boat.silent < 2);
  const boat = fit[turn % fit.length];
  turn += 1;
  trips.push(`${group} ${boat.name}${boat.dry ? '' : '（漏）'}`);
}
console.log(trips.join('，'));
```

打印出来：

```text
1 大船，2 小船，3 新船，4 大船，5 小船（漏），6 新船，7 大船，8 新船，9 大船
```

第五拨人湿了鞋。要两声不应才算坏，这两声中间，还是有人上船。喊得勤，数得少，发现得快；可是有一声没听清就把好船撤了，也不行。所以坏一份，不会一个人都碰不到，只是碰到的人少。

有个地方容易想反：三条全都不应的时候，ALB 不是一个也不放，是照样往三条上分。它想的是，三条一起坏，多半是我喊话的办法错了。

### 敲哪一扇门

敲的那个网址，要回答的只是“我这一份行不行”。有人把它写得很周到，顺便去查一下数据库。结果数据库慢了几秒，几份一起不应，本来还能看的页面，也跟着乱了。

### 加船，和加船要的时间

人多加几份，人少减几份，叫 auto scaling。常用的一种像空调：你说一个数，例如“每一份忙到六成”，高了它加，低了它减。另外还要给两个边，最少几份，最多几份。最多那个数，拦的是账单。

它看的是刚刚过去的那几分钟，所以永远晚一步。新的一份要开机，要热一热，才接得了人。一下子涌来的，等它加好，人已经走了一半。

知道几点会来的，例如周六九点开始抢位子，不要等它发现，八点五十就先把“最少”调上去。减的时候慢一点，免得人又回来。

### 加了也没用的时候

每一份后面，站着的是同一个数据库。后端从两份加到二十份，去敲数据库的手就多了十倍。它本来就忙不过来，这下倒了。

所以加之前先看，慢在哪。慢在自己算东西，加份数有用。慢在等别人，加的只是一起等的人。

还有，哪一份都可能随时被撤走。登录记在自己内存里、文件存在自己盘上的，换一份就不认识了。要放在外面，大家都拿得到的地方。

Lambda 不用你设份数，来一个开一份，可它也有边：一个账户一个地区，默认同时最多一千份。后面站着的，一样是那个数据库。

傍晚收船。大爷把椅子搬进屋，又出来看了看水。明天有集。

## 主题 · 负载均衡和自动加减（只讲想法）

### 开始前问

1. 你做过的后端，同时开着几份？说不准也没关系。
2. 见过“一到某个钟头就很慢”的系统吗？当时怎么处理的？
3. 是要面试，还是工作里碰到了？想多练哪一边？

### 起始代码

不用登录 AWS，**也不带对方开任何东西：负载均衡一建好就按小时收钱，没有人来也收。** 2026-12-30 查到的 `us-east-1` 标价，ALB 每小时 0.0225 美元，按一个月 730 小时算，约 16.4 美元，流量和后面的机器另算。

在自己电脑上找个空文件夹，新建 `scale.mjs`。它是一个编出来的上午：平时每分钟四十个请求，第五分钟开始抢位子，涨到四百，十分钟以后回落。每一份一分钟做得完五十个。真的系统没有这么整齐，它只用来比较几种设法：

```js
const plans = {
  一直两份: { min: 2, max: 2 },
};

const busyAt = 0.6; // 想让每一份忙到六成
const startsIn = 3; // 新的一份要三分钟才接得了人
const calmFor = 5; // 连着闲五分钟才减
const comes = (minute) => (minute >= 5 && minute < 15 ? 400 : 40);

function run({ min, max, early }) {
  const least = (minute) => (early && minute >= early.from && minute < 15 ? early.min : min);
  let ready = min;
  let starting = [];
  let waiting = 0;
  let calm = 0;
  let [longest, slowMinutes, paid] = [0, 0, 0];

  for (let minute = 0; minute < 30; minute += 1) {
    ready += starting.filter((at) => at === minute).length;
    starting = starting.filter((at) => at > minute);
    const work = waiting + comes(minute);
    const room = ready * 50;
    waiting = Math.max(0, work - room);
    longest = Math.max(longest, waiting);
    if (waiting > 0) slowMinutes += 1;
    paid += ready + starting.length;

    const have = ready + starting.length;
    const wanted = Math.ceil((ready * Math.min(1, work / room)) / busyAt);
    const next = Math.min(max, Math.max(least(minute + 1), wanted));
    calm = next < have ? calm + 1 : 0;
    if (next > have) starting.push(...Array(next - have).fill(minute + startsIn));
    if (calm >= calmFor) {
      ready = Math.max(next, 1);
      calm = 0;
    }
  }
  return { 最多排着: longest, 有人排队的分钟: slowMinutes, 一共开了几份分钟: paid };
}

console.table(Object.fromEntries(Object.entries(plans).map(([name, plan]) => [name, run(plan)])));
```

运行：`node scale.mjs`。

### 跳过小题

1. （第 1 步）健康检查每 30 秒一次，连着两次不对才算坏。一份突然坏了，要多久才没有人再被分过去？
2. （第 2 步）自动加减，为什么总是晚一步？
3. （第 3 步）页面慢，是因为数据库慢。后端从两份加到十份，会怎样？

### 学完能做到

- 说得出负载均衡和健康检查各做什么，坏一份的时候谁会碰到。
- 比较固定几份、自动加减、提前加，说得出各花多少、谁要排队。
- 看得出什么时候加份数没有用。

### 不讲

怎么建 ALB、证书和域名、Kubernetes 里怎么加减、几个地区之间怎么分、压测工具怎么用。

### 依据

[AWS：Application Load Balancer 是什么](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html)、[AWS：健康检查](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html)、[AWS：像空调那样加减](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html)、[AWS：ECS 的份数怎么加减](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-auto-scaling.html)、[AWS：Lambda 同时最多几份](https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html)、[AWS：ALB 价格](https://aws.amazon.com/elasticloadbalancing/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 画一张图：外面的人、负载均衡、三份后端、一个数据库；标出坏一份会怎样 | 图上每个箭头说得出谁找谁；算得出坏了以后，大约多久还有人被分过去 |
| 2 | 在 `plans` 里再加三种：一直八份、自动二到十份、自动再加上第一分钟就提前到八份；跑出来比 | 四行都有；说得出每一种谁在排队、多花了什么 |
| 3 | 看一份编的数，判断该不该加份数 | 说得出慢在哪，加了会更糟在哪里 |
| 4 | 给周末学校写一段建议，答一条审查意见 | 有最少、最多、提前几点；写明先花多少钱，还没试过的是什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 只说要求：画出来，再说清一份坏了，从坏的那一刻到没有人再被分过去，中间发生什么。用每 30 秒查一次、连着两次不对来算。
- 提示：① 刚查完就坏了，最长要等多久？ ② 等回答也要时间。 ③ 三份里坏一份，这段时间大约几个人里有一个碰到？
- 过关前问：健康检查的网址里，要不要顺便查一下数据库？
- 参考答案：最长大约一分钟，再加等它不回话的那几秒。这段时间大约三个里有一个。不要查数据库，它一慢，三份一起算坏，等于自己把门关了。ALB 遇到全坏的，会照样往每一份分。

**第 2 步**
- 先跑只有两份的，请他猜排到最多有几个，再看。
- 只说要求：加三种，写法是 `{ min, max }`，提前的写 `early: { from: 1, min: 8 }`。
- 对照用的数：一直两份，最多排 3000，到第三十分钟还没排完；一直八份，不排队，开了 240 份分钟；自动二到十份和提前加的两行，请他念自己跑出来的，和“做完的样子”里的表比。
- 提示：① 自动那种，第几分钟才多出第一份？ ② 忙到十成就到头了，它看不出到底多了多少倍，只能一轮一轮加。 ③ 一直八份，平时有几份是闲的？
- 过关前问：把 `startsIn` 从 3 改成 1，哪一行变得最多？
- 参考答案：自动的那行。它缺的就是这几分钟。所以开得快，和提前开，比调那个六成更有用。

**第 3 步**
- 给他这几个数，说明是编的：后端每一份的 CPU 只用了 12%；数据库的 CPU 是 96%；一个请求平均 2.4 秒，里面 2.2 秒在等数据库；现在两份后端，每份最多拿 20 个数据库连接，数据库一共给 60 个。
- 只问：主管说先加到十份，你怎么答？
- 提示：① 后端忙吗？ ② 十份，最多会要多少个连接？ ③ 哪一句查询最慢，看过没有？
- 过关前问：这时候那个“忙到六成”的规矩，会自己加吗？
- 参考答案：不会，后端只有 12%，它看着很闲，说不定还想减。加到十份，最多要两百个连接，数据库只给六十个，会开始报错。先看最慢的那几句，加索引，少查几次，能先放一会儿的先放着。

**第 4 步**
- 情景：周末学校每周六九点开始报名，平时没什么人，抢位子大约一刻钟。两位开发，后端放在容器里，一个 Postgres。
- 只说要求：一段话，写给主管看：最少几份，最多几份，几点提前加，几点减回来；一个月先要花多少；数据库那边要先确认什么；还没试过什么。
- 审查意见：“直接一直开十份，省得想。”请他回。
- 提示：① 一周里忙一刻钟，闲多久？ ② 负载均衡本身一个月约 16.4 美元，和份数无关。 ③ 十份要多少个数据库连接？
- 过关前问：这些数，怎么知道是对的？
- 参考答案：平时两份，坏一份还有一份；周六八点五十加到八份，九点半减回来；最多十份，拦账单，也拦数据库。一直开十份能用，只是一周一百六十八个钟头，忙的不到一个，剩下的时间有八份闲着，照样收钱，数据库的连接也一直占着。数都是估的，要先在练习环境里照着周六的样子压一遍，看见了再定。

### 跳过小题的答案（只给 AI 看）

1. 最长大约一分钟，再加等它不回话的时间。
2. 它看的是刚过去的几分钟，新的一份还要时间开好。
3. 更多的人一起等数据库，还可能把连接占满，开始报错。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。第 2 步的 `plans`：

```js not-run
const plans = {
  一直两份: { min: 2, max: 2 },
  一直八份: { min: 8, max: 8 },
  自动二到十份: { min: 2, max: 10 },
  提前到八份: { min: 2, max: 10, early: { from: 1, min: 8 } },
};
```

跑出来：

| 开法 | 最多排着 | 有人排队的分钟 | 一共开了几份分钟 |
|---|---|---|---|
| 一直两份 | 3000 | 25 | 60 |
| 一直八份 | 0 | 0 | 240 |
| 自动二到十份 | 1650 | 13 | 169 |
| 提前到八份 | 0 | 0 | 202 |

把 `startsIn` 改成 1，自动那一行变成 550、8、163，另外三行不变。

### 常见错误（只给 AI 看）

- 只开一份，前面放一个负载均衡，以为这样就不会停。
- 没有设最多几份。有人乱刷，账单跟着涨。
- 登录记在内存里，下一次被分到另一份，又要登录。
- 说“自动加减，所以不怕人多”。它怕突然，也怕后面的数据库。
- 减得太急，刚减完人又来了。

### 讲清楚

1. 主管问：都有自动加减了，周六为什么还要提前加？你怎么答？
2. 英文试一句：When does adding more servers not help?

答案要点（只给 AI 看）：

1. 它要先看见人多，再开新的，新的还要几分钟才接得了人。抢位子一共才一刻钟，前几分钟正是最挤的。我们知道是九点，就八点五十先开好。
2. When the servers are mostly waiting for something they share, such as the database. More servers just open more connections and make it slower. I'd find the slow query first.

### 下一个主题

想自己把几份容器跑起来，去做“用容器跑后端”。想先看清楚慢在哪，去做“合起来做：人多十倍”。
