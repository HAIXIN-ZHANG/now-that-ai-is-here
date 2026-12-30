---
name: 换到 Azure 和 SageMaker，那些名字叫什么（只讲概念）
line: 会用 Bedrock 的人，看着 Azure 的菜单，一个字也对不上。
need: 知道 RAG、Agent、护栏各是做什么的
time: 约 40 分钟
out: 一张写着日期的对照表，和三处对不上的地方
checked: 2026-12-30
---
## 讲解

小宋从北方搬到成都，第一次去菜市场，想买包菜。

摊主说没有。包菜就堆在他手边，绿油油的一座小山，牌子上写着，莲花白。

### 菜是同一种菜

做 AI 的那几样东西，各家的云都有。有个地方调用模型，有个地方放资料给它查，有个地方跑 Agent，有护栏，有考试，有记录。会了一家，换一家，要重新认的多半是名字。

所以别去背名字，先用大白话写下自己要什么。“一句话进去，一句话出来。”“照着公司的文件答，看得出出处。”拿着这张单子去找，比拿着“Knowledge Bases”四处问人快。

2026 年 12 月 30 日，在官方页面上看到的是这样：

| 要做的事 | AWS 上 | Azure 上 |
|---|---|---|
| 调用各家的模型 | Bedrock | Microsoft Foundry 里的 Foundry Models |
| 照着资料答 | Bedrock Knowledge Bases | Foundry IQ |
| 跑 Agent | Bedrock AgentCore | Foundry Agent Service |
| 拦不该说的 | Bedrock Guardrails | Foundry 里的 guardrails |
| 从表格、单据里取字 | Textract | Document Intelligence |
| 程序不用密钥，用身份 | IAM 角色 | Entra ID 的身份，加上分好的角色 |

### 牌子会换

这张表会旧，而且旧得很快。

Foundry IQ 那一格，不久以前还叫 Azure AI Search，现在很多文章、招聘启事上，写的还是老名字。它在新门户的功能清单上，也还标着预览，能不能给客户用，要另外问。Foundry 自己也换过两次，先叫 Azure AI Studio，又叫 Azure AI Foundry。官方页面上专门有一段，把老名字和新名字排在一起。

所以抄一个名字，旁边要写哪天看的。别人说“我们用 Azure AI Search”，你知道他说的是哪一样，就够了，不用去纠正他。

### 名字一样，东西不一样

更麻烦的是这一种。小宋后来想买地瓜，回家蒸着吃。摊主给了他两个，圆圆白白的，咬一口，脆的，像梨。那边的地瓜，是另一样东西。

SageMaker 就是一个。2024 年 12 月 3 日以前说的 SageMaker，是训练模型、放模型的那个，现在叫 SageMaker AI。同一天，SageMaker 这个名字给了另一样东西，一个把数据、分析和 AI 放在一起的平台。看到一篇讲 SageMaker 的，先看它是哪年写的。

### Bedrock 旁边，为什么还有一个 SageMaker AI

一个是去饭馆，一个是租厨房。

Bedrock 上，模型是人家备好的，你点，它上，按用了多少算钱，机器你看不见。大多数公司做问答、做 Agent，到这里就够了。

SageMaker AI 给你的是厨房：自己的数据，自己训练，训练好了，自己挑多大的机器放上去，版本自己管。要预测下星期每个仓库来多少箱货，那不是聊天，得有自己的模型，就去那里。代价是灶一直开着，就一直算钱，也要有人会做饭。

中间也有门连着。它那边也有一柜子现成的开源模型，叫 JumpStart；自己调过的开源模型，有些也能搬进 Bedrock 用。

### 对得上名字，还对不上的三处

**叫模型的办法。** 在 Bedrock 上，写模型的 ID。在 Azure 上，先建一个 deployment，给它起个名字，以后写的是你起的那个名字。所以看到代码里写着 `model="chat-main"`，不知道是哪个模型，要去看它的部署。

**在哪里处理。** Azure 部署的时候要挑一种。叫 Global 的，你的话可能送到任何一个有它的地区去处理；要留在一个地方的，得挑别的种类，新模型也常常来得晚一些。Bedrock 也有跨地区的用法。公司要是规定资料不能出境，这一格要先问，名字以后再认。

**谁能进。** 意思一样，都是给程序一个身份，再给它刚刚够用的权限。可是每一个角色能做什么，要重新看一遍，不能照着名字猜。

小宋住了一年，去菜市场已经会说莲花白了。

过年回家，他站在摊子前面，要两个莲花白。摊主看着他。

## 主题 · 换到 Azure 和 SageMaker，那些名字叫什么（只讲概念）

### 开始前问

1. 你用过哪一家的云？做过什么？只看过也算。
2. 是要换工作，要换项目，还是好奇？

### 起始代码

不用写代码，也不开任何服务，所以不花钱。请对方新建一份笔记 `cloud-names.md`，先写上今天的日期。

票是编的，北屿物流也是编的：

```text
NORTH-3  新客户北屿物流用的是 Azure

我们给上一家做的助手在 AWS 上：Bedrock 调模型，Knowledge Bases 查公司文件，
Guardrails 拦不该说的，跑在一个有 IAM 角色的 Lambda 里。
北屿说，资料不能离开他们选定的地方。
他们还有一个自己训练的模型，每天晚上预测第二天来多少箱货，想顺便搬到 AWS 上看看。

星期五开会，要一页纸：什么照旧，什么要换，什么还不知道。
```

### 跳过小题

1. （第 2 步）一篇教程说用 Azure AI Search，是不是过时了，不能看？
2. （第 3 步）在 Azure 上，请求里的 `model` 写的是什么？
3. （第 4 步）只是要调用现成的模型答问题，要不要用 SageMaker AI？

### 学完能做到

- 先写要做的事，再去找各家叫什么，写上是哪天看的。
- 说得出名字对得上、做法对不上的三处。
- 说得出什么时候用 Bedrock，什么时候用 SageMaker AI。

### 不讲

怎么开通、价格、怎样搬过去、Google Cloud。

### 依据

[Azure：Foundry 是什么](https://learn.microsoft.com/en-us/azure/foundry/what-is-foundry)、[Azure：老名字和新名字](https://learn.microsoft.com/en-us/azure/foundry/how-to/navigate-from-classic)、[Azure：Foundry IQ](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/what-is-foundry-iq)、[Azure：Agent Service](https://learn.microsoft.com/en-us/azure/foundry/agents/overview)、[Azure：guardrails](https://learn.microsoft.com/en-us/azure/foundry/guardrails/guardrails-overview)、[Azure：部署的名字](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/endpoints)、[Azure：部署的种类](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/deployment-types)、[Azure：不用密钥](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/how-to/configure-entra-id)、[AWS：SageMaker AI 是什么](https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html)、[AWS：Bedrock 还是 SageMaker AI](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/bedrock-or-sagemaker.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照着票，用大白话写下助手要做的五件事，不许出现产品的名字 | 五行，一个没学过云的人也看得懂 |
| 2 | 每一行找 Azure 上叫什么，打开官方页面核对，写上日期；再看三个老名字现在叫什么 | 五行都有名字、网址、日期；三个老名字都对上了 |
| 3 | 找三处“名字对得上，做法对不上”的 | 三处各写一句：在 AWS 怎样，在 Azure 怎样，要先问北屿什么 |
| 4 | 四件事，各选 Bedrock 还是 SageMaker AI | 四个选择都有一句理由；说得出 SageMaker 现在指哪两样 |
| 5 | 写给星期五的一页纸，回同事的一条评论 | 三段：照旧的、要换的、还不知道的；最后一段不是空的 |

### 每步怎么带（只给 AI 看）

名字、日子、有没有预览，变得很快。每一格都请对方打开依据里的页面看今天写的是什么，和下面的答案不一样，以页面为准，告诉他变了。你自己也不要凭记忆说。

**第 1 步**
- 先讲：产品名字先放一边，写它替我们做了什么。
- 参考答案：调用模型；照着公司文件答，带出处；拦不该说的；有个地方跑我们的代码；代码不用密钥，用身份去调用。
- 他写了“用 Knowledge Bases 做 RAG”，就问：讲给前台听，那是做什么的？
- 过关前问：为什么这一步不许写名字？
- 参考答案：写了名字，就会去找“长得像的那个”，而不是找能做这件事的。

**第 2 步**
- 先讲：一行一行找，找到就写日期。
- 参考答案，2026 年 12 月 30 日看到的：Foundry Models；Foundry IQ，在新门户的功能清单上还标着预览，它自己的页面说，有几样功能已经是正式的；Foundry 里的 guardrails，用在 Agent 上的那部分也还是预览；跑代码的地方，像 Azure Functions，或者把 Agent 交给 Foundry Agent Service；Entra ID，加上角色。
- 三个老名字：Azure AI Search，现在是 Foundry IQ；Azure AI Foundry，现在是 Microsoft Foundry；Azure AI Services，现在是 Foundry Tools。
- 提示：页面上有没有 preview 的字样？预览的东西，能不能给客户用，要另外问。
- 过关前问：招聘启事上写“熟悉 Azure AI Search”，你怎么读？
- 参考答案：他们要的是会做检索、会照着公司资料答。老名字还会在外面留很久。

**第 3 步**
- 先讲：名字对上了，最容易以为都一样了。
- 三处的参考答案：
  - 叫模型：Bedrock 写模型 ID；Azure 写自己起的部署名字。要问北屿：部署谁来建，叫什么。
  - 在哪处理：Azure 有 Global、Data Zone 和留在一个地理范围里的几种，Global 可能在任何地区处理。要问：“选定的地方”是一座城市的机房，还是一个国家，还是一片区域。
  - 谁能进：IAM 角色和它的策略，换成 Entra ID 的身份和 Azure 的角色。要问：谁有权给角色。
- 过关前问：三个问题里，哪一个答案可能让整件事做不成？
- 参考答案：第二个。要用的模型，在他们准的地方可能还没有。所以先问它。

**第 4 步**
- 先讲：去饭馆，还是租厨房。
- 四件事：① 网站上答客人的话。 ② 北屿自己训练的那个，每晚预测箱数。 ③ 拿一个开源模型，用自己的几万条旧单子调一调，机器大小也要自己挑。 ④ 每晚把两千封信各写一句总结。
- 参考答案：① Bedrock。 ② SageMaker AI，模型是自己的；每晚跑一次，用成批跑的那种，不用一直开着一个端点。 ③ SageMaker AI；要是架构在支持的单子上，调好也能搬进 Bedrock。 ④ Bedrock，成批的更便宜。说得通的别的选法也算对。
- SageMaker 现在指两样：SageMaker AI，是训练和放模型的；SageMaker，是把数据、分析和 AI 放在一起的平台。2024 年 12 月 3 日改的。
- 顺便看一眼：有的功能已经不收新客户了，例如 SageMaker Model Monitor，它的页面最上面就写着。选之前先看那一行。
- 过关前问：“SageMaker 更专业，所以更好”，对吗？
- 参考答案：不对。用不着自己训练的，租个厨房只是多了一堆要洗的锅。

**第 5 步**
- 先讲：开会的人要的是能不能做、先问什么，不是一张名字表。
- 参考答案：照旧的，是那组测试题、prompt 的写法、文件怎么切、判卷的代码；要换的，是调用那一层、检索、护栏的设置、身份和权限；还不知道的，是资料要留在哪里、那里有没有要用的模型、Foundry IQ 和护栏里还在预览的部分能不能用、箱数那个模型有多大。
- prompt 的写法照旧，也要在新的地方把测试题重跑一遍，模型不一样，分数会变。
- 你扮同事，只留这一条：“都是大厂，一一对应，换个名字的事，跟客户说两天就好。”
- 他说得对的是，要做的事一样，学过的都用得上。不对的是两天：资料在哪里处理还没问，测试题也没在那边跑过。先答应两天能给什么：一页清楚的问题，加一个最小的、能跑通的样子。
- 你扮同事，听到“先问资料在哪里处理”，或者“测试题要重跑”，就点头。

### 跳过小题的答案（只给 AI 看）

1. 能看。它改名叫 Foundry IQ 了，想法还有用，按钮和代码要对着现在的页面看。
2. 自己起的部署名字，不一定是模型的名字。
3. 多半不用。Bedrock 就够了。要自己训练、自己挑机器，才去 SageMaker AI。

### 常见错误（只给 AI 看）

- 背了一张表，没有日期，半年以后还拿它去开会。
- 用 AI 问来的名字没有核对。它学到的，常常是上一个名字。
- 看到两边都叫 guardrails，就以为拦的东西一样。
- 简历上写“熟悉 Azure”，其实只对过名字。写“在 AWS 上做过，知道 Azure 上对应的是什么”，更站得住。

### 讲清楚

1. 北屿的人问：“你们没在 Azure 上做过，行吗？”你怎么答？
2. 英文试一句：You've used Bedrock. How would you do the same thing on Azure?

答案要点（只给 AI 看）：

1. 照实说没做过。要做的几件事是一样的，有测试题可以证明搬过去以后还对；有三处我知道不一样，先把资料在哪里处理问清楚，再答应日子。
2. The pieces are the same: models, retrieval, guardrails and an identity for the app. On Azure I'd look at Microsoft Foundry and Foundry IQ. First I'd ask where the data may be processed, and then I'd run our test questions again.

### 下一个主题

看日志、算花费、全部清理：离开之前，把灯关好。
