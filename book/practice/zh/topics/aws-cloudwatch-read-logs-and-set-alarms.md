---
name: CloudWatch：看日志和设告警
line: 别等用户来告诉你，网站坏了。
need: 做过“Lambda：不用管服务器的函数”，有练习身份
time: 约 60 分钟
out: 一条能把错误找出来的查询，和一封真的收到的告警邮件
where: aws-practice
paid: aws
checked: 2026-12-29
---
## 讲解

楼下有辆车，防盗器每天夜里响。

头一晚，好几家开了灯，趴在窗口看。第二晚，有人骂了一句。到了第二个星期，它响它的，大家睡大家的。要是哪天真有人在撬那辆车，也没有人会下楼。

网站的告警，很多也是这样养废的。

### 先得有东西可看

函数在云上跑，机器你看不见，屏幕也没有。它当时干了什么，只剩下它自己说过的话，也就是**日志**。AWS 把这些话收在 CloudWatch 里。

话要说得能找。“出错了！！！”写了三遍，等于没写：谁的，哪一步，哪一次？比较好用的，是每一行都写成一样样分开的，带上这一次的编号。假设是一个租滑雪板的小店：

```js
const lines = [
  { level: "info", text: "开始租", rental: "r41" },
  { level: "info", text: "开始租", rental: "r42" },
  { level: "error", text: "付款公司没有回应", rental: "r41", ms: 3004 },
  { level: "info", text: "租好了", rental: "r42", ms: 180 },
];

const failed = lines.filter((line) => line.level === "error").map((line) => line.rental);
console.log("出错的：", failed.join("、"));

for (const line of lines.filter((line) => line.rental === "r41")) {
  console.log("r41：", line.text);
}
```

打印出来：

```text
出错的： r41
r41： 开始租
r41： 付款公司没有回应
```

先找出是哪几次，再顺着编号看那一次从头到尾。四行的时候用眼睛也行，四十万行的时候，CloudWatch 里查的也是这两步，只是换一种写法。

有的东西别写进去：名字、电话、密码、整张卡号。看日志的人比你想的多，它存得也比你想的久。默认是**永远不删**，也就一直收存放的钱。每建一组日志，顺手定个期限，例如 14 天。

### 从一堆话，到一个数

日志适合出事以后去翻。没有人能一直盯着它看，所以还要把它变成数：这五分钟里错了几次，平均花了多久。这种随时间变的数，叫**指标**。很多指标 AWS 自己就在数，例如一个函数被叫了几次，错了几次。

**告警**看着一个指标，说的是一句话：看哪个数，多久看一次，到多少算出事。例如“五分钟里错了 5 次以上，就喊”。

它有三种样子：正常（`OK`），响了（`ALARM`），还有一种叫数据不足（`INSUFFICIENT_DATA`），就是没看到数，不知道好坏。

喊，是在**变样子的那一下**喊的。从正常变成响了，寄一封信。然后一直坏着，它一声不吭。所以收到一封信以后没有下文，不等于好了。想知道什么时候好的，要另外设一条：变回正常的时候，也寄一封。

### 半夜没人来

凌晨四点，没有人租滑雪板，也就没有数。这时该算好，还是算坏？四种都可以选：

| 没有数的时候 | 意思 | 用在哪 |
|---|---|---|
| `notBreaching` | 当作没事 | 数错误的：没有人来，当然没有错 |
| `breaching` | 当作出事 | 该一直有动静的，例如每分钟报一次平安 |
| `ignore` | 保持刚才的样子 | 数偶尔会断一下的 |
| `missing` | 默认的，变成数据不足 | 没想好的时候，就是它 |

选了第一种，也要知道它看不见什么。整个网站打不开了，一个请求都进不来，函数一次没跑，也就一次没错。错误数是漂亮的零，告警安安静静。

所以还要有一个从外面来敲门的：每隔几分钟打开一次网址，打不开就喊。它不问里面怎么了，只问还在不在。

### 半夜叫不叫你

设告警之前，先写后半句：收到以后，我做什么。写不出来的，就别让它半夜响。

| 发生了什么 | 怎么告诉你 | 收到做什么 |
|---|---|---|
| 付款连着失败 | 马上，叫醒 | 去看付款公司的公告，先挂通知停租 |
| 网址从外面打不开 | 马上，叫醒 | 看刚才有没有发布，有就退回去 |
| 处理器用到 80% | 白天看 | 客人没觉得慢，就先记着 |
| 日志比上周多一倍 | 白天看 | 找出是谁在唠叨 |

第三行最容易设错。它听起来很吓人，其实机器忙，说明它在干活。客人有没有觉得坏了，才值得把一个人从床上叫起来。

响过几次都不用管的，要么改数字，要么删掉。留着它，只会教会大家不看。

那辆车后来是车主自己来处理的。他住在隔壁那栋，一直以为响的是别人的。

## 主题 · CloudWatch：看日志和设告警

### 开始前问

1. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
2. 做过 Lambda 那个主题吗？知道日志在哪里看吗？
3. 有没有一个现在就能收信的邮箱？告警会寄到那里。

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账户：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 1 步运行函数起，函数和日志按量算；第 4 步建告警起，告警按月算。2026-12-27 查到的官方说法：每月 5 GB 日志、10 个告警指标（普通的一分钟告警，一个算一个）、一千封告警邮件不收钱，函数每月一百万次请求不收钱。照步骤做，连零头都用不到，可是整个账户合着算，别处用完了，这里就会收。
- **做到一半要走：** 照表删，建了几样删几样：先告警和函数，再日志、订阅和主题，最后收回临时加的权限。邮件还没确认就跳过退订，照样能删本次主题。
- **第二天查：** 账单里 CloudWatch、SNS 和 Lambda 那几行还涨不涨；表上的告警和日志组，是不是真的没了。
- 超出以后，`us-east-1` 写进日志每 GB 约 0.50 美元，一个标准告警每月约 0.10 美元，不含税。
- **日志默认永远不删。** 真的项目里，它是慢慢变贵的那种，所以第 2 步就设期限。
- 价格会变，各地区也不一样。开始之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，就在自己电脑上建这个文件夹，运行 `node try.mjs` 看日志，再做第 5 步的前一半，这两样不用账户。别的看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 邮箱只填对方自己的，由他自己填。不要对方的密码、验证码、密钥。
- 贴结果前，请他把邮箱和账户编号遮掉。
- 日志里不写名字、电话、密码，练习也一样，只用编号。

### 记下这次建的

**先起一个批号**：日期加三个随便的小写字母，例如 `1227kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 开头 | 函数用的角色 | `practice-orders-批号` | 角色的 ARN |
| 开头 | 内联权限 | `practice-watch-批号` | 没有编号，记名字 |
| 1 | 函数 | `practice-orders-批号` | `FunctionArn` 那一串 |
| 1 | 日志组，第一次运行时自动建 | `/aws/lambda/practice-orders-批号` | 名字写全 |
| 3 | 通知的主题 | `practice-alerts-批号` | `$TOPIC` 打出来的 ARN |
| 3 | 订阅，点过确认再填 | 自己的邮箱 | `SubscriptionArn` 那一串 |
| 4 | 告警 | `practice-orders-批号` | 没有编号，名字写全 |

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
mkdir ~/aws-practice/orders-$RUN &&
cd ~/aws-practice/orders-$RUN
```

成功了，再整段贴这两个文件：

```bash
cat > index.mjs <<'EOF'
function log(level, text, extra) {
  console.log({ level, text, ...extra });
}

export const handler = async (event) => {
  const order = event.order ?? "没有编号";
  const started = Date.now();
  log("info", "开始报名", { order });

  if (event.fail) {
    log("error", "座位表连不上", { order, ms: Date.now() - started });
    throw new Error("座位表连不上");
  }

  log("info", "报名成功", { order, ms: Date.now() - started });
  return { ok: true, order };
};
EOF
cat > try.mjs <<'EOF'
import { handler } from "./index.mjs";

console.log(await handler({ order: "a1" }));
await handler({ order: "a2", fail: true }).catch((error) => console.log("出错了：", error.message));
EOF
```

先在本地运行 `node try.mjs`，会打出六行，其中四行是日志。然后请对方在一个无痕窗口里登录管理员身份（用“开账户”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），做两件事。

先查权限，再建角色。把练习身份 Permissions 里的权限抄进表。正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，弄清来路再开始。

第一件，给函数建一个角色：IAM → Roles → Create role，先搜这次的名字，没有再建。AWS service 选 Lambda，权限只选 `AWSLambdaBasicExecutionRole`，名字 `practice-orders-批号`。ARN 马上填表。

第二件，给练习身份临时加一份内联权限，名字叫 `practice-watch-批号`。下面的五处 `批号` 换成自己的：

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
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-orders-批号"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::*:role/practice-orders-批号",
      "Condition": {
        "StringEquals": { "iam:PassedToService": "lambda.amazonaws.com" }
      }
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:FilterLogEvents",
        "logs:PutRetentionPolicy",
        "logs:DeleteLogGroup"
      ],
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-orders-批号*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "cloudwatch:PutMetricAlarm",
        "cloudwatch:DeleteAlarms"
      ],
      "Resource": "arn:aws:cloudwatch:us-east-1:*:alarm:practice-orders-批号"
    },
    {
      "Effect": "Allow",
      "Action": [
        "sns:CreateTopic",
        "sns:DeleteTopic",
        "sns:Subscribe",
        "sns:Unsubscribe",
        "sns:GetTopicAttributes",
        "sns:ListSubscriptionsByTopic"
      ],
      "Resource": "arn:aws:sns:us-east-1:*:practice-alerts-批号*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "lambda:ListFunctions",
        "logs:DescribeLogGroups",
        "cloudwatch:DescribeAlarms",
        "sns:ListTopics"
      ],
      "Resource": "*"
    }
  ]
}
```

用 Google、GitHub 账号登录的那种新账户，角色照建，权限不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 2 步）日志写成一项一项的，比写成一句话好在哪？
2. （第 4 步）没有人报名的那几个小时，告警该响吗？
3. （第 5 步）CPU 高了，和报名失败多了，哪个更该半夜叫醒人？

### 学完能做到

- 从一堆日志里，按编号找出一次请求发生了什么。
- 设一个告警，亲眼看到它响、寄信、再恢复。
- 说得出什么该叫醒人，什么第二天再看就行。

### 不讲

追踪一个请求穿过几个服务、画大的看板、在服务器上装收日志的程序、别家的监控工具。

### 依据

[AWS：日志组和保留多久](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html)、[AWS：Lambda 的日志写成 JSON](https://docs.aws.amazon.com/lambda/latest/dg/nodejs-logging.html)、[AWS：按条件找日志](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/FilterAndPatternSyntax.html)、[AWS：Lambda 的指标](https://docs.aws.amazon.com/lambda/latest/dg/monitoring-metrics-types.html)、[AWS：告警怎么判断](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarm-evaluation.html)、[AWS：用邮件收通知](https://docs.aws.amazon.com/sns/latest/dg/sns-email-notifications.html)、价格：[CloudWatch](https://aws.amazon.com/cloudwatch/pricing/)、[SNS](https://aws.amazon.com/sns/pricing/)、[Lambda](https://aws.amazon.com/lambda/pricing/)

安全复核（2026-12-28）：[告警类型和权限](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_DescribeAlarms.html)、[写入告警](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_PutMetricAlarm.html)、[主题重名](https://docs.aws.amazon.com/sns/latest/api/API_CreateTopic.html)、[删除主题](https://docs.aws.amazon.com/sns/latest/api/API_DeleteTopic.html)。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把函数放上去，叫它几次，其中两次失败 | 两次失败的回答里有 `FunctionError` |
| 2 | 从日志里找出失败的编号，再给日志设期限 | 说得出是哪两个编号、为什么失败；日志只留 1 天 |
| 3 | 建一个通知的地方，用邮箱确认 | 收到确认信，点过确认 |
| 4 | 设一个告警，故意弄坏，等它响，再等它恢复 | 收到一封写着 ALARM 的信；状态后来回到 OK |
| 5 | 给周末学校的报名网站挑三个告警，再删干净，收回权限 | 每个都说得出谁收、收到做什么；“清理”每一样都查过 |

### 清理

第 5 步的后一半就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

命令里的名字和编号都从表上贴，不靠变量，都加 `--region us-east-1`。

- **告警：** 请管理员按第 4 步回读设置。创建记录、维度和动作仍对得上才 `aws cloudwatch delete-alarms --alarm-names 表上的告警`。
- **通知：** 已确认的，核对主题和自己的邮箱，用 `aws sns unsubscribe --subscription-arn 表上订阅的ARN`。待确认的跳过。确认主题是这次新建、没有别人的订阅，再 `aws sns delete-topic --topic-arn 表上主题的ARN`。
- **函数：** `aws lambda delete-function --function-name 表上函数的ARN`。
- **日志：** 没调用过，可能没有日志。用第 1 步的查询对全名，确认本次新建、没人合用且还在，才删。`aws logs delete-log-group --log-group-name 表上的日志组`。
- **确认真的删掉了：** 把第 1 步查同名的那四条再跑一遍，表上的这几样都没有了。报错不算。
- **换个地方再查一遍：** 在管理员窗口打开 CloudWatch 的 All alarms、Log groups，再打开 SNS 的 Topics 和 Subscriptions，地区先看 `us-east-1`，再看自己平时常用的那个。它们是分地区看的。以前设过预算提醒的，那一个不要动；不认识的记下来，不删。
- **角色：** 管理员窗口的 IAM → Roles，对上 ARN，删掉这次建的那个。
- **收回权限：** 以上都确认了，从练习身份上删掉内联权限 `practice-watch-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws cloudwatch describe-alarms --region us-east-1`，应该是没有权限（`AccessDenied`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 CloudWatch、SNS 和 Lambda 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先造一点事故，才有东西可看。
- 建之前请他说一次按什么收费、怎么删，他同意才建。
- 建之前先查四样，都加 `--region us-east-1`：`aws lambda list-functions --query "Functions[].FunctionName"`、`aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/practice-orders-$RUN"`、`aws sns list-topics`、`aws cloudwatch describe-alarms --alarm-name-prefix "practice-orders-$RUN" --alarm-types MetricAlarm CompositeAlarm LogAlarm`。最后一条请管理员用有全范围读取权限的身份查，默认只查指标告警，会漏掉复合和日志告警。工具不支持、查不全就停。四样都查成功，没一个同名才往下。撞了先按旧表结清角色和临时权限，再换批从头查。主题同名会返回旧的，写指标告警可能覆盖旧设置。
- 命令他没见过，直接给，一条一条跑，说清每条做什么：
  - `ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
  - `ROLE="arn:aws:iam::$ACCOUNT:role/practice-orders-$RUN"`
  - `zip function.zip index.mjs`
  - `aws lambda create-function --function-name "practice-orders-$RUN" --runtime nodejs24.x --handler index.handler --role "$ROLE" --zip-file fileb://function.zip --logging-config LogFormat=JSON --region us-east-1`，打出来的 `FunctionArn` 马上填表。没有回音，先跑上面查函数那条
  - `aws lambda invoke --function-name "practice-orders-$RUN" --cli-binary-format raw-in-base64-out --payload '{"order":"b1"}' out.json --region us-east-1`
- 必讲：`LogFormat=JSON` 是让日志按一项一项存，不是一整句话，下一步才查得动。
- 只说要求：再叫它四次，编号 b2 到 b5，其中两次带上 `"fail":true`，由他自己挑，先不告诉你是哪两次。
- 换了终端，变量就空了：先看还是同一个账户，再从表上贴回 `RUN`，第 4 步用的 `TOPIC` 也一样，`echo` 看过才往下。
- 提示：① 说角色不能用，先核对创建记录。只有确认请求被拒、函数没建成，才等角色生效后再试；说函数还在 Pending，等几秒再叫。 ② 失败的写法是 `'{"order":"b2","fail":true}'`。 ③ 每次的回答在 `out.json`，会被下一次盖掉。
- 过关前问：失败的那次，`StatusCode` 也是 200，为什么？
- 参考答案：200 说的是“我替你叫到它了”。它自己有没有出错，看 `FunctionError`。只看状态码，会以为一切都好。

**第 2 步**
- 先讲：现在假装你不知道谁失败了。用户只说：“我刚才报不上名。”
- 只说要求：先用 `aws logs filter-log-events --log-group-name "/aws/lambda/practice-orders-$RUN" --filter-pattern '{ $.message.level = "error" }' --query "events[].message" --output text --region us-east-1` 找出失败的编号；再改这条命令，把其中一个编号从头到尾的日志都找出来。
- 提示：① 日志晚几秒到，空的就等一会儿再跑。 ② 花括号里写的是“哪一项等于什么”。 ③ 我们写的那几项都在 `message` 里面，编号是 `$.message.order`。
- 必讲：每行都带着编号，才能把同一次请求串起来。
- 接着请他设期限：`aws logs put-retention-policy --log-group-name "/aws/lambda/practice-orders-$RUN" --retention-in-days 1 --region us-east-1`。只对表上这一组做：旧的日志组设成 1 天，以前的就没了。
- 过关前问：有人提议把报名人的电话也写进日志，方便查，你怎么说？
- 参考答案：过滤改成 `'{ $.message.order = "b2" }'`，先看到开始报名，再看到座位表连不上。电话不写，写编号，要查时再凭编号去数据库里找；日志看的人多、存得久，漏了收不回来。期限不设，就一直存、一直收钱。

**第 3 步**
- 先讲：告警响了，得有人听见。
- 必讲：SNS 是传话的。主题（topic）像一个群，订阅（subscription）是谁在群里。告警只管往群里喊。
- 先跑一次 `aws sns list-topics --region us-east-1`，还是没有这次的名字，再给命令：`TOPIC=$(aws sns create-topic --name "practice-alerts-$RUN" --region us-east-1 --query TopicArn --output text)`，`echo "$TOPIC"`，**马上填进表，不等确认信**。没回音或断线，先恢复批号、核身份，再列主题。核对本批创建前的清单、创建事件、身份和地区。确认是这次新建才 `TOPIC='核实的完整ARN'`，再 `echo "$TOPIC"` 对表。核不清就停，不再创建。然后 `aws sns subscribe --topic-arn "$TOPIC" --protocol email --notification-endpoint 自己的邮箱 --region us-east-1`。
- 提示：① 确认信可能在垃圾邮件里，寄信的是 AWS Notifications。 ② 点信里的 Confirm subscription，信里别的链接不用点，有一个是退订。 ③ 用 `aws sns list-subscriptions-by-topic --topic-arn "$TOPIC" --region us-east-1` 看，还写着 `PendingConfirmation` 就是没确认。确认了，再补 `SubscriptionArn` 那一行。
- 过关前问：为什么要你点一下确认，它才肯寄？
- 参考答案：不然谁都能拿你的邮箱去订，寄一堆信给你。没确认就去设告警，响了也没人知道。

**第 4 步**
- 先讲：告警就是一句话：看哪个数，多久看一次，到多少就喊。
- 只说要求：先请他用自己的话说完这句：“这个函数，一分钟里失败……次，就……”。再把它换成命令。
- 先把第 1 步查告警那条再跑一次，查得全、仍无同名，才往下。命令直接给，请他指出自己那句话的每一部分写在哪。先把名字记成“准备建”，再核 `echo "$TOPIC"` 和批号：

```text
aws cloudwatch put-metric-alarm \
  --alarm-name "practice-orders-$RUN" \
  --namespace AWS/Lambda --metric-name Errors \
  --dimensions "Name=FunctionName,Value=practice-orders-$RUN" \
  --statistic Sum --period 60 --evaluation-periods 1 \
  --threshold 1 --comparison-operator GreaterThanOrEqualToThreshold \
  --treat-missing-data notBreaching \
  --alarm-actions "$TOPIC" --region us-east-1
```

- 成功时可以没有输出。马上 `echo $?` 看退出码，0 才继续验收。用第 1 步的告警查询回读，核对全名、`AWS/Lambda` 的 `Errors`、`FunctionName` 是本批函数、`AlarmActions` 只有表上的主题，动作已启用。都对才记建成。断线或报错先查创建记录和现状，不要再写一遍。

- 然后再失败一次，等两三分钟看邮箱，再等几分钟看状态回到 OK：`aws cloudwatch describe-alarms --alarm-names "practice-orders-$RUN" --query "MetricAlarms[].StateValue" --region us-east-1`。
- 提示：① 刚建好是 `INSUFFICIENT_DATA`，等一两分钟。 ② 状态变了却没有信，先看订阅确认没有。 ③ 状态一直不变，看函数名是不是一个字都没错，错了也不会报错。
- 过关前问：`--treat-missing-data notBreaching` 不写会怎样？恢复的时候为什么没有信？
- 参考答案：半夜没人报名，就没有数据。写了它，没有数据当作没事；不写，状态会停在数据不足，看不出是好是坏。这里只设了响的时候寄信，恢复也想收，要加 `--ok-actions`。

**第 5 步**
- 先讲：天天响的告警，过一个星期就没人看了。
- 场景：周末学校教英语、数学和编程，只有两个人管，网站有报名、付款、发确认信。
- 只说要求：挑三个告警，每个写四样：看什么数、到多少、谁收、收到以后先做什么。写不出最后一样的，换一个。
- 提示：① 从用户那边想：他做不成什么？ ② 哪些要马上叫人，哪些第二天看就行？ ③ 有没有一种坏，是连一条错误都没有的？
- 过关前问：如果整个网站都打不开了，函数一次都没被叫到，刚才那个告警会响吗？
- 参考答案：不会，没有请求就没有错误。所以还要从外面定时来敲一次门，或者看报名数是不是突然没了。三个例子：报名失败比平时多、付款失败、确认信没寄出去；日志变多、费用变多，第二天看就行。写得出收到以后做什么，就算过。
- 然后照“清理”一样一样做。

### 跳过小题的答案（只给 AI 看）

1. 能按某一项去找、去数，不用猜字句怎么写。
2. 不该，没有人来是正常的。可是平时很忙的时候突然没人，就该看一眼。
3. 报名失败。用户真的做不成事了；CPU 高，用户不一定有感觉。

### 常见错误（只给 AI 看）

- 告警设好了，邮件没点确认。
- 从来没有弄坏过一次，不知道它到底会不会响。
- 日志里写了密码和电话。
- 日志没设期限，过一年才发现在付存放的钱。

### 讲清楚

1. 日志、指标、告警，各回答什么问题？
2. 英文试一句：How would you know if your service is down at 3 a.m.?

答案要点（只给 AI 看）：

1. 日志说这一次发生了什么；指标说总体多了还是少了；告警说现在要不要叫人。
2. An alarm watches the error count and an outside check calls the site every minute. If either fails, the person on call gets a message with the first thing to do.

### 下一个主题

查账单，把不用的删掉。
