---
name: 把建过的东西写成代码
line: 两个环境，说好一模一样的。差在哪，没人说得出。
need: 做过“队列：慢的放后面，失败的留下来”，看得懂 JSON；只在本机做的，不用账户
time: 约 55 分钟
out: 一份能建两遍、改了先看得见、删得干净的模板
where: aws-practice
paid: aws
checked: 2026-12-30
---
## 讲解

表哥在火车上丢了一只手套，左手的。

姑婆找出一张纸，很旧了，折的地方快断了。上面是铅笔字：起四十八针，罗纹十二行，加两针，第三十行分拇指。她照着织了一只，两天就好。

表哥戴上，两只手举到灯底下看，翻过来，又看。

邻居也想要一双，拿走了那张纸。姑婆说，记得还，那个才是手套。

### 手点出来的

在网页上建东西很快。点开，填几格，下一步，下一步，好了。

三个月以后，要再建一份一样的给正式环境用。填过哪几格，谁也说不全。于是又有人点了一遍，大概一样。

大概一样，就是以后某天晚上，练习环境好好的，正式环境不行，两个人各看着一个网页，一格一格地念。

### 那张纸

把要建什么写成一个文件，交给 AWS 照着建，这叫 infrastructure as code，常写 IaC，用代码写的基础设施。AWS 自己的那一种叫 CloudFormation。文件叫 template，模板；照着它建出来的一整份，叫 stack，栈。

模板里写的是“要有什么”，不写“先做什么，再做什么”。先后它自己排，看谁用到了谁。

好处有三样，都很朴素。同一张纸能织两只。改了什么，在代码审查里看得见，知道是谁、为什么。不要了，说一声删掉这个栈，里面的一起走，不用再凭记忆去找。

模板可以写成 JSON，也可以写成 YAML，公司里多半是 YAML，能写注释，短一些。写的东西是一样的。

### 改一行，会发生什么

这是用它以后最要紧的一件事。改完模板，交上去之前，先请它说说打算做什么。这份打算叫 change set。

有的改动是原地改，东西还是那个，例如让消息多留几天。有的没法原地改，例如换名字，它只好新建一个，再把旧的删掉，这叫 replacement，替换。旧的里面有东西的，跟着一起没了。

存成 `yarn.mjs`，用 `node yarn.mjs` 跑一下，看改同一只手套，两种改法差多少：

```js
const canFixInPlace = { 拇指长: true, 收边: true, 起针: false, 毛线: false };

function plan(paper, glove) {
  for (const [part, wanted] of Object.entries(paper)) {
    if (glove[part] === wanted) continue;
    const how = canFixInPlace[part] ? '拆一小段，重织' : '整只重新织，旧的不要了';
    console.log(`${part}：${glove[part]} → ${wanted}，${how}`);
  }
}

const glove = { 起针: 48, 毛线: '灰', 拇指长: 14, 收边: '松' };
console.log('孩子长大了一点');
plan({ ...glove, 拇指长: 18 }, glove);
console.log('孩子长大了很多');
plan({ ...glove, 起针: 56, 拇指长: 20 }, glove);
```

打印出来：

```text
孩子长大了一点
拇指长：14 → 18，拆一小段，重织
孩子长大了很多
起针：48 → 56，整只重新织，旧的不要了
拇指长：14 → 20，拆一小段，重织
```

模板里都只是改了一个数字。看不出来的，所以要先看打算。看到 `Replacement: True`，停下来，想想那里面装着什么。

装着要紧东西的，数据库、存文件的地方，在模板里写一句 `DeletionPolicy: Retain`，意思是这个栈删了，它也留下。只写这一句，防的是删；替换的时候要留旧的，还有另一句 `UpdateReplacePolicy`。

### 半路上不要用手改

线上出了事，有人直接在网页上改了一格，好了。模板不知道。

过了两个星期，别人改了模板里另一样东西，交上去，那一格可能又变回去，也可能就这么一直不一样着。纸和手套对不上了，这叫 drift，漂移。有一条命令能去查，查得出来，不会替你修。

急的时候可以先用手改，改完当天把模板补上。以后凡是模板管的，都从模板改。

### 别的几种

公司里还会见到别的。CDK 是用 TypeScript 或者 Python 写，再变成 CloudFormation。SAM 专门写函数和它旁边的几样，短很多。Terraform 不是 AWS 家的，别家的云也能管，用的公司非常多。

名字不一样，要想的是同一件事：要有什么，改了会怎样，和真的差在哪。会了一种，看另一种，认得出来。

那双手套织好了。邻居来还纸，姑婆看见背面多了一行字，是邻居家孩子的手的大小。

## 主题 · 把建过的东西写成代码

### 开始前问

1. 做过“队列：慢的放后面，失败的留下来”吗？放坏信的那个队列是干什么的？
2. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
3. 这次想花钱做完整的，还是只在自己电脑上做？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 4 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账户：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 1 到 3 步不收，都在本机。第 4 步起会建队列。用 CloudFormation 建 AWS 自家的东西，它本身不收钱，建出来的照各自的价钱收。2026-12-30 查到的 `us-east-1` 标价，平常的那种队列每月头一百万次请求不收，往后每一百万次 0.40 美元。这次只建四个空队列，不往里放东西，不含税。
- **会花钱的情况是模板里写了贵的东西，** 数据库、负载均衡，一交上去就开始按小时收。它不会先问你贵不贵。这次的模板里只有队列。
- **做到一半要走：** 删掉两个栈，里面的队列跟着没，再看一眼队列的列表，最后收回权限。
- **第二天查：** 账单里 Simple Queue Service 那行还涨不涨；两个栈和队列是不是真的没了。
- 价格会变，各地区也不一样。开始之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，做第 1、2、3、5 步，用下面那个只会说打算的小程序，不用账户。第 4 步看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 模板里不写密码、密钥。模板会进 Git，写进去的，历史里一直都在。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号遮掉。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **信在练习环境好好的，在正式环境会寄两遍**
> 两个环境的队列，都是去年有人在网页上点出来的，那位同事已经不在了。他留的话是“两边一样”。我们把两边的设定抄了下来，在 `found.json`。
> 请把它写成一个文件，两边都从这个文件建。
> 验收：两边除了名字，一格不差；以后改一格，交上去之前，看得到它要做什么。

### 记下这次建的

第 4 步之前再填。**先起一个批号**：日期加三个随便的小写字母，例如 `1230kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 4 | 内联权限 | `practice-paper-批号` | 没有编号，记名字 |
| 4 | 栈，练习环境 | `practice-paper-批号-test` | `StackId` 那一串 |
| 4 | 栈，正式环境 | `practice-paper-批号-live` | `StackId` 那一串 |
| 4 | 四个队列，由栈来建 | 栈的名字后面加 `-letters`、`-failed` | 队列的网址 |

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
mkdir ~/aws-practice/paper-$RUN &&
cd ~/aws-practice/paper-$RUN
```

成功了，再新建三个文件。`found.json` 是从两边抄下来的设定，**先不要告诉对方差在哪**：

```json
{
  "test": {
    "letters": { "VisibilityTimeout": "180", "MessageRetentionPeriod": "345600", "maxReceiveCount": "5", "FunctionTimeout": "30" },
    "failed": { "VisibilityTimeout": "30", "MessageRetentionPeriod": "1209600" }
  },
  "live": {
    "letters": { "VisibilityTimeout": "18", "MessageRetentionPeriod": "345600", "maxReceiveCount": "5", "FunctionTimeout": "30" },
    "failed": { "VisibilityTimeout": "30", "MessageRetentionPeriod": "345600" }
  }
}
```

`letters.json` 是模板，才写了一半，只有放坏信的那个队列：

```json
{
  "AWSTemplateFormatVersion": "2010-09-09",
  "Description": "Letters waiting to be sent, and the ones that failed",
  "Parameters": {
    "Prefix": { "Type": "String" },
    "Stage": { "Type": "String", "AllowedValues": ["test", "live"] }
  },
  "Resources": {
    "FailedLetters": {
      "Type": "AWS::SQS::Queue",
      "Properties": {
        "QueueName": { "Fn::Sub": "${Prefix}-${Stage}-failed" },
        "MessageRetentionPeriod": 1209600
      }
    }
  }
}
```

`plan.mjs` 看一眼模板，再看一眼上次建的，说说打算做什么。它只在这台电脑上记账，什么也不会真的建。它只认队列，哪些改了要换新的，照官方的说明写死在里面：

```js
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const [file, stage, go] = process.argv.slice(2);
const template = JSON.parse(readFileSync(file, "utf8"));
const given = { Prefix: "practice-paper", Stage: stage };
if (!template.Parameters.Stage.AllowedValues.includes(stage)) throw new Error("Stage 只能是 test 或者 live");
const needsNew = { "AWS::SQS::Queue": ["QueueName", "FifoQueue"] };

function fill(value) {
  if (Array.isArray(value)) return value.map(fill);
  if (value === null || typeof value !== "object") return value;
  if (value["Fn::Sub"]) return value["Fn::Sub"].replace(/\$\{(\w+)\}/g, (_, name) => given[name]);
  if (value.Ref in given) return given[value.Ref];
  const other = value.Ref ?? value["Fn::GetAtt"]?.[0];
  if (other) {
    if (!template.Resources[other]) throw new Error("模板里没有 " + other);
    return `<${other}${value.Ref ? "" : "." + value["Fn::GetAtt"][1]}>`;
  }
  return Object.fromEntries(Object.entries(value).map(([key, inside]) => [key, fill(inside)]));
}

const memory = `made-${stage}.json`;
const made = existsSync(memory) ? JSON.parse(readFileSync(memory, "utf8")) : {};
const wanted = Object.fromEntries(Object.entries(template.Resources).map(([name, one]) => {
  return [name, { Type: one.Type, Properties: fill(one.Properties ?? {}) }];
}));

let changes = 0;
const say = (line) => { changes += 1; console.log(line); };
for (const [name, one] of Object.entries(wanted)) {
  const old = made[name];
  if (!old) { say(`新建  ${name}  ${JSON.stringify(one.Properties)}`); continue; }
  const keys = [...new Set([...Object.keys(old.Properties), ...Object.keys(one.Properties)])];
  for (const key of keys) {
    const [was, now] = [JSON.stringify(old.Properties[key]), JSON.stringify(one.Properties[key])];
    if (was === now) continue;
    const isNew = needsNew[one.Type]?.includes(key);
    say(`${isNew ? "换新的，旧的会删" : "原地改"}  ${name}.${key}  ${was} → ${now}`);
  }
}
for (const name of Object.keys(made)) if (!wanted[name]) say(`删掉  ${name}`);
if (changes === 0) console.log("没有要改的");

if (go === "go") {
  writeFileSync(memory, JSON.stringify(wanted, null, 2));
  console.log("记下了，就当建好了");
}
```

运行：`node plan.mjs letters.json test`。看过了，最后加一个 `go`，才算数。

第 4 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账户”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），做一件事。**先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停，弄清来路再开始。

给练习身份临时加一份内联权限，名字叫 `practice-paper-批号`，下面的两处 `批号` 换成自己的。栈是拿你的身份去建东西的，所以栈的权限和队列的权限都要有：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "cloudformation:CreateChangeSet",
        "cloudformation:DescribeChangeSet",
        "cloudformation:ExecuteChangeSet",
        "cloudformation:DeleteChangeSet",
        "cloudformation:DescribeStacks",
        "cloudformation:DescribeStackEvents",
        "cloudformation:DescribeStackResources",
        "cloudformation:DetectStackDrift",
        "cloudformation:DetectStackResourceDrift",
        "cloudformation:DescribeStackResourceDrifts",
        "cloudformation:DeleteStack"
      ],
      "Resource": "arn:aws:cloudformation:us-east-1:*:stack/practice-paper-批号-*/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "sqs:CreateQueue",
        "sqs:GetQueueAttributes",
        "sqs:SetQueueAttributes",
        "sqs:GetQueueUrl",
        "sqs:ListQueueTags",
        "sqs:TagQueue",
        "sqs:DeleteQueue"
      ],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-paper-批号-*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "cloudformation:ListStacks",
        "cloudformation:GetTemplateSummary",
        "cloudformation:ValidateTemplate",
        "cloudformation:DescribeStackDriftDetectionStatus",
        "cloudformation:BatchDescribeTypeConfigurations",
        "sqs:ListQueues"
      ],
      "Resource": "*"
    }
  ]
}
```

用 Google、GitHub 账号登录的那种新账户，权限不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）同事说“两边一样”，你怎么确定？
2. （第 3 步）打算里写着“换新的”，要先想什么？
3. （第 4 步）有人在网页上改了一格，模板会知道吗？

### 学完能做到

- 把手点出来的几样写成一个模板，用参数分出两个环境。
- 交上去之前看打算，分得清原地改和换新的。
- 说得出为什么不要用手改模板管着的东西，怎么查有没有人改过。

### 不讲

CDK、SAM 和 Terraform 怎么写，几个栈互相用，把已经建好的收进模板，出错以后怎么退回去的细节，自动部署。

### 依据

[AWS：模板里有哪几块](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/template-anatomy.html)、[AWS：先看打算](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-changesets.html)、[AWS：原地改还是换新的](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-update-behaviors.html)、[AWS：模板里的队列](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-sqs-queue.html)、[AWS：删栈时留下哪样](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-attribute-deletionpolicy.html)、[AWS：查漂移](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html)、[AWS：deploy 这条命令](https://docs.aws.amazon.com/cli/latest/reference/cloudformation/deploy.html)、[AWS：队列藏多久](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html)、价格：[CloudFormation](https://aws.amazon.com/cloudformation/pricing/)、[SQS](https://aws.amazon.com/sqs/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 对着 `found.json` 找两边的不同；说出哪一格会让信寄两遍 | 找到两处；说得出 18 秒为什么不够 |
| 2 | 把另一个队列写进模板，接上放坏信的；两个环境各看一次打算，再各 `go` 一次 | 各新建两个；除了名字，两边一格不差；再看一次，都说没有要改的 |
| 3 | 改三次，每次先看打算：多留几天、换名字、把一整个删掉 | 说得出哪次原地改，哪次换新的，哪次会丢东西；看完改回来 |
| 4 | （要花钱）真的建两个栈；改一格，看打算，再交；用手改一格，查出来 | 两边设定一样；看得到打算里写 `Modify` 和要不要替换；漂移查出来是 `MODIFIED` |
| 5 | 写修改说明，答一条审查意见 | 说明里有两处不同和打算的原文；写明正式环境怎么换过来，不丢信 |
| 6 | 删干净，收回权限；只在本机做的，说出要删哪几样 | “清理”里每一样都查过，贴了结果 |

### 清理

第 6 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

命令里的名字和编号都从表上贴，不靠变量，都加 `--region us-east-1`。

- **两个栈：** `aws cloudformation delete-stack --stack-name 表上的StackId`，一个一次，再 `aws cloudformation wait stack-delete-complete --stack-name 表上的StackId` 等它删完。队列由它来删，不要自己先动手。
- **队列：** `aws sqs list-queues --queue-name-prefix practice-paper-批号`，应该都没有了。还有的，对上表，再 `aws sqs delete-queue --queue-url 表上的网址`。
- **确认真的删掉了：** 把第 4 步查同名的那几条再跑一遍，表上的都没有了。报错不算。
- **换个地方再查一遍：** 在管理员窗口打开 CloudFormation 的 Stacks 和 SQS，地区先看 `us-east-1`，再看自己平时常用的那个。它们是分地区看的。不认识的记下来，不删。
- **收回权限：** 以上都确认了，从练习身份上删掉内联权限 `practice-paper-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws cloudformation list-stacks --region us-east-1`，应该是没有权限（报错里有 `AccessDenied`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 Simple Queue Service 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。
- **本机的文件：** 都是编的，留着或者删掉都行。

### 每步怎么带（只给 AI 看）

AWS 的命令他没见过，直接给，一条一条跑，说清每条做什么。模板里没见过的写法，也直接给。

**第 1 步**
- 只说要求：用眼睛找，或者写几行程序找。找到了，先别急着说哪个错，说说各会出什么事。
- 参考答案：正式环境的藏 18 秒，练习环境的 180 秒，少打了一个零。函数最多跑 30 秒，还没寄完，信又冒出来，给了另一个。另一处，坏信在正式环境只留四天，练习环境留十四天。
- 提示：① 单位都是秒，`345600` 是几天？ ② 和 `FunctionTimeout` 比一比。
- 过关前问：把 18 改成 180，单子就算做完了吗？
- 参考答案：信不寄两遍了。可是下一次有人再点一遍，还会差一个零。单子要的是两边从同一个文件来。

**第 2 步**
- 只说要求：在 `Resources` 里加一个 `Letters`，四样：名字、藏多久、留多久、坏了去哪。照练习环境的数。
- 没见过的写法直接给：
  - `"RedrivePolicy": { "deadLetterTargetArn": { "Fn::GetAtt": ["FailedLetters", "Arn"] }, "maxReceiveCount": 5 }`
  - `Fn::Sub` 是把参数填进一句话里，`Fn::GetAtt` 是去拿另一样东西的某一格。写了它，CloudFormation 就知道要先建那一个
- 提示：① 名字照着 `FailedLetters` 写，后面换成 `-letters`。 ② JSON 里没有注释，最后一格后面不加逗号。
- 过关前问：`Stage` 做成了参数，藏多久为什么不也做成参数？
- 参考答案：能不一样的，迟早会不一样。只把真的该不同的做成参数，这里只有名字。

**第 3 步**
- 请他自己改，一次改一样，每次先猜打算会写什么，再看，不 `go`，改回来：坏信留的天数改成 604800；名字里的 `-letters` 改成 `-mail`；把 `Letters` 整段删掉。
- 必讲：换名字那次，打算里只有一行，写着换新的。旧队列里还没寄的信，会跟着旧的一起没。
- 提示：① 名字是给人看的，换它却最贵。 ② 删的是模板里的一段，真的东西也会删。
- 过关前问：真的要给正式环境的队列换名字，怎么做，信才不丢？
- 参考答案：模板里先多加一个新的，旧的留着；把寄信的换到新的上；等旧的空了，再从模板里拿掉旧的。分三次交，每次都看打算。

**第 4 步**
- 建之前请他说一次按什么收费、怎么删，他同意才建。先查两样，都没有同名才往下：`aws cloudformation list-stacks --stack-status-filter CREATE_COMPLETE UPDATE_COMPLETE REVIEW_IN_PROGRESS --query "StackSummaries[].StackName" --region us-east-1`、`aws sqs list-queues --queue-name-prefix "practice-paper-$RUN" --region us-east-1`。
- 练习环境，另一边请他自己改着写：
  - `N="practice-paper-$RUN"`
  - `aws cloudformation deploy --template-file letters.json --stack-name "$N-test" --parameter-overrides "Prefix=$N" Stage=test --region us-east-1`
  - `aws cloudformation describe-stacks --stack-name "$N-test" --query "Stacks[0].[StackStatus,StackId]" --output text --region us-east-1`，`StackId` 马上填表
  - `aws cloudformation describe-stack-resources --stack-name "$N-test" --query "StackResources[].[LogicalResourceId,PhysicalResourceId]" --output text --region us-east-1`，队列的网址也填表
- 改一格，先看打算：把坏信留的天数改成 604800，同一条 `deploy` 后面加 `--no-execute-changeset`。它会打出一条看打算的命令，照着跑，请他找 `Action` 和 `Replacement`。看过了，去掉那个词，再跑一次，才真的改。
- 用手改一格，扮演半夜救急的人：`aws sqs set-queue-attributes --queue-url 表上test的letters网址 --attributes VisibilityTimeout=60 --region us-east-1`。
- 去查：
  - `CHECK=$(aws cloudformation detect-stack-drift --stack-name "$N-test" --query StackDriftDetectionId --output text --region us-east-1)`
  - `aws cloudformation describe-stack-drift-detection-status --stack-drift-detection-id "$CHECK" --region us-east-1`，等到 `DETECTION_COMPLETE`
  - `aws cloudformation describe-stack-resource-drifts --stack-name "$N-test" --stack-resource-drift-status-filters MODIFIED --query "StackResourceDrifts[].PropertyDifferences" --region us-east-1`
- 再跑一次 `deploy`，模板没有改，它会说没有要改的，手改的那一格还是 60。请他把那一格也用命令改回 180，再查一次。
- 提示：① 建到一半失败，状态是 `ROLLBACK_COMPLETE`，这个栈不能再用，看 `describe-stack-events` 里第一个失败的原因，删掉栈重来。 ② 说没有权限，看栈的名字是不是批号开头对得上。对得上，还是 `AccessDenied`，就看报错里写的是哪一个动作，补那一个，不要把整份放宽。
- 过关前问：查出来不一样，CloudFormation 为什么不替你改回去？
- 参考答案：它不知道哪边是对的。也许半夜改的那一格才对，那就该改模板。

**第 5 步**
- 修改说明，三五句：两边差在哪两格，现在从哪个文件来，贴上打算的原文。写明正式环境的旧队列还有信，怎么换过去。
- 审查意见：“模板好长，两个队列在网页上点一下，三十秒。”请他回。
- 提示：① 点了两次，差了两格。 ② 五年后要第三个环境呢？
- 过关前问：什么时候在网页上点，也没关系？
- 参考答案：自己试一试，当天就删的。要留下来的，要给别人用的，写下来。

**第 6 步**
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 过关前问：为什么不直接删那四个队列？
- 参考答案：栈还以为它们在。以后再改、再删，都会对不上。谁建的，就让谁去删。

### 跳过小题的答案（只给 AI 看）

1. 把两边的设定都抄下来，一格一格对，或者都从同一个文件来。
2. 旧的里面装着什么，会不会跟着没。
3. 不会。要去查漂移，查出来也不会自动改回去。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。加进 `Resources` 里的这一段：

```json
{
  "Letters": {
    "Type": "AWS::SQS::Queue",
    "Properties": {
      "QueueName": { "Fn::Sub": "${Prefix}-${Stage}-letters" },
      "VisibilityTimeout": 180,
      "MessageRetentionPeriod": 345600,
      "RedrivePolicy": {
        "deadLetterTargetArn": { "Fn::GetAtt": ["FailedLetters", "Arn"] },
        "maxReceiveCount": 5
      }
    }
  }
}
```

### 常见错误（只给 AI 看）

- 不看打算就交，尤其是“只改了个名字”。
- 把密码写进模板，或者当成普通参数传。放在 Secrets Manager 里，模板只写去哪儿拿。
- 每样都做成参数，两个环境又各填各的。
- 从模板里删掉数据库那一段，想着只是不管它了。没有写要留下，它就真的被删了。
- 建失败了，用手把缺的补上。

### 讲清楚

1. 主管问：两个环境真的一样吗？你怎么答，拿什么给他看？
2. 英文试一句：What do you look for in a change set before you apply it?

答案要点（只给 AI 看）：

1. 两边是同一个文件建的，只有名字不同。再查一次漂移，没有人用手改过，才能说一样。给他看文件和查的结果。
2. I look for deletions and replacements first. A replacement creates a new resource and removes the old one, so if it holds data I stop and plan the move before I apply anything.

### 下一个主题

跟着一个请求走到底：信没寄到，断在哪一段。
