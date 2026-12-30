---
name: 一步一步来：等待和重试
line: 程序说好等三天再退钱。第二天，它重启了。
need: 做过“Lambda：不用管服务器的函数”，看得懂 JSON 和 async；只在本机做的，不用账户
time: 约 60 分钟
out: 一张写着等多久、错了怎么办的流程单，关了再开，它还记得走到哪
where: aws-practice
paid: aws
checked: 2026-12-30
---
## 讲解

盆里的面团盖着湿布，放在暖气边上。

冰箱门上贴着一张纸：一，和面；二，等，到两倍大；三，揉；四，再等四十分钟；五，进炉子。第二条后面打了个勾，写着“三点十分开始”。

奶奶去接孩子了。爷爷进了厨房，看了一眼纸，又看了一眼钟，把布掀开，按了按。

面不知道换了人。

### 记在脑子里的步骤

有些事不是一口气做得完的。退一笔钱，要先等三天，让人可以反悔；到了日子，去银行退；银行忙，过一会儿再试；退成了，写封信。

写成一段代码，`await` 一句接一句，读起来很清楚。中间那句“等三天”，写成 `sleep`。

三天里，这个程序不能关。更新一次代码，重启，等着的那几笔就没了。没有报错，因为记得这件事的，只有刚才关掉的那一个。

Lambda 也帮不上。一个普通的函数最多跑 30 分钟，等三天，它等不起，等的时候还在按时间收钱。

### 贴在冰箱上

办法是把步骤写在外面，走到哪儿也记在外面。AWS 上做这件事的叫 Step Functions。你交给它一张 JSON 写的单子，叫 state machine，状态机。单子上一格一格，每一格叫一个 state。照着单子走一趟，叫一次 execution。

常用的就这几种格子：

| 格子 | 做什么 |
|---|---|
| `Task` | 去叫一个函数，或者别的服务 |
| `Wait` | 等，几秒，或者等到哪一刻，最长可以等一年 |
| `Choice` | 看一眼，走哪条路 |
| `Succeed`、`Fail` | 到头了 |

平常的那一种叫 Standard。等着的时候，没有程序开着，也不收钱，它按走了几格收。走过的每一格，进去的是什么，出来的是什么，都留着，90 天里翻得出来。

### 再试一次，也要写清楚

出了错，有的该再试，有的一试就更糟。写在那一格上：哪种错，过几秒试，下一次隔多久，最多几次。存成 `oven.mjs`，用 `node oven.mjs` 跑一下：

```js
const rule = { errors: ['NoAnswer'], interval: 3, backoff: 2, max: 3 };

function plan(name, happened) {
  let clock = 0;
  for (let tries = 0; ; tries += 1) {
    const error = happened[tries];
    if (!error) return console.log(`${name}：第 ${clock} 秒做成了`);
    if (!rule.errors.includes(error)) return console.log(`${name}：第 ${clock} 秒，${error}，不试了，找人`);
    if (tries === rule.max) return console.log(`${name}：第 ${clock} 秒，试完 ${rule.max} 次，找人`);
    clock += rule.interval * rule.backoff ** tries;
  }
}

plan('打给面粉店', ['NoAnswer', 'NoAnswer']);
plan('打给修炉子的', ['NoAnswer', 'NoAnswer', 'NoAnswer', 'NoAnswer']);
plan('打给隔壁老王', ['WrongNumber']);
```

打印出来：

```text
打给面粉店：第 9 秒做成了
打给修炉子的：第 21 秒，试完 3 次，找人
打给隔壁老王：第 0 秒，WrongNumber，不试了，找人
```

等 3 秒、6 秒、12 秒，一次比一次久，这叫 backoff，退避。那边正忙，一堆人隔一秒打一次，它就一直忙下去。

号码打错了，再打一百次，还是错的。所以要写出名字来，哪几种才试。图省事写“什么错都试”，错的那种也会跟着试，白等一场。

“找人”那一条，单子上叫 `Catch`：试完了还不行，走另一条路，把原因带上。没有写，这一趟就停在那儿，算失败。

### 钱退了，话没回来

最怕的一种：银行其实退了，只是回话的那一刻断了线。你这边看着像失败，又试一次，退了两遍。

单子帮不了你，得给每一笔一个号，去银行的时候带上，银行认得这个号，第二次就只说“退过了”。写信的、扣库存的，都一样。凡是会再试的事，先想一遍：做两遍会怎样。

有些事天生不怕做两遍，把大屏的数改成八，改两次还是八。写成“加一”，就怕了。

### 等完了，再看一眼

三天前说要退，三天后还要不要？这中间，人家可能反悔了，可能已经有人手工退过了。等得越久，出发时知道的事越旧。等完的第一格，常常是再问一次。

### 什么时候用不着

三步，一秒钟做完，坏了重来一遍就行，写在一个函数里最清楚。中间要等很久，要等人点头，错了各有各的办法，或者老有人来问“那笔走到哪儿了”，再搬出来。

奶奶回来的时候，面包已经进了炉子。纸上第四条后面打了个勾，是爷爷的笔迹，写的是四点零二。

## 主题 · 一步一步来：等待和重试

### 开始前问

1. 做过“Lambda：不用管服务器的函数”吗？`await` 是什么意思，说得出来吗？
2. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
3. 这次想花钱做完整的，还是只在自己电脑上做？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 4 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账号：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 1 到 3 步不收，都在本机。第 4 步起，Step Functions 按走了几格收，2026-12-30 查到的 `us-east-1` 标价，每月头 4,000 格不收，往后每一千格 0.025 美元。再试一次，也算一格。等着不收。函数每一百万次 0.20 美元，另算运行时间。这次一共几十格，不含税。
- **会花钱的情况是单子绕成了一个圈，** 从后面又走回前面，停不下来。这次的单子没有往回走的。
- **做到一半要走：** 先看有没有还在走的，停掉，再删状态机；然后照表删函数、日志和两个角色，最后收回权限。
- **第二天查：** 账单里 Step Functions、Lambda 和 CloudWatch 那几行还涨不涨；表上的几样是不是真的没了。
- 价格会变，各地区也不一样。开始之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，做第 1、2、3、5 步，用下面那个假的走单子的人，不用账户。第 4 步看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 银行是假的，没有一分真的钱在动。不问对方要卡号，也不写进来。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号遮掉。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **三笔退费不见了**
> 退费要等三天，家长可以反悔，到日子再退。昨天更新了一次代码，正在等的三笔全没了，是家长打电话来才知道的。还有一位，账号写错了，没有退成，却收到一封“已经退好”的信。
> 代码是 `refund.mjs`。验收：等的时候重启，接着等；银行忙，会再试；账号不对，不试，找人；反悔了的，不退。

### 记下这次建的

第 4 步之前再填。**先起一个批号**：日期加三个随便的小写字母，例如 `1230kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 4 | 函数用的角色 | `practice-refund-批号` | 角色的 ARN |
| 4 | 状态机用的角色 | `practice-refund-批号-flow` | 角色的 ARN |
| 4 | 内联权限 | `practice-refund-批号` | 没有编号，记名字 |
| 4 | 函数 | `practice-refund-批号` | `FunctionArn` 那一串 |
| 4 | 状态机 | `practice-refund-批号` | `stateMachineArn` 那一串 |
| 4 | 日志组，第一次叫醒时自动建 | `/aws/lambda/practice-refund-批号` | 名字写全 |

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
mkdir ~/aws-practice/refund-$RUN &&
cd ~/aws-practice/refund-$RUN
```

成功了，再新建四个文件。为了练得完，“三天”都写成 10 秒。

`index.mjs` 扮演银行和写信的，做完也用它，不用改：

```js
class BankBusy extends Error {
  name = "BankBusy";
}
class WrongAccount extends Error {
  name = "WrongAccount";
}

export const handler = async ({ do: job, refund, tries = 0 }) => {
  console.log(`${refund.no} ${job}，第 ${tries + 1} 次`);
  if (job === "check") return { withdrawn: refund.changedMind === true };
  if (job === "pay") {
    if (refund.wrongAccount) throw new WrongAccount("没有这个账号");
    if (tries < (refund.busyTimes ?? 0)) throw new BankBusy("银行忙");
    return { receipt: "R-" + refund.no };
  }
  if (job === "tell") console.log(`写信给 ${refund.student}：退好了`);
  if (job === "ask") console.log(`请老师看一下 ${refund.no}`);
  return { done: job };
};
```

`refund.mjs` 是现在的写法，**先不要改，也不要告诉对方哪里有毛病**：

```js
import { setTimeout as sleep } from "node:timers/promises";
import { handler } from "./index.mjs";

const refund = JSON.parse(process.argv[2]);
console.log("开始等三天");
await sleep(10_000);

for (let tries = 0; tries < 4; tries += 1) {
  try {
    await handler({ do: "pay", refund, tries });
    break;
  } catch (error) {
    console.log("没成：" + error.message);
  }
}
await handler({ do: "tell", refund });
```

`flow.json` 是一张刚起头的单子，三格，只会一路往下走：

```json
{
  "StartAt": "WaitThreeDays",
  "States": {
    "WaitThreeDays": { "Type": "Wait", "Seconds": 10, "Next": "Pay" },
    "Pay": {
      "Type": "Task",
      "Resource": "函数的ARN",
      "Parameters": { "do": "pay", "refund.$": "$", "tries.$": "$$.State.RetryCount" },
      "ResultPath": "$.paid",
      "Next": "Tell"
    },
    "Tell": {
      "Type": "Task",
      "Resource": "函数的ARN",
      "Parameters": { "do": "tell", "refund.$": "$" },
      "End": true
    }
  }
}
```

`walk.mjs` 照着单子走，只在这台电脑上用。真的 Step Functions 会的多得多，它只认这几种格子，每走一格就记进 `progress.json`：

```js
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { handler } from "./index.mjs";

const { StartAt, States } = JSON.parse(readFileSync("flow.json", "utf8"));
const paper = "progress.json";
const old = existsSync(paper);
const now = old ? JSON.parse(readFileSync(paper, "utf8")) : { state: StartAt, data: JSON.parse(process.argv[2]) };
if (old) console.log("接着上次的走，在 " + now.state);

const save = () => writeFileSync(paper, JSON.stringify(now));
const at = (path, from) => path.split(".").slice(1).reduce((value, key) => value?.[key], from);
const put = (path, value) => {
  if (!path || path === "$") now.data = value;
  else now.data = { ...now.data, [path.slice(2)]: value };
};
const matches = (rule, name) => rule.ErrorEquals.some((one) => one === name || one === "States.ALL");

async function task(state) {
  const used = new Map();
  for (let tries = 0; ; tries += 1) {
    const context = { State: { RetryCount: tries } };
    const input = Object.fromEntries(Object.entries(state.Parameters ?? {}).map(([key, value]) => {
      if (!key.endsWith(".$")) return [key, value];
      return [key.slice(0, -2), value.startsWith("$$") ? at(value.slice(1), context) : at(value, now.data)];
    }));
    try {
      put(state.ResultPath, await handler(input));
      return state.Next;
    } catch (error) {
      console.log("  出错：" + error.name + " " + error.message);
      const retry = state.Retry?.find((rule) => matches(rule, error.name));
      const count = used.get(retry) ?? 0;
      if (retry && count < (retry.MaxAttempts ?? 3)) {
        const wait = (retry.IntervalSeconds ?? 1) * (retry.BackoffRate ?? 2) ** count;
        console.log("  " + wait + " 秒后再试");
        used.set(retry, count + 1);
        await sleep(wait * 1000);
        continue;
      }
      const caught = state.Catch?.find((rule) => matches(rule, error.name));
      if (!caught) throw error;
      put(caught.ResultPath, { Error: error.name, Cause: error.message });
      return caught.Next;
    }
  }
}

while (now.state) {
  const state = States[now.state];
  console.log("走到 " + now.state);
  save();
  if (state.Type === "Wait") {
    now.until ??= Date.now() + state.Seconds * 1000;
    save();
    await sleep(Math.max(0, now.until - Date.now()));
    delete now.until;
    now.state = state.Next;
  } else if (state.Type === "Choice") {
    const hit = state.Choices.find((one) => at(one.Variable, now.data) === one.BooleanEquals);
    now.state = hit?.Next ?? state.Default;
  } else if (state.Type === "Task") {
    now.state = await task(state);
  } else {
    now.state = undefined;
  }
}
rmSync(paper);
console.log("走完了");
```

第 4 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账号”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），做三件事。**先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停，弄清来路再开始。

第一件，给函数建一个角色：IAM → Roles 里先搜这次的名字，没有，再 Create role，AWS service 选 Lambda，权限只选 `AWSLambdaBasicExecutionRole`，名字 `practice-refund-批号`。

第二件，给状态机建一个角色，它要能去叫那个函数：Create role，选 Custom trust policy，贴这一段：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Principal": { "Service": "states.amazonaws.com" }, "Action": "sts:AssumeRole" }
  ]
}
```

下一页什么权限都不选，名字 `practice-refund-批号-flow`。建好以后点进去，Add permissions → Create inline policy，贴这一段，名字 `call-refund`，`批号` 换成自己的。它只能叫这一个函数：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "lambda:InvokeFunction",
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-refund-批号"
    }
  ]
}
```

第三件，给练习身份临时加一份内联权限，名字也叫 `practice-refund-批号`，下面的六处 `批号` 换成自己的。两个角色的 ARN 马上填表：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["lambda:CreateFunction", "lambda:GetFunction", "lambda:DeleteFunction"],
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-refund-批号"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": ["arn:aws:iam::*:role/practice-refund-批号", "arn:aws:iam::*:role/practice-refund-批号-flow"],
      "Condition": {
        "StringEquals": { "iam:PassedToService": ["lambda.amazonaws.com", "states.amazonaws.com"] }
      }
    },
    {
      "Effect": "Allow",
      "Action": [
        "states:CreateStateMachine",
        "states:DescribeStateMachine",
        "states:DeleteStateMachine",
        "states:StartExecution",
        "states:ListExecutions",
        "states:DescribeExecution",
        "states:GetExecutionHistory",
        "states:StopExecution"
      ],
      "Resource": [
        "arn:aws:states:us-east-1:*:stateMachine:practice-refund-批号",
        "arn:aws:states:us-east-1:*:execution:practice-refund-批号:*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": "logs:DeleteLogGroup",
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-refund-批号*"
    },
    {
      "Effect": "Allow",
      "Action": ["lambda:ListFunctions", "logs:DescribeLogGroups", "states:ListStateMachines"],
      "Resource": "*"
    }
  ]
}
```

用 Google、GitHub 账号登录的那种新账户，两个角色照建，权限不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）用 `sleep` 等三天，最怕什么？
2. （第 2 步）账号写错了，该再试几次？
3. （第 3 步）等完三天，第一件事做什么？

### 学完能做到

- 说得出什么样的事要把步骤记在外面，什么样的写在一个函数里就行。
- 写一张单子，有等待、有分岔，只对该试的错再试。
- 试完还不行的，走另一条路，把原因带上。

### 不讲

另一种叫 Express 的状态机、几件事一起做、等人点了头再走、JSONata 的写法、在网页上拖格子。

### 依据

[AWS：错误、再试和 Catch](https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html)、[AWS：Wait](https://docs.aws.amazon.com/step-functions/latest/dg/state-wait.html)、[AWS：Choice](https://docs.aws.amazon.com/step-functions/latest/dg/state-choice.html)、[AWS：Standard 和 Express](https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html)、[AWS：叫 Lambda](https://docs.aws.amazon.com/step-functions/latest/dg/connect-lambda.html)、[AWS：试了几次从哪儿看](https://docs.aws.amazon.com/step-functions/latest/dg/input-output-contextobject.html)、[AWS：同一个名字开两次](https://docs.aws.amazon.com/step-functions/latest/apireference/API_StartExecution.html)、价格：[Step Functions](https://aws.amazon.com/step-functions/pricing/)、[Lambda](https://aws.amazon.com/lambda/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `refund.mjs`：等着的时候按 Ctrl 加 C；再跑一笔账号写错的 | 说得出第一笔去哪了；看见“没成”四次，还是写了“退好了” |
| 2 | 改用 `walk.mjs` 和 `flow.json`；等的时候关掉，再开；给 `Pay` 加上 `Retry` 和 `Catch` | 再开时说“接着上次的走”；银行忙两次的，退成了；账号不对的，一次就去找人，没有写信 |
| 3 | 等完先问一声：加一格 `Check`，一格 `Choice` | 反悔的那笔，没有走到 `Pay`；别的照旧 |
| 4 | （要花钱）把单子放上去，开四趟，每趟一种情况 | 四趟都是 `SUCCEEDED`；翻得出每一趟走过哪几格，哪一格试了几次 |
| 5 | 写修改说明，答一条审查意见 | 说明里有四种情况各走到哪；写明了退两遍的问题靠什么挡 |
| 6 | 删干净，收回权限；只在本机做的，说出要删哪几样 | “清理”里每一样都查过，贴了结果 |

### 清理

第 6 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

命令里的名字和编号都从表上贴，不靠变量，都加 `--region us-east-1`。

- **还在走的：** `aws stepfunctions list-executions --state-machine-arn 表上状态机的ARN --status-filter RUNNING`，有就 `aws stepfunctions stop-execution --execution-arn 那一趟的ARN`。
- **状态机：** `aws stepfunctions delete-state-machine --state-machine-arn 表上状态机的ARN`。它要删一会儿。
- **函数：** `aws lambda delete-function --function-name 表上函数的ARN`。
- **日志：** 确认是这次新建、没人合用而且还在，才 `aws logs delete-log-group --log-group-name 表上的日志组`。
- **确认真的删掉了：** 把第 4 步查同名的那几条再跑一遍，表上的都没有了。报错不算。
- **换个地方再查一遍：** 在管理员窗口打开 Step Functions、Lambda 和 CloudWatch 的 Log groups，地区先看 `us-east-1`，再看自己平时常用的那个。它们是分地区看的。不认识的记下来，不删。
- **两个角色：** 管理员窗口的 IAM → Roles，对上 ARN，删掉 `practice-refund-批号` 和 `practice-refund-批号-flow`。
- **收回权限：** 以上都确认了，从练习身份上删掉内联权限 `practice-refund-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws stepfunctions list-state-machines --region us-east-1`，应该是没有权限（报错里有 `AccessDenied`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 Step Functions、Lambda 和 CloudWatch 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。
- **本机的文件：** 都是编的，留着或者删掉都行。

### 每步怎么带（只给 AI 看）

AWS 的命令他没见过，直接给，一条一条跑，说清每条做什么。单子上的格子没见过的，给出名字，让他自己接。

四种情况，后面都用这四笔：

- 平常的：`'{"no":"b1","student":"小林"}'`
- 银行忙两次：`'{"no":"b2","student":"阿雅","busyTimes":2}'`
- 账号不对：`'{"no":"b3","student":"小周","wrongAccount":true}'`
- 反悔了：`'{"no":"b4","student":"小北","changedMind":true}'`

**第 1 步**
- 请他跑 `node refund.mjs '{"no":"b1","student":"小林"}'`，看到“开始等三天”就按 Ctrl 加 C。再问：现在还有谁记得 b1？
- 再跑 b3，让它走完。
- 必讲：两个毛病。等的事只记在程序里；四次都没成，循环结束，照样往下走，写了信。
- 提示：① `break` 只在成的时候出去，那没成的呢？ ② b3 试四次，有意义吗？
- 过关前问：把等着的几笔存进数据库，行不行？
- 参考答案：行，很多人就是这么做的。那就要自己写：到点了谁来看，走到哪了，试了几次，错了去哪。Step Functions 就是把这几样替你写好了。

**第 2 步**
- 先跑 `node walk.mjs` 加 b1。等的时候关掉，看一眼 `progress.json`，再跑同一句，后面不用再写那一笔。
- 必讲：`Parameters` 是交给函数的东西，名字后面带 `.$` 的，值是去 `$` 里取的，`$` 就是这一趟带着的数据。`ResultPath` 是把函数的回答放到哪一格，不写，整份数据就被回答换掉了。
- 再请他跑 b3，这回直接停在报错，要先删掉 `progress.json` 才能跑下一笔。然后只说要求：银行忙，等 2 秒、4 秒、8 秒，最多三次；别的错不试，去找人。
- 提示：① `Retry` 是一个列表，里面写 `ErrorEquals`、`IntervalSeconds`、`BackoffRate`、`MaxAttempts`。 ② `Catch` 也是一个列表，`States.ALL` 是剩下的所有错，记得写 `ResultPath`，不然那一笔是谁的就丢了。 ③ 找人那一格照着 `Tell` 抄，`do` 换成 `ask`。
- 过关前问：把 `Retry` 里的 `BankBusy` 换成 `States.ALL`，b3 会怎样？
- 参考答案：白等 14 秒，试四次，最后还是去找人。错的号码不会等着等着就对了。

**第 3 步**
- 只说要求：等完，问一声 `check`；反悔了，走到头；没有，去 `Pay`。
- 提示：① `Check` 是一格 `Task`，回答放进 `$.check`。 ② `Choice` 里写 `{ "Variable": "$.check.withdrawn", "BooleanEquals": true, "Next": … }`，外面还要一个 `Default`。 ③ 走到头用 `{ "Type": "Succeed" }`。
- 过关前问：为什么不在开始等之前就问？
- 参考答案：那时候还没有反悔的人。等的就是这三天。

**第 4 步**
- 建之前请他说一次按什么收费、怎么删，他同意才建。先查三样，都没有同名才往下：`aws stepfunctions list-state-machines --query "stateMachines[].name" --region us-east-1`、`aws lambda list-functions --query "Functions[].FunctionName" --region us-east-1`、`aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/practice-refund-$RUN" --query "logGroups[].logGroupName" --region us-east-1`。
- 一条一条来：
  - `N="practice-refund-$RUN"; ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
  - `zip function.zip index.mjs`
  - `aws lambda create-function --function-name "$N" --runtime nodejs24.x --handler index.handler --role "arn:aws:iam::$ACCOUNT:role/$N" --zip-file fileb://function.zip --region us-east-1`，`FunctionArn` 马上填表
  - `sed "s|函数的ARN|arn:aws:lambda:us-east-1:$ACCOUNT:function:$N|" flow.json > flow-real.json`，打开看一眼，每一格 `Task` 都换了
  - `FLOW=$(aws stepfunctions create-state-machine --name "$N" --role-arn "arn:aws:iam::$ACCOUNT:role/$N-flow" --definition file://flow-real.json --query stateMachineArn --output text --region us-east-1); echo "$FLOW"`，马上填表
- 开一趟：`aws stepfunctions start-execution --state-machine-arn "$FLOW" --name b1 --input '{"no":"b1","student":"小林"}' --region us-east-1`，另外三笔请他自己写，趟的名字就用那一笔的号。
- 必讲：用那一笔的号当名字。同一笔不小心开了两次，走完了的，第二次会报 `ExecutionAlreadyExists`，这个号 90 天里不能再用。
- 看结果：`aws stepfunctions list-executions --state-machine-arn "$FLOW" --query "executions[].[name,status]" --output text --region us-east-1`。
- 看走过哪几格，请他先看 b2：`aws stepfunctions get-execution-history --execution-arn 那一趟的ARN --query "events[].[type,stateEnteredEventDetails.name,lambdaFunctionFailedEventDetails.error]" --output text --region us-east-1`。对方也可以在网页上看，有一张图，走过的格子是绿的。
- 提示：① 说角色不能用，等几秒再试。 ② 一开就失败，写着没有权限叫函数，看状态机那个角色里的名字。 ③ b3 是 `SUCCEEDED`，不是错了：找人那条路也走到了头。
- 过关前问：b3 的钱没有退，为什么写着 `SUCCEEDED`？
- 参考答案：它说的是单子走完了，不是钱退了。想在列表里一眼看出来，把找人那格的后面接到一个 `Fail`，或者另外数。

**第 5 步**
- 修改说明，三五句，带一张四行的表：四种情况，各走过哪几格，最后谁收到了什么。
- 审查意见：“等三天这么简单的事，`setTimeout` 加一句‘请勿重启’就行了，不用再学一样东西。”请他回。
- 提示：① 三天里，谁都不许更新代码吗？ ② 机器自己坏了呢？
- 过关前问：有没有哪种退两遍，这张单子挡不住？
- 参考答案：银行退了，回话断了，单子以为没成，又试一次。要靠每一笔的号，请银行认出来。这里的假银行没有做这件事，说明里要写上。

**第 6 步**
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 过关前问：有一趟正在等三天，删了状态机，它会停吗？
- 参考答案：不会马上停。它还在那儿等，到了要走下一格的时候才停下，这之前状态机一直写着正在删。所以先停，再删。

### 跳过小题的答案（只给 AI 看）

1. 怕重启。记得这件事的只有那个程序，关了就没了，也不报错。
2. 一次也不用再试，去找人。
3. 再问一次还要不要做。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`flow.json`：

```json
{
  "StartAt": "WaitThreeDays",
  "States": {
    "WaitThreeDays": { "Type": "Wait", "Seconds": 10, "Next": "Check" },
    "Check": {
      "Type": "Task",
      "Resource": "函数的ARN",
      "Parameters": { "do": "check", "refund.$": "$" },
      "ResultPath": "$.check",
      "Next": "ChangedMind"
    },
    "ChangedMind": {
      "Type": "Choice",
      "Choices": [{ "Variable": "$.check.withdrawn", "BooleanEquals": true, "Next": "Stopped" }],
      "Default": "Pay"
    },
    "Stopped": { "Type": "Succeed" },
    "Pay": {
      "Type": "Task",
      "Resource": "函数的ARN",
      "Parameters": { "do": "pay", "refund.$": "$", "tries.$": "$$.State.RetryCount" },
      "ResultPath": "$.paid",
      "Retry": [{ "ErrorEquals": ["BankBusy"], "IntervalSeconds": 2, "BackoffRate": 2, "MaxAttempts": 3 }],
      "Catch": [{ "ErrorEquals": ["States.ALL"], "ResultPath": "$.problem", "Next": "AskSomeone" }],
      "Next": "Tell"
    },
    "Tell": {
      "Type": "Task",
      "Resource": "函数的ARN",
      "Parameters": { "do": "tell", "refund.$": "$" },
      "End": true
    },
    "AskSomeone": {
      "Type": "Task",
      "Resource": "函数的ARN",
      "Parameters": { "do": "ask", "refund.$": "$" },
      "End": true
    }
  }
}
```

### 常见错误（只给 AI 看）

- 忘了写 `ResultPath`，后面几格拿不到那一笔是谁的。
- 每种错都再试。写错的试完了还是错，只是晚知道一会儿。
- 把要等的时间写死在函数里，函数等着，按时间收钱。
- `Catch` 接住了，后面什么也不做。看着走完了，其实没有人知道。
- 把整份名单放在单子里一路带着走。带号就行，要用再查，进出的内容都会留 90 天。

### 讲清楚

1. 老师问：那笔退费现在到底走到哪儿了？以前你怎么答，现在怎么答？
2. 英文试一句：When would you use Step Functions instead of one longer function?

答案要点（只给 AI 看）：

1. 以前要翻日志猜。现在凭那一笔的号打开那一趟，看得到走过哪几格，正停在哪，试了几次，最后因为什么。
2. When the work has to wait for hours or days, or when each step fails in its own way. The progress is kept outside my code, so a restart loses nothing, and I can see where each run stopped.

### 下一个主题

Cognito：把登录交给别人管，自己只认那张卡。
