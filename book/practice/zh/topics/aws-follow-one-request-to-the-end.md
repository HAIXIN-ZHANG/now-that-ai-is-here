---
name: 跟着一个请求走到底
line: 每一段都说自己没问题。那封信，还是没有到。
need: 做过“队列：慢的放后面，失败的留下来”，看得懂 JavaScript 函数；只在本机做的，不用账户
time: 约 60 分钟
out: 一个从门口带到底的号，和一条拿号就查得到的路
where: aws-practice
paid: aws
checked: 2026-12-30
---
## 讲解

山上有个洞，溪水流到那里，打个转，不见了。

山下有三处泉水，清的，一样凉。村里的人说，北边那处就是山上下来的。磨坊的人说不是。争了很多年，谁也没有错，水又不会说话。

有一年来了两个人，背着一只小桶。他们在洞口蹲下，把一桶红的倒了进去，然后下山，坐着等。

### 每一段都有记录

一次报名，走过的地方不止一处。门口收下，放进队列，寄信的拿走，交给外面那家去寄。每一处都写了日志，写得还不少。

有人来说，我报了名，信没有到。

门口的日志说，收到一个报名，放进队列了。寄信的日志说，收到一封，寄出；收到一封，没寄成；收到一封，寄出。那一分钟里有六个人。没寄成的那封，是不是他的？

看不出来。每一处都给自己手上的事编了一个号，各编各的。记录都在，接不起来。

### 倒进去一桶红的

办法只有一个：在最前面给这一次编一个号，一路带着走，每一处写日志都写上它。这个号常叫 request id，也有叫 correlation id 的。

- **在哪儿编。** 在自己家最外面的那道门。前面有 API Gateway 的，它已经给每个请求编好了，拿来用就行。外面的人自己带来的号，不要直接拿来当，他写什么都行。
- **怎么带。** 叫别的服务，写在请求头里。放进队列，写进那条消息里。最容易断的就是这里：过了队列，前面的那一次早就结束了，没有带上的，就再也不知道了。
- **写在哪里。** 每一行日志里都有，而且永远叫同一个名字。这边叫 `requestId`，那边叫 `req_id`，又接不上了。

三个人各守一处，各记各的本子。存成 `spring.mjs`，用 `node spring.mjs` 跑一下：

```js
const notebooks = {
  北泉: [['10:40', '红'], ['11:05', '蓝']],
  桥下: [['09:20', '蓝'], ['09:50', '红']],
  磨坊: [['12:30', '红']],
};

function follow(colour) {
  const seen = Object.entries(notebooks)
    .flatMap(([place, lines]) => lines.map(([time, what]) => ({ time, place, what })))
    .filter((line) => line.what === colour)
    .sort((a, b) => a.time.localeCompare(b.time));
  return seen.map(({ time, place }) => `${time} ${place}`).join(' → ');
}

console.log('红：' + follow('红'));
console.log('蓝：' + follow('蓝'));
```

打印出来：

```text
红：09:50 桥下 → 10:40 北泉 → 12:30 磨坊
蓝：09:20 桥下 → 11:05 北泉
```

红的走到了磨坊。蓝的过了北泉，就没有了。不用猜是谁的错，先知道断在哪两处中间。

### 一行一件事，写成 JSON

给人读的日志，喜欢写成一句话。要拿来查的，写成 JSON，一格一格的，机器才能只挑一个号出来。

一行里四样就够开头：哪一次，走到哪一步，成没成，没成是为什么。

不写的也要想好。名字、邮箱、密码、那张登录的卡，都不进日志。日志的权限往往比数据库松，留得又久。要知道是谁，写报名的号，再去有权限的地方查。

### 到了 AWS 上

函数里 `console.log` 出来的，会进 CloudWatch 的日志，一个函数一组。平时一组一组地翻。Logs Insights 可以一次查好几组，写一句“只要这个号的，按时间排”，断在哪儿就出来了。它按翻过多少日志收钱，所以时间选得窄一点。

还有一样叫 X-Ray，它不用你一行一行去写，自己画出这次走过哪几处、每处花了多久，适合找“慢在哪”。它给每次请求的号叫 trace id，也能跟着消息过队列。平常只抽一部分来记，所以要查某一个人的某一次，还是得靠自己写的那个号。

现在也有一套不分哪一家云的做法，叫 OpenTelemetry，想的是同一件事。

### 把号给他

号编好了，别只留在自己这里。页面上，信里，出错的那句话后面，都可以写一个小小的“查询号”。下次有人来说信没到，第一句就不用问“大概几点”。

傍晚的时候，磨坊的水红了。磨坊的人看了很久，说，这个颜色，洗得掉吗。

## 主题 · 跟着一个请求走到底

### 开始前问

1. 做过“队列：慢的放后面，失败的留下来”吗？出了问题，你平时怎么看日志？
2. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
3. 这次想花钱做完整的，还是只在自己电脑上做？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 4 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账户：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 1 到 3 步不收，都在本机。第 4 步起，函数按次数和时间收，队列按请求次数收，Logs Insights 按翻过多少日志收。2026-12-30 查到的 `us-east-1` 标价：函数每一百万次 0.20 美元，另算运行时间；队列每月头一百万次请求不收，往后每一百万次 0.40 美元；Logs Insights 每翻 1 GB，0.005 美元。这次的日志只有几十行，不含税。
- **接到函数上以后，没有消息也在花次数。** Lambda 会一直去问队列有没有新的，忘了关，它会一直问下去。
- **做到一半要走：** 先删接线，它就不问了；再照表删两个函数、队列、日志和角色，最后收回权限。
- **第二天查：** 账单里 Lambda、Simple Queue Service 和 CloudWatch 那几行还涨不涨；表上的几样是不是真的没了。
- 价格会变，各地区也不一样。开始之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，做第 1、2、3、5 步，两个函数在自己电脑上跑，日志写进两个文件，不用账户。第 4 步看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 地址都是编的，`example` 结尾，没有真的信寄出去。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号遮掉。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **报上了，信没收到**
> 阿雅说昨天下午报了名，页面上写着“收到了，信稍后寄到”，到今天没有信。门口的同事查了，说放进队列了。寄信的同事查了，说那一分钟有两封没寄成，不知道哪封是她的。
> 验收：以后每个人的页面上有一个查询号，拿这个号，一分钟里答得出走到哪一步、断在哪、为什么。日志里不出现名字和邮箱。

### 记下这次建的

第 4 步之前再填。**先起一个批号**：日期加三个随便的小写字母，例如 `1230kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 4 | 两个角色，一个函数一个 | `practice-trace-批号-door`、`practice-trace-批号-mailer` | 角色的 ARN |
| 4 | 内联权限 | `practice-trace-批号` | 没有编号，记名字 |
| 4 | 队列 | `practice-trace-批号` | 队列的网址 |
| 4 | 两个函数 | 和两个角色同名 | `FunctionArn` 那一串 |
| 4 | 接线，队列到寄信的 | 没有名字 | `UUID` 那一串 |
| 4 | 两个日志组，第一次叫醒时自动建 | `/aws/lambda/` 后面跟函数名 | 名字写全 |

- **建之前，先按全名查。** 查不通就停，先查明原因。撞名了，先按旧表收尾，另起一张表，换批号从第一样重新查。再撞再换，临时权限也跟着换。
- **一建成就填一行。** 下手前记时间和全名，拿到编号马上补上。断线、该有编号却没拿到，都记“待查”。请管理员核对账户、地区、创建人和操作记录。仅凭同名或列表暂时为空，不能认领、重建或删除。
- **清理只认表上的编号。** 先分清原有、这次建的和待查的。只动这次建的，没做的跳过。待查的当天找管理员核实，别忘了它可能还在计费。
- **权限只收这次加的。** 按账户、实际用户名和 UserId 核对原权限，只撤这次新增且没被改过的。分两天做，回来先重新核对，只补清理还缺的那几条。
- 账户编号和 ARN 自己留着，贴给 AI 前，把里面的 12 位编号遮掉。

### 起始代码

花钱做的，用练习身份登录，地区选 `us-east-1`，打开 CloudShell，文件都放在那里面。不花钱的，在自己电脑上做，先敲 `node -v`，要 22.18 以上。两边都是先建一个只给这次用的文件夹，第一行换成自己的批号，说已经存在，就换一个：

```bash
RUN=1230kqx &&
mkdir -p ~/aws-practice &&
mkdir ~/aws-practice/trace-$RUN &&
cd ~/aws-practice/trace-$RUN
```

成功了，再新建五个文件。`door.mjs` 是门口，`mailer.mjs` 是寄信的，**先不要改，也不要告诉对方哪里有毛病**：

```js
import { randomUUID } from "node:crypto";
import { put } from "./queue.mjs";

export async function handler(event) {
  const id = randomUUID().slice(0, 8);
  const { student, email } = JSON.parse(event.body);
  console.log(`[${id}] 收到一个报名`);
  await put({ student, email });
  console.log(`[${id}] 放进队列了`);
  return { statusCode: 202, body: JSON.stringify({ message: "收到了，信稍后寄到" }) };
}
```

```js
import { randomUUID } from "node:crypto";
import { deliver } from "./post.mjs";

export async function handler(event) {
  const batchItemFailures = [];
  for (const record of event.Records) {
    const id = randomUUID().slice(0, 8);
    const letter = JSON.parse(record.body);
    console.log(`[${id}] 收到一封`);
    try {
      await deliver(letter.email);
      console.log(`[${id}] 寄出`);
    } catch (error) {
      console.log(`[${id}] 没寄成：${error.message}`);
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }
  return { batchItemFailures };
}
```

`post.mjs` 扮演外面寄信的那家，`queue.mjs` 是只在内存里的队列：

```js
export async function deliver(email) {
  if (!email.includes("@")) throw new Error("地址里没有 @");
  if (email.startsWith("full")) throw new Error("对方信箱满了");
}
```

```js
export const waiting = [];

export async function put(message) {
  waiting.push({ messageId: "m" + (waiting.length + 1), body: JSON.stringify(message) });
}
```

`run.mjs` 让六个人先后来报名，日志各写各的文件，`door.log` 和 `mailer.log`。时间是编的，走得快一点：

```js
import { appendFileSync, rmSync } from "node:fs";
import { handler as door } from "./door.mjs";
import { handler as mailer } from "./mailer.mjs";
import { waiting } from "./queue.mjs";

const people = [
  ["小林", "lin@school.example"],
  ["阿雅", "ya.school.example"],
  ["小周", "zhou@school.example"],
  ["小北", "bei@school.example"],
  ["阿青", "full-qing@school.example"],
  ["小满", "man@school.example"],
];
let clock = Date.parse("2026-12-29T17:06:00Z");
let where = "door";
const show = console.log;
for (const name of ["door", "mailer"]) rmSync(name + ".log", { force: true });
console.log = (line) => {
  clock += 700;
  appendFileSync(where + ".log", new Date(clock).toISOString() + " INFO " + line + "\n");
};

for (const [i, [student, email]] of people.entries()) {
  const event = { requestContext: { requestId: "req-" + (i + 1) + "k" }, body: JSON.stringify({ student, email }) };
  const answer = await door(event);
  show(student + " 的页面：" + answer.body);
}
where = "mailer";
clock += 30_000;
for (const record of waiting) await mailer({ Records: [record] });
```

运行：`node run.mjs`，再 `cat door.log mailer.log`。

第 4 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账户”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），做三件事。**先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停，弄清来路再开始。

第一件，给寄信的建一个角色：IAM → Roles 里先搜这次的名字，没有，再 Create role，AWS service 选 Lambda，权限只选 `AWSLambdaBasicExecutionRole`，名字 `practice-trace-批号-mailer`。建好以后点进去，Add permissions → Create inline policy，贴这一段（`批号` 换成自己的），名字 `read-letters`，它只能从这一个队列里拿：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-trace-批号"
    }
  ]
}
```

第二件，给门口也建一个，权限只选 `AWSLambdaBasicExecutionRole`，名字 `practice-trace-批号-door`。同样加一段，名字 `put-letters`，它只能往这一个队列里放：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "sqs:SendMessage", "Resource": "arn:aws:sqs:us-east-1:*:practice-trace-批号" }
  ]
}
```

第三件，给练习身份临时加一份内联权限，名字叫 `practice-trace-批号`，下面的五处 `批号` 换成自己的。两个角色的 ARN 马上填表：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:InvokeFunction",
        "lambda:DeleteFunction"
      ],
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-trace-批号-*"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::*:role/practice-trace-批号-*",
      "Condition": { "StringEquals": { "iam:PassedToService": "lambda.amazonaws.com" } }
    },
    {
      "Effect": "Allow",
      "Action": ["lambda:CreateEventSourceMapping", "lambda:DeleteEventSourceMapping"],
      "Resource": "*",
      "Condition": {
        "ArnLike": { "lambda:FunctionArn": "arn:aws:lambda:us-east-1:*:function:practice-trace-批号-*" }
      }
    },
    {
      "Effect": "Allow",
      "Action": ["sqs:CreateQueue", "sqs:GetQueueAttributes", "sqs:DeleteQueue"],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-trace-批号"
    },
    {
      "Effect": "Allow",
      "Action": ["logs:StartQuery", "logs:GetQueryResults", "logs:DeleteLogGroup"],
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-trace-批号-*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "sqs:ListQueues",
        "lambda:ListFunctions",
        "lambda:ListEventSourceMappings",
        "lambda:GetEventSourceMapping",
        "logs:DescribeLogGroups"
      ],
      "Resource": "*"
    }
  ]
}
```

用 Google、GitHub 账号登录的那种新账户，两个角色照建，权限不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）每个函数都给自己编了号，为什么还是查不出来？
2. （第 2 步）过队列的时候，号要放在哪里？
3. （第 3 步）查到最后一行是“放进队列了”，断在哪两处中间？

### 学完能做到

- 让一个号从门口带到最后，过队列也不断。
- 把日志写成一行一件事的 JSON，知道哪些不该写进去。
- 拿一个号，查出它走到哪一步、断在哪、为什么。

### 不讲

X-Ray 和 OpenTelemetry 怎么装、告警怎么设、日志留多久、画图的面板、一次抽多少来记。

### 依据

[AWS：Node.js 函数怎么写日志](https://docs.aws.amazon.com/lambda/latest/dg/nodejs-logging.html)、[AWS：门口给函数的那包东西](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html)、[AWS：Logs Insights 怎么收钱、怎么查](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/AnalyzingLogData.html)、[AWS：查询的写法](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html)、[AWS：X-Ray 是什么](https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html)、[OWASP：日志里不该写什么](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)、价格：[Lambda](https://aws.amazon.com/lambda/pricing/)、[SQS](https://aws.amazon.com/sqs/pricing/)、[CloudWatch](https://aws.amazon.com/cloudwatch/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `run.mjs`，只看两个日志文件，找出哪一封没寄成的是阿雅的 | 说得出找不到，和为什么找不到 |
| 2 | 改 `door.mjs` 和 `mailer.mjs`：用门口的号，带过队列，日志写成 JSON；页面上给出这个号 | 两个文件里，同一个人是同一个号；搜不到名字和 `@` |
| 3 | 写 `trace.mjs`：给一个号，按时间打出它走过的每一步；不给号，列出没有走完的 | 拿阿雅的号查得到“地址里没有 @”；没有走完的正好两个 |
| 4 | （要花钱）两个函数和一个队列放上去，发三次，用一句查询找出断在哪 | 一句话查到两组日志，按时间排好；坏的那次，看得到原因 |
| 5 | 写修改说明，再写一段回给阿雅的话，答一条审查意见 | 说明里贴了一个号从头到尾的几行；写明昨天的那封查不到了，怎么补 |
| 6 | 删干净，收回权限；只在本机做的，说出要删哪几样 | “清理”里每一样都查过，贴了结果 |

### 清理

第 6 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

命令里的名字和编号都从表上贴，不靠变量，都加 `--region us-east-1`。

- **接线，最先删：** `aws lambda delete-event-source-mapping --uuid 表上的UUID`。它要删一会儿，用 `aws lambda list-event-source-mappings --function-name 表上mailer的ARN` 看，空了再往下。
- **两个函数：** `aws lambda delete-function --function-name 表上函数的ARN`，一个一次。
- **队列：** `aws sqs delete-queue --queue-url 表上的网址`。
- **日志：** 确认是这次新建、没人合用而且还在，才 `aws logs delete-log-group --log-group-name 表上的日志组`，两个都要。
- **确认真的删掉了：** 把第 4 步查同名的那几条再跑一遍，表上的都没有了。报错不算。
- **换个地方再查一遍：** 在管理员窗口打开 Lambda、SQS 和 CloudWatch 的 Log groups，地区先看 `us-east-1`，再看自己平时常用的那个。它们是分地区看的。不认识的记下来，不删。
- **两个角色：** 管理员窗口的 IAM → Roles，对上 ARN，删掉 `practice-trace-批号-door` 和 `practice-trace-批号-mailer`。
- **收回权限：** 以上都确认了，从练习身份上删掉内联权限 `practice-trace-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws sqs list-queues --region us-east-1`，应该是没有权限（报错里有 `AccessDenied`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 Lambda、Simple Queue Service 和 CloudWatch 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。
- **本机的文件：** 都是编的，留着或者删掉都行。

### 每步怎么带（只给 AI 看）

AWS 的命令他没见过，直接给，一条一条跑，说清每条做什么。

**第 1 步**
- 只给三分钟，让他真的去找一找。他只许看日志，不许看 `run.mjs`，假装那是昨天的。
- 找不到是对的。两封没寄成，原因不一样，可是没有一行说得出是谁的。按先后顺序猜，也靠不住：真的队列会乱序，寄信的也不止一个。
- 提示：① 门口的 `[…]` 和寄信的 `[…]`，有一样的吗？ ② 两边的号，各是在哪一句编出来的？
- 过关前问：在日志里写上名字和邮箱，不就查到了？
- 参考答案：查得到，可是日志谁都能翻，留得又久，等于把名单抄了一份出去。同一个人报两次，还是分不开。

**第 2 步**
- 只说要求：号用 `event.requestContext.requestId`；放进消息里一起走；两边每一行都写 `requestId` 和 `step`，没成的再写 `reason`；页面的回答里也给出这个号。
- 提示：① 写一个小函数 `log(requestId, step, more = {})`，里面 `console.log(JSON.stringify({ requestId, step, ...more }))`。 ② `step` 定几个词，两边一起用：`received`、`queued`、`picked`、`sent`、`failed`。 ③ 寄信的从 `letter.requestId` 拿，不再自己编。
- 做完请他跑 `grep -c "@" door.log mailer.log`。日志里会有一句“地址里没有 @”，所以不是零。请他看清是那一句，还是真的漏了邮箱。
- 过关前问：外面的人在请求头里自己带了一个号来，用他的还是用门口的？
- 参考答案：用门口的。他写什么都行，可以写成别人的号，也可以写一大段。要留，另外放一格，别混。

**第 3 步**
- 只说要求：读两个文件，每行从第一个 `{` 起当 JSON 读，前面是时间；加上从哪个文件来的。给了号，只要这个号的，按时间排。没给号，列出没有 `sent` 的号。
- 提示：① `line.slice(line.indexOf("{"))`。 ② 时间是每行开头到第一个空格。 ③ 没走完的：先收齐所有号，再去掉有 `sent` 的。
- 阿雅是第二个，号是 `req-2k`。打出四行：收到，放进队列，三十几秒以后寄信的拿到，没寄成，地址里没有 @。
- 过关前问：一个号只有前两行，后面什么都没有，是寄信的坏了吗？
- 参考答案：不一定。也许还在排队，也许寄信的没有开着，也许进了放坏信的队列。知道的只是过了门口，还没到寄信那里。下一步去看队列里还有几条，最老的等了多久。

**第 4 步**
- 建之前请他说一次按什么收费、怎么删，他同意才建。先查三样，都没有同名才往下：`aws sqs list-queues --queue-name-prefix "practice-trace-$RUN" --region us-east-1`、`aws lambda list-functions --query "Functions[].FunctionName" --region us-east-1`、`aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/practice-trace-$RUN" --query "logGroups[].logGroupName" --region us-east-1`。
- `queue.mjs` 换成真的，别的不用动。AWS 自己的包，函数里已经有了，不用装：

  ```js not-run
  import { SendMessageCommand, SQSClient } from "@aws-sdk/client-sqs";

  const sqs = new SQSClient();

  export const put = (message) =>
    sqs.send(new SendMessageCommand({ QueueUrl: process.env.QUEUE_URL, MessageBody: JSON.stringify(message) }));
  ```

- 一条一条来：
  - `N="practice-trace-$RUN"; ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
  - `Q=$(aws sqs create-queue --queue-name "$N" --attributes VisibilityTimeout=30,MessageRetentionPeriod=300 --query QueueUrl --output text --region us-east-1); echo "$Q"`，马上填表。消息只留五分钟，坏的那条试几次就没了；真的要配放坏信的队列
  - `zip door.zip door.mjs queue.mjs; zip mailer.zip mailer.mjs post.mjs`
  - `aws lambda create-function --function-name "$N-door" --runtime nodejs24.x --handler door.handler --role "arn:aws:iam::$ACCOUNT:role/$N-door" --environment "Variables={QUEUE_URL=$Q}" --zip-file fileb://door.zip --region us-east-1`
  - `mailer` 那个请他自己照着写，不用 `--environment`。两个 `FunctionArn` 马上填表
  - `aws lambda create-event-source-mapping --function-name "$N-mailer" --event-source-arn "arn:aws:sqs:us-east-1:$ACCOUNT:$N" --function-response-types ReportBatchItemFailures --region us-east-1`，`UUID` 马上填表
- 这次没有接 API Gateway，自己扮演门口递进去。新建 `event.json`，内容是 `{"requestContext":{"requestId":"req-a1"},"body":"{\"student\":\"小林\",\"email\":\"lin@school.example\"}"}`，再 `aws lambda invoke --function-name "$N-door" --cli-binary-format raw-in-base64-out --payload file://event.json --region us-east-1 out.json; cat out.json`。请他换两个号再发两次，其中一次地址里不写 `@`。
- 等一分钟，查：
  - 新建 `find.txt`，内容三行：`fields @timestamp, @log, step, reason`、`| filter requestId = "req-a2"`、`| sort @timestamp asc`
  - `ASK=$(aws logs start-query --log-group-names "/aws/lambda/$N-door" "/aws/lambda/$N-mailer" --start-time $(($(date +%s) - 1800)) --end-time $(date +%s) --query-string file://find.txt --query queryId --output text --region us-east-1)`
  - `aws logs get-query-results --query-id "$ASK" --region us-east-1`，`status` 是 `Complete` 才算查完
- 再换一句，找没走完的，请他自己改：`filter ispresent(requestId)`，再 `| stats latest(step) by requestId`。
- 提示：① 说角色不能用，等几秒再试。 ② 查到零行，先看时间那半小时对不对，再等一分钟，日志会晚一点到。 ③ 坏的那次有好几行 `picked` 和 `failed`，因为它每隔 30 秒又被拿出来一次。
- 过关前问：查询的时间从半小时改成三十天，会怎样？
- 参考答案：翻得多，慢，也按翻过的收钱。先问清楚大概哪天，再查。

**第 5 步**
- 修改说明，三五句：以前为什么接不上，现在号从哪来、怎么带过队列，贴一个号的几行，写明日志里没有名字和邮箱。
- 回给阿雅的话，三句以内：出了什么事，现在要她做什么，下次怎么更快。不用我们的词。
- 审查意见：“每行都带 `requestId`，太啰嗦了，出错的那行带就行。”请他回。
- 提示：① 断在队列里的那种，有出错的那行吗？ ② 一次报名几行，多几十个字，值多少钱？
- 过关前问：昨天阿雅的那封，靠这次的修改查得到吗？
- 参考答案：查不到，昨天的日志里没有号。直接去报名表里看她的地址，少了 `@`，请她改好再寄。门口也该早点看地址，那是另一张单子。

**第 6 步**
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 过关前问：函数和队列都删了，日志还在吗？
- 参考答案：在。日志组是分开的，不删会一直留着，按存了多少收。

### 跳过小题的答案（只给 AI 看）

1. 各编各的，对不上。要最前面编一个，一路带着。
2. 写进那条消息里。
3. 过了门口，还没到寄信的那里。可能还在排队。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`door.mjs`：

```js not-run
import { put } from "./queue.mjs";

const log = (requestId, step, more = {}) => console.log(JSON.stringify({ requestId, step, ...more }));

export async function handler(event) {
  const { requestId } = event.requestContext;
  const { student, email } = JSON.parse(event.body);
  log(requestId, "received");
  await put({ requestId, student, email });
  log(requestId, "queued");
  return { statusCode: 202, body: JSON.stringify({ message: "收到了，信稍后寄到", requestId }) };
}
```

`mailer.mjs`：

```js not-run
import { deliver } from "./post.mjs";

const log = (requestId, step, more = {}) => console.log(JSON.stringify({ requestId, step, ...more }));

export async function handler(event) {
  const batchItemFailures = [];
  for (const record of event.Records) {
    const { requestId, email } = JSON.parse(record.body);
    log(requestId, "picked");
    try {
      await deliver(email);
      log(requestId, "sent");
    } catch (error) {
      log(requestId, "failed", { reason: error.message });
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }
  return { batchItemFailures };
}
```

`trace.mjs`：

```js not-run
import { readFileSync } from "node:fs";

const lines = ["door", "mailer"].flatMap((place) =>
  readFileSync(place + ".log", "utf8").trim().split("\n").map((line) => ({
    time: line.split(" ")[0],
    place,
    ...JSON.parse(line.slice(line.indexOf("{"))),
  })),
);
const wanted = process.argv[2];

if (wanted) {
  const path = lines.filter((line) => line.requestId === wanted).sort((a, b) => a.time.localeCompare(b.time));
  for (const { time, place, step, reason } of path) console.log(time, place, step, reason ?? "");
} else {
  const sent = new Set(lines.filter((line) => line.step === "sent").map((line) => line.requestId));
  const all = new Set(lines.map((line) => line.requestId));
  console.log("没有走完的：" + [...all].filter((id) => !sent.has(id)).join(" "));
}
```

### 常见错误（只给 AI 看）

- 过了队列，又自己编一个新的号。
- 用函数自己的 `awsRequestId` 当这一次的号。那是叫醒这个函数的号，门口和寄信的各有各的。
- 把整包 `event` 打进日志，名字、邮箱、登录的卡都在里面。
- 只在出错时写日志。断在路上的那种，没有人出错。
- 两边的字段名字不一样，查的时候得写两遍。

### 讲清楚

1. 门口说放进队列了，寄信的说没看见。你怎么在一分钟里弄清楚？
2. 英文试一句：How do you follow one request across several services?

答案要点（只给 AI 看）：

1. 拿那个号，把两边的日志按时间排在一起。最后一行停在哪，就去看它后面那一段。停在放进队列，就去看队列里还有几条，最老的等了多久。
2. The first service gets one request ID and passes it on, in headers and in queue messages. Every log line includes it, so I can search for that ID and see the last step it reached.

### 下一个主题

负载均衡和自动加减：人多了，谁来分，谁来加。只讲想法。
