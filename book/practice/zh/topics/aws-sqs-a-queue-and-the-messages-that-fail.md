---
name: 队列：慢的放后面，失败的留下来
line: 一封信寄不出去。排在前面的两封，每封寄了三遍。
need: 做过“Lambda：不用管服务器的函数”，看得懂 async 和 await；只在本机做的，不用账户
time: 约 60 分钟
out: 一个坏一封只重试一封的寄信程序，和一个放坏信的地方
where: aws-practice
paid: aws
checked: 2026-12-30
---
## 讲解

钟表铺的老师傅面前，放着一排牛皮纸袋。

一个袋子一块表，袋子上写着谁的，哪儿不走。早上收进来的，排在后面。来的人把表交了，拿张条子，就去买菜，不用站在柜台前面看他修。

这天轮到一块表，打开来，里面进过海水，整个锈成一块。老师傅看了很久，合上，放回最前面。

第二天早上，他又打开了它。

### 先收下，慢慢做

有些活慢，或者要靠别人，寄信、做图、开收据。让人在页面上等着做完，等得久，还常常跟着一起坏：寄信的那家出了问题，报名也报不上了。

队列就是那排纸袋。来的人放下一件，马上走。后面有人一件一件拿去做，做得慢，袋子就多排几个，前面的人不知道。AWS 上做这件事的叫 SQS，一件叫一条 message，消息。

它换来的是一句老实话要改。页面不能再说“信寄出去了”，只能说“收到了，信稍后寄到”。

### 拿走，不是拿掉

从队列里拿一条，它不会马上消失，只是藏起来一会儿，别人暂时看不见。这段时间叫 visibility timeout。你做完了，去说一声“删掉”，它才真的没了。没说，时间一到，它自己又冒出来，给下一个人。

所以做到一半停电，活不会丢。代价是，有时候会做两遍：你做完了，正要去说“删掉”，断线了，它又冒了出来。平常的那种队列，官方本来就只答应至少送到一次，偶尔会多一次，顺序也可能换。

做两遍会不会出事，要自己想好。寄信多寄一封，难看。扣钱多扣一次，就不是难看了。给每件事一个号，做之前先看看这个号做过没有，是最常见的办法。

### 坏的那一条

那块锈表，就是一条怎么做都会坏的消息。没人管，它会一直冒出来，一直坏，占着手。

办法是给一个数：拿出来几次还没做成，就别再试了，挪到旁边另一个队列里。那里叫 dead-letter queue，常写 DLQ，专门放做不成的。前面的接着走，坏的留着，等人来看。

下面三块表，中间那块修不好，最多试三次。存成 `bench.mjs`，用 `node bench.mjs` 跑一下：

```js
const queue = [
  { who: '老周的怀表', tries: 0 },
  { who: '海边捞的那块', tries: 0 },
  { who: '阿禾的闹钟', tries: 0 },
];
const aside = [];

while (queue.length > 0) {
  const watch = queue.shift();
  watch.tries += 1;
  if (watch.who !== '海边捞的那块') {
    console.log(`${watch.who}，修好了`);
  } else if (watch.tries < 3) {
    console.log(`${watch.who}，第 ${watch.tries} 次没修好，放回去`);
    queue.push(watch);
  } else {
    console.log(`${watch.who}，第 ${watch.tries} 次没修好，放旁边`);
    aside.push(watch);
  }
}
console.log(`旁边放着 ${aside.length} 块`);
```

打印出来：

```text
老周的怀表，修好了
海边捞的那块，第 1 次没修好，放回去
阿禾的闹钟，修好了
海边捞的那块，第 2 次没修好，放回去
海边捞的那块，第 3 次没修好，放旁边
旁边放着 1 块
```

试几次，看坏的是什么。网断了一下，多试几次就好。名字写错了，试一百次也还是错的。

旁边那个队列，只有有人去看才算数。它也会到期，默认四天，最多设到十四天，到了就真的没了。所以要设一个告警：里面有一条，就喊人。

### 一次给你一把

把队列接到 Lambda 上，它会一次塞给函数好几条，省事，也省钱。坑也在这里。

一把五条，第三条坏了，函数抛了错。Lambda 只知道这一把没成，五条全放回去。前面两条其实已经寄了，过一会儿又寄一遍。

要改两处。一处在接线上，打开 `ReportBatchItemFailures`，意思是这个函数会告诉你哪几条没成。另一处在函数里，一条一条接住错，最后交回一张单子，只写没成的那几条。空单子，就是全成了。

还有个时间要配好。藏起来的时间，要比函数最多跑的时间长得多，官方建议六倍。短了，这边还在寄，那边又冒出来给了别人。

### 排队的看得见

加了队列，不等于变快了，只是把等的地方换了。要一直看两个数：还排着几条，最老的那条等了多久。第二个更要紧，排着一千条，两分钟寄得完，没事；只排着三条，最老的等了六个钟头，就是有人停在那儿了。

老师傅后来把那块表放在橱窗里，写着：非卖。

## 主题 · 队列：慢的放后面，失败的留下来

### 开始前问

1. 做过“Lambda：不用管服务器的函数”吗？`try … catch` 写过吗？
2. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
3. 这次想花钱做完整的，还是只在自己电脑上做？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 4 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账户：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 1 到 3 步不收，都在本机。第 4 步起，SQS 按请求次数收，函数按次数和时间收。2026-12-30 查到的 `us-east-1` 标价，平常的那种队列，每月头一百万次请求不收，往后每一百万次 0.40 美元；函数每一百万次 0.20 美元，另算运行时间。
- **接到函数上以后，没有消息也在花次数。** Lambda 会一直去问队列有没有新的，每问一次算一次请求。练一两个钟头，离一百万次很远；忘了关，它会一直问下去。
- **做到一半要走：** 先删接线，它就不问了；再照表删函数、两个队列、日志和角色，最后收回权限。
- **第二天查：** 账单里 Simple Queue Service、Lambda 和 CloudWatch 那几行还涨不涨；表上的几样是不是真的没了。
- 价格会变，各地区也不一样。开始之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，做第 1、2、3、5 步，用下面那个假的队列，不用账户。第 4 步看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 消息里只写编的名字，也没有真的信寄出去，只在日志里打一行。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号遮掉。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **有人一早上收到三封一样的确认信**
> 报名成功以后，确认信放进队列，由函数 `index.mjs` 慢慢寄。上线两周，有四位家长说收到三封一样的。同一时间，还有一位一封都没收到。
> 验收：一封寄不成，不连累别的；寄不成的留得住，看得到是谁的，修好以后能再寄。

### 记下这次建的

第 4 步之前再填。**先起一个批号**：日期加三个随便的小写字母，例如 `1230kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 4 | 函数用的角色 | `practice-letters-批号` | 角色的 ARN |
| 4 | 内联权限 | `practice-letters-批号` | 没有编号，记名字 |
| 4 | 放坏信的队列 | `practice-letters-批号-failed` | 队列的网址 |
| 4 | 队列 | `practice-letters-批号` | 队列的网址 |
| 4 | 函数 | `practice-letters-批号` | `FunctionArn` 那一串 |
| 4 | 接线 | 没有名字 | `UUID` 那一串 |
| 4 | 日志组，第一次叫醒时自动建 | `/aws/lambda/practice-letters-批号` | 名字写全 |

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
mkdir ~/aws-practice/letters-$RUN &&
cd ~/aws-practice/letters-$RUN
```

成功了，再新建两个文件。`index.mjs` 是上线两周的那个函数，**先不要改，也不要告诉对方哪里有毛病**：

```js
async function send(letter) {
  if (!letter.address) throw new Error("没有写寄到哪儿");
  console.log("寄出：" + letter.no + " " + letter.student);
}

export const handler = async (event) => {
  for (const record of event.Records) {
    await send(JSON.parse(record.body));
  }
};
```

`queue.mjs` 是一个假的队列，只在这台电脑上用。真的 SQS 规矩多得多，它只学了四样：一次给一把，没成的再冒出来，试满三次挪到旁边，看函数交回来的单子：

```js
import { handler } from "./index.mjs";

const letters = [
  { no: "L1", student: "小林", address: "一号楼" },
  { no: "L2", student: "阿雅", address: "三号楼" },
  { no: "L3", student: "小周" },
  { no: "L4", student: "小北", address: "二号楼" },
  { no: "L5", student: "阿青", address: "五号楼" },
];
const maxTries = 3;
let waiting = letters.map((letter, i) => ({ messageId: "m" + (i + 1), body: JSON.stringify(letter), tries: 0 }));
const failed = [];

for (let round = 1; waiting.length > 0; round += 1) {
  const batch = waiting;
  for (const message of batch) message.tries += 1;
  console.log(`第 ${round} 把，${batch.length} 条`);

  let again = batch;
  try {
    const answer = await handler({ Records: batch.map(({ messageId, body }) => ({ messageId, body })) });
    const list = answer?.batchItemFailures ?? [];
    again = batch.filter((message) => list.some((one) => one.itemIdentifier === message.messageId));
  } catch (error) {
    console.log("  函数摔了：" + error.message);
  }

  waiting = again.filter((message) => message.tries < maxTries);
  failed.push(...again.filter((message) => message.tries >= maxTries));
}
console.log("旁边放着：" + (failed.map((message) => message.body).join(" ") || "没有"));
```

运行：`node queue.mjs`。

第 4 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账户”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），做两件事。**先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停，弄清来路再开始。

第一件，给函数建一个角色：IAM → Roles 里先搜这次的名字，没有，再 Create role，AWS service 选 Lambda，权限只选 `AWSLambdaBasicExecutionRole`，名字 `practice-letters-批号`，它够写日志。ARN 马上填表。建好以后点进去，Add permissions → Create inline policy，贴这一段（`批号` 换成自己的），名字 `read-letters`，它只能从这一个队列里拿：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-letters-批号"
    }
  ]
}
```

AWS 有一份现成的 `AWSLambdaSQSQueueExecutionRole`，一勾就行，可是它管得到账户里所有的队列，所以不用。

第二件，给练习身份临时加一份内联权限，名字也叫 `practice-letters-批号`。上面那份是函数自己跑的时候用的，这份是你敲命令的时候用的，两回事。下面的五处 `批号` 换成自己的：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "sqs:CreateQueue",
        "sqs:GetQueueAttributes",
        "sqs:GetQueueUrl",
        "sqs:SendMessage",
        "sqs:ReceiveMessage",
        "sqs:DeleteMessage",
        "sqs:StartMessageMoveTask",
        "sqs:DeleteQueue"
      ],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-letters-批号*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:UpdateFunctionCode",
        "lambda:DeleteFunction"
      ],
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-letters-批号"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::*:role/practice-letters-批号",
      "Condition": { "StringEquals": { "iam:PassedToService": "lambda.amazonaws.com" } }
    },
    {
      "Effect": "Allow",
      "Action": ["lambda:CreateEventSourceMapping", "lambda:DeleteEventSourceMapping"],
      "Resource": "*",
      "Condition": {
        "ArnLike": { "lambda:FunctionArn": "arn:aws:lambda:us-east-1:*:function:practice-letters-批号" }
      }
    },
    {
      "Effect": "Allow",
      "Action": ["logs:FilterLogEvents", "logs:DeleteLogGroup"],
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-letters-批号*"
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

用 Google、GitHub 账号登录的那种新账户，角色照建，权限不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）从队列里拿走一条，它就没了吗？
2. （第 2 步）一把五条，坏了一条，函数抛错，会怎样？
3. （第 4 步）放坏信的队列里有了一条，谁会知道？

### 学完能做到

- 说得出为什么同一条消息会做两遍，怎么让做两遍不出事。
- 写一个函数，只把没成的那几条交回去。
- 给队列配一个放坏信的地方，修好以后再放回去做一遍。

### 不讲

按顺序的 FIFO 队列、自己写程序去拿、把很大的东西放进队列、延迟多久再给、加密。

### 依据

[AWS：平常的队列答应什么](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html)、[AWS：藏起来多久](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)、[AWS：放坏信的队列](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html)、[AWS：队列接到函数上](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html)、[AWS：只交回没成的](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html)、[AWS：把坏信放回去](https://docs.aws.amazon.com/cli/latest/reference/sqs/start-message-move-task.html)、价格：[SQS](https://aws.amazon.com/sqs/pricing/)、[Lambda](https://aws.amazon.com/lambda/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑假的队列，数每个人收到几封 | 小林、阿雅各三封，小北、阿青一封都没有；说得出为什么是这四位 |
| 2 | 改 `index.mjs`：一条一条接住，只交回没成的 | 四个人各一封；旁边只放着 L3 |
| 3 | 想好“做两遍”怎么办：给一条已经寄过的，再来一次，它不寄 | 假的队列里放两条一样的 L1，只寄出一封 |
| 4 | （要花钱）建两个队列、函数和接线，发五条；修好 L3 再放回去 | 日志里先四行“寄出”，修好以后多一行；放坏信的队列从 1 变回 0 |
| 5 | 写修改说明，答一条审查意见 | 说明里有每个人前后各收到几封；写明了还没管的是什么 |
| 6 | 删干净，收回权限；只在本机做的，说出要删哪几样、先删哪样 | “清理”里每一样都查过，贴了结果 |

### 清理

第 6 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

命令里的名字和编号都从表上贴，不靠变量，都加 `--region us-east-1`。

- **接线，最先删：** `aws lambda delete-event-source-mapping --uuid 表上的UUID`。它要删一会儿，用 `aws lambda list-event-source-mappings --function-name 表上函数的ARN` 看，空了再往下。
- **函数：** `aws lambda delete-function --function-name 表上函数的ARN`。
- **两个队列：** `aws sqs delete-queue --queue-url 表上的网址`，一个一次。里面的消息会跟着没，坏信要留的先抄下来。删了以后，最多要一分钟才看不见；同名的，六十秒以后才能再建。
- **日志：** 确认是这次新建、没人合用而且还在，才 `aws logs delete-log-group --log-group-name 表上的日志组`。
- **确认真的删掉了：** 把第 4 步查同名的那几条再跑一遍，表上的都没有了。报错不算。
- **换个地方再查一遍：** 在管理员窗口打开 SQS、Lambda 和 CloudWatch 的 Log groups，地区先看 `us-east-1`，再看自己平时常用的那个。它们是分地区看的。不认识的记下来，不删。
- **角色：** 管理员窗口的 IAM → Roles，对上 ARN，删掉 `practice-letters-批号`。
- **收回权限：** 以上都确认了，从练习身份上删掉内联权限 `practice-letters-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws sqs list-queues --region us-east-1`，应该是没有权限（报错里有 `AccessDenied`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 Simple Queue Service、Lambda 和 CloudWatch 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。
- **本机的文件：** 都是编的，留着或者删掉都行。

### 每步怎么带（只给 AI 看）

AWS 的命令他没见过，直接给，一条一条跑，说清每条做什么。

**第 1 步**
- 先请他猜：五封信，一封没写地址，谁会受影响？再跑。
- 打出来三把，每把都是小林、阿雅寄出，然后“函数摔了：没有写寄到哪儿”。最后旁边放着五条，连寄过三遍的两条也在里面。
- 必讲：小北、阿青没有错，排在坏的后面，轮不到。三次都这样，也跟着被挪到旁边了。票里只说有一位没收到，是因为只有一位来问。
- 提示：① 第三条摔了以后，`for` 还往下走吗？ ② 队列知道前两条寄成了吗？
- 过关前问：把 `maxTries` 改成 1，就不会收到三封了。行吗？
- 参考答案：重复是没了，可是网断一下也再没有第二次，小北和阿青还是收不到。毛病在一把一起算，不在试几次。

**第 2 步**
- 只说要求：一条坏了，别的照样寄；最后告诉队列哪几条没成。
- 提示：① `try` 放在循环里面。 ② 交回去的样子是 `{ batchItemFailures: [{ itemIdentifier: 那条的 messageId }] }`。 ③ `JSON.parse` 也放进 `try` 里，写坏的内容一样会摔。
- 请他在 `catch` 里打一行日志：哪一条，为什么。不打，坏信去了旁边，没人知道原因。
- 过关前问：`catch` 里只打日志，不交单子，会怎样？
- 参考答案：队列以为全成了，把 L3 删掉。小周的信没有寄，也没有留下。这比三封一样的更糟。

**第 3 步**
- 先讲：改好以后，还是可能来两遍。寄完了，说“删掉”的那一下断了，它会再冒出来。
- 在 `queue.mjs` 的 `letters` 里，把 L1 那一行抄两遍。
- 只说要求：同一个 `no`，只寄一封。先放在内存里，用一个 `Set`。
- 提示：① 用信自己的号，不用 `messageId`。同一封信要是发了两次，两条的 `messageId` 不一样。 ② 寄成了再记，没寄成不记。
- 过关前问：用 `Set` 记在函数里，真的上线够不够？
- 参考答案：不够。函数会开好几份，各记各的，睡一觉醒来也忘了。要记在外面，例如 DynamoDB，用带条件的写。寄完了、还没记上就断了，照样会多一封，所以最好寄信的那家也认这个号。

**第 4 步**
- 建之前请他说一次按什么收费、怎么删，他同意才建。先查三样，都没有同名才往下：`aws sqs list-queues --queue-name-prefix "practice-letters-$RUN" --region us-east-1`、`aws lambda list-functions --query "Functions[].FunctionName" --region us-east-1`、`aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/practice-letters-$RUN" --query "logGroups[].logGroupName" --region us-east-1`。
- 队列，先建放坏信的，网址都马上填表：
  - `N="practice-letters-$RUN"; ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
  - `BAD=$(aws sqs create-queue --queue-name "$N-failed" --attributes MessageRetentionPeriod=1209600 --query QueueUrl --output text --region us-east-1); echo "$BAD"`
  - 新建 `queue.json`，中间的账户编号和批号换成自己的：

    ```text
    {
      "VisibilityTimeout": "30",
      "RedrivePolicy": "{\"deadLetterTargetArn\":\"arn:aws:sqs:us-east-1:账户编号:practice-letters-批号-failed\",\"maxReceiveCount\":\"3\"}"
    }
    ```

  - `Q=$(aws sqs create-queue --queue-name "$N" --attributes file://queue.json --query QueueUrl --output text --region us-east-1); echo "$Q"`
- 函数和接线：
  - `zip function.zip index.mjs`
  - `aws lambda create-function --function-name "$N" --runtime nodejs24.x --handler index.handler --role "arn:aws:iam::$ACCOUNT:role/$N" --zip-file fileb://function.zip --region us-east-1`，`FunctionArn` 马上填表
  - `aws lambda create-event-source-mapping --function-name "$N" --event-source-arn "arn:aws:sqs:us-east-1:$ACCOUNT:$N" --function-response-types ReportBatchItemFailures --region us-east-1`，`UUID` 马上填表
- 必讲：函数默认最多跑 3 秒，藏 30 秒，比六倍还长。试三次是为了练习看得快，官方建议至少五次。
- 发五条，请他自己改内容：`aws sqs send-message --queue-url "$Q" --message-body '{"no":"L1","student":"小林","address":"一号楼"}' --region us-east-1`。L3 不写 `address`。
- 看日志：`aws logs filter-log-events --log-group-name "/aws/lambda/$N" --query "events[].message" --output text --region us-east-1`。L3 要失败三次，每次隔 30 秒，等两分钟再看旁边：`aws sqs get-queue-attributes --queue-url "$BAD" --attribute-names ApproximateNumberOfMessages --region us-east-1`，是 1。
- 看是谁：`aws sqs receive-message --queue-url "$BAD" --visibility-timeout 5 --region us-east-1`。只看，不删。
- 修 L3：这里的规矩改成“没写地址的，寄到前台”，改 `send`，`aws lambda update-function-code --function-name "$N" --zip-file fileb://function.zip --region us-east-1`，打包别忘了。再放回去：`aws sqs start-message-move-task --source-arn "arn:aws:sqs:us-east-1:$ACCOUNT:$N-failed" --region us-east-1`。
- 提示：① 说角色不能用，等几秒再试。 ② 旁边一直是 0，看 `queue.json` 里的编号对不对，再看接线是不是 `Enabled`。 ③ 数字是大概的，慢几秒正常。
- 过关前问：没修好就放回去，会怎样？
- 参考答案：再坏三次，再回来，日志里多一堆一样的错。所以先看清原因，修好，再放。

**第 5 步**
- 修改说明，三五句：谁收到几封，为什么，改了哪两处，坏信去哪儿看，还没管的是什么。至少要写出还没有告警，和“做两遍”只记在内存里。
- 审查意见：“坏信队列没必要吧，把试的次数调到一千，总会寄出去的。”请他回。
- 提示：① L3 试一千次，会多出一个地址吗？ ② 这段时间，它占着什么？
- 过关前问：什么样的错，多试几次是对的？
- 参考答案：网断了，那边太忙，过一会儿就好的。内容本身写错的，试几次都一样，早点挪开，早点有人看。

**第 6 步**
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 过关前问：为什么接线要最先删？
- 参考答案：它一直在去问队列，每问一次都算次数。先删了队列，它还会接着问，问不到，日志里全是错。

### 跳过小题的答案（只给 AI 看）

1. 没有，只是藏起来一会儿。做完要说一声删掉，不说，时间到了又出来。
2. 五条都算没成，全放回去，做过的会再做一遍。
3. 没有人会知道，除非有人去看，或者设了告警。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`index.mjs`：

```js not-run
const sent = new Set(); // 只在这一份函数里记得，换一份就忘了

async function send(letter) {
  if (sent.has(letter.no)) return console.log("寄过了，不再寄：" + letter.no);
  if (!letter.address) throw new Error("没有写寄到哪儿");
  console.log("寄出：" + letter.no + " " + letter.student);
  sent.add(letter.no);
}

export const handler = async (event) => {
  const batchItemFailures = [];
  for (const record of event.Records) {
    try {
      await send(JSON.parse(record.body));
    } catch (error) {
      console.log("没寄成：" + record.messageId + " " + error.message);
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }
  return { batchItemFailures };
};
```

### 常见错误（只给 AI 看）

- 函数里写好了单子，接线上忘了打开 `ReportBatchItemFailures`。没有人看这张单子，坏的那条也当成做成了，删掉了。
- 藏的时间比函数跑的时间短，同一条同时有两个人在做。
- 把密码、整张报名表放进消息里。消息会留在坏信队列里十四天，谁有权限谁看得到。放一个号，要用时再去查。
- 建了坏信队列，一年没有打开过。
- 页面上写“信已寄出”。这时候只是排上了队。

### 讲清楚

1. 产品问：以前点完就说“信已寄出”，现在怎么改成了“稍后寄到”？你怎么说？
2. 英文试一句：What happens when one message in a batch keeps failing?

答案要点（只给 AI 看）：

1. 现在报名不用等寄信，寄信的那家坏了，也还报得上名。代价是点完的那一刻，信还在排队，照实说“稍后”。一直没寄成的，我们看得到是谁。
2. The function reports only that message, so the others are not sent again. After a few tries it moves to a dead-letter queue, where someone can read it, fix the cause and send it back.

### 下一个主题

一件事发生了，几处都要知道：不用一处一处去叫。
