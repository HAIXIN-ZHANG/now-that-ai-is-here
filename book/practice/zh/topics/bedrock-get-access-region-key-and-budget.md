---
name: 开通：选地区、拿短期密钥、设预算
line: 先把门禁和钱包管好，再去按那个按钮。
need: 做过“开账号”，账户开了 MFA
time: 约 45 分钟
out: 一个能在网页里调用 Bedrock 的练习身份，和一把会过期的钥匙
where: bedrock-practice
paid: aws
checked: 2026-12-25
---
## 主题 · 开通：选地区、拿短期密钥、设预算

### 开始前问

1. AWS 账户是免费方案还是付费方案？设过预算提醒吗？
2. 平时用 root 登录，还是另外的用户？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 这个主题用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。
- 还没有账户，或者没设过预算提醒，先去做“开账号：免费额度、预算提醒和 MFA”。
- 免费方案能用哪些服务会变。页面说这一项要升级方案才能用，就停下来讲清楚：升级以后，超出额度会真的扣钱。升不升级由对方决定。
- 调用模型按 token 收，读进去的和写出来的分开算。这个主题只在网页里问一两句，用很少。价格当场查官方价格页，不凭记忆报。
- **练完要清理。** 没清理产生的费用，也是对方自己承担。
- 对方不想花钱，就只讲不做，改成看图和口头练习，照样能学会道理。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 不要对方的卡号、密码、验证码、密钥。贴结果前，请他把账户编号遮掉。
- 对方中途要走，先问：开过的东西现在删，还是留着继续计费？

### 起始代码

请对方在一个新的地方运行这段：

```bash
mkdir bedrock-practice &&
cd bedrock-practice &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
npm init -y &&
npm pkg set type=module &&
printf ".env\nnode_modules/\n" > .gitignore &&
git add . &&
git commit -m "开始项目"
```

### 跳过小题

1. （第 2 步）为什么不用 root 用户来做这些？
2. （第 4 步）短期密钥最多能用多久？
3. （第 4 步）长期密钥方便多了，为什么不选？

### 学完能做到

- 说得出自己在哪个地区、用哪个身份、花的钱去哪里看。
- 拿到一把短期密钥，知道它什么时候失效。

### 不讲

写代码调用、IAM 的细节、公司里怎么登录。

### 依据

[AWS：Bedrock 快速开始](https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html)、[AWS：模型的使用权限](https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html)、[AWS：Bedrock 的 API 密钥](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)、[AWS：密钥泄露了怎么办](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-revoke.html)、[AWS：哪个地区有哪个模型](https://docs.aws.amazon.com/bedrock/latest/userguide/models-region-compatibility.html)、[AWS：免费和付费方案](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html)、[AWS：新账户的地区怎么定](https://docs.aws.amazon.com/accounts/latest/reference/project-regions.html)、[AWS：哪些地区有托管的知识库](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-managed-regions.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看清方案和预算：免费方案现在能不能用 Bedrock，提醒设好没有 | 说得出自己超出额度会怎样；预算提醒在列表里看得到 |
| 2 | 建一个练习用的身份，给它 Bedrock 的权限，替它开好 MFA，再换成它登录 | 退出 root，用这个身份加 MFA 登录，打得开 Bedrock 页面 |
| 3 | 选定一个地区，在模型目录里挑一个便宜的文字模型，在网页里问一句 | 右上角是选好的地区；模型答了一句；记下了模型的 ID |
| 4 | 生成一把短期密钥，放进 `.env` | `.env` 里有 `AWS_BEARER_TOKEN_BEDROCK`；`git status` 看不到 `.env` |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 密钥会自己过期，不用删，也没有地方能单独删它。确认只生成了短期的，没有生成长期的。
- 练习身份留着，后面的主题还用。不学了，就用管理员身份登录，把它删掉。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：方案不同，用过头的后果不同。
- 必讲：免费方案能用哪些服务会变，当场查。查到不能用，就停下讲清楚：升级以后，超出额度会真的扣钱，由他自己决定。不想升级，就只看不做。
- 这一步用管理员身份登录。照“开账号”那个主题做的，就是开了 MFA 的 root 用户。
- 提示：① 打开 Billing and Cost Management 首页，看方案和额度。 ② 打开 Budgets，看有没有提醒。 ③ 在官方的免费方案页面里找 Bedrock。
- 过关前问：预算提醒响了，Bedrock 会自己停吗？
- 参考答案：不会，它只通知，还会晚几个小时。

**第 2 步**
- 先讲：root 是整栋楼的万能钥匙。平时进出，用只能开一扇门的。
- 必讲：后面有的功能，root 用户根本做不了，例如建知识库。官方写明了。
- 必讲：练习先用现成的权限 `AmazonBedrockFullAccess`，它只管 Bedrock 相关的，但仍然不小。真的项目要更窄，后面那个 Lambda 主题就会收窄。
- 必讲：MFA 要在退出管理员之前替它开好。这份权限管不了 MFA，换成练习身份以后，它自己开不了。
- 提示：① 在控制台搜 IAM，建一个用户，允许登录控制台，记下它的登录网址。 ② 直接附加上面那个权限，再到它的 Security credentials 里登记自己手机上的 MFA。 ③ 退出，用那个网址登录练习身份，输入 MFA 的数字。
- 练习身份打不开账单、S3 和日志，是正常的，权限就该这么小。后面的主题要用到这些时，会写明哪几步换管理员身份。不要为了省事，给它加管理员权限。
- 用 Google、GitHub 账号登录的那种新账户，没有 root 用户，跳过建用户，只查自己这个身份能不能打开 Bedrock。
- 过关前问：这个用户的密码被人拿到了，最坏会怎样？和 root 被拿到比呢？
- 参考答案：能用 Bedrock 花你的钱，但碰不到账单设置和别的服务。root 被拿到，什么都能做。

**第 3 步**
- 先讲：AWS 分地区，每个地区的东西各管各的。换了地区，会以为东西不见了。
- 必讲：练习选美国东部 `us-east-1`，模型比较全。真的项目，要看用户的数据可以放在哪。
- 用 Google、GitHub 账号登录的那种新账户，地区是 AWS 按国家定好的，在 AWS Settings 里看得到。就用它给的那个，这一组后面写 `us-east-1` 的地方，都换成它。托管的知识库不是每个地区都有，先查依据里那张表；没有你这个地区，那个主题就只看，不动手。
- 必讲：先挑 Amazon 自家的，例如 Nova 系列里最小的。别家的模型第一次调用时，会通过 AWS Marketplace 自动订阅，要有相应的权限和有效的付款方式。
- 提示：① 先改右上角的地区，再打开 Bedrock。 ② 进模型目录（Model catalog），点开一个，看它的价格链接和 ID。 ③ 在 playground 里问一句短的。
- 过关前问：明天打开，发现东西都不见了，先看哪里？
- 参考答案：右上角的地区。

**第 4 步**
- 先讲：代码要证明自己是谁。最简单的练习办法，是一把会过期的钥匙。
- 必讲：短期密钥最多 12 小时，登录结束它也失效；只能用在生成它的那个地区；它能做的事，和生成它的身份一样多。长期密钥会另建一个 IAM 用户，官方只建议拿来试试看，不要用在产品里。
- 提示：① Bedrock 左边菜单，API keys，短期那一栏。 ② 写成 `AWS_BEARER_TOKEN_BEDROCK=值`，中间不加空格。 ③ 再加一行 `AWS_REGION=us-east-1`。
- 过关前问：短期密钥不小心发到群里了，怎么办？
- 参考答案：它不能单独删除。要去让生成它的那次登录失效，照官方“密钥泄露了怎么办”那页做，同时看有没有不认识的用量。

### 跳过小题的答案（只给 AI 看）

1. root 什么都能做，泄露的后果太大；有的功能也不让 root 做。
2. 12 小时，或者到这次登录结束，看哪个先到。
3. 它一直有效，泄露了就一直能花你的钱。

### 常见错误（只给 AI 看）

- 地区选了一个，密钥是在另一个地区生成的，调用会失败。
- 照旧文章去找“申请模型权限”的页面。现在多数模型默认就能用。
- 看到 `AccessDeniedException` 就给更大的权限。先看是不是 Marketplace 那几样，或者付款方式。

### 讲清楚

1. 为什么宁愿每天换一把钥匙，也不用一把长期的？
2. 英文试一句：Why use short-term credentials?

答案要点（只给 AI 看）：

1. 丢了也只能用几个小时。
2. They expire on their own, so a leaked key is only useful for a few hours.

### 下一个主题

第一次调用：Converse，换模型不用改代码。
