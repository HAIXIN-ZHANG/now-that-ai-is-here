---
name: DynamoDB：先想好怎么查，再建表
line: 找三个人，它翻了五千条。每次都翻。
need: 会写 JavaScript 函数，知道数据库里的一张表大概长什么样；要花钱的那几步，还要有练习身份
time: 约 60 分钟
out: 一张按问题设计的表，和一份说得出“为什么这样放”的修改说明
where: aws-practice
paid: aws
checked: 2026-12-30
---
## 讲解

老药铺的墙上，全是小抽屉，几百个，每个贴一张签。

要当归，伙计头也不抬，伸手，拉开，抓一把。

有人进来说，前两天抓过一味药，忘了叫什么，褐色的，有点苦。

伙计抬起头，看了看那面墙。

### 抽屉上只有一张签

DynamoDB 就是这样一面墙。它是 AWS 的一种数据库，不用你管机器，存多少、问多少，付多少。它快，因为每样东西放进去的时候，都写明了归哪个抽屉。

这张签叫 partition key，中文叫分区键。你说出签上的字，它直接去那一个抽屉，墙有多大都一样。抽屉里可以放好多件，再用 sort key，也就是排序键，排好顺序。两样合起来，正好认得出一件东西。

没有签上的字，它也能找，办法和伙计一样，一个一个拉开看。这叫 scan。

### 看它翻了几条

一个跑步的小组，十二个人，每人记了三十天。签上写的是名字，抽屉里按日子排。存成 `runs.mjs`，用 `node runs.mjs` 跑一下：

```js
const names = ['小满', '老周', '阿禾', '大伟', '七七', '小秋', '阿莫', '南南', '小贝', '老葛', '阿初', '小九'];
const wall = new Map();
for (const [i, name] of names.entries()) {
  const days = [];
  for (let day = 1; day <= 30; day += 1) days.push({ name, day, km: (i * 3 + day * 5) % 11 });
  wall.set(name, days);
}

function query(name, from, to) {
  const found = wall.get(name).filter((run) => run.day >= from && run.day <= to);
  return { found, read: found.length };
}

function scan(wanted) {
  const all = [...wall.values()].flat();
  return { found: all.filter(wanted), read: all.length };
}

const week = query('阿禾', 8, 14);
console.log(`阿禾第二周：找到 ${week.found.length} 条，翻了 ${week.read} 条`);
const far = scan((run) => run.km === 10 && run.day === 2);
console.log(`二号跑了十公里的：找到 ${far.found.length} 条，翻了 ${far.read} 条`);
```

打印出来：

```text
阿禾第二周：找到 7 条，翻了 7 条
二号跑了十公里的：找到 2 条，翻了 360 条
```

后一句问得一点也不难，是签上没有写日子。

最容易上当的，是给 scan 加一个 filter。看着像“只要那一条”，其实是先全翻一遍，再把不要的扔掉。官方的说明里写得很直：过滤发生在读完以后，读了多少，就按多少收。三百条的时候，快得你看不出来。三年以后还是这句代码，慢了，也贵了，没有哪一天报过错。

所以看代码的时候，先找 scan 这四个字母。找到了，再问一句，这张表以后会不会变大。搬一次数据，做一张月报，翻一遍没什么。每来一个人就翻一遍，就要改了。

### 倒过来想

用 Postgres 的时候，习惯是先把东西一样一样放整齐，要问什么，以后再说，反正有 `JOIN`，有 `WHERE`。

这里倒过来。[官方的说法](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html)是，不知道要回答哪些问题，就先别开始设计。所以第一步不写代码，写句子，一行一个问题，写清楚问的人手里已经有什么：

- 手里有名字，要看他这一周跑了多少。
- 手里有名字和日子，要改那一天的。
- 手里有日子，要看那天谁跑得最远。

头两句，签上写名字就行。第三句，名字还不知道，签就不对了。

签还要分得开。要是签上只写“男”和“女”，几万条挤进两个抽屉，开得再快，也要在里面翻半天。名字、单号、座位号，这种一人一个、一处一个的，才像一张签。

### 再贴一面墙

第三句的办法，是请它再替你维护一面墙，同样的东西，签上改写日子。这叫 global secondary index，常简称 GSI，中文叫全局二级索引。你只往原来那面墙上放，另一面它自己跟着改。

代价有两样。东西放了两份，写一次，要付两份的钱。还有，另一面墙会慢一点点，平常不到一秒，所以刚写完就去那边看，可能还没有。查谁跑得远，慢一秒没关系。查这个座位卖掉没有，就不能去那边查。

### 别把别人的盖掉

放东西的那句叫 put。要是同一个位置已经有一件，它不会吵，直接换成新的。

想要“没有才放”，得自己说。放的时候带一个条件，`attribute_not_exists`，有了就不放，回你一句 `ConditionalCheckFailedException`。这句检查和放进去是一口气做完的，两个人同时来，也只有一个放得成。先查一遍再放就不行，两个人都查到“没有”，然后都放。

### 什么时候不用它

问题说不准，天天有人想换个角度看看，要把好几张表接起来，要算总数、平均数，用 Postgres。问题就那么几句，几年不变，人多的时候特别多，用它很省心。

拿不准，就用你已经会的那个。

那个客人后来又来了一趟，带着上次的纸包。上面写着：黄连。

## 主题 · DynamoDB：先想好怎么查，再建表

### 开始前问

1. 用过 Postgres 或者别的数据库吗？主键是什么，说得出来吗？
2. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
3. 这次想花钱做完整的，还是只在自己电脑上做？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 4 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账号：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 1 到 3 步不收，都在本机。第 4 步起，按读了多少、写了多少收，没人用就只剩存放的钱。2026-12-30 查到的 `us-east-1` 标价：写一百万个单位 0.625 美元，读一百万个单位 0.125 美元，存放头 25 GB 不收。照步骤做，只有几十次，不到一分钱，不含税。有索引的，写一次要多算一份。
- **会花钱的情况是对着大表反复 scan，** 或者程序写错了，不停地写。这里只放几条，用完就删。
- **做到一半要走：** 删掉表就行，里面的东西和索引跟着没。再收回权限。
- **第二天查：** 账单里 DynamoDB 那行还涨不涨；表是不是真的没了。
- 价格会变，各地区也不一样。开始之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，做第 1、2、3、5 步，用下面那张只在内存里的表，不用账户。第 4 步看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 表里只放编的名字，不放真的报名人。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号遮掉。

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **报名提醒越来越慢**
> 每天早上要给报了名的人发提醒。表是上一位同事建的，存得进去，也查得出来，他说“以后再优化”。现在五千条，明年大概五万条。
> 只会问三句：① 这个人报了哪几个时段？ ② 这个时段有哪些人？ ③ 这个人这个时段报过没有？报过就不能再放一条。
> 验收：三句话，每一句翻的条数，和找到的条数一样多。

### 记下这次建的

第 4 步之前再填。**先起一个批号**：日期加三个随便的小写字母，例如 `1230kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 4 | 内联权限 | `practice-slots-批号` | 没有编号，记名字 |
| 4 | 表，带一个索引 | `practice-slots-批号` | `TableArn` 那一串 |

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
mkdir ~/aws-practice/slots-$RUN &&
cd ~/aws-practice/slots-$RUN
```

成功了，再新建两个文件。`table.mjs` 是一张只在内存里的表，关掉就没了。它只学了 DynamoDB 的几样本事，再替你数一数翻了几条：

```js
export function makeTable(partitionKey, sortKey) {
  const drawers = new Map();
  return {
    put(item, { onlyIfNew = false } = {}) {
      const drawer = item[partitionKey];
      const place = item[sortKey];
      if (drawer === undefined || place === undefined) throw new Error("两个 key 都要有");
      if (!drawers.has(drawer)) drawers.set(drawer, new Map());
      if (onlyIfNew && drawers.get(drawer).has(place)) throw new Error("ConditionalCheckFailed：已经有了");
      drawers.get(drawer).set(place, item);
    },
    query(drawer) {
      const inside = drawers.get(drawer) ?? new Map();
      const items = [...inside.keys()].sort().map((place) => inside.get(place));
      return { items, read: items.length };
    },
    scan(wanted) {
      const all = [...drawers.values()].flatMap((inside) => [...inside.values()]);
      return { items: all.filter(wanted), read: all.length };
    },
  };
}

const slots = ["eng-sat", "eng-sun", "math-sat", "math-sun", "code-sat", "code-sun"];

// 五千条编出来的报名，每次跑都一样
export function someSignups(count = 5000) {
  return Array.from({ length: count }, (_, i) => ({
    signupId: "s" + (i + 1),
    at: i,
    student: "学生" + (i % 2000),
    slotId: slots[((i % 2000) * 7 + Math.floor(i / 2000)) % 6],
  }));
}
```

`old.mjs` 是同事写的，**先不要改，也不要告诉对方哪里有毛病**：

```js
import { makeTable, someSignups } from "./table.mjs";

const table = makeTable("signupId", "at");
for (const one of someSignups()) table.put(one);

function show(question, { items, read }) {
  console.log(`${question}：找到 ${items.length} 条，翻了 ${read} 条`);
}

show("学生7 报了什么", table.scan((one) => one.student === "学生7"));
show("周六数学有谁", table.scan((one) => one.slotId === "math-sat"));

table.put({ signupId: "s9001", at: 9001, student: "学生7", slotId: "code-sat" });
table.put({ signupId: "s9002", at: 9002, student: "学生7", slotId: "code-sat" });
show("学生7 周六编程报过吗", table.scan((one) => one.student === "学生7" && one.slotId === "code-sat"));
```

运行：`node old.mjs`。

第 4 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账号”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），做一件事。**先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停，弄清来路再开始。

给练习身份临时加一份内联权限，名字叫 `practice-slots-批号`，下面的两处 `批号` 换成自己的：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:CreateTable",
        "dynamodb:DescribeTable",
        "dynamodb:PutItem",
        "dynamodb:Query",
        "dynamodb:Scan",
        "dynamodb:DeleteTable"
      ],
      "Resource": [
        "arn:aws:dynamodb:us-east-1:*:table/practice-slots-批号",
        "arn:aws:dynamodb:us-east-1:*:table/practice-slots-批号/index/*"
      ]
    },
    { "Effect": "Allow", "Action": "dynamodb:ListTables", "Resource": "*" }
  ]
}
```

用 Google、GitHub 账号登录的那种新账户，权限不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）scan 加了 filter，只拿回三条，按几条收钱？
2. （第 2 步）设计 DynamoDB 的表，第一件事写什么？
3. （第 4 步）怎样保证同一个人、同一个时段只放得进一条？

### 学完能做到

- 说得出 query 和 scan 差在哪，看得出一段代码会越来越慢。
- 从几句问题出发，选出 partition key、sort key，知道什么时候要多一个索引。
- 用带条件的写，挡住重复的一条。

### 不讲

把好几种东西放进一张表、事务、Streams、先买好读写量的那种付法、备份、在自己电脑上装 DynamoDB。

### 依据

[AWS：表、分区键和排序键](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html)、[AWS：先想好问题](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html)、[AWS：scan 怎么读、怎么算](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Scan.html)、[AWS：query](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Query.html)、[AWS：全局二级索引](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GSI.html)、[AWS：刚写完就读](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html)、[AWS：带条件的写](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Expressions.ConditionExpressions.html)、[AWS：用多少付多少](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/on-demand-capacity-mode.html)、[价格](https://aws.amazon.com/dynamodb/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `old.mjs`，看三句话各翻了几条；说出毛病在哪 | 找到 3 条，翻 5000 条；同一个人同一个时段放进了两条，没有报错 |
| 2 | 先不写代码。把工单的三句写成“手里有什么，要什么”，再写出 key | 三句都写了；说得出为什么一张签不够 |
| 3 | 新建 `new.mjs`，照自己的设计放一遍，三句再问一遍 | 每一句翻的和找到的一样多；第二次放同一条，被挡下来 |
| 4 | （要花钱）建真的表，放四条，问两句；再 scan 一次对比 | 同一条放两次，第二次报 `ConditionalCheckFailedException`；看得到 query 和 scan 各读了几条 |
| 5 | 写修改说明，答一条审查意见 | 说明里有前后的条数；说得出多一个索引的代价 |
| 6 | 删干净，收回权限；只在本机做的，说出要删哪几样 | “清理”里每一样都查过，贴了结果 |

### 清理

第 6 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

命令里的名字和编号都从表上贴，不靠变量，都加 `--region us-east-1`。

- **表：** `aws dynamodb delete-table --table-name 表上的表名`，索引和里面的东西会跟着没。它要删一会儿。
- **确认真的删掉了：** 把第 4 步查同名的那几条再跑一遍，表上的都没有了。报错不算。
- **换个地方再查一遍：** 在管理员窗口打开 DynamoDB 的 Tables，地区先看 `us-east-1`，再看自己平时常用的那个。它们是分地区看的。不认识的记下来，不删。
- **收回权限：** 以上都确认了，从练习身份上删掉内联权限 `practice-slots-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws dynamodb list-tables --region us-east-1`，应该是没有权限（报错里有 `AccessDenied`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 DynamoDB 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。
- **本机的文件：** 都是编的，留着或者删掉都行。

### 每步怎么带（只给 AI 看）

AWS 的命令他没见过，直接给，一条一条跑，说清每条做什么。

**第 1 步**
- 先请他猜：找学生7，要翻几条？再跑。
- 第三句翻了 5002 条，找到 2 条。放进去的时候，没有一处不对。
- 必讲：同事拿 `signupId` 当签。这个号每条都不一样，抽屉多得和东西一样多，可是问的人手里从来没有这个号。
- 提示：① 三句问话里，问的人手里有什么？ ② 签上写的是什么？ ③ 五万条的时候，翻几条？
- 过关前问：现在五千条，一眨眼就出来了。为什么还说它有毛病？
- 参考答案：找到的一直是三条，翻的跟着整张表涨。它不会报错，只会一天比一天慢，一天比一天贵。

**第 2 步**
- 只说要求：每句写成一行，左边“手里有什么”，右边“要什么”。写完再选签。
- 提示：① 第一句手里有名字，签就写名字。 ② 第三句手里有名字和时段，时段放哪？ ③ 第二句手里只有时段，原来的签帮不上，怎么办？
- 参考设计：partition key 是 `student`，sort key 是 `slotId`。另加一个索引，反过来，`slotId` 在前，`student` 在后。
- 必讲：同一个人、同一个时段，两个 key 就一样，位置只有一个。所以“不能重复”，是 key 选对了送的。
- 他想用 `student` 加一个随机号的，请他拿第三句去试，放得进两条。
- 过关前问：要是老板又想看“每个月哪一科报得最多”，要再加一个索引吗？
- 参考答案：先别加。这种偶尔看一次、要算总数的，把数据导出去，放进 Postgres 里算更合适。天天问的那几句，才值得一面墙。

**第 3 步**
- 只说要求：`new.mjs` 里建两张 `makeTable`，第二张扮演索引。写一个 `signUp(one)`，先放第一张，成了再放第二张。真的 DynamoDB 里，第二张它自己维护，不用你放。
- 提示：① `makeTable("student", "slotId")` 和 `makeTable("slotId", "student")`。 ② 挡重复，用 `put(one, { onlyIfNew: true })`，外面接住错误，打印出来。 ③ 三句都换成 `query`；第三句，在学生7 的几条里挑出那个时段也行，抽屉里最多六条。
- 学生7 是 3 条，周六数学是 834 条，翻的一样多。给学生7 放两次 `code-sat`，第二次报“已经有了”，他的变成 4 条，不是 5 条。
- 过关前问：先 query 一次，没有再 put，行不行？
- 参考答案：一个人慢慢点，行。两次请求挤在一起，都查到没有，就都放了。这张表里后放的会盖掉前面的，也不告诉你。带条件的写，检查和放是一件事。

**第 4 步**
- 建之前请他说一次按什么收费、怎么删，他同意才建。先查 `aws dynamodb list-tables --region us-east-1`，没有同名才往下。
- 新建 `by-slot.json`，这是那个索引：

  ```json
  [
    {
      "IndexName": "by-slot",
      "KeySchema": [
        { "AttributeName": "slotId", "KeyType": "HASH" },
        { "AttributeName": "student", "KeyType": "RANGE" }
      ],
      "Projection": { "ProjectionType": "ALL" }
    }
  ]
  ```

- 必讲：命令里 `HASH` 就是 partition key，`RANGE` 就是 sort key，老名字，留到现在。`PAY_PER_REQUEST` 是用多少付多少。
- 一条一条来：
  - `T="practice-slots-$RUN"`
  - `aws dynamodb create-table --table-name "$T" --attribute-definitions AttributeName=student,AttributeType=S AttributeName=slotId,AttributeType=S --key-schema AttributeName=student,KeyType=HASH AttributeName=slotId,KeyType=RANGE --global-secondary-indexes file://by-slot.json --billing-mode PAY_PER_REQUEST --region us-east-1`，`TableArn` 马上填表
  - `aws dynamodb wait table-exists --table-name "$T" --region us-east-1`，等它建好，不出声就是好了
  - `aws dynamodb put-item --table-name "$T" --item '{"student":{"S":"小林"},"slotId":{"S":"eng-sat"}}' --condition-expression 'attribute_not_exists(student)' --region us-east-1`
- `{"S":"小林"}` 的 S 是文字。命令行里每个值都要写明是哪一种，用程序写的时候，有现成的包替你翻。
- 请他自己改：同一句再跑一次，看报错；再放“小林 math-sun”“阿雅 eng-sat”“小周 code-sat”。
- 问两句，条数看 `Count` 和 `ScannedCount`：
  - `aws dynamodb query --table-name "$T" --key-condition-expression 'student = :who' --expression-attribute-values '{":who":{"S":"小林"}}' --return-consumed-capacity TOTAL --region us-east-1`
  - 周六英语有谁：加上 `--index-name by-slot`，条件换成 `slotId = :slot`，值换成 `eng-sat`，请他自己写。
- 再 scan 对比：`aws dynamodb scan --table-name "$T" --filter-expression 'student = :who'`，后面和第一句一样。找到的一样多，`ScannedCount` 是 4。
- 提示：① 说 `ResourceInUseException`，是同名的已经有了，先别删，去对表。 ② 用索引刚放完就查，少一条，等一秒再查。 ③ 才四条，看不出钱的差别，看 `ScannedCount` 就行。
- 过关前问：`Count` 是 2，`ScannedCount` 是 4，按哪个收？
- 参考答案：按 4 条的大小收，不要的那两条也读过了。

**第 5 步**
- 修改说明，三五句：三句问题是什么，签怎么选的，条数从多少到多少，多一个索引要多付什么，还没管什么。
- 审查意见：“索引别加了，写一次付两份。第二句用 scan 加 filter，反正每天早上只跑一次。”请他回。
- 提示：① 一天一次，翻五千条，一个月翻几条？ ② 加索引，一个月多写几条？ ③ 明年五万条呢？
- 过关前问：这条意见，有没有可能是对的？
- 参考答案：有。一天只一次、表又小，scan 也花不了几个钱。这张单子上说了明年十倍，验收又要求翻多少找多少，所以留着索引。回的时候写数，不写“scan 不好”。

**第 6 步**
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。只在本机做的，请他说出要是建了真的，得删哪几样。
- 过关前问：表空着，没人用，还收钱吗？
- 参考答案：用多少付多少的，没人读写就只剩存放的钱，这么一点在不收费的 25 GB 里。照样删，免得以后没人认得它是谁的。

### 跳过小题的答案（只给 AI 看）

1. 按读过的收。先全翻一遍，再扔掉不要的。
2. 写要回答的问题，一句一行，写明手里有什么。
3. 用这两样做 key，写的时候带上 `attribute_not_exists`。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`new.mjs`：

```js not-run
import { makeTable, someSignups } from "./table.mjs";

const byStudent = makeTable("student", "slotId");
const bySlot = makeTable("slotId", "student"); // 扮演索引

function signUp(one) {
  byStudent.put(one, { onlyIfNew: true });
  bySlot.put(one);
}

function show(question, { items, read }) {
  console.log(`${question}：找到 ${items.length} 条，翻了 ${read} 条`);
}

for (const one of someSignups()) signUp(one);
show("学生7 报了什么", byStudent.query("学生7"));
show("周六数学有谁", bySlot.query("math-sat"));

const again = { signupId: "s9001", at: 9001, student: "学生7", slotId: "code-sat" };
try {
  signUp(again);
  signUp({ ...again, signupId: "s9002" });
} catch (error) {
  console.log(error.message);
}
show("学生7 现在报了什么", byStudent.query("学生7"));
```

### 常见错误（只给 AI 看）

- 照着 Postgres 的习惯，给每条一个号当主键。问的人手里没有这个号。
- 把性别、状态这种只有两三种的当签，几万条挤进两个抽屉，人多的时候会挤。
- 以为加了 filter 就便宜了。
- 忘了 put 会盖掉。看不到报错，以为没有重复。
- 一开始就想把所有东西塞进一张表。网上有这种做法，有它的道理，先把一样东西放对。

### 讲清楚

1. 同事说，DynamoDB 比 Postgres 快，新项目都该用它。你怎么回？
2. 英文试一句：Why do you start with the questions when you design a DynamoDB table?

答案要点（只给 AI 看）：

1. 知道 key 的时候，它一直很快。不知道 key，就要全翻一遍。问题说不准、要接好几张表、要算总数的，用 Postgres。先把要问的几句写出来再选。
2. A query is only fast when I already know the partition key. So I list what the app will ask, pick keys that answer those questions directly, and add an index only when one of them needs a different key.

### 下一个主题

队列：慢的放后面，失败的留下来。
