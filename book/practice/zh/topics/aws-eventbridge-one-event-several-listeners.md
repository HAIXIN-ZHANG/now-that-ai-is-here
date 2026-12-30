---
name: 一件事发生了，几处都要知道
line: 统计坏了，报名也跟着报不上。它俩本来没关系。
need: 会写 JavaScript 函数，做过“队列：慢的放后面，失败的留下来”；只在本机做的，不用账户
time: 约 55 分钟
out: 一个只管说“有人报名了”的程序，和几个各听各的
where: aws-practice
paid: aws
checked: 2026-12-30
---
## 讲解

外婆站在院子里，喊了一声：“开饭了——”

外公放下报纸，去洗手。小表妹从树上滑下来。狗已经在桌子底下了，它听的是另一层意思。隔壁王婶也听见了，看了看自己家的钟。

外婆喊完就回厨房了。她没有一个一个去叫，也没有数到齐了没有。

### 一个一个去叫

程序里常见的是另一种喊法。报名成功以后，先去叫寄信的，再去叫门口的大屏换个数，再去叫做统计的。三句排在一起，写的时候很顺。

后来统计那边坏了，叫到它就摔，报名跟着失败。学生看见的是“报名没成功”，其实座位已经占了。

再后来，要多通知一个人，得改报名的代码。报名的代码谁都怕改，一改就要从头试一遍。报名这个程序认识了太多人，每个人生病，它都跟着躺下。

### 只说发生了什么

换成外婆的喊法。报名的程序只说一句：有人报名了，谁，哪个时段。说完就走，不管谁听。想听的自己来登记，说明要听哪一种。

替大家传这句话的，叫 event bus，事件总线。AWS 上叫 EventBridge。登记的一条叫 rule，规则，里面写着要听什么样的，听到了交给谁。交给的那一处叫 target，目标，可以是一个函数，也可以是一个队列。

一句话长这样：

| 那一格 | 写什么 | 例子 |
|---|---|---|
| `source` | 谁说的 | `garden.kitchen` |
| `detail-type` | 哪一种事 | `Meal Ready` |
| `detail` | 具体的 | 几点，什么菜 |

写的时候，说已经发生的事，“饭好了”，不说“外公去洗手”。后一种是派活，说的人又得认识外公了。

### 听的人只写在意的几格

规则里写一个样子，叫 pattern，对得上才送。没写到的格子，不管。值要放在方括号里，几个里面对上一个就行。存成 `yard.mjs`，用 `node yard.mjs` 跑一下：

```js
const calls = [
  { type: 'Meal Ready', detail: { dish: '面', meat: false } },
  { type: 'Meal Ready', detail: { dish: '排骨', meat: true } },
  { type: 'Rain', detail: { heavy: true } },
];
const listeners = {
  外公: { type: ['Meal Ready'] },
  狗: { type: ['Meal Ready'], detail: { meat: [true] } },
  收衣服的: { type: ['Rain', 'Snow'] },
  表妹: { type: ['Meal ready'] },
};

function fits(pattern, event) {
  return Object.entries(pattern).every(([key, wanted]) => {
    if (event[key] === undefined) return false;
    return Array.isArray(wanted) ? wanted.includes(event[key]) : fits(wanted, event[key]);
  });
}

for (const call of calls) {
  const who = Object.keys(listeners).filter((name) => fits(listeners[name], call));
  console.log(`${call.type}：${who.join('、') || '没有人'}`);
}
```

打印出来：

```text
Meal Ready：外公
Meal Ready：外公、狗
Rain：收衣服的
```

表妹一次也没有听到。她写的是 `Meal ready`，小写的 r。

没有人告诉她。喊的人不知道谁没听到，传话的觉得这很正常，本来就是对得上才送。这是这种做法里最难找的一种坏，没有报错，只有安静。所以规则写好以后，先拿一句真的话去对一对，AWS 有一条现成的命令专门做这个，不收钱。名字也定在一处，抄，不要凭记忆打。

### 传到了，和做完了

对上以后，EventBridge 把话送到目标那里。送不到会再试，规则这一种，默认试一整天，最多 185 次，间隔越来越长。还送不到，就丢了。不想丢，给目标配一个放坏信的队列，和上回那个是一回事。

它也可能送两遍。听的人照样要按号认一认，做过的不再做。

还有一样要想清楚：喊完了，菜单已经贴出去了，谁也别指望马上就齐。大屏上的数会慢几秒，这几秒里，报名那边和大屏说的不一样。大多数时候没人在意。有人在意的，例如还剩几个座位，就别靠喊，当场去查。

### 队列、喊话，用哪个

- 一件活，做一次，谁做都行：队列。
- 一件事，好几处都想知道，各做各的：喊话。
- 常常两样一起用，喊一声，每个听的人前面各放一个队列。这样谁慢谁排自己的，坏了也不丢。

### 名字有两套

去看官方文档，会碰到两种 event bus。一种用规则和目标，现在叫 Classic；另一种是新的，用 subscriber，订阅者，会把说过的话留一段时间，命令也换成了 `eventsv2`。2026 年 12 月 30 日，[官方建议新做的从新的那种开始](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html)，老的照样能用，样子的写法几乎一样。公司里现成的，多半还是规则和目标，这里练的是这一种。

外婆又喊了一声。这回是喊外公的名字，全院子都安静了。

## 主题 · 一件事发生了，几处都要知道

### 开始前问

1. 做过“队列：慢的放后面，失败的留下来”吗？
2. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
3. 这次想花钱做完整的，还是只在自己电脑上做？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 4 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账号：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 1 到 3 步不收，都在本机。第 4 步起，自己说出去的话按条数收，2026-12-30 查到的 `us-east-1` 标价，用规则的这一种，每一百万条 1.00 美元。听的人用队列，每月头一百万次请求不收，往后每一百万次 0.40 美元。照步骤做，只有十来条，不到一分钱，不含税。规则本身不收钱。
- **会花钱的情况是自己听见自己：** 听的人又说了一句同样的话，规则又对上，一圈一圈停不下来。这次听的人只是队列，不会再说话。
- **做到一半要走：** 先删规则，话就不送了；再照表删总线和两个队列，最后收回权限。
- **第二天查：** 账单里 EventBridge 和 Simple Queue Service 那几行还涨不涨；表上的几样是不是真的没了。
- 价格会变，各地区也不一样。开始之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，做第 1、2、3、5 步，用下面那个假的总线，不用账户。第 4 步看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 话里只写编的名字和时段，不写真的联系方式。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号遮掉。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **统计维护，报名别跟着停**
> 昨晚统计那边维护了二十分钟，这二十分钟里报名全部失败，可是座位少了。报名的代码在 `signup.mjs`。
> 下个月还要多一个：编程的报名，要通知机房准备电脑。
> 验收：统计坏着，报名照样成功；加机房的时候，`signup.mjs` 一个字也不用改。

### 记下这次建的

第 4 步之前再填。**先起一个批号**：日期加三个随便的小写字母，例如 `1230kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 4 | 内联权限 | `practice-calls-批号` | 没有编号，记名字 |
| 4 | 总线 | `practice-calls-批号` | `EventBusArn` 那一串 |
| 4 | 两个队列 | `practice-calls-批号-board`、`practice-calls-批号-lab` | 队列的网址 |
| 4 | 两条规则，都在这条总线上 | `board`、`lab` | `RuleArn` 那一串 |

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
mkdir ~/aws-practice/calls-$RUN &&
cd ~/aws-practice/calls-$RUN
```

成功了，再新建两个文件。`signup.mjs` 是现在的报名程序，**先不要改，也不要告诉对方哪里有毛病**：

```js
const left = { "eng-sat": 3, "code-sat": 2 };

function sendLetter(student) {
  console.log("  寄信给 " + student);
}
function updateBoard(slotId) {
  console.log("  大屏：" + slotId + " 还剩 " + left[slotId]);
}
function countOne() {
  throw new Error("统计在维护");
}

export function signUp(student, slotId) {
  left[slotId] -= 1;
  sendLetter(student);
  updateBoard(slotId);
  countOne(slotId);
  return "成功";
}

for (const [student, slotId] of [["小林", "eng-sat"], ["阿雅", "code-sat"]]) {
  try {
    console.log(student + "：" + signUp(student, slotId));
  } catch (error) {
    console.log(student + "：报名失败，" + error.message);
  }
}
console.log("还剩", left);
```

`bus.mjs` 是一条假的总线，只在这台电脑上用。它学了三样：对样子，送给对得上的每一个，一个坏了不连累别的。真的那条还会再试、会晚到，也可能送两遍，它没有学：

```js
const rules = [];

export function fits(pattern, event) {
  return Object.entries(pattern).every(([key, wanted]) => {
    if (event?.[key] === undefined) return false;
    return Array.isArray(wanted) ? wanted.includes(event[key]) : fits(wanted, event[key]);
  });
}

export function listen(name, pattern, target) {
  rules.push({ name, pattern, target });
}

const waiting = [];

export function say(source, detailType, detail) {
  waiting.push({ source, "detail-type": detailType, detail });
}

// 说的人走了以后，再一条一条送
export function deliver() {
  for (const event of waiting.splice(0)) {
    const found = rules.filter((rule) => fits(rule.pattern, event));
    if (found.length === 0) console.log("  没有人听：" + event["detail-type"]);
    for (const rule of found) {
      try {
        rule.target(event);
      } catch (error) {
        console.log("  " + rule.name + " 没做成：" + error.message);
      }
    }
  }
}
```

运行：`node signup.mjs`。

第 4 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账号”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），做一件事。**先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停，弄清来路再开始。

给练习身份临时加一份内联权限，名字叫 `practice-calls-批号`，下面的三处 `批号` 换成自己的：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "events:CreateEventBus",
        "events:DeleteEventBus",
        "events:PutEvents",
        "events:PutRule",
        "events:DescribeRule",
        "events:DeleteRule",
        "events:PutTargets",
        "events:ListTargetsByRule",
        "events:RemoveTargets"
      ],
      "Resource": [
        "arn:aws:events:us-east-1:*:event-bus/practice-calls-批号",
        "arn:aws:events:us-east-1:*:rule/practice-calls-批号/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "sqs:CreateQueue",
        "sqs:SetQueueAttributes",
        "sqs:GetQueueAttributes",
        "sqs:ReceiveMessage",
        "sqs:DeleteQueue"
      ],
      "Resource": "arn:aws:sqs:us-east-1:*:practice-calls-批号-*"
    },
    {
      "Effect": "Allow",
      "Action": ["events:ListEventBuses", "events:TestEventPattern", "sqs:ListQueues"],
      "Resource": "*"
    }
  ]
}
```

用 Google、GitHub 账号登录的那种新账户，权限不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）报名程序挨个去叫三处，其中一处坏了，会怎样？
2. （第 3 步）规则写错了一个字母，会报错吗？
3. （第 4 步）`put-events` 回你 `FailedEntryCount: 0`，说明有人听到了吗？

### 学完能做到

- 把“挨个去叫”改成“说一声”，一处坏了不连累别处。
- 写一个样子，只听自己要的，多一个听的人，不改说的人。
- 没有动静的时候，知道先去对样子。

### 不讲

定时去做的 Scheduler、AWS 自己的服务会说的那些话、跨账户、把话留下来重放、用 `eventsv2` 的新总线怎么建。

### 依据

[AWS：EventBridge 是什么，新做的选哪种](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html)、[AWS：用规则的总线](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-bus.html)、[AWS：新的那一种](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-what-is.html)、[AWS：两种有什么不一样](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-migrate.html)、[AWS：样子怎么写](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-create-pattern.html)、[AWS：送不到会再试](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html)、[AWS：放送不到的](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html)、[AWS：让它往队列里放](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-use-resource-based.html)、价格：[EventBridge](https://aws.amazon.com/eventbridge/pricing/)、[SQS](https://aws.amazon.com/sqs/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `signup.mjs`，读懂它；说出“失败”的那一刻，已经做了什么 | 两个人都说失败，座位却少了两个，信也寄了 |
| 2 | 改成说一声：`signUp` 只减座位、说话；三处各自来听 | 两个人都成功；统计说没做成，别的照做 |
| 3 | 加上机房，只听编程的；再故意写错一个字母，看会怎样 | `signUp` 没有动；只有阿雅那条到了机房；写错以后一点动静都没有，也没有报错 |
| 4 | （要花钱）建真的总线、两个队列、两条规则，说两句 | 大屏的队列收到两条，机房的收到一条；说得出一个写错了样子的，和写对的，在 `put-events` 的回答里看不看得出来 |
| 5 | 写修改说明，答一条审查意见 | 说明里画得出谁认识谁，前后各一张；写明大屏会慢一点 |
| 6 | 删干净，收回权限；只在本机做的，说出要删哪几样、什么顺序 | “清理”里每一样都查过，贴了结果 |

### 清理

第 6 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

命令里的名字和编号都从表上贴，不靠变量，都加 `--region us-east-1`。

- **规则：** 先拿掉目标，再删规则，不然它不让删。两条各做一遍：`aws events remove-targets --event-bus-name 表上的总线 --rule board --ids 1`，回答里 `FailedEntryCount` 是 0，再 `aws events delete-rule --event-bus-name 表上的总线 --name board`。`lab` 也一样。
- **总线：** `aws events delete-event-bus --name 表上的总线`。账户里那条叫 `default` 的，是 AWS 自带的，不碰。
- **两个队列：** `aws sqs delete-queue --queue-url 表上的网址`，一个一次。
- **确认真的删掉了：** 把第 4 步查同名的那几条再跑一遍，表上的都没有了。报错不算。
- **换个地方再查一遍：** 在管理员窗口打开 EventBridge 的 Event buses、Rules，和 SQS，地区先看 `us-east-1`，再看自己平时常用的那个。它们是分地区看的。不认识的记下来，不删。
- **收回权限：** 以上都确认了，从练习身份上删掉内联权限 `practice-calls-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws events list-event-buses --region us-east-1`，应该是没有权限（报错里有 `AccessDenied`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 EventBridge 和 Simple Queue Service 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。
- **本机的文件：** 都是编的，留着或者删掉都行。

### 每步怎么带（只给 AI 看）

AWS 的命令他没见过，直接给，一条一条跑，说清每条做什么。

**第 1 步**
- 先请他读 `signUp`，猜会打出什么，再跑。
- 打出来：两个人都有“寄信给”和大屏的数，然后都是“报名失败，统计在维护”。最后还剩 eng-sat 2、code-sat 1。
- 必讲：学生以为没报上，会再报一次。座位少了，信也寄了。这叫做了一半。
- 提示：① 摔在哪一句？ ② 那之前的几句，撤得回来吗？
- 过关前问：把 `countOne` 包进 `try` 里不管它，行不行？
- 参考答案：昨晚这种能过去。可是统计卡住不回话，报名还是要等它；多一处要通知，还是要改报名的代码。这两样 `try` 都帮不上。

**第 2 步**
- 只说要求：`signUp` 里减座位，说一句 `say("school.signup", "Signup Created", { … })`，回“成功”。三处改成在外面 `listen`。最后调一次 `deliver()`。
- 提示：① `detail` 里放什么？听的人要用的：学生、时段、还剩几个。 ② 听的人从 `event.detail` 里拿，不去读 `left`。 ③ `deliver()` 放在两个人都报完以后。
- 必讲：说的是“已经报名了”，不是“去寄信”。以后不寄信了，报名的代码也不用知道。
- 过关前问：现在统计没做成，谁去补？
- 参考答案：假的总线只打一行，就过去了。真的会再试一天，再送不到，配了放坏信的队列就进那里。要么统计好了以后，从报名表重新数一遍，数得出来的东西，不怕丢。

**第 3 步**
- 只说要求：加一个 `lab`，只听 `code-sat`。再把它的 `Signup Created` 改成 `Signup created`，跑一次，改回来。
- 提示：① 样子里嵌一层：`{ "detail-type": ["Signup Created"], detail: { slotId: ["code-sat"] } }`。 ② 值都放在方括号里。
- 过关前问：机房说“我们没收到通知”，你先查哪里？
- 参考答案：先看有没有说：报名那边那一刻的记录。再看样子对不对：拿真的那句话对一遍。都对，才去看机房自己。

**第 4 步**
- 建之前请他说一次按什么收费、怎么删，他同意才建。先查两样，都没有同名才往下：`aws events list-event-buses --name-prefix "practice-calls-$RUN" --region us-east-1`、`aws sqs list-queues --queue-name-prefix "practice-calls-$RUN" --region us-east-1`。
- 先不建，只对样子，不收钱。新建 `lab.json`，内容是 `{"source":["school.signup"],"detail-type":["Signup Created"],"detail":{"slotId":["code-sat"]}}`。再建一句完整的话 `sample.json`，真的话外面会多几格，这里也要写全：

  ```json
  {
    "id": "1",
    "account": "000000000000",
    "source": "school.signup",
    "time": "2026-12-30T00:00:00Z",
    "region": "us-east-1",
    "resources": [],
    "detail-type": "Signup Created",
    "detail": { "student": "阿雅", "slotId": "code-sat", "left": 1 }
  }
  ```

  `aws events test-event-pattern --event-pattern file://lab.json --event file://sample.json --region us-east-1`，是 `true`。故意写错一个字母再对一次，是 `false`。
- 建总线和队列：
  - `N="practice-calls-$RUN"; ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
  - `aws events create-event-bus --name "$N" --region us-east-1`
  - `BOARD=$(aws sqs create-queue --queue-name "$N-board" --query QueueUrl --output text --region us-east-1); echo "$BOARD"`，机房那个请他自己照着写，变量叫 `LAB`
- 建规则。大屏听全部报名，请他自己写出 `board.json`：
  - `aws events put-rule --event-bus-name "$N" --name board --event-pattern file://board.json --region us-east-1`
  - `aws events put-targets --event-bus-name "$N" --rule board --targets "Id=1,Arn=arn:aws:sqs:us-east-1:$ACCOUNT:$N-board" --region us-east-1`，`FailedEntryCount` 要是 0。`lab` 照做
- 队列还要点头，允许这条总线上的规则往里放。新建 `allow.mjs`，让它写出那一段，省得数引号：

  ```js
  const [account, name, end] = process.argv.slice(2);
  const policy = {
    Version: "2012-10-17",
    Statement: [{
      Effect: "Allow",
      Principal: { Service: "events.amazonaws.com" },
      Action: "sqs:SendMessage",
      Resource: `arn:aws:sqs:us-east-1:${account}:${name}-${end}`,
      Condition: { ArnEquals: { "aws:SourceArn": `arn:aws:events:us-east-1:${account}:rule/${name}/${end}` } },
    }],
  };
  console.log(JSON.stringify({ Policy: JSON.stringify(policy) }));
  ```

  `node allow.mjs "$ACCOUNT" "$N" board > board-allow.json`，再 `aws sqs set-queue-attributes --queue-url "$BOARD" --attributes file://board-allow.json --region us-east-1`。`lab` 照做。等一分钟再往下，权限要过一会儿才生效。
- 说两句。新建 `calls.json`，`Detail` 是一串文字，里面的引号要加斜杠：

  ```text
  [
    { "EventBusName": "practice-calls-批号", "Source": "school.signup", "DetailType": "Signup Created", "Detail": "{\"student\":\"小林\",\"slotId\":\"eng-sat\",\"left\":2}" },
    { "EventBusName": "practice-calls-批号", "Source": "school.signup", "DetailType": "Signup Created", "Detail": "{\"student\":\"阿雅\",\"slotId\":\"code-sat\",\"left\":1}" }
  ]
  ```

  `aws events put-events --entries file://calls.json --region us-east-1`
- 收：`aws sqs receive-message --queue-url "$BOARD" --max-number-of-messages 10 --wait-time-seconds 5 --query "Messages[].Body" --region us-east-1`。一次可能拿不全，再跑一次。`LAB` 也收一次。
- 收完，把其中一句的 `Signup Created` 改错一个字母，再说一次。回答一模一样，两个队列都没有动静。
- 提示：① 样子对得上，队列还是空的，多半是没点头，看 `allow` 里的名字。 ② 刚收过的会藏 30 秒，过一会儿再冒出来，因为没有说删掉。 ③ `EventBusName` 漏了，话就说到 `default` 那条上去了，这里会报没有权限。
- 过关前问：`FailedEntryCount: 0` 说的是什么？
- 参考答案：总线收下了。有没有人听，听的人收到没有，它都没说。

**第 5 步**
- 修改说明，三五句，带两张小图：以前报名认识三处，现在报名只认识总线。写明大屏会慢几秒，统计没做成的怎么补。
- 审查意见：“座位减一，也改成喊一声，让座位那边自己来减吧，这样更统一。”请他回。
- 提示：① 两个人同时报最后一个，座位那边慢几秒，会怎样？ ② 报名回“成功”的时候，靠的是什么？
- 过关前问：怎么分清哪些可以喊，哪些不行？
- 参考答案：不做，就不能说“成功”的，当场做完，座位就是。晚一点做，也不影响这句“成功”的，才喊。

**第 6 步**
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 过关前问：为什么先拿目标，再删规则，再删总线？
- 参考答案：规则上挂着目标，不让删；总线上还有规则，也不让删。从最外面往里拆。

### 跳过小题的答案（只给 AI 看）

1. 报名跟着失败，前面做过的又撤不回来。
2. 不会。对不上就不送，一点动静也没有。
3. 不说明。只说明总线收下了。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`signup.mjs`：

```js not-run
import { deliver, listen, say } from "./bus.mjs";

const left = { "eng-sat": 3, "code-sat": 2 };

export function signUp(student, slotId) {
  left[slotId] -= 1;
  say("school.signup", "Signup Created", { student, slotId, left: left[slotId] });
  return "成功";
}

const created = { "detail-type": ["Signup Created"] };
listen("letters", created, ({ detail }) => console.log("  寄信给 " + detail.student));
listen("board", created, ({ detail }) => console.log("  大屏：" + detail.slotId + " 还剩 " + detail.left));
listen("count", created, () => {
  throw new Error("统计在维护");
});
listen("lab", { ...created, detail: { slotId: ["code-sat"] } }, ({ detail }) => {
  console.log("  机房：给 " + detail.student + " 准备一台");
});

for (const [student, slotId] of [["小林", "eng-sat"], ["阿雅", "code-sat"]]) {
  console.log(student + "：" + signUp(student, slotId));
}
deliver();
console.log("还剩", left);
```

`board.json` 是 `{"source":["school.signup"],"detail-type":["Signup Created"]}`。

### 常见错误（只给 AI 看）

- 把话说成派活：`Send Letter`。说的人又认识听的人了。
- 听的人收到以后，又说一句同样的，一圈一圈停不下来。
- 往话里塞整张报名表。传得远，看得到的人多。放号和听的人用得上的几格。
- 改了 `detail` 里一格的名字，以为只有自己在用。听的人都在靠它，要改就新旧一起放一阵子。
- 每件事都用喊的，最后没有人说得清，一次报名到底会引出哪些事。

### 讲清楚

1. 同事说，喊一声以后就不知道对方做没做，太没谱了。你怎么说？
2. 英文试一句：Why publish an event instead of calling the other services directly?

答案要点（只给 AI 看）：

1. 他说得对，所以要看事情。非做成不可的，当场做。晚一点也行的才喊，并且给每个听的人留一个放坏信的地方，再看着它有没有东西。
2. The sign-up code only says what happened. It doesn't need to know who is listening, so one broken service can't stop a sign-up, and we can add another listener without changing it.

### 下一个主题

一步一步来：中间要等三天，还要重试的事，交给谁记着。
