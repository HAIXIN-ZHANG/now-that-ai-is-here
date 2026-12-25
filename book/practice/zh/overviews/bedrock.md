---
id: bedrock
checked: 2026-12-25
---
## 全貌 · Amazon Bedrock

这份只讲不做，不用开账户，不花钱。后面几个主题要用对方自己的 AWS 账户，会产生费用，每个主题开头会再说。

### 开始前问

1. AWS 用过哪几样？
2. 直接调用过模型的 API 吗？

### 要回答的大问题

模型还是那些模型，为什么公司愿意从 AWS 这道门进去用？

### 贯穿的例子

工作室的报名系统已经放在 AWS 上。现在要加一个小助手，回答取消规定，还能帮人查位子。

### 几个部分

- **调用（Converse）：** 用一种写法，去问不同公司的模型。
- **身份（IAM）：** 谁能调用哪个模型，由角色和权限说了算。
- **Knowledge Bases：** 替你切资料、存资料、找资料的 RAG。
- **Guardrails：** 进出两头的检查。
- **AgentCore：** Agent 上线时要用的一套底座。
- **日志和账单：** 谁用了、用了多少、花了多少。

### 讲的顺序

| 段 | 讲什么 | 问什么 |
|---|---|---|
| 1 | Bedrock 像食堂的一排窗口：菜是好几家做的，门禁、饭卡和账单是一套 | “我们用的模型是 Bedrock”，哪里不对？ |
| 2 | 在自己电脑上，用一把几小时就过期的钥匙。放到 Lambda 上，就不用钥匙，用工牌 | 工牌比钥匙好在哪？ |
| 3 | 换模型只改一行，可是答得好不好，要自己的题来说 | 代码没改，为什么还要重新测？ |
| 4 | 资料可以交给 Knowledge Bases 去找，省了好几步，也多了一份按月的钱 | 资料改了没有同步，它会怎么答？ |
| 5 | Guardrails 能拦一些话，会漏，也会拦错。谁能退款，它管不了 | 不许普通用户退款，该写在哪里？ |
| 6 | 开过的东西不会自己关。练完照清单删，第二天先看一眼账单，过两三天再看一次 | 关掉网页，还会不会收钱？ |

### 答案要点（只给 AI 看）

1. Bedrock 是取用模型的地方，还要说是哪一个模型。
2. 代码里没有可以泄露的东西，权限也能收窄到一个模型。
3. 换了模型，回答就可能变。
4. 照旧的答，直到再同步一次。
5. 写在自己的代码里，按身份和权限查。
6. 会，按月存着的还在收。

### 容易误会的地方（只给 AI 看）

- 照旧教程找按钮。这里变得很快，写着 Bedrock Agents 的文章，现在新客户已经开不了那一种。
- 以为预算提醒会帮忙停下来。它只通知。
- 以为用了托管的就不用测。找没找对，还是要自己的题来看。

### 听懂了的样子

对方能说出小助手的一次回答经过哪几样东西，哪几样会收钱，练完要删哪几样。

### 依据

[AWS：Bedrock 总览](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)、[AWS：Knowledge Bases](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html)、[AWS：Guardrails](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html)、[AWS：Bedrock 价格](https://aws.amazon.com/bedrock/pricing/)
