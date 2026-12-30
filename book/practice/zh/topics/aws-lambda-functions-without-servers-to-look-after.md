---
name: Lambda：不用管服务器的函数
line: 有人敲门它才醒，办完事又睡了。
need: 做过“IAM：谁能做什么”，有练习身份；会一点 JavaScript
time: 约 50 分钟
out: 一个能查座位的函数，和一份它跟租服务器的对比
where: aws-practice
paid: aws
checked: 2026-12-29
---
## 讲解

家长报完名，手机上弹出一条：“小满，周六上午的编程，记得带充电器。”

发这一条，程序大概干了五分之一秒的活。可是为了这五分之一秒，学校得有一台机器整夜开着，等下一个报名的人。凌晨三点没人报名，它开着；放寒假了，它也开着，还隔三差五提醒你打补丁。

能不能只请那五分之一秒？

### 有人来，才起床

Lambda 就是这么个地方。你交给它一个函数，它收着。报名的请求来了，它把函数叫醒，办完，让它接着睡。机器归 AWS，你看不见，也不用管。

函数要按它的规矩留一个门，叫 handler。叫醒的时候，Lambda 从这道门递进来一张条子，叫 `event`，上面写着这次是什么事。

既然只是一个函数，那张条子我们自己也能写。不用上云，在自己电脑上就能先叫醒它两回：

```js
let sent = 0;

export async function handler(event) {
  const { name, slot } = JSON.parse(event.body);
  sent += 1;
  return {
    statusCode: 200,
    body: `${name}，${slot}见。今天第 ${sent} 条。`,
  };
}

// 假装自己是 Lambda，递两张条子进去
const ask = (name, slot) => ({ body: JSON.stringify({ name, slot }) });
console.log((await handler(ask("小满", "周六上午的编程"))).body);
console.log((await handler(ask("阿乐", "周日上午的英语"))).body);
```

打印出来：

```text
小满，周六上午的编程见。今天第 1 条。
阿乐，周日上午的英语见。今天第 2 条。
```

注释下面那三行是临时工，只在本地用，不跟着上云。真正递条子的是 Lambda，所以代码里找不到端口，也没有哪一行在“等请求”。

`event` 长什么样，看是谁叫的。网址叫的，里面有地址和正文；上传文件叫的，里面是文件名。写之前先看一张真的条子，比猜快。

### 第一次起床，慢一点

函数睡的地方，叫执行环境（execution environment），一间小屋，里面有 Node.js 和你的代码。第一次叫，或者刚部署了新代码，屋子还没有，要先盖：把代码搬进去，把 handler 外面的那些行跑一遍。这段等待叫**冷启动**。

办完事，屋子不马上拆，留一会儿。下一个请求来得快，直接进屋办事，就没有这一段了。

是冷是热，看日志。每跑一次，末尾有一行 `REPORT`，样子像这样，数字是编的：

```text
REPORT RequestId: 7c1e… Duration: 38.20 ms Billed Duration: 291 ms Memory Size: 128 MB Max Memory Used: 70 MB Init Duration: 252.40 ms
```

有 `Init Duration`，就是新盖的屋子，后面是盖它花的时间；热的那几次，根本没有这一项。再看 `Billed Duration`，比 `Duration` 多出一大截：盖屋子的时间，也在账上。

### 屋子里别记账

上面那个 `sent`，在自己电脑上数得好好的。上了云，周六早上九点开放报名，一下子来了很多人。一间屋子一次只接待一个请求，忙不过来，Lambda 就多盖几间：

| 谁来了 | 进了哪间 | 手机上写着 |
|---|---|---|
| 小满 | 甲屋，新盖的 | 今天第 1 条 |
| 阿乐，同一秒 | 乙屋，也是新盖的 | 今天第 1 条 |
| 小鱼，过了一会儿 | 甲屋，还在 | 今天第 2 条 |
| 丁丁，睡过了午觉 | 丙屋，前两间拆了 | 今天第 1 条 |

四个人，三个都不对。没有一行代码写错，是每间屋子各有一个 `sent`，拆屋子的时候一起拆掉，而且不通知你。

记错条数，顶多闹个笑话。要是记在那里的是“还剩几个位子”，周六教室里就要加凳子了。凡是下一次还要用的，放到屋子外面去，例如数据库。留在屋里的，只放丢了也能重来的东西，像一个连好的数据库连接。

### 什么时候请它，什么时候租机器

按次数和时长收钱，没人来就不收，这笔账要算过才知道划不划算。2026-12-29 查到的 `us-east-1` 标价：一百万次请求 0.20 美元；每 GB-秒约 0.0000167 美元，就是占着 1 GB 内存跑一秒。每个月有一百万次、40 万 GB-秒不收。数字会变，看[官方价格页](https://aws.amazon.com/lambda/pricing/)。

发提醒：一个月三千条，每条 0.2 秒，占 0.125 GB。乘起来 75 GB-秒，离四十万远着呢，这一项不用付钱。

换一个忙的：每秒二十个请求，日夜不停，每个 0.2 秒，占 0.5 GB。一个月约 518 万 GB-秒，再加五千多万次请求，减掉免费的，大约 90 美元。同样的活，一台每月十几美元的小机器说不定就扛下来了。

钱以外，还有两件事它不擅长。一是久：默认跑 3 秒就被叫停，最多能调到 30 分钟（[官方写的上限](https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html)，同一天查的），四小时的录像转码别找它。二是一直连着：直播上课，画面要一直推，没有哪一刻算“办完了”。

| 这件活 | 请谁 | 因为 |
|---|---|---|
| 报名后发一条提醒 | 函数 | 来得零散，很快就完 |
| 有人上传名单，查一遍格式 | 函数 | 一天没几次 |
| 直播上课 | 服务器 | 一直连着 |
| 一整天都很忙的查询 | 先算账 | 按次收，积少成多 |

### 几种不对劲

| 你看到 | 多半是 |
|---|---|
| 改了代码，结果一点没变 | 没按 Deploy，跑的还是昨天那份 |
| 刚好 3 秒就断了 | 到了默认的时间，看它在等谁，别急着加长 |
| 本地好好的，上了云说没有权限 | 云上它用的是自己那个角色，不是你 |
| 里面测是好的，从网址打开就报错 | 先看回的东西：`body` 要的是文字，对象得先用 `JSON.stringify` 变过去 |

有了函数，后面很多服务都会来叫它：文件到了叫一声，队列里有活叫一声，到了早上六点也叫一声。条子不一样，门还是那道门。

## 主题 · Lambda：不用管服务器的函数

### 开始前问

1. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
2. 看得懂 `async` 函数和 `JSON.stringify` 吗？
3. 租过 EC2 的机器吗？没有也能做，只是第 5 步的对比要多讲两句。

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账户：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 2 步运行函数起。按次数和运行的时间收，没人用就不收。2026-12-27 查到的官方说法，每月有一百万次请求和 40 万 GB-秒不收钱，整个账户合着算，照步骤做只用几十次。日志另外按量收，几十行可以不计。
- **做到一半要走：** 网址还开着的，先照第 4 步的“关掉”做完。再照表删函数、日志和角色，建了几样删几样，最后收回权限。函数从没运行过，就没有日志。
- **第二天查：** 账单里 Lambda 和 CloudWatch 那几行还涨不涨；表上的函数和日志组，是不是真的没了。
- **会花钱的情况是网址公开以后被人不停地调。** 所以第 4 步公开的时间很短，看完当场关掉。
- 价格会变，各地区也不一样。建函数之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，就在自己电脑上做第 1 步，再做第 5 步，这两步不用账户。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- **第 4 步会做出一个全世界都能调的网址。** 开之前先讲明白，函数里只放假的座位数据。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号遮掉。

### 记下这次建的

**先起一个批号**：日期加三个随便的小写字母，例如 `1227kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 开头 | 函数用的角色 | `practice-lambda-批号` | 角色页面上的 ARN |
| 开头 | 两份权限 | `AWSLambda_FullAccess`、`practice-lambda-logs-批号` | 没有编号，记名字 |
| 2 | 函数 | `practice-seats-批号` | 函数页面上的 ARN |
| 2 | 日志组，第一次运行时自动建 | `/aws/lambda/practice-seats-批号` | 名字写全 |
| 4 | 函数网址，还有允许所有人的两条权限 | 切换前的声明、实际新增的 Statement ID | 网址写全；关掉以后写“已关” |

- **建之前，先按全名查。** 查不通就停，先查明原因。撞名了，先按旧表收尾，另起一张表，换批号从第一样重新查。再撞再换，文件夹和临时权限也跟着换。
- **一建成就填一行。** 下手前记时间和全名，拿到编号马上补上。断线、该有编号却没拿到，都记“待查”。请管理员核对账户、地区、创建人和操作记录。仅凭同名或列表暂时为空，不能认领、重建或删除。
- **清理只认表上的编号。** 先分清原有、这次建的和待查的。只动这次建的，没做的跳过。待查的当天找管理员核实，别忘了它可能还在计费。
- **权限只收这次加的。** 按账户、实际用户名和 UserId 核对原权限，只撤这次新增且没被改过的。分两天做，回来先重新核对，只补清理还缺的那几条。
- 账户编号和 ARN 自己留着，贴给 AI 前，把里面的 12 位编号遮掉。

### 起始代码

文件放在 CloudShell 里的 `aws-practice`，不在自己电脑上。用练习身份登录，地区选 `us-east-1`，打开 CloudShell。没有这个文件夹的，先运行：

```bash
mkdir aws-practice &&
cd aws-practice
```

然后建一个只给这次用的文件夹，第一行换成自己的批号。说已经存在，就换一个批号：

```bash
RUN=1227kqx &&
mkdir ~/aws-practice/lambda-$RUN &&
cd ~/aws-practice/lambda-$RUN
```

成功了，再整段贴这两个文件：

```bash
cat > index.mjs <<'EOF'
const headers = { "Content-Type": "application/json; charset=utf-8" };
const seats = { 周六上午: 3, 周日下午: 0 };
let count = 0;

function reply(statusCode, data) {
  return { statusCode, headers, body: JSON.stringify(data) };
}

export const handler = async (event) => {
  count += 1;
  const path = event.rawPath ?? "/";
  console.log(JSON.stringify({ path, count }));

  if (path === "/health") return reply(200, { ok: true });
  if (path === "/seats") return reply(200, seats);
  return reply(404, { error: "没有这个地址" });
};
EOF
cat > try.mjs <<'EOF'
import { handler } from "./index.mjs";

for (const rawPath of ["/health", "/seats", "/nothing"]) {
  const answer = await handler({ rawPath });
  console.log(rawPath, answer.statusCode, answer.body);
}
EOF
```

第 2 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账户”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），做两件事。

第一件，给函数建一个角色（role）：先在 IAM → Roles 里搜这次的名字，没有，再 Create role，AWS service 选 Lambda，权限只选 `AWSLambdaBasicExecutionRole`，名字 `practice-lambda-批号`。ARN 马上填表。

第二件，给练习身份临时加两份权限。**加之前，先把练习身份 Permissions 里现有的几条抄进表，附加的（Directly）和内联的（Inline）都抄。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停：可能是上次没收完，也可能别处在用，弄清再开始。

| 临时加的权限 | 为什么要 | 什么时候收回 |
|---|---|---|
| `AWSLambda_FullAccess` | 建、改、运行、删除函数，看它的日志 | 函数和日志都确认删掉以后 |
| 内联权限 `practice-lambda-logs-批号`，内容在下面，最后的 `批号` 换成自己的 | 练完能删掉这个函数的日志 | 同上 |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "logs:DeleteLogGroup",
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-seats-批号*"
    }
  ]
}
```

用 Google、GitHub 账号登录的那种新账户，角色照建，权限不用加，就用自己的身份。建函数时页面会自动配一个角色，建好以后到 Configuration → Permissions 换成 `practice-lambda-批号`，把自动配的那个的名字和 ARN 当场填进表，清理时一起删。没记下来的，就先留着。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 3 步）把报名人数存在函数外面的一个变量里，会出什么事？
2. （第 4 步）函数网址的 Auth type 选 NONE，是什么意思？
3. （第 5 步）什么样的活适合 Lambda，什么样的不适合？

### 学完能做到

- 写一个函数，先在本地用假的请求试，再放上去。
- 从日志里认出冷启动，知道为什么不能把数据记在变量里。
- 说出一个活该用函数，还是该租服务器。

### 不讲

API Gateway、函数连数据库、用容器做函数、定时触发、几个函数串起来。

### 依据

[AWS：建第一个函数](https://docs.aws.amazon.com/lambda/latest/dg/getting-started.html)、[AWS：Node.js 的函数怎么写](https://docs.aws.amazon.com/lambda/latest/dg/nodejs-handler.html)、[AWS：函数醒来和睡去](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html)、[AWS：给函数一个网址](https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html)、[AWS：谁能调这个网址](https://docs.aws.amazon.com/lambda/latest/dg/urls-auth.html)、[AWS：请求和回答的样子](https://docs.aws.amazon.com/lambda/latest/dg/urls-invocation.html)、[AWS：最多跑多久](https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html)、[AWS：Lambda 价格](https://aws.amazon.com/lambda/pricing/)

安全复核（2026-12-28）：[网址和权限](https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html)、[日志](https://docs.aws.amazon.com/lambda/latest/dg/monitoring-cloudwatchlogs.html)。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 不上云，先用假的请求试这个函数 | 三个地址分别是 200、200、404；说得出 `event` 是谁给的 |
| 2 | 把函数放上去，用测试事件运行一次 | 控制台里看到 `周六上午` 还有 3 个 |
| 3 | 部署一次，连着运行三次，再部署一次，看日志里的 `count` | 指得出哪一次有 `Init Duration`，说得出 `count` 为什么会变回 1 |
| 4 | 给它一个网址：先锁着，再公开，然后当场关掉 | 锁着时是 403，公开时看得到座位；关掉以后打不开，那两条允许所有人的权限也没有了 |
| 5 | 拿它和租来的服务器比，选出三个活该用哪种 | 三个都说得出理由，至少一个选了服务器 |
| 6 | 删干净，收回权限 | “清理”里每一样都查过，贴了结果 |

### 清理

第 6 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

- **函数的网址：** 第 4 步哪怕没抄完就断了，也先按下面的“关掉”处理。核实本批 URL 已关，公开以前就有的权限也没有被改动。对不上先找管理员，别接着删函数。
- **函数：** Lambda → 点开它，对上表里的 ARN → 抄好日志组全名 → Actions → Delete。
- **日志：** 没调用过，可能还没产生日志。先用下一条按完整名称查。确属本次新建、没合用而且还在，才 `aws logs delete-log-group --log-group-name 表上的日志组 --region us-east-1`。
- **确认真的删掉了：** 运行 `aws logs describe-log-groups --log-group-name-prefix 表上的日志组 --query "logGroups[].logGroupName" --region us-east-1`，结果里没有这个全名（相似前缀不算）；再运行 `aws lambda list-functions --query "Functions[].FunctionName" --region us-east-1`，里面没有表上那个。报错不算。
- **换个地方再查一遍：** 在管理员窗口打开 Lambda 和 CloudWatch 的 Log groups，右上角的地区先看 `us-east-1`，再看自己平时常用的那个，确认没有建错地方。不认识的记下来，不删。Lambda 是分地区看的。
- **角色：** 在管理员窗口的 IAM → Roles 里，对上表里的 ARN，删掉这次建的那个，还有页面自动配过、你记下来的那个。自动配的那个，删之前先看清没有别的函数在用，再记下它身上类型是“客户管理”的策略；角色删掉以后，打开那份策略，没有别的用户或角色挂着、又是这次建的，也删掉。它们不收钱，可是没人用的权限不该留着。
- **收回权限：** 以上都确认了，从练习身份上移除 `AWSLambda_FullAccess`，删掉内联权限 `practice-lambda-logs-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里再运行一次 `aws lambda list-functions --region us-east-1`，应该是没有权限（`AccessDeniedException`）。这只证明看不了函数。再回到管理员窗口，刷新练习身份的 Permissions，附加的和内联的一条条念，跟开头抄的一样，才算收完。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 Lambda 和 CloudWatch 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：以前的 `server.js` 一直开着门等人。函数反过来，有人来了才被叫起来，办完就停。
- 必讲：handler 是 Lambda 叫醒你的那个入口。`event` 是这次的请求，由 Lambda 递进来，`rawPath` 是请求的地址。
- 只说要求：在这次的文件夹里运行 `node try.mjs`，再找出 `try.mjs` 里哪一行在假装 Lambda。
- 提示：① 先找谁调用了 `handler`。 ② 再看它递进去什么。 ③ 对照 `index.mjs` 里用到了 `event` 的哪一项。
- 过关前问：代码里没有 `listen`，也没有端口，那谁在等请求？
- 参考答案：AWS 在等。你只交出一个函数，所以在本地拿假的 `event` 就能试，不用上云，也不花钱。

**第 2 步**
- 先讲：交上去的是代码，不是一台机器。
- 建之前请他说一次按什么收费、怎么删，他同意才建。再到 Lambda 的 Functions 和 CloudWatch 的 Log groups 里搜 `practice-seats-批号`，两边都没有才建；哪怕只剩日志，也算有。建成了，ARN 马上填表。没有回音，先回 Functions 里搜，不重复建。
- 只说要求：在 Lambda 控制台新建一个函数，名字 `practice-seats-批号`，Runtime 选 Node.js 24，执行角色用现成的 `practice-lambda-批号`。把 `index.mjs` 的内容换进去，部署，再建一个测试事件 `{"rawPath":"/seats"}` 运行。
- 提示：① 按钮现在叫 Create Event Function，旧教程里叫 Create function。 ② 角色在 Permissions 那一块，选 Use another role；有的页面写 Use an existing role。 ③ 改完代码要按 Deploy，不按的话跑的还是旧的。
- 必讲：函数自己也有身份，就是那个角色。它现在只能写日志，别的什么都不能做。
- 过关前问：这个函数以后要读 S3，权限加给谁，练习身份还是角色？
- 参考答案：加给角色。练习身份管的是谁能改这个函数，角色管的是函数跑起来以后能做什么。

**第 3 步**
- 先讲：第一次叫醒它要多花一点时间，叫冷启动（cold start）。
- 只说要求：先改一处代码，例如把 3 改成 4，部署，再把同一个测试连着运行三次。每次记下 `count`，还有日志里 `REPORT` 那一行有没有 `Init Duration`。然后再部署一次，再运行。
- 每次运行之前，请他先猜 `count` 是几。
- 必讲：冷启动以后，AWS 会把这个环境留一会儿，下一次接着用，函数外面的变量也还在。什么时候丢掉，由 AWS 决定。
- 提示：① 日志在运行结果下面，也在 CloudWatch 里，表上那个日志组。 ② `Init Duration` 只在新环境第一次运行时有。 ③ 再部署以后没变回 1，看是不是忘了按 Deploy，或者代码一个字都没改。
- 过关前问：把“还剩几个位子”记在 `seats` 这个变量里，两个人同时来报名，会怎样？
- 参考答案：部署以后连着运行，`count` 通常是 1、2、3，第一次带 `Init Duration`；再部署换了新环境，又是 1。中间隔得久了，也可能从 1 开始，都对。人多的时候，AWS 会同时开几个环境，每个各记各的，数字对不上，丢掉环境时数字也没了。所以要记住的东西，放数据库。

**第 4 步**
- 先讲：现在只有你能运行它。要给网页用，得有一个网址。
- 只说要求：确认本批函数还没有网址，再建一个函数网址（Function URL），把地址填表，Auth type 选 `AWS_IAM`，用浏览器打开它后面加 `/seats` 的地址，看结果。
- 再讲公开的后果。请他先说清公开的是哪几样：`/health` 的一句话、`/seats` 的假座位，别的地址都回“没有这个地址”；代码和日志不公开。再说一遍“我知道谁都能调”，先把当前网址和 Resource-based policy 的原声明完整记好，没有也记下。再把 Auth type 改成 `NONE`，再打开一次。
- 必讲：选 NONE，就是 AWS 不检查来的是谁。控制台会自动加上两条允许所有人的权限，对照原声明，把实际新增的 Statement ID 当场填表。真要这样用，得在函数里自己检查登录，还要想好被人猛调怎么办。
- 提示：① Configuration → Function URL → Create function URL。 ② 改成 NONE 后还是 403，看 Configuration → Permissions 里的 resource-based policy，应该有 `InvokeFunctionUrl` 和 `InvokeFunction` 两条；不齐也先照下面关掉，不重建。
- **关掉，看过了马上做，两样都要：** 就算断线没抄完，先核对本批函数 ARN 和网址，再删这个网址（Function URL → Delete）。删网址可能留下权限。到 Permissions 对照原声明，只删这次新增、仍对得上本函数和公开调用条件的声明。只多一条就只处理那条。分不清就请管理员核操作记录。网址消失、权限回到原样才写“已关”。
- 过关前问：网址很长，别人猜不到，算不算安全？半夜发现被人猛调，最快怎么停？
- 参考答案：不算，网址会出现在浏览器和日志里，迟早漏出去。先按上面的办法关掉这个公开入口，再查调用记录和费用。

**第 5 步**
- 先讲：不用管机器，换来的是别的限制。
- 必讲：2026-12-27 官方写的，函数默认跑 3 秒就停，最多能设到 30 分钟。
- 三个活请他选，先说自己的理由：① 有人上传了照片，做一张小图，一天二十次。 ② 聊天室，要一直连着。 ③ 每天早上六点，算一次昨天的报名数。
- 提示：① 它要不要一直开着？ ② 一次要跑多久？ ③ 没人用的时候，两种各收多少钱？
- 过关前问：请求很多、一整天都不停，还是 Lambda 便宜吗？
- 参考答案：① 和 ③ 用函数，来了才跑，闲着不花钱。② 用一直开着的服务器或容器，它要保持连接，还要记得谁在线。一直很忙的活，按次收可能更贵，要拿真的次数和时长算，不能一句话说死。说得出理由，选得不一样也可以。

**第 6 步**
- 先讲：函数很轻，散落的东西可不少：日志、角色、权限。
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 提示：① 删函数不会带走日志。 ② 角色要在管理员窗口删。 ③ 权限最后收。
- 过关前问：函数闲着不收钱，为什么还要删？
- 参考答案：公开的东西会被人调；日志会占地方；留着的角色和权限，是多出来的门。

### 跳过小题的答案（只给 AI 看）

1. 数字对不上，也会丢。几个环境各记各的，换新环境就从头来。
2. AWS 不检查是谁，知道网址的都能调。
3. 来了才做、很快做完的适合；要一直连着、要跑很久、整天不停的，先算过再说，多半不适合。

### 常见错误（只给 AI 看）

- 改了代码忘了按 Deploy，以为改动没用。
- 返回的 `body` 直接放了对象，没有 `JSON.stringify`。
- 遇到 403，就把 Auth type 改成 NONE。先想清楚谁该调它。

### 讲清楚

1. 冷启动是什么？对用户有什么影响？
2. 英文试一句：When would you not use Lambda?

答案要点（只给 AI 看）：

1. 没有现成的环境时，AWS 要先准备一个，再跑你的代码，那一次会慢一点。平时的请求接着用旧环境，就没有这一段。
2. When the work needs a long-lived connection, runs for a long time, or stays busy all day. Then a container or a server is simpler and may cost less.

### 下一个主题

ECS 和 EKS 各是什么。
