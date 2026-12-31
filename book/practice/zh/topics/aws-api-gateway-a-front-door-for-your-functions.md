---
name: API Gateway：给函数一扇正门
line: 有的人在门口就走了，函数一点都不知道。
need: 做过“Lambda：不用管服务器的函数”，有练习身份；看得懂 HTTP 的状态码
time: 约 60 分钟
out: 一个有两条路、会限次数的接口，和一份给同事看的修改说明
where: aws-practice
paid: aws
checked: 2026-12-30
---
## 讲解

医院一楼有张分诊台。坐在那儿的人不看病，她只问一句：“哪里不舒服？”

牙疼，上三楼。摔了一跤，左边走到头。有人来问附近哪家面好吃，她摇摇头，那人就走了。

楼上的牙医一上午看了十一个人，挺清闲。他不知道，楼下拦住了四十个。

### 门口的人不看病

上回给函数开过一个网址，一个网址对着一个函数。谁来了，不管问什么，都先把函数叫醒，再由它自己分辨。

API Gateway 是放在前面的那张分诊台。它有一个网址，记着几条路，每条路写着归谁管。请求来了，它看两样东西，用的什么方法，要的哪个地址，对得上就送过去，对不上，当场说没有。

它不懂座位，也不懂报名，更不会算对不对。它能做的是门口的事：认路，限次数，看证件，再把来的人记一笔。

### 路怎么认

一条路写成“方法，空格，地址”。地址里带花括号的那一格，填什么都行。几条都对得上，挑写得最具体的那条。

借书的网站，有四条路。把下面这段存成 `roads.mjs`，用 `node roads.mjs` 跑一下：

```js
const roads = ['GET /books', 'GET /books/new', 'GET /books/{id}', 'POST /loans'];

function pick(method, path) {
  const asked = path.split('/');
  const fits = roads.filter((road) => {
    const [m, p] = road.split(' ');
    const parts = p.split('/');
    return m === method && parts.length === asked.length
      && parts.every((part, i) => part.startsWith('{') || part === asked[i]);
  });
  return fits.find((road) => !road.includes('{')) ?? fits[0] ?? '没有这条路，函数没被叫醒';
}

for (const [method, path] of [
  ['GET', '/books/new'],
  ['GET', '/books/42'],
  ['POST', '/books'],
  ['GET', '/book'],
]) {
  console.log(method + ' ' + path + ' → ' + pick(method, path));
}
```

打印出来：

```text
GET /books/new → GET /books/new
GET /books/42 → GET /books/{id}
POST /books → 没有这条路，函数没被叫醒
GET /book → 没有这条路，函数没被叫醒
```

后两个人，一个方法不对，一个少写了一个字母。他们收到的是门口的 404，一句 `{"message":"Not Found"}`。你去翻函数的日志，什么都没有。不是日志坏了，是真的没有人上过楼。

真的 API Gateway 还有两种更宽的路，一条接住某个地址下面的所有东西，一条接住剩下的一切。宽的方便，也就等于没人把门。

### 递上楼的那张条子

认了路，它把请求写成一张条子，就是函数收到的 `event`。跟函数网址给的那种是一个样子，叫 2.0 版。常用的几格：

- `routeKey`，走的是哪条路，原样写着 `GET /books/{id}`。
- `pathParameters`，花括号里填的是什么。
- `body`，来的人说的话。它是一串文字，不是对象，要自己 `JSON.parse`。
- `requestContext.requestId`，这一次的号码。出了事，凭它找日志。

函数里照着 `routeKey` 分头办事就行。

还有个旧样子，1.0 版，地址那一格叫 `path`。网上抄来的代码，在别人那儿好好的，到你这儿总是 404，先看它找的是 `path` 还是 `rawPath`。

### 同一句 500，两种病

门口还有一句话，叫 `{"message":"Internal Server Error"}`。它最让人糊涂，因为至少两件事都这么说：

| 出了什么事 | 函数的日志里 | 去哪里治 |
|---|---|---|
| 函数没有允许 API Gateway 来叫它 | 这一次什么都没有 | 函数的权限 |
| 函数醒了，自己摔了一跤 | 有开头，也有报错 | 函数的代码 |

第一种很常见。在网页上点着建，权限会顺手加好；用命令建，就要自己加。加的时候要写清楚，只许这一个 API 来叫，不是谁都行。

所以看到 500，先别改代码，先去看看楼上知不知道有这个人。

### 一秒放几个

分诊台后面还有一桶号牌。每秒往里添几块，桶里最多放几块，来一个人拿走一块，没牌了就请他等等再来，这就是 `429 Too Many Requests`。

添得多快，叫 rate；桶有多大，叫 burst。不设，用的是整个账户的上限，2026 年 12 月 30 日[官方写的](https://docs.aws.amazon.com/apigateway/latest/developerguide/limits.html)是多数地区每秒一万次。一间周末学校用不着一万次，万一有人写错一个循环，你也不想替他付一万次的钱。

别太指望它。官方自己说，这是尽力而为的目标，不是保证的上限，所以放进来的会比你算的多几个。而且牌子是大家共用的，一个人拿光了，别人也没有。要给每个客人单独算，得用另一种。

### 两种柜台

建的时候会问你要 HTTP API 还是 REST API。名字起得不好，两种都是普通的网上接口。前一种新一些，便宜，东西少；后一种贵，多了给每个客人发密钥、单独限次、替你检查内容、记住答案这些。

同一天查到的 `us-east-1` 标价，一百万次请求，前一种 1.00 美元，后一种 3.50 美元。先用前一种，等真的要后一种才有的那几样，再换。

还有一件，浏览器专管。页面在一个网址，接口在另一个网址，浏览器会先来问一声“让不让”，叫 CORS。在 API Gateway 上设了，它就替你答，函数自己写的那几行会被它忽略。两边都写，改了一边没动静，多半就是这个。

牙医下班的时候路过分诊台，说今天人不多嘛。

## 主题 · API Gateway：给函数一扇正门

### 开始前问

1. AWS 账户是自己练习用的吗，里面有没有要紧的东西，有没有别的 API Gateway？是免费方案还是付费方案，预算提醒在不在？
2. 做过“Lambda：不用管服务器的函数”吗？`event` 和 `body` 是什么还记得吗？
3. 这次想花钱做完整的，还是只在自己电脑上做？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 2 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账户：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 1 步不收。第 3 步第一次敲门起，API Gateway 和函数都按次数收，没人来就不收。日志按量收，写进去收一次，存着的也收，没人来也一样，所以最后要删。每个月有一份免费的量，这次用不完。2026-12-30 查到的 `us-east-1` 标价，HTTP API 每一百万次 1.00 美元，函数每一百万次 0.20 美元，另算运行时间。照步骤做只有几十次，不到一分钱，不含税。
- **会花钱的情况是网址被人不停地调。** 所以一开门就带着限次，当天做完当天拆。
- **做到一半要走：** 先删 API，网址就没了；再照表删函数、日志和角色，最后收回权限。
- **第二天查：** 账单里 API Gateway、Lambda 和 CloudWatch 那几行还涨不涨；表上的 API、函数和日志组，是不是真的没了。
- 价格会变，各地区也不一样。开始之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，就在自己电脑上做第 1、4、5 步，用下面那扇假的大门，不用账户。第 2、3 步看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- **这个网址全世界都能调。** 函数里只放假的座位，不收真的名字。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号和网址遮掉。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **报名页要用的接口**
> 页面组等着接。上一位同事写了一半，函数在 `index.mjs`，他说“基本能用”。
> 要：`GET /slots` 看座位，`POST /signups` 报名，两条路，一个网址。别的地址一律进不来。
> 每秒最多一次，偶尔两三次挤在一起没关系。
> 验收：五种情况都试过，说得出每一种是谁回的话。

### 记下这次建的

第 2 步之前再填。**先起一个批号**：日期加三个随便的小写字母，例如 `1230kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 2 | 函数用的角色 | `practice-gate-批号` | 角色的 ARN |
| 2 | 内联权限 | `practice-gate-批号` | 没有编号，记名字 |
| 2 | 函数 | `practice-gate-批号` | `FunctionArn` 那一串 |
| 2 | API | `practice-gate-批号` | `ApiId`，十个左右的字母和数字；还有网址 |
| 3 | 日志组，第一次叫醒时自动建 | `/aws/lambda/practice-gate-批号` | 名字写全 |

- **建之前，先按全名查。** 查不通就停，先查明原因。撞名了，先按旧表收尾，另起一张表，换批号从第一样重新查。再撞再换，临时权限也跟着换。API 可以重名，更要先查。
- **一建成就填一行。** 下手前记时间和全名，拿到编号马上补上。断线、该有编号却没拿到，都记“待查”。请管理员核对账户、地区、创建人和操作记录。仅凭同名或列表暂时为空，不能认领、重建或删除。
- **清理只认表上的编号。** 先分清原有、这次建的和待查的。只动这次建的，没做的跳过。待查的当天找管理员核实，别忘了它可能还在计费。
- **权限只收这次加的。** 按账户、实际用户名和 UserId 核对原权限，只撤这次新增且没被改过的。分两天做，回来先重新核对，只补清理还缺的那几条。
- 账户编号和 ARN 自己留着，贴给 AI 前，把里面的 12 位编号遮掉。

### 起始代码

花钱做的，用练习身份登录，地区选 `us-east-1`，打开 CloudShell，文件都放在那里面。不花钱的，在自己电脑上做，先敲 `node -v`，要 22.18 以上。两边都是先建一个只给这次用的文件夹，第一行换成自己的批号，说已经存在，就换一个：

```bash
RUN=1230kqx &&
mkdir -p ~/aws-practice &&
mkdir ~/aws-practice/gate-$RUN &&
cd ~/aws-practice/gate-$RUN
```

成功了，再新建两个文件。`index.mjs` 是同事写了一半的函数，**先不要改，也不要告诉对方哪里有毛病**：

```js
const slots = [
  { id: "sat-am", name: "周六上午", left: 3 },
  { id: "sun-pm", name: "周日下午", left: 0 },
];

function reply(statusCode, data) {
  const headers = { "Content-Type": "application/json; charset=utf-8" };
  return { statusCode, headers, body: JSON.stringify(data) };
}

export const handler = async (event) => {
  console.log(JSON.stringify({ route: event.routeKey, id: event.requestContext.requestId }));

  if (event.routeKey === "GET /slots") return reply(200, slots);

  if (event.routeKey === "POST /signups") {
    const { slotId } = JSON.parse(event.body);
    const slot = slots.find((one) => one.id === slotId);
    if (slot.left === 0) return reply(409, { error: slot.name + "满了" });
    return reply(201, { slot: slot.name });
  }

  return reply(404, { error: "函数里没有这一条" });
};
```

`gate.mjs` 是一扇假的大门，只在这台电脑上用。真的 API Gateway 规矩多得多，它只学了四样：认路、限次、写条子、函数摔了就回 500：

```js
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { handler } from "./index.mjs";

const routes = ["GET /slots", "POST /signups"];
const rate = 1; // 每秒添几块牌子
const burst = 2; // 桶里最多几块
let tokens = burst;
let last = Date.now();

function takeOne() {
  const now = Date.now();
  tokens = Math.min(burst, tokens + ((now - last) / 1000) * rate);
  last = now;
  if (tokens < 1) return false;
  tokens -= 1;
  return true;
}

const server = createServer(async (req, res) => {
  const rawPath = new URL(req.url, "http://localhost").pathname;
  const routeKey = req.method + " " + rawPath;
  function send(status, body) {
    console.log("门口 " + routeKey + " " + status);
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" }).end(body);
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!routes.includes(routeKey)) return send(404, '{"message":"Not Found"}');
  if (!takeOne()) return send(429, '{"message":"Too Many Requests"}');

  const event = {
    version: "2.0",
    routeKey,
    rawPath,
    headers: req.headers,
    requestContext: { requestId: randomUUID() },
    body: Buffer.concat(chunks).toString() || undefined,
    isBase64Encoded: false,
  };
  try {
    const answer = await handler(event);
    send(answer.statusCode, answer.body);
  } catch (error) {
    const where = error.stack.split("\n").slice(0, 3).join(" ");
    console.log("函数摔了 " + event.requestContext.requestId + " " + where);
    send(500, '{"message":"Internal Server Error"}');
  }
});

server.listen(3100, "127.0.0.1", () => console.log("假的大门开了：http://127.0.0.1:3100"));
```

让它在后面跑，它说的话都记进 `gate.log`：

```bash
node gate.mjs > gate.log 2>&1 &
```

`cat gate.log` 看得到“开了”才往下。说 `EADDRINUSE`，是 3100 上已经有别的程序，把文件里的 3100 换成别的，后面跟着换。改了 `index.mjs`，要先 `kill %1`，再开一次。

第 2 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账户”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），做两件事。**先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停，弄清来路再开始。

第一件，给函数建一个角色：IAM → Roles 里先搜这次的名字，没有，再 Create role，AWS service 选 Lambda，权限只选 `AWSLambdaBasicExecutionRole`，名字 `practice-gate-批号`。ARN 马上填表。

第二件，给练习身份临时加一份内联权限，名字也叫 `practice-gate-批号`，下面的三处 `批号` 换成自己的：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:UpdateFunctionCode",
        "lambda:AddPermission",
        "lambda:DeleteFunction"
      ],
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-gate-批号"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::*:role/practice-gate-批号",
      "Condition": { "StringEquals": { "iam:PassedToService": "lambda.amazonaws.com" } }
    },
    {
      "Effect": "Allow",
      "Action": ["logs:FilterLogEvents", "logs:DeleteLogGroup"],
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-gate-批号*"
    },
    {
      "Effect": "Allow",
      "Action": ["lambda:ListFunctions", "logs:DescribeLogGroups"],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": ["apigateway:GET", "apigateway:POST", "apigateway:PATCH", "apigateway:DELETE"],
      "Resource": ["arn:aws:apigateway:us-east-1::/apis", "arn:aws:apigateway:us-east-1::/apis/*"]
    },
    {
      "Effect": "Allow",
      "Action": "iam:CreateServiceLinkedRole",
      "Resource": "arn:aws:iam::*:role/aws-service-role/ops.apigateway.amazonaws.com/*"
    }
  ]
}
```

第五段管得到这个地区里所有的 HTTP API，没法事先只圈这一个，因为编号还没有。所以里面有别人的 API，这次就只看着讲。第 2 步编号一有，就把范围缩到它。最后一段，是第一次建 API 时，AWS 会给自己建一个叫 `AWSServiceRoleForAPIGateway` 的角色。它整个账户共用，不收钱，**不是这次的，不删**。

用 Google、GitHub 账号登录的那种新账户，角色照建，权限不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）门口回的 404 和函数回的 404，怎么分？
2. （第 3 步）用命令建好了路，一敲门就是 500，函数日志是空的，先查什么？
3. （第 4 步）设了每秒一次，就一定不会超过一次吗？

### 学完能做到

- 给一个函数配两条路和一个限次，别的地址进不来。
- 看到 404、429、500，说得出是门口回的，还是函数回的，凭什么这么说。
- 照着一个请求号找到日志，改好，再送上去，说明写得让同事放心。

### 不讲

登录和证件、自己的域名、REST API 多出来的那几样、WebSocket、访问日志、用代码建这些东西。

### 依据

[AWS：HTTP API 和 REST API 怎么选](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html)、[AWS：路怎么认](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-routes.html)、[AWS：接上 Lambda，条子的样子](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html)、[AWS：用命令建一个](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-examples.html)、[AWS：限次数](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-throttling.html)、[AWS：500 怎么查](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-troubleshooting-lambda.html)、[AWS：CORS](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-cors.html)、[AWS：HTTP API 的上限](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-quotas.html)、[AWS：共用的那个角色](https://docs.aws.amazon.com/apigateway/latest/developerguide/using-service-linked-roles.html)、[AWS：谁能动哪个 API](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonapigatewaymanagementv2.html)、价格：[API Gateway](https://aws.amazon.com/api-gateway/pricing/)、[Lambda](https://aws.amazon.com/lambda/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开假的大门，照票敲四次：看座位、报周六、报周日、走一条没有的路 | 200、201、409、404；对着 `gate.log`，说得出哪一次函数没有被叫醒 |
| 2 | （要花钱）把函数放上去；建 API、两条路，开门的同时带上限次 | 表上五行，除了日志组都填了编号；说得出门、路、函数是怎么连上的 |
| 3 | （要花钱）敲一次，看它是 500；查清是哪一种，补上；再把第 1 步的四次照样敲一遍 | 补之前函数日志是空的，补之后四个状态码和第 1 步一样 |
| 4 | 一口气敲二十次，数各种状态码，再数函数被叫醒了几次 | 有一些 429；函数醒的次数，和不是 429 的次数对得上 |
| 5 | 处理一张报错单：有人报名看到 500；从请求号找到日志，改 `index.mjs`，再放上去；写修改说明，答一条审查意见 | 原来是 500 的两种，变成 400 和 404，话说得清楚；说明里有前后对比 |
| 6 | 删干净，收回权限 | “清理”里每一样都查过，贴了结果 |

### 清理

第 6 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

命令里的名字和编号都从表上贴，不靠变量，都加 `--region us-east-1`。

- **API：** 先 `aws apigatewayv2 get-api --api-id 表上的ApiId`，名字是这次的，再 `aws apigatewayv2 delete-api --api-id 表上的ApiId`。两条路和限次会跟着一起没，网址马上打不开。
- **函数：** `aws lambda delete-function --function-name 表上函数的ARN`。
- **日志：** 确认是这次新建、没人合用而且还在，才 `aws logs delete-log-group --log-group-name 表上的日志组`。
- **确认真的删掉了：** 把第 2 步查同名的那三条再跑一遍，表上的都没有了。报错不算。
- **换个地方再查一遍：** 在管理员窗口打开 API Gateway、Lambda 和 CloudWatch 的 Log groups，地区先看 `us-east-1`，再看自己平时常用的那个。它们是分地区看的。不认识的记下来，不删。
- **角色：** 管理员窗口的 IAM → Roles，对上 ARN，删掉 `practice-gate-批号`。`AWSServiceRoleForAPIGateway` 留着。
- **收回权限：** 以上都确认了，从练习身份上删掉内联权限 `practice-gate-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws apigatewayv2 get-apis --region us-east-1`，应该是没有权限（`AccessDeniedException`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 API Gateway、Lambda 和 CloudWatch 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。
- **假的大门：** `kill %1`。那个文件夹里都是编的，留着或者删掉都行。

### 每步怎么带（只给 AI 看）

AWS 的命令他没见过，直接给，一条一条跑，说清每条做什么。看 `index.mjs` 的毛病，先别说，等第 5 步的单子来了，让他自己找。

**第 1 步**
- 先设一个变量，后面真的假的都用它：`API_URL=http://127.0.0.1:3100`。四次这样敲，每次先请他猜状态码，隔一两秒再敲下一个：
  - `curl -i "$API_URL/slots"`
  - `curl -i -H 'Content-Type: application/json' -d '{"slotId":"sat-am"}' "$API_URL/signups"`
  - 同一句，`sat-am` 换成 `sun-pm`
  - `curl -i "$API_URL/slot"`
- 然后 `cat gate.log`。每次函数醒了，会多一行花括号开头的，里面有这次的号码。
- 必讲：两种 404 长得不一样。门口的是 `{"message":"Not Found"}`，函数自己写的是中文。现在函数那句还轮不到说，因为门口只有两条路。
- 过关前问：想加一条 `DELETE /signups`，要改几个地方？
- 参考答案：两个。门口加一条路，函数里加一段。只改一边，一边是门口的 404，一边是函数的 404。

**第 2 步**
- 先讲：门、路、函数是三样东西。API 是门，integration 是通到函数的那根线，route 是墙上的指路牌，stage 是正式开门。
- 建之前请他说一次按什么收费、怎么删，他同意才建。先查三样，都没有同名才往下：`aws apigatewayv2 get-apis --query "Items[].[Name,ApiId]" --output text --region us-east-1`、`aws lambda list-functions --query "Functions[].FunctionName" --region us-east-1`、`aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/practice-gate-$RUN" --query "logGroups[].logGroupName" --region us-east-1`。
- 放函数：
  - `ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
  - `zip function.zip index.mjs`
  - `aws lambda create-function --function-name "practice-gate-$RUN" --runtime nodejs24.x --handler index.handler --role "arn:aws:iam::$ACCOUNT:role/practice-gate-$RUN" --zip-file fileb://function.zip --region us-east-1`，打出来的 `FunctionArn` 马上填表
  - `FUNCTION="arn:aws:lambda:us-east-1:$ACCOUNT:function:practice-gate-$RUN"`
- 建门，每条都会打出编号，没有回音就先用上面查同名的那条查，不重复建：
  - `API=$(aws apigatewayv2 create-api --name "practice-gate-$RUN" --protocol-type HTTP --query ApiId --output text --region us-east-1); echo "$API"`，**马上填表**
  - 请他回管理员窗口，把 `practice-gate-批号` 第五段里的 `/apis/*` 换成两条：`/apis/编号` 和 `/apis/编号/*`，前面照旧，`/apis` 那条留着，存好。这样别的 API 就动不了了。没加过权限的跳过
  - `LINE=$(aws apigatewayv2 create-integration --api-id "$API" --integration-type AWS_PROXY --integration-uri "$FUNCTION" --payload-format-version 2.0 --query IntegrationId --output text --region us-east-1); echo "$LINE"`
  - `aws apigatewayv2 create-route --api-id "$API" --route-key 'GET /slots' --target "integrations/$LINE" --region us-east-1`
  - 第二条路请他自己改着写。
  - `aws apigatewayv2 create-stage --api-id "$API" --stage-name '$default' --auto-deploy --default-route-settings ThrottlingBurstLimit=2,ThrottlingRateLimit=1 --region us-east-1`
- 必讲：最后一条才是开门，所以限次写在这一条里，门一开就有。`$default` 要用单引号，双引号会被终端当成变量，变成空的。
- 提示：① 说角色不能用，等几秒再试，多半是刚建好还没生效。 ② 换了终端，变量就空了：先看还是同一个账户，再从表上贴回 `RUN`、`API`，`echo` 看过才往下。 ③ `zip` 里要直接是 `index.mjs`，不带文件夹。
- 过关前问：同一根线，为什么两条路都能用？函数怎么知道来的是哪条？
- 参考答案：线只管通到哪个函数。条子上的 `routeKey` 写着走的是哪条路。

**第 3 步**
- `API_URL="https://$API.execute-api.us-east-1.amazonaws.com"`，敲一次 `/slots`，是 500，`{"message":"Internal Server Error"}`。
- 先问：代码在第 1 步还好好的，先改代码吗？请他用第 2 步查日志组的那条看一眼，还没有日志组，函数没有醒过。
- 补上权限，只许这一个 API 来叫：`aws lambda add-permission --function-name "practice-gate-$RUN" --statement-id from-api --action lambda:InvokeFunction --principal apigateway.amazonaws.com --source-arn "arn:aws:execute-api:us-east-1:$ACCOUNT:$API/*/*/*" --region us-east-1`。等几秒再敲，然后四次都来一遍。
- 日志组现在有了，名字写全，填表。
- 必讲：两份权限管的是两个方向。角色管函数能去叫谁，这一份管谁能来叫函数。
- 提示：① 还是 500，看 `--source-arn` 里的 `$API` 是不是空的。 ② 报名报出 429，是敲得太快，不是坏了。 ③ 没有写错，可还是 404，看方法和地址，少一个 s 都不行。
- 过关前问：`--source-arn` 那一项不写，也能通。为什么还要写？
- 参考答案：不写，别人账户里的 API Gateway 也可能来叫你的函数，钱算你的。

**第 4 步**
- 没花钱的，敲假的大门，日志看 `gate.log`。
- 一起敲二十次，再数一数：`for i in $(seq 20); do curl -s -o /dev/null -w '%{http_code}\n' "$API_URL/slots" & done | sort | uniq -c`。
- 请他先猜 200 有几个。桶里两块，添得又慢，照理是两三个。假的那扇，多半正好；真的那扇，会多几个，甚至多不少，照实记。
- 数函数醒了几次：等一分钟，`aws logs filter-log-events --log-group-name "/aws/lambda/practice-gate-$RUN" --filter-pattern '"GET /slots"' --start-time $((($(date +%s) - 300) * 1000)) --query "length(events)" --region us-east-1`，数的是最近五分钟，把第 3 步敲的减掉。假的，看 `gate.log` 里花括号开头的有几行。
- 必讲：429 的那些，函数一次都没有醒，所以门口限次，也是替后面省事、省钱。
- 一个 429 都没有，再敲一遍，次数加到五十。还是没有，就照实写下来：官方说这是尽力而为，不是保证。
- 过关前问：页面收到 429，该怎么办？马上再敲一次吗？
- 参考答案：不要马上。隔一会儿再试，一次比一次等得久，试几次就停，告诉用户人多。马上再敲，只会更挤。

**第 5 步**
- 把单子给他，像同事发来的：

  > 有两个人说报不上名，页面写“出错了”。一个用的是旧书签，座位编号好像是 `fri-pm`。另一个是合作的学校用程序发来的，他们说“发了，没带内容”。

- 只说要求：先照着做出这两个 500，再从日志里各找到一句话，说得出是第几行摔的。
- 敲的时候：一次照第 1 步报名那句，内容换成 `{"slotId":"fri-pm"}`；一次 `curl -i -X POST "$API_URL/signups"`，什么都不带。真的门，会看到一行 `apigw-requestid`，抄下来，就是条子上的 `requestId`。
- 查日志，分两回：先拿抄下来的号找，`aws logs filter-log-events --log-group-name "/aws/lambda/practice-gate-$RUN" --filter-pattern '"那个号"' --query "events[].message" --output text --region us-east-1`。找到的那行，前面还有 Lambda 自己的一个号，再拿它找一回，就看得到这一次从头到尾，摔在哪一行也在里面。假的门，看 `gate.log` 里“函数摔了”那几行，后面写着 `index.mjs` 第几行。
- 必讲：两个毛病都在“来的人不会乱写”这个想法上。一个是 `find` 没找到，给了 `undefined`；一个是 `body` 根本没有，`JSON.parse` 就摔了。
- 提示：① 先问，这是来的人写错了，还是我们坏了？写错了的，该是 4 开头。 ② `JSON.parse` 包进 `try`，没读懂就回 400。 ③ `slot` 是空的，回 404，说没有这个时段。
- 改完先在假的门上试，再放上去：`zip function.zip index.mjs`，`aws lambda update-function-code --function-name "practice-gate-$RUN" --zip-file fileb://function.zip --region us-east-1`。等几秒再敲。
- 然后请他写修改说明，三五句：谁碰到了什么、为什么、改了什么、怎么试的、还没管的是什么。再拿这条审查意见给他：“API Gateway 在前面已经挡过一道了，函数里不用再检查内容，把 `try` 去掉吧。”请他回。
- 过关前问：这条意见，哪一半说得对？
- 参考答案：门口确实挡了走错路的和太快的。可是这种 HTTP API 不看内容，REST API 才有那一项。所以检查要留着。回的时候把官方那张对照表的链接带上，不用说“你错了”。

**第 6 步**
- 先讲：先拆门，再拆后面的。门没了，外面就没有人敲得到。
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 过关前问：删了 API，函数会不会跟着没？`AWSServiceRoleForAPIGateway` 为什么不删？
- 参考答案：不会，函数、日志、角色都要另外删。那个角色是整个账户共用的，以后别的 API 可能要用，不收钱。

### 跳过小题的答案（只给 AI 看）

1. 看回的话，也看函数的日志。门口回的是 `{"message":"Not Found"}`，函数的日志里没有这一次。
2. 函数有没有允许这个 API 来叫它。
3. 不一定。桶里还存着几块，而且官方说这是尽力而为的目标，不是保证。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`index.mjs` 里报名的那一段：

```js not-run
  if (event.routeKey === "POST /signups") {
    let slotId;
    try {
      ({ slotId } = JSON.parse(event.body));
    } catch {
      return reply(400, { error: "没收到报名的内容，或者写得不对" });
    }
    const slot = slots.find((one) => one.id === slotId);
    if (!slot) return reply(404, { error: "没有这个时段，刷新页面再选一次" });
    if (slot.left === 0) return reply(409, { error: slot.name + "满了" });
    return reply(201, { slot: slot.name });
  }
```

### 常见错误（只给 AI 看）

- 一看到 500 就改代码。先看函数醒了没有。
- 敲的时候忘了写 `Content-Type`，`body` 可能变成一串认不出的字母。看条子上的 `isBase64Encoded` 是不是 `true`。
- 图省事，只写一条 `$default`，什么都接。走错路的人也会把函数叫醒。
- 函数里按 `event.path` 分路。那是 1.0 版的，2.0 版叫 `rawPath`，分路用 `routeKey` 更稳。
- 在 API Gateway 设了 CORS，又在函数里写一遍，改函数那边没有用。
- 以为限次能防住花钱。它挡得住写错的循环，挡不住存心的人；预算提醒还得有。

### 讲清楚

1. 接口回了 500，你按什么顺序查？
2. 英文试一句：Why put an API gateway in front of a Lambda function?

答案要点（只给 AI 看）：

1. 先看函数日志里有没有这一次。没有，就是没叫到它，查权限和接线；有，照请求号看它摔在哪一行。查清了再改。
2. It gives several functions one address, sends each request to the right one, and turns away unknown paths and too many requests before they cost anything behind it.

### 下一个主题

DynamoDB：先想好怎么查，再建表。
