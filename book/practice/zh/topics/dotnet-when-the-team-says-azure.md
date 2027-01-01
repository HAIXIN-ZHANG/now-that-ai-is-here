---
name: 人家说 Azure，你听成 AWS
line: 菜谱上写着 shallots，我买回来一把，到家才发现不是它。
need: 做过这一组里的几篇；AWS 那组看过一遍，说得出 S3、ECS、RDS、SQS 各管什么
time: 约 50 分钟
out: 一张两栏对照，第三栏写着“这里不一样”；和一段面试时说得出口的老实话
checked: 2027-01-01
---
## 讲解

刚来悉尼那阵子，照着一份英国人写的菜谱做菜。上面说要 aubergine 一只，我在超市转了两圈，没有这东西。有块牌子写着 eggplant，下面躺着的，就是茄子。

好办。两个名字，一样东西，记在手机里就行。

下一样是 shallots，六个。这个牌子上有，我高高兴兴拿了一把。回家一看，是小葱。菜谱要的是一种紫皮的小洋葱，在这边的店里，它叫 eschalots。

茄子只耽误了我两圈。小葱让那锅汤变成了另一锅汤。

### 先认茄子

用 .NET 的公司，很多放在 Azure 上。你会的是 AWS。开会的时候人家说一长串名字，多半都是茄子：

| 人家说 | 你心里换成 | 它管什么 |
|---|---|---|
| Blob Storage | S3 | 放文件 |
| Functions | Lambda | 有事才跑的一小段程序 |
| Container Registry | ECR | 放镜像 |
| Container Apps | ECS，用 Fargate 跑 | 跑容器，不管机器 |
| AKS | EKS | 人家管着的 Kubernetes |
| Azure SQL | RDS 上的 SQL Server | 人家管着的数据库 |
| Service Bus | SQS，加上 SNS | 存着消息，等人来取 |
| Event Grid | EventBridge | 一边出了事，告诉另一边 |
| Application Insights | CloudWatch 和 X-Ray | 看日志、看一个请求走了哪些地方 |
| Bicep | CloudFormation | 把要建的东西写成文件 |
| Entra ID | 员工登录看 IAM Identity Center | 谁是谁 |
| Managed identity | 给程序用的 IAM 角色 | 程序不带钥匙，也能去拿东西 |

这张表照着微软自己写给 AWS 用户的那几页对的。不用背。下次听见一个没见过的，先问一句：它是放东西的，跑程序的，传话的，还是管人的？四样里挑中一样，再去查名字，很快。

### 再认小葱

麻烦的是另外几样。名字熟，或者表上排在同一行，做起来不是一回事。

**Resource group。** 两边都有这个词。在 AWS，它像一份名单，把贴了同样标签的东西列在一起看，删了名单，东西都在。在 Azure，它是一只箱子，东西住在里面。删了箱子，里面的一起没了。

从 AWS 过来的人，看见一个名字怪怪的 resource group，想顺手清掉它，这时候要先把手拿开。

**Key Vault。** 微软那张表把它对到 KMS，因为它能管加密用的钥匙。可是团队里十次有九次说“去 Key Vault 里拿”，说的是数据库密码。那是 AWS 的 Secrets Manager 在做的事。听的时候问一句，拿的是什么。

**Service Bus。** 它是存消息的，这点跟 SQS 一样。它还带着几样别的：同一位客人的消息照次序来，重复的帮你认出来，几步一起成或者一起不成。这几样要打开才有，最便宜的 Basic 那一档没有。SQS 普通的那种不保证次序，要选 FIFO 的。从那边搬过来，先看代码里用没用到这几样。

**App Service。** 你把程序交给它，它替你跑。微软那张表写的是 Elastic Beanstalk。真要在 AWS 上新做一个，多半会装进容器放到 ECS。表上对得上的，不一定是今天会选的。

### 程序里差多少

没有你想的那么多。前面几篇写的，窗口、依赖注入、`async`、日志，放在哪边都是同样几行。差在边上：

- 读设定：还是 `Shop:PrinterKey`，只是往里放钥匙的人换了。
- 存文件、发消息：换一个包，换几个方法名。一开始就藏在自己写的 `IFileStore` 后面的，只改那一个类。
- 谁能拿什么：两边都别把钥匙写进去。这边给任务一个 IAM 角色，那边给应用一个 managed identity。

### 说老实话，也说得有用

招聘启事上写“Azure 经验优先”，你没有。有两种说法都不好。一种是“没用过”，说完就没有了。一种是“差不多的”，下一个问题就露馅。

可以这样：

```text
I've worked with AWS, not Azure. I know what your pieces do: Service Bus is
where I'd reach for SQS, and managed identity is the same idea as an IAM role
for a task. What I'd need to learn first is how you use resource groups and
how your deployments run.
```

会的是什么，没会的是什么，打算先补哪样。都是真的，听的人也知道第一个礼拜该给你看什么。你照自己真的做过的改，没用过 SQS 的，别写 SQS。

那锅汤后来也喝完了。小葱煮烂了是甜的。菜谱那一页，我拿笔把 shallots 圈了起来，旁边写：不是葱。

## 主题 · 人家说 Azure，你听成 AWS

### 开始前问

1. AWS 的哪几样，你真的动手建过？哪几样只听过？
2. 有没有碰到过，两个人用同一个词，说的不是一回事？
3. 手边有没有一份写着 Azure 的招聘启事？有就留着，第 6 步用，把公司名字和联系人去掉。

### 起始代码

不用装东西，不用注册，也不用打开 Azure。这是一家编出来的宠物医院，新来的同事收到的一页说明：

```text
“爪印”预约系统，怎么搭的

网站和接口是一个 ASP.NET Core 程序，跑在 App Service 上。
预约存在 Azure SQL 里。宠物的照片和 X 光片放在 Blob Storage。
约好以后，接口往 Service Bus 的一个队列里放一条消息。
同一只宠物的消息要照先后来：先“约好了”，再“改时间”，乱了就会发错短信。
一个 Function 从队列里取消息，去发短信。

数据库密码在 Key Vault 里，接口用 managed identity 去拿。
员工用 Entra ID 登录后台。出了事看 Application Insights。
所有东西用 Bicep 写着，都在一个 resource group 里，叫 rg-pawprint-prod。
测试的那一套在 rg-pawprint-test，不用了可以整个删掉。
```

组长的话：

```text
另一家分院的 IT 只会 AWS，要在他们那边照着搭一套。
你先替我画一张对照，哪里不能照搬，标出来。
别的不急。哦对，rg-pawprint-old 好像没人用了，有空顺手清一下。
```

### 跳过小题

1. （第 2 步）一个没听过的 Azure 服务，先问自己哪句话，再去查名字？
2. （第 3 步）在 AWS 删掉一个 resource group，和在 Azure 删掉一个，各会怎样？
3. （第 4 步）Service Bus 换成 SQS，这家医院的消息要选哪一种？为什么？

### 学完能做到

- 听一段满是 Azure 名字的话，画得出它是怎么搭的。
- 分得出只是名字不同的，和做起来真的不同的。
- 没用过的，说得清楚哪里懂、哪里要学，不吹也不缩。

### 不讲

真的去 Azure 上建一套、两边的价钱、考证、Azure DevOps 里的流水线怎么写。两边都在改，要用的那天，打开官方那页再对一遍。

### 依据

[微软：写给 AWS 用户的 Azure](https://learn.microsoft.com/zh-cn/azure/architecture/aws-professional/)、[微软：资源怎么归在一起，两边的不同](https://learn.microsoft.com/zh-cn/azure/architecture/aws-professional/resources)、[微软：消息服务对照](https://learn.microsoft.com/zh-cn/azure/architecture/aws-professional/messaging)、[微软：计算服务对照](https://learn.microsoft.com/zh-cn/azure/architecture/aws-professional/compute)、[微软：身份和安全对照](https://learn.microsoft.com/zh-cn/azure/architecture/aws-professional/security-identity)、[AWS：SQS 的 FIFO 队列](https://docs.aws.amazon.com/zh_cn/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fifo-queues.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不换名字，把那页说明画成一张图：一次预约，从点下去到收到短信 | 图上有六样东西，箭头有方向，每样写着它管什么 |
| 2 | 左边抄 Azure 的名字，右边写 AWS 的，先自己猜，再对 | 每一样右边都写了字，没有对应的写“没有一样的”；猜错的留着，在旁边改 |
| 3 | 组长让你“顺手清一下”那个 rg，写一句回话 | 回话里有“删了会怎样”和“先看什么”，没有答应马上删 |
| 4 | 加第三栏：不能照搬的，写清楚哪里不一样 | 至少三条，有消息的先后，有 Key Vault 放的是什么 |
| 5 | 看程序这一边要改哪几处 | 说得出哪些代码不动，哪些换一个类，哪些只改设定 |
| 6 | 照自己真的做过的，写四句英文，答“Have you worked with Azure?” | 会的有例子，不会的说出来了，念一遍不到半分钟 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 请他用字画也行，一行一个箭头。别让他先去查名字。
- 六样：程序、数据库、放文件的、队列、发短信的那一小段、放密码的。后台登录、看日志、写成文件的那份，画在边上。
- 过关前问：短信那边坏了一个钟头，预约还能不能做？
- 参考答案：能。消息在队列里等着，好了再发。

**第 2 步**
- 对的样子：App Service 对 ECS（表上写的是 Elastic Beanstalk，两个都算对，请他说出理由）；Azure SQL 对 RDS for SQL Server；Blob 对 S3；Service Bus 对 SQS；Function 对 Lambda；Key Vault 在这里对 Secrets Manager；managed identity 对 IAM 角色；Entra ID 对 IAM Identity Center；Application Insights 对 CloudWatch 加 X-Ray；Bicep 对 CloudFormation，团队用 Terraform 的也行。
- 猜不出的，先问：放东西的，跑程序的，传话的，管人的，是哪一种？
- 有人会写 App Runner。告诉他，它已经不收新客户了，AWS 自己指去 ECS Express Mode。
- 过关前问：resource group 右边写什么？
- 参考答案：没有一样的。AWS 也有同名的东西，只是一份名单。

**第 3 步**
- 先别提醒，看他会不会当成小事。
- 参考回话：“在 Azure 删 resource group，里面的东西会一起删掉。我先把里面有什么列出来给你看，再问一圈谁在用。列好了发你，你点头我再动。”
- 组长说的是“好像没人用了”。“好像”两个字，请他圈出来。
- 过关前问：说明里写测试那套“可以整个删掉”，是不是就能删？
- 参考答案：写的是不用了可以删。先问现在有没有人在用，名字也要一个字一个字对，test 和 prod 只差几个字母。

**第 4 步**
- 提示：① 说明里有一句特别讲了先后。 ② SQS 普通的那种保证先后吗？ ③ 不同的宠物之间要不要排队？
- 参考：要 FIFO 队列，用宠物的编号当 message group ID，同一只照次序，不同的可以同时走。
- 其他可以写的：Key Vault 既放密码也管加密的钥匙，到 AWS 分在 Secrets Manager 和 KMS；那边算钱看 resource group，这边要每样贴标签；删环境那边一只箱子，这边靠 CloudFormation 的 stack，要删的是 stack。
- 过关前问：有哪一条，你其实不确定？
- 参考答案：说得出一条，并写着去哪页查，就很好。整张表没有一个问号，反而要再看一遍。

**第 5 步**
- 提示：① 接口、检查、依赖注入，动不动？ ② 存照片、发消息，用的是谁家的包？ ③ 密码，程序是怎么看见的？
- 参考：不动的，接口和规矩；换一个类的，存照片的、放消息的、那一小段取消息的；只改设定的，数据库连接、密码从哪里来；另外写的，Bicep 换成那边的写法。
- 过关前问：数据库从 Azure SQL 到 RDS for SQL Server，查询要不要重写？
- 参考答案：都是 SQL Server，大部分不用。有没有用到只有那边才有的，要查，不猜。

**第 6 步**
- 先让他用中文说真的做过什么，再写英文。没有做过的，不许写进去，你也不要替他加。
- 有带来启事的，照那份写着的 Azure 名字挑两样来讲。
- 你扮面试的人，接着问一句 What would you check first in your first week? 看他接不接得住。

### 跳过小题的答案（只给 AI 看）

1. 它是放东西的，跑程序的，传话的，还是管人的。
2. AWS 里东西还在，只是名单没了；Azure 里面的东西一起删掉。
3. FIFO。同一只宠物的“约好了”和“改时间”不能颠倒。

### 常见错误（只给 AI 看）

- 一样一样硬对，把没有对应的也填满。空着，写“没有一样的”，比填错有用。
- 照着对照表去搭。表说的是像什么，没说该选什么。
- 说“Azure 跟 AWS 差不多”。听的人会挑一样差得多的来问。
- 把自己没用过的写进简历，理由是“原理都懂”。

### 讲清楚

1. 同事要删一个 Azure 的 resource group，说：“就是个文件夹嘛。”你怎么拦？
2. 英文试一句：I haven't used Service Bus, but I've used SQS. Do you rely on message ordering?

答案要点（只给 AI 看）：

1. 是文件夹，可是删文件夹，里面的文件也没了。先列出里面有什么，问过人，再看有没有备份。
2. 没用过 SQS 的换成自己用过的。好在后半句，问到了两边真的不一样的地方，对方会知道你不是只背了一张表。

### 下一个主题

这一组做完了。想把自己写的接口放上去，接着做 Docker 和 AWS 那两组，今天写的程序，照样能用。
