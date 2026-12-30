---
name: 网络：公网、私网和安全组
line: 数据库住里屋，客人只到前厅。
need: 做过“EC2：租一台服务器”，有练习身份
time: 约 60 分钟
out: 一台公网碰不到的机器，和一张标着谁能找谁的网络图
paid: aws
checked: 2026-12-29
---
## 讲解

看一场话剧，观众从正门进，验票，找座位。演员从侧面的小门进，那扇门上没有招牌，也不验票，看门的大爷认得每一张脸。

散场时你想去后台要个签名，绕了一圈，没找到路。没有人拦你。是大厅里压根没有一条通到后台的走廊。

云上的网络，也用这两种办法不让人进：没有路，和有路但不认识你。

### 走廊图

你在一个地区里有一片自己的网络，叫 VPC。里面分成几块，叫**子网**（subnet）。每一块配一张**路由表**，写着要去哪里，该走哪条路。

剧场大厅的那张，像这样：

| 要去哪里 | 走哪条路 |
|---|---|
| `10.20.0.0/16` | `local` |
| `0.0.0.0/0` | `igw-0a1b…` |

第一行说，这片网络里的人互相找，直接走。第二行的 `0.0.0.0/0` 是“别的任何地方”，都从 `igw` 出去，它是互联网网关，剧场的正门。

后台的那张，只有第一行。

公网子网和私网子网，差的就是第二行。没有哪个地方可以勾一个“私有”。你给子网起名叫 `private-db`，表里却有通到 `igw` 的那一行，它还是在大街上。所以别看名字，打开表看。

新账户自带一片默认的网络，里面每块子网都通着正门。练习很方便，放数据库就要想一想了。

### 看门的大爷

有路，也不一定进得来。每台机器门口还站着一个**安全组**，手里拿一张名单：谁，可以从哪个端口进。

他有几条脾气，知道了少走很多弯路：

- **名单上只写谁可以。** 没有“谁不可以”这一栏。不在上面，就进不来。
- **新来的名单是空的。** 新建一个安全组，进来的一条都没有，出去的全放行。
- **他记得刚才出去的人。** 机器自己出去问了一句，回答回来时不用再查。
- **拦人不说话。** 外面的人只会觉得一直没有回应，最后超时。

名单上还可以不写地址，写另一个安全组的名字，意思是“戴这种工牌的都行”。一个卖票的网站，可以这样排：

| 谁 | 住在哪 | 谁能进，从哪个端口 |
|---|---|---|
| 负载均衡，接待客人的 | 公网子网 | 所有人，443 |
| 后端 | 私网子网 | 戴着负载均衡工牌的，8000 |
| 数据库 | 私网子网 | 戴着后端工牌的，5432 |

明天后端从两台变成六台，地址全换了，名单一个字也不用改。

看这张表，外面的人要碰到数据库，得先骗过第一道，再拿下第二道。哪天密码不小心漏出去了，捡到的人还是找不到门。

### 里面的人想出门

后台没有通街上的走廊，外面进不来，里面也出不去。后端要装一个包，要去问一个 AI 模型，就卡住了。

常见的办法是请人跑腿，叫 **NAT 网关**：里面的人可以托它出去，外面的人不能托它进来。它很好用，也很能花钱。2026-12-30 查[官方价格页](https://aws.amazon.com/vpc/pricing/)，例子里每小时 0.045 美元，它用的公网地址每小时 0.005 美元。一个月算下来约 36 美元，流量再另收。一个小项目里，跑腿的可能比干活的还贵。

开之前先问一句，到底要去哪儿。只是去 S3 拿文件，有一条不收钱的内部通道，叫网关入口（gateway endpoint）。

### 连不上的时候

从外往里，一层层问，比到处乱改快：

1. **有没有路。** 从外面来，那块子网的表里得有正门，机器得有公网地址。少一样，都到不了。
2. **认不认识。** 安全组的端口对不对，来源对不对。家里的地址也会自己换，昨天写的今天就不认了。
3. **有没有人在。** 程序在不在听那个端口。走到这一步，报错通常会变成马上“拒绝连接”，不再是干等。

最怕的是第二步卡住，一着急把来源改成所有人，通了，就忘了改回来。那等于让大爷下班，把后台的门用砖头顶着。

签名后来还是要到了。在正门等的，演员也要回家。

## 主题 · 网络：公网、私网和安全组

### 开始前问

1. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
2. 上个主题的机器和安全组都删掉了吗？
3. 现在有没有一个小时，能一口气做完再删掉？没有就先别开机器。

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账号：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 3 步开机器起，到机器和硬盘都删掉为止。只有一台 `t3.micro` 和它的 8 GB 硬盘，没有公网地址。2026-12-27 查到的标价，`us-east-1` 两样合起来每小时约 0.011 美元，不含税。忘了删，一个月约 8 美元。
- **做到一半要走：** 机器开着的，现在就照表删，硬盘也看一眼。时间够，就把剩下的照“清理”的顺序删完，再收权限。不够，入口、子网、路由表和安全组不收钱，可以改天删：表留好，权限先收回，回来先核当前权限，只补清理还缺的。非要留着机器，先算清每小时多少钱，写下哪天删。
- **第二天查：** 账单里 EC2 那几行还涨不涨；表上那台机器和那块硬盘，是不是真的没了。
- 网络本身（VPC、子网、路由表、安全组）和 Instance Connect 的入口（endpoint）不另外收费。
- **NAT 网关只看不开。** 它开着就按小时收，加上公网地址，一个月约 36 美元，过的数据另算。这是新手最常见的意外账单之一。
- 价格会变，各地区也不一样。开机器之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，就只做第 1、2、5 步，这几步不开机器。第 3、4 步看图讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号遮掉。

### 记下这次建的

**先起一个批号**：日期加三个随便的小写字母，例如 `1227kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 开头 | 两份权限 | `AmazonEC2FullAccess`、`practice-network-批号` | 没有编号，记名字 |
| 2 | 子网 | `practice-private-批号` | `subnet-` 开头 |
| 2 | 路由表 | `practice-private-批号` | `rtb-` 开头 |
| 3 | 两个安全组 | `practice-door-批号`、`practice-app-批号` | `sg-` 开头，两个 |
| 3 | 入口 | `practice-door-批号` | `eice-` 开头 |
| 3 | 机器和它的硬盘 | `practice-app-批号` | `i-` 和 `vol-` 开头 |

- **建之前，先按全名查。** 查不通就停，先查明原因。撞名了，先按旧表收尾，另起一张表，换批号从第一样重新查。再撞再换，文件夹和临时权限也跟着换。
- **一建成就填一行。** 下手前记时间和全名，拿到编号马上补上。断线、该有编号却没拿到，都记“待查”。请管理员核对账户、地区、创建人和操作记录。仅凭同名或列表暂时为空，不能认领、重建或删除。
- **清理只认表上的编号。** 先分清原有、这次建的和待查的。只动这次建的，没做的跳过。待查的当天找管理员核实，别忘了它可能还在计费。
- **权限只收这次加的。** 按账户、实际用户名和 UserId 核对原权限，只撤这次新增且没被改过的。分两天做，回来先重新核对，只补清理还缺的那几条。
- 账户编号和 ARN 自己留着，贴给 AI 前，把里面的 12 位编号遮掉。

### 起始代码

这个主题不写代码，在控制台里做，地区选 `us-east-1`。第 1 步之前，练习身份要临时加两份权限。请对方在一个无痕窗口里登录管理员身份来加（用“开账号”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步）。**加之前，先把练习身份 Permissions 里现有的几条抄进表，附加的（Directly）和内联的（Inline）都抄。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停：可能是上次没收完，也可能别处在用，弄清再开始。

| 临时加的权限 | 为什么要 | 什么时候收回 |
|---|---|---|
| `AmazonEC2FullAccess` | 看和改网络、开机器、删除 | 清理那几样都确认删掉以后 |
| 内联权限 `practice-network-批号`，内容在下面 | 从网页连进私网里名字叫 `practice-app-批号` 的那台；只许开 `t3.micro`；不许建 NAT 网关；上面那份带来的几样服务，只许在 `us-east-1` 用 | 同上 |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ec2-instance-connect:OpenTunnel",
      "Resource": "arn:aws:ec2:us-east-1:*:instance-connect-endpoint/*"
    },
    {
      "Effect": "Allow",
      "Action": "ec2-instance-connect:SendSSHPublicKey",
      "Resource": "arn:aws:ec2:us-east-1:*:instance/*",
      "Condition": {
        "StringEquals": { "ec2:osuser": "ec2-user", "aws:ResourceTag/Name": "practice-app-批号" }
      }
    },
    {
      "Effect": "Allow",
      "Action": "iam:CreateServiceLinkedRole",
      "Resource": "arn:aws:iam::*:role/aws-service-role/ec2-instance-connect.amazonaws.com/*",
      "Condition": { "StringEquals": { "iam:AWSServiceName": "ec2-instance-connect.amazonaws.com" } }
    },
    {
      "Effect": "Deny",
      "Action": "ec2:RunInstances",
      "Resource": "arn:aws:ec2:*:*:instance/*",
      "Condition": { "StringNotEquals": { "ec2:InstanceType": "t3.micro" } }
    },
    {
      "Effect": "Deny",
      "Action": "ec2:CreateNatGateway",
      "Resource": "*"
    },
    {
      "Effect": "Deny",
      "Action": ["ec2:*", "elasticloadbalancing:*", "autoscaling:*", "cloudwatch:*"],
      "Resource": "*",
      "Condition": { "StringNotEquals": { "aws:RequestedRegion": "us-east-1" } }
    }
  ]
}
```

里面的 `批号` 也要换掉。照实跟他说：这不是账单上限。开几台、硬盘多大、在这个地区里动别的东西，它都不管，还是要靠那张表和当天删。这份内容照官方文档写的，没有在真的 AWS 上试过；哪一步说没有权限，先停，对一对地区和机器的名字，别为了过去就把限制删掉。

用 Google、GitHub 账号登录的那种新账户，不用加这两份，就用自己的身份，也就没有这几条限制，按钮多看一眼再点。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）一个子网算公网还是私网，看哪里？
2. （第 4 步）私网里的机器想下载更新，要加什么？为什么这里不加？
3. （第 5 步）数据库的安全组，来源填什么最好？

### 学完能做到

- 打开路由表，说出一个子网是公网还是私网。
- 从网页连进一台没有公网地址的机器，说得出是从哪条路进去的。
- 连不上时，按路由、地址、安全组的顺序查。

### 不讲

自己从头搭 VPC、网络 ACL 的细节、VPN、几个 VPC 互连、IPv6。

### 依据

[AWS：公网子网和私网子网](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html)、[AWS：默认的 VPC 里有什么](https://docs.aws.amazon.com/vpc/latest/userguide/default-vpc-components.html)、[AWS：安全组的规则](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html)、[AWS：连机器的权限能按标签限](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonec2instanceconnect.html)、[AWS：只许在一个地区](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_aws_deny-requested-region.html)、[AWS：NAT 网关](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html)、[AWS：S3 的网关入口](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html)、[AWS：建 Instance Connect 的入口](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/create-ec2-instance-connect-endpoints.html)、[AWS：用它连机器](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/connect-using-eice.html)、[AWS：它的安全组怎么设](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/eice-security-groups.html)、[AWS：它要哪些权限](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/permissions-for-ec2-instance-connect-endpoint.html)、[AWS：删掉它](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/delete-ec2-instance-connect-endpoint.html)、[AWS：删子网](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-deleting.html)、价格：[EC2](https://aws.amazon.com/ec2/pricing/on-demand/)、[NAT 网关和公网 IPv4](https://aws.amazon.com/vpc/pricing/)、[硬盘](https://aws.amazon.com/ebs/pricing/)

安全复核（2026-12-28）：[查创建记录](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html)、[终止后核盘](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/terminating-instances.html)。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开账户里现成的默认网络，找出是哪一行让它通到公网 | 说得出默认 VPC、子网、路由表各在哪看，指得出通往公网的那一行 |
| 2 | 建一个子网和一张路由表，做出一块私网 | 新子网用的路由表里，只有 `local` 那一行 |
| 3 | 在私网里开一台没有公网地址的机器，从网页连进去 | 机器的公网 IPv4 一栏是空的，却看得到 `ec2-user@` 开头的提示符 |
| 4 | 证明它出不去，再算一算让它出得去要花多少 | 访问外面的网站超时；说得出原因；写得出 NAT 网关一个月约多少钱 |
| 5 | 给周末学校的报名网站画网络图，标上谁能找谁 | 数据库不在公网，它的来源填的是后端的安全组，不是一段地址 |
| 6 | 删干净，收回权限 | “清理”里每一样都查过，贴了结果 |

### 清理

第 6 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。前六样用练习身份做，地区是 `us-east-1`，照顺序来，反了会删不掉。

- **机器：** 对上 `i-` 编号，Instance state → Terminate (delete)，状态变成 Terminated 才算。
- **硬盘：** EC2 → Volumes，表上那个 `vol-` 编号不见了才算。还在，就对上编号删掉。别的硬盘不动。
- **入口：** VPC → Endpoints，三样都对上才删：类型是 EC2 Instance Connect Endpoint，编号是表上那个 `eice-` 开头的，子网是这次建的那个。菜单上写的是 Actions → Delete VPC endpoints，就是它。`vpce-` 开头的是别的入口，名字一样也不动。要等几分钟，从列表里消失才算。它不收钱，可是不删，下面的子网删不掉。
- **安全组：** 对上 `sg-` 编号，先删 `practice-app-批号`，再删 `practice-door-批号`。前者的规则提到了后者，所以有先后。
- **子网和路由表：** 对上编号，先删子网 `practice-private-批号`，再删同名的路由表。默认的 VPC、子网和主路由表都不要动，后面的主题还用。
- **NAT 网关和固定 IP：** VPC → NAT gateways 和 Elastic IPs，这次都没有建过，看一眼就好。里面有东西，也不是这次的，它可能正在收钱，也可能有人在用：记下来，去问，不删。
- **换个地方再查一遍：** 在管理员窗口搜 AWS Global View，看所有地区的 Instances、Volumes、NAT gateways 和 Elastic IPs。表上那台写着 Terminated，或者已经不在了；那块硬盘不在了，就算完。不认识的记下来，不删。它在 Firefox 的隐私窗口里打不开，换 Chrome、Edge 或 Safari。
- **收回权限：** 以上都确认了，在管理员窗口里，从练习身份上移除 `AmazonEC2FullAccess`，删掉内联权限 `practice-network-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在练习窗口的 CloudShell 里运行 `aws ec2 describe-vpcs --region us-east-1`，应该是没有权限（`UnauthorizedOperation`）。这只证明看不了网络。再回到管理员窗口，刷新练习身份的 Permissions，附加的和内联的一条条念，跟开头抄的一样，才算收完。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 EC2 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。

IAM 的角色列表里会多出一个 `AWSServiceRoleForEC2InstanceConnect`，是 AWS 替那个入口自动建的，不收钱，留着就行，别的入口也可能在用它。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：新账户里，AWS 已经替你铺好了一套网络，上个主题的机器就住在里面。
- 必讲：VPC 是你自己的一片网络，子网（subnet）是里面的一块，每块在一个可用区里。路由表（route table）写着“去哪里，走哪条路”。
- 提示：① 控制台搜 VPC，左边 Your VPCs，找写着 Default 的那个。 ② Subnets 里随便点开一个，看 Route table 那一栏。 ③ 两行里，一行去 `172.31.0.0/16`，写着 `local`；看另一行去哪里、走什么。
- 没有默认 VPC 的，在 Your VPCs 的 Actions 里可以建一个（Create default VPC），不收钱。建了也记进表里，后面的主题还用，这次不删。
- 过关前问：把 `0.0.0.0/0` 那一行删掉，这个子网里的机器会怎样？（只想，不删。）
- 参考答案：`0.0.0.0/0` 是“其他所有地方”，走的是 `igw-` 开头的互联网网关。没有这一行，外面进不来，里面也出不去。有这一行的叫公网子网，没有的叫私网子网，名字怎么起都不算数。

**第 2 步**
- 先讲：私网不是一个开关，是少写一行路。
- 先到子网和路由表里搜这次的名字，两边都没有，才开始建。每建一样，就把编号填进表。
- 只说要求：在默认 VPC 里建一个子网，名字 `practice-private-批号`，地址段 `172.31.128.0/24`；再建一张同名的路由表，把它和这个子网关联起来。子网、路由表都不收钱。
- 建之前先看好放哪个可用区：EC2 → Instance Types → `t3.micro` → Networking，列着支持它的可用区。建子网时从里面明确选一个，不要留 No Preference，不然可能分到开不了 `t3.micro` 的那个，后面要拆了重来。
- 地址段 `/24` 是 256 个地址，讲到这里就够。提示说重叠了，换成 `172.31.129.0/24`。
- 提示：① 子网和路由表各有一个 Create 按钮，都选默认 VPC。 ② 关联在路由表的 Subnet associations 那一页。 ③ 回到子网，看它的 Route table 换成新的那张没有。
- 过关前问：没有关联路由表的子网，会用哪一张？那样还是私网吗？
- 参考答案：会用主路由表。默认 VPC 的主路由表通公网，所以忘了关联，它就还是公网子网。

**第 3 步**
- 先讲：里屋没有朝街的门，可是主人总得进得去。
- 必讲：Instance Connect 的入口（endpoint）是放在你网络里的一扇内门。你用 AWS 的身份走到这扇门，再从里面去找机器，机器不需要公网地址。
- 开之前请他再说一次什么在收钱、怎么删，他同意才开。同时当场查一次价格。
- 只说要求：两个安全组，`practice-door-批号` 给入口用，进来的规则一条都不写；`practice-app-批号` 给机器用，只有一条：22 端口，来源选安全组 `practice-door-批号`。然后建入口 `practice-door-批号`，再开机器 `practice-app-批号`。建之前，安全组、Endpoints 和 Instances 里各搜一遍这次的名字；每建一样马上填编号，没有回音就先去列表里搜，不重复建。名字可能重复。对照本次创建记录，核 VPC、子网和安全组编号。入口只认这次的 `eice-`，机器和盘也分别对号。
- 提示：① VPC → Endpoints → Create，类型选 EC2 Instance Connect Endpoint，安全组选 `practice-door-批号`，子网选 `practice-private-批号`。`eice-` 编号一出来就填表，状态变成 Available 要几分钟。 ② 机器：Amazon Linux 2023，`t3.micro`，不要密钥；Network settings 点 Edit，子网选 `practice-private-批号`，Auto-assign public IP 选 Disable，安全组选现成的 `practice-app-批号`。 ③ Connect → EC2 Instance Connect → Connect using a Private IP，再选那个入口。
- 建入口说没有权限的，看内联权限里有没有 `iam:CreateServiceLinkedRole` 那一段。
- 一个 VPC 里只能有一个这种入口。建之前先看 Endpoints：已经有一个的，不是这次建的，不删它，也不借它用，第 3、4 步改成看图讲，写明没有动手。
- 过关前问：机器的安全组没有放行任何一段公网地址，你是怎么进来的？
- 参考答案：先用练习身份的权限打开入口，入口带着 `practice-door-批号` 这个安全组去找机器，机器只认它。换一个没有权限的人，知道地址也进不来。

**第 4 步**
- 先讲：这台机器你进得去了。现在换它往外走。
- 请他先猜，再在那台机器上运行 `curl -m 5 -I https://aws.amazon.com`，`-m 5` 是最多等五秒。
- 必讲：安全组有记性：允许出去的，回来的那一程自动放行。这台机器的安全组允许出去，它还是出不去，所以不是安全组的事。
- 提示：① 安全组排除了，还剩什么决定“往哪走”？ ② 回去看私网那张路由表。 ③ 打开 NAT 网关的价格页，每小时的钱乘以 730，就是一个月。
- 过关前问：公司里私网的机器都要装更新，怎么办？
- 参考答案：没有去公网的那一行。常见的做法是在公网子网放一个 NAT 网关，让里面的能出去，外面的进不来。2026-12-27 的标价约每小时 0.045 美元，加公网地址，一个月约 36 美元，每 GB 再收约 0.045 美元。只是去读写 S3，可以用免费的 S3 网关入口，不必开 NAT。
- 不带他真的开 NAT 网关，权限里也拦着。

**第 5 步**
- 先讲：图画对了，规则照着抄就行。
- 场景：浏览器、负载均衡（替后端接待客人的）、两台后端、一个 Postgres 数据库。
- 必讲：安全组的来源可以填另一个安全组，意思是“挂着这块牌子的都可以来”，机器换了、地址变了也不用改。
- 提示：① 先分前厅和里屋：谁要让陌生人直接找到？ ② 每个箭头写上端口。 ③ 从数据库倒着问：到底谁需要找我？
- 过关前问：有人把数据库的 5432 开给了 `0.0.0.0/0`，说“反正有密码”，你怎么说？
- 参考答案：前厅只有负载均衡，来源是所有人，端口 443。后端在里屋，只认负载均衡的安全组。数据库也在里屋，5432 只认后端的安全组。开给所有人，全世界都能来试密码，软件有漏洞时也直接暴露；密码是第二道门，不是拆掉第一道门的理由。

**第 6 步**
- 先讲：先请人离开，再拆门，最后拆墙。
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 提示：① 删不掉时，看提示说它还被谁用着。 ② 机器刚终止，等一两分钟再删安全组。 ③ 权限最后收。
- 过关前问：哪几样留着会收钱，哪几样不会？不收钱的为什么也删？
- 参考答案：机器和硬盘会收。入口、安全组、子网、路由表不收，可是留着就是没人管的门，下次也分不清哪些有用。

### 跳过小题的答案（只给 AI 看）

1. 看它的路由表有没有一行通到互联网网关，不看名字。
2. 加 NAT 网关。它按小时收钱，一个月几十美元，练习不值得。
3. 后端的安全组。

### 常见错误（只给 AI 看）

- 子网名字写着 private，却忘了关联新的路由表。
- 连不上就把来源改成 `0.0.0.0/0`。先照路由、地址、安全组的顺序查。
- 以为没有公网地址就绝对安全。同一个网络里的机器仍然找得到它，安全组照样要写。

### 讲清楚

1. 一个网页打开，请求依次经过哪几层，每层只认谁？
2. 英文试一句：Why do you put the database in a private subnet?

答案要点（只给 AI 看）：

1. 浏览器到负载均衡，任何人都可以；负载均衡到后端，后端只认负载均衡；后端到数据库，数据库只认后端。
2. There is no route from the internet to it, and its security group only accepts the backend. Even with a leaked password, an outsider can't reach it.

### 下一个主题

S3：放文件和静态网页。
