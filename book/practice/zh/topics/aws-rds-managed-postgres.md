---
name: RDS：托管的 Postgres
line: 数据库交给别人养，门钥匙还在你手里。
need: 做过“网络：公网、私网和安全组”，会一点 SQL
time: 约 70 分钟，其中等它建好和删掉约 20 分钟
out: 一个公网碰不到的 Postgres，进去建过表，也删干净了
paid: aws
checked: 2026-12-29
---
## 讲解

琴行楼上有几间练琴的房间，按小时租。钢琴有人定期来调，琴弦断了有人换，漏雨了也不用你去搬。

弹错了音，那是你的。

请人养一个数据库，也是这么分的。RDS 是 AWS 替你养数据库的服务，里面可以是 Postgres、MySQL 或者别的几种。你连上去，写的还是一样的 SQL。

### 哪些不用管了，哪些还是你的

| 事情 | 谁来 |
|---|---|
| 机器坏了，换一台 | AWS |
| 装 Postgres，打小补丁 | AWS，在你定的时段里 |
| 每天备份 | AWS，留几天你说了算 |
| 表怎么设计，查得快不快 | 你 |
| 谁能连，密码放在哪 | 你 |
| 一条 `delete` 忘了写条件 | 你 |

最后一行，它拦不住。对数据库来说，那是一条写得很清楚的命令。

### 周三下午两点十分

假设有一个乐队的售票网站。两点十分，有人想把一张订单改成“已退款”，忘了写是哪一张。四千张订单，全退款了。

开着自动备份，就能请它恢复到两点零九分。只是它不会把现在这个倒回去，它会照那时候的样子，**另外建一个新的数据库**，地址也是新的。你得把后端指过去，或者从里面捞出那张表，搬回来。

所以有两件事，要在还没出事的时候做：

- **看一眼备份留几天。** 可以是 0 到 35 天，0 就是关掉。从网页上建，默认 7 天；用命令建，默认只有 1 天（[官方说明](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.BackupRetention.html)，2026-12-30 查的）。周三出的错，周六才发现，一天就不够。
- **真的恢复一次。** 看它要多久，指过去要改哪里。第一次做，不该是在出事那天。

有人会说，我开了一主一备（Multi-AZ），不怕。那是为了机器坏的时候有人顶上。主的那边删掉一行，备的那边马上也删掉一行，它跟得很紧。

### 门开在里面

数据库该住在外面走不到的地方，只有后端找得到它。建的时候有一项叫 Public access，选 No，它就没有公网地址。再用安全组写明，只有后端那一组可以进 5432。

选了 No，你自己从家里也连不上了。第一次遇到，很多人以为是密码错了。看报错就能分清：一直等，最后超时，是路不通；马上回你一句 `password authentication failed`，说明已经走到门口，这才是密码的事。

想进去看数据，得先站到网络里面，例如从里面开一个终端。为了自己方便把 Public access 改成 Yes，全世界的人也就一起方便了。

### 函数太多，电话占线

数据库同时能接的连接有个数，机器越小越少。平常一个后端，几条连接轮流用，足够了。

换成 Lambda，情形不一样：来的人多，它就多开几份，每一份都自己去连一条。开场卖票的那一分钟，一下来了几百条，数据库接不过来，报 `too many clients`。代码没错，数据库也没坏，是打进来的电话太多。常见的办法是中间放一个总机，大家共用几条线，AWS 有一个做这件事的，叫 RDS Proxy，也要另外收钱。

### 停了，删了，还收不收

拿最小的 `db.t4g.micro` 和 20 GB 硬盘来算，2026-12-27 查到的 `us-east-1` 标价，不含税：

| 你做了什么 | 还收什么 | 一个月约 |
|---|---|---|
| 开着，没有人用 | 机器和硬盘 | 14 美元 |
| 停止 | 硬盘，还有备份 | 2.3 美元起 |
| 删除，留了最后的快照 | 快照存着的钱 | 看有多大 |
| 删除，什么备份都不留 | 没有了 | 0 |

停止还有个小脾气：最多停七天，第八天它自己又开了。它怕错过太多补丁，你怕错过账单。想长久不用，留一份快照，把数据库删掉，以后照快照再建。

琴房墙上贴着一张纸：离开前请合上琴盖。调音的师傅什么都能修，就是不会替你记得这个。

## 主题 · RDS：托管的 Postgres

### 开始前问

1. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
2. 会写 `create table` 和 `select` 吗？
3. 现在有没有七十分钟？建和删各要等十分钟左右，中间不能走开。

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账号：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 2 步建数据库起，到它从列表里消失为止，没人用也收。2026-12-27 查到的 `us-east-1` 标价，一台 `db.t4g.micro` 每小时 0.016 美元，20 GB `gp3` 硬盘每 GB 每月 0.115 美元，合起来每小时约 0.02 美元，做一次不到 0.05 美元，不含税。忘了删，一个月约 14 美元，超出免费量的备份另算。
- **做到一半要走：** 照表来，建了几样删几样：先删数据库，还在 Creating、删不动的，就盯着状态，允许删除时再删。进入失败状态就记下报错找管理员，别一直等 Available。等的时候也要查费用；再删 CloudShell 那一格和安全组，最后收回这次加的权限。只点 Stop 不算。
- **第二天查：** 账单里 Relational Database Service 那几行还涨不涨；表上那个数据库和它的备份，是不是真的没了。
- **Stop 不是删除。** 停了，硬盘和备份照收；七天以后它还会自己开起来。
- 删的时候，最后的快照和留下的自动备份，都会接着收钱。这次里面全是编出来的座位，丢了不可惜，才两样都不要。有一行是真的，就不能这样选。
- 价格会变，各地区也不一样。建之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，就只做第 1、5 步，第 1 步看着讲。别的看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 数据库**不开放给公网**。只放假的数据。
- 数据库的密码由 AWS 生成，对方自己收在密码管理器里，**不要贴给 AI**，也不要写进文件。
- 不要对方的登录密码、验证码、密钥。贴结果前，请他把账户编号和数据库的地址遮掉。

### 记下这次建的

**先起一个批号**：日期加三个随便的小写字母，例如 `1227kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 开头 | 两份权限 | `AmazonRDSFullAccess`、`practice-rds-批号` | 没有编号，记名字 |
| 1 | 两个安全组 | `practice-client-批号`、`practice-db-批号` | `sg-` 开头，两个 |
| 2 | 数据库 | `practice-db-批号` | ARN，还有 `db-` 开头的 Resource ID |
| 3 | 放在自己网络里的 CloudShell | `practice-inside-批号` | 没有编号，记名字 |

- **建之前，先按全名查。** 查不通就停，先查明原因。撞名了，先按旧表收尾，另起一张表，换批号从第一样重新查。再撞再换，文件夹和临时权限也跟着换。
- **一建成就填一行。** 下手前记时间和全名，拿到编号马上补上。断线、该有编号却没拿到，都记“待查”。请管理员核对账户、地区、创建人和操作记录。仅凭同名或列表暂时为空，不能认领、重建或删除。
- **清理只认表上的编号。** 先分清原有、这次建的和待查的。只动这次建的，没做的跳过。待查的当天找管理员核实，别忘了它可能还在计费。
- **权限只收这次加的。** 按账户、实际用户名和 UserId 核对原权限，只撤这次新增且没被改过的。分两天做，回来先重新核对，只补清理还缺的那几条。
- 账户编号和 ARN 自己留着，贴给 AI 前，把里面的 12 位编号遮掉。

### 起始代码

没有要先建的文件，SQL 在第 3 步写。这次会用到一种特别的 CloudShell：放在你自己的网络里的（VPC environment）。它碰得到里面的数据库。它没有公网地址，在默认 VPC 的公网子网里多半上不了外网；放在有 NAT 网关的私网子网里才行，这次用不着，不为它开 NAT。会话一结束，里面的文件就没了。

第 1 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账号”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步）。

**先看账户里有没有别的数据库：** 请管理员在 AWS Global View 看所有已启用地区的 DB instances 和 DB clusters。缺权限、加载不全、看不出是否覆盖齐，都按不确定处理，先别动手。有任何一个，就不加权限，这个主题改成看着讲。

一个都没有，再给练习身份临时加两份权限。**加之前，先把练习身份 Permissions 里现有的几条抄进表，附加的（Directly）和内联的（Inline）都抄。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停：可能是上次没收完，也可能别处在用，弄清再开始。

| 临时加的权限 | 为什么要 | 什么时候收回 |
|---|---|---|
| `AmazonRDSFullAccess` | 建、看、删数据库 | 清理那几样都确认删掉以后 |
| 内联权限 `practice-rds-批号`，内容在下面，最后的 `批号` 换成自己的 | 建安全组、在自己的网络里开 CloudShell；再拦住五件事：建公开的、建大的、建集群、改数据库、删别的名字的数据库 | 同上 |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ec2:CreateSecurityGroup",
        "ec2:DeleteSecurityGroup",
        "ec2:AuthorizeSecurityGroupIngress",
        "ec2:RevokeSecurityGroupIngress",
        "ec2:DescribeSecurityGroups",
        "ec2:DescribeSecurityGroupRules",
        "ec2:DescribeSubnets",
        "ec2:DescribeVpcs"
      ],
      "Resource": "*",
      "Condition": { "StringEquals": { "aws:RequestedRegion": "us-east-1" } }
    },
    {
      "Effect": "Allow",
      "Action": [
        "ec2:DescribeDhcpOptions",
        "ec2:DescribeNetworkInterfaces",
        "ec2:CreateNetworkInterface",
        "ec2:CreateNetworkInterfacePermission",
        "ec2:DeleteNetworkInterface",
        "ec2:CreateTags"
      ],
      "Resource": "*",
      "Condition": {
        "ForAnyValue:StringEquals": { "aws:CalledVia": "cloudshell.amazonaws.com" }
      }
    },
    {
      "Effect": "Deny",
      "Action": "rds:CreateDBInstance",
      "Resource": "*",
      "Condition": { "Bool": { "rds:PubliclyAccessible": "true" } }
    },
    {
      "Effect": "Deny",
      "Action": "rds:ModifyDBInstance",
      "Resource": "*"
    },
    {
      "Effect": "Deny",
      "Action": "rds:CreateDBInstance",
      "Resource": "arn:aws:rds:*:*:db:*",
      "Condition": { "StringNotEquals": { "rds:DatabaseClass": "db.t4g.micro" } }
    },
    {
      "Effect": "Deny",
      "Action": "rds:CreateDBCluster",
      "Resource": "*"
    },
    {
      "Effect": "Deny",
      "Action": "rds:DeleteDBInstance",
      "NotResource": "arn:aws:rds:us-east-1:*:db:practice-db-批号"
    }
  ]
}
```

第一份很大，RDS 的事几乎都放开了。第二份只拦写出来的这五件，别的还做得到，例如从快照恢复出一个更大的，或者删掉一份快照。最后一段说的是：`us-east-1` 里名字正好是 `practice-db-批号` 的，这条不拦；别的都拦，别的地区同名的也拦。它只认名字，证明不了是谁建的，所以删之前还是要对编号。这几道我们没有在真的账户里试过。

用 Google、GitHub 账号登录的那种新账户，不用加，就用自己的身份，也就没有这五道保险，公开和大小两处多看一眼，建好以后 Public access 不要去动。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 2 步）Public access 选 No，再加一条只认后端的安全组，两样各挡住什么？
2. （第 4 步）交给 RDS 以后，哪几件事还是你的？
3. （第 5 步）数据库点了 Stop，还收钱吗？

### 学完能做到

- 建一个不公开的 Postgres，说得出谁连得上它。
- 从自己的网络里连进去，建表、写数据、看到不合规矩的数据被拦下。
- 删数据库时，知道哪几个勾决定以后还收不收钱。

### 不讲

一主一备（Multi-AZ）怎么配、只读的副本、连接池、数据搬家、Aurora。

### 依据

[AWS：建一个 Postgres 并连上](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_GettingStarted.CreatingConnecting.PostgreSQL.html)、[AWS：建数据库的各项设置](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_CreateDBInstance.html)、[AWS：数据库放在自己的网络里](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_VPC.WorkingWithRDSInstanceinaVPC.html)、[AWS：用加密的连接](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html)、[AWS：放在自己网络里的 CloudShell](https://docs.aws.amazon.com/cloudshell/latest/userguide/using-cshell-in-vpc.html)、[AWS：它要哪些权限](https://docs.aws.amazon.com/cloudshell/latest/userguide/aws-cloudshell-vpc-permissions-1.html)、[AWS：停掉数据库](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_StopInstance.html)、[AWS：删掉数据库](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_DeleteInstance.html)、[AWS：RDS for PostgreSQL 价格](https://aws.amazon.com/rds/postgresql/pricing/)

安全复核（2026-12-28）：[Global View 覆盖范围](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/global-view.html)、[删除保护和快照](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_DeleteInstance.html)、[实例状态限制](https://docs.aws.amazon.com/AmazonRDS/latest/APIReference/API_DeleteDBInstance.html)。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建两个安全组，一个给来连的人，一个给数据库 | 数据库那个只有一条：5432，来源是另一个安全组 |
| 2 | 建一个最小的 Postgres，不公开 | 状态是 Available；Publicly accessible 写着 No |
| 3 | 从自己的网络里连进去，建表、写两行、试一次不合规矩的 | 看得到两行座位；不合规矩的那次，先猜过再试过，说得出为什么 |
| 4 | 换一个网络外面的地方连，再分清谁管什么 | 先猜过再试过，说得出连不连得上、是哪一层决定的；分得清 AWS 管的和自己管的 |
| 5 | 删干净，收回权限 | “清理”里每一样都查过，贴了结果 |

### 清理

第 5 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。前四样用练习身份做，地区是 `us-east-1`。

- **数据库：** RDS → Databases，点开它，到 Configuration 对上表里的 ARN 和 Resource ID，两样都一样才往下。建过表的，确认里面只有这次编的 `seats`；没连进去过、没建过表的，编号对上就行。再 Actions → Delete，三处都要看：**不要**最后的快照（final snapshot），**不要**保留自动备份（retain automated backups），再照提示打字确认。按钮灰了？先查实例状态、当前权限，再看删除保护的实际开关。只有两项编号仍对得上、保护确实开着，才请管理员确认没有别的待生效变更，再单独关闭这台的保护。别顺手应用其他修改。删后回到同区，刷新成功、记录消失才算。
- **备份：** RDS → Snapshots 看 Manual，Automated backups 看 Retained，两处都没有这次的。别的快照不是这次的，不动。
- **那个 CloudShell：** 在名字叫 `practice-inside-批号` 的那一格，Actions → Delete。不删的话，它占着安全组，下一步删不掉。
- **安全组：** 对上 `sg-` 编号，先删数据库用的 `practice-db-批号`，再删 `practice-client-批号`。前者的规则提到了后者，所以有先后。说还被用着，等几分钟再试。
- **换个地方再查一遍：** 在管理员窗口搜 AWS Global View，看所有地区的 DB instances、DB clusters、Security groups 和 Network interfaces，表上的都没有了。不认识的记下来，不删。它在 Firefox 的隐私窗口里打不开，换 Chrome、Edge 或 Safari。
- **收回权限：** 以上都确认了，在管理员窗口里，从练习身份上移除 `AmazonRDSFullAccess`，删掉内联权限 `practice-rds-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在普通的 CloudShell 里运行 `aws rds describe-db-instances --region us-east-1`，应该是没有权限（`AccessDenied`）。这只证明看不了数据库。再回到管理员窗口，刷新练习身份的 Permissions，附加的和内联的一条条念，跟开头抄的一样，才算收完。然后退出管理员身份。
- **密码：** 密码管理器里那一条也删掉，它已经打不开任何东西了。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 Relational Database Service 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。

RDS 第一次用时，会自动建一个叫 `AWSServiceRoleForRDS` 的角色，不收钱，可以留着。在控制台里建，还可能多出一个 `default-vpc-` 开头的子网组（RDS → Subnet groups），只是记着数据库能放进哪几个子网，也不收钱，留着不碍事。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先想好谁能进，再盖房子。
- 先到 Security groups 和 RDS → Databases 里各搜一遍这次的名字，都没有，才开始建。每建一个安全组，就把 `sg-` 编号填进表。
- 只说要求：在默认 VPC 里建两个安全组。`practice-client-批号` 给来连的人，进来的规则一条都不写；`practice-db-批号` 给数据库，只放行 5432，来源选前一个安全组。安全组不收钱。
- 提示：① 在 EC2 或 VPC 控制台左边的 Security groups。 ② 先建 `practice-client-批号`，后一个才选得到它。 ③ 来源那一栏搜 `sg-` 或者名字，不填地址。
- 过关前问：为什么不填自己电脑的 IP？
- 参考答案：该连数据库的是后端，不是谁家的电脑。家里的地址会变，挂着这个安全组的机器换了也不用改规则。

**第 2 步**
- 先讲：自己在服务器上装数据库，半夜坏了也得自己起来修。RDS 是请 AWS 来养它。
- 开之前请他再说一次什么在收钱、怎么删，他同意才开。同时当场查一次价格。
- 再看一次 RDS → Databases：有了别的数据库，先停，弄清是谁的，改成看着讲。
- 只说要求：RDS → Create database，不用 Easy create，选能看到全部设置的那种。引擎 PostgreSQL，用最小的模板（免费方案叫 Free tier，付费方案叫 Sandbox），一台，名字 `practice-db-批号`，密码的管理方式选 Self managed，再勾 Auto generate a password。旁边的 Managed in AWS Secrets Manager 另外收费，练习不选。
- 几处请他逐个对过再点创建：`db.t4g.micro`；20 GB `gp3`，自动扩容（storage autoscaling）关掉；Public access 选 No；密码是 Self managed；安全组只留 `practice-db-批号`，把 `default` 去掉；deletion protection 不勾；加强监控（Enhanced monitoring）不开。
- 提示：① Easy create 会替你选安全组，看不清，所以不用。 ② 密码只在 View credential details 里出现一次，马上收进密码管理器。没来得及存，到管理员窗口里用 Modify 换一个。 ③ 说没有权限，看是不是选了公开，或者选了别的大小，那是保险拦住了。
- 点了创建，不等它建好，状态还是 Creating 就点开，把 Configuration 那一页的 ARN 和 Resource ID 填进表。没有回音，或者列表里看不到，不要再点创建。请管理员查这次的 CreateDBInstance 事件，按账户、地区、身份和实例名追到两个编号。查不到就标待查，继续跟进费用。
- 建好要十分钟左右，等的时候先做第 4 步的分工那一半。
- 过关前问：Public access 选 No，和只认来连的那个安全组，有一样不就够了吗？
- 参考答案：选 No，数据库没有公网地址，外面连门都找不到。安全组管谁能敲门，外面来的、里面来的都要过它。就算选了 Yes，只要安全组没放行，外面照样进不来；可是哪天规则写宽了一次，全世界就都能来试密码。只选 No、不管安全组，网络里任何一台被攻破的机器都能试。两道各挡各的，一道写错了，还有另一道。

**第 3 步**
- 先讲：数据库在里屋，你得先站进这个屋子。
- 只说要求：CloudShell 里点加号，选 Create VPC environment，名字 `practice-inside-批号`，默认 VPC，随便一个子网，安全组选 `practice-client-批号`。先查名字没人用再建。把名字、VPC、子网和安全组编号填表。重连都对得上才用。再用 `psql` 连进去。
- 命令他没见过，直接给：`psql "host=数据库的地址 port=5432 dbname=postgres user=postgres sslmode=require"`，地址在数据库详情的 Endpoint。密码它会问，打字时屏幕上不显示。
- 必讲：`sslmode=require` 是必须加密。要连对方是不是真的数据库也一起查，用 `verify-full` 加 AWS 的证书，正式的后端该用那种。
- 进去以后，请他自己写：一张 `seats` 表，时段是主键，剩余不能是空，也不能小于 0；写进周六上午 3、周日下午 0；再把周日下午减 1，先猜结果。
- 提示：① 一直没反应，多半是安全组，看这个 CloudShell 选的是不是 `practice-client-批号`。 ② “不能小于 0”用 `check`。 ③ 退出用 `\q`，看有哪些表用 `\dt`。
- 过关前问：后端已经写了“满了不能报名”，数据库为什么还要拦一道？
- 参考答案：`create table seats (slot text primary key, remaining int not null check (remaining >= 0));`，减 1 会报违反 check constraint，数据不变。两个人同时报名、后端有错、有人直接改数据，最后都要过数据库这一关。

**第 4 步**
- 先讲：换个地方，用同一条命令再连一次。
- 只说要求：回到原来那个普通的 CloudShell，用同样的命令连，前面加 `PGCONNECT_TIMEOUT=5`，只等五秒。先猜，再运行。
- 提示：① 先想这个普通的 CloudShell 在不在你的网络里。 ② 数据库的地址，换出来的是公网的还是里面的？可以用 `getent hosts 数据库的地址` 看。 ③ 再想安全组认不认识它。
- 接着请他分工，下面六件事归 AWS 还是归自己：机器坏了换一台、打系统补丁、每天自动备份、写得慢的查询、谁有密码、试一次备份能不能恢复。
- 过关前问：有自动备份了，为什么还要自己试着恢复一次？
- 参考答案：换出来是里面的地址，公网上走不到，所以超时。前三件归 AWS，后三件归自己；补丁和备份的时间、留几天，也要自己定。没试过恢复的备份，等于不知道有没有备份，也不知道要停多久。

**第 5 步**
- 先讲：删数据库的那一页，藏着两个会继续收钱的选项。
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 提示：① 先删数据库，再删 CloudShell 那一格，最后安全组。 ② 删除保护开着就先关。 ③ 权限最后收。
- 过关前问：这次两样备份都不留。换成公司的数据库，你会怎么选？
- 参考答案：公司的，删不删由负责它的人定，没人回答不等于没人要。真要删，留最后的快照，也先试过能恢复。练习的数据是编的，留着只会一直收钱，才两样都不留。

### 跳过小题的答案（只给 AI 看）

1. 前一样不给它公网地址，后一样管谁能连，外面里面都管。
2. 表和查询写得好不好、谁有密码和权限、备份留几天、试着恢复。
3. 收，硬盘和备份照收，七天后还会自己开起来。

### 常见错误（只给 AI 看）

- 连不上，就把 Public access 改成 Yes，再把 5432 开给所有人。
- 安全组里还留着 `default`，以为自己只放行了一个。
- 删的时候顺手留了最后的快照，过一个月才发现还在收钱。

### 讲清楚

1. 自己在 EC2 上装 Postgres，和用 RDS，各什么时候合适？
2. 英文试一句：How do you keep a production database safe?

答案要点（只给 AI 看）：

1. 多数时候用 RDS，补丁、备份、换机器都有人管；要装特别的扩展、要完全自己控制，或者很在意价钱又有人会养，才自己装。
2. It has no public address, only the backend's security group can connect, connections are encrypted, and I test restoring from backups.

### 下一个主题

放密钥的地方。
