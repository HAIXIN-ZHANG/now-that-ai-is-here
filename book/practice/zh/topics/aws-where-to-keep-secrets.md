---
name: 放密钥的地方
line: 钥匙不要跟着房子的图纸一起寄出去。
need: 做过“IAM：谁能做什么”，有练习身份；会一点 Git
time: 约 50 分钟
out: 一个从外面拿密码的小程序，和一张漏了密钥先做什么的清单
where: aws-practice
paid: aws
checked: 2026-12-29
---
## 讲解

一个报错看了半小时没看懂，你截了张图，发到群里问。

三分钟后有人回：“先别管报错了，左边那个标签页，是 `.env` 吧？”

图撤回了。可是群里四十个人，有人存了图，有人的手机早就替他存了，你不知道是谁。图上那行发信服务的密钥，从这一刻起，就不只是你的了。

### 它会自己长腿

密码写在一个地方的时候，没什么事。麻烦的是，它待的那个地方会被复制，而且复制的时候没人想着它。

| 写在哪儿 | 它怎么跑出去 |
|---|---|
| 代码里 | 提交一次，历史里就有一份；每个拉过仓库的人，电脑上也有一份 |
| 日志里 | 有人图省事，启动时把所有设置打印出来，日志又存了半年 |
| 截图、聊天、给 AI 的对话 | 撤回的是你看得见的那份 |
| 做好的镜像里 | 盒子推到哪儿，它跟到哪儿 |
| 网页的代码里 | 直接发到每个访客的浏览器 |

最后一行，写惯前端的人尤其要当心。`VITE_`、`NEXT_PUBLIC_` 开头的变量，名字里虽然有“环境变量”的意思，打包时却原样写进了网页。这不是漏洞，它们本来就是给浏览器看的。真正的密钥，只能放在后端。

### 代码只写名字，不写值

办法是让代码说“我要一把发信的钥匙”，至于钥匙是什么，开门的时候由外面递进来。最常见的递法是环境变量（environment variable），程序在 `process.env` 里取。

递的人会忘。所以程序一开始就点一遍名，少一样就不开门：

```js
function readSettings(env) {
  const missing = ["MAIL_KEY", "DATABASE_URL"].filter((name) => !env[name]);
  if (missing.length > 0) throw new Error(`缺 ${missing.join("、")}，不启动`);
  return { mailKey: env.MAIL_KEY, databaseUrl: env.DATABASE_URL };
}

// 真的程序里，传进去的是 process.env
const monday = { MAIL_KEY: "not-a-real-key" };
const tuesday = { ...monday, DATABASE_URL: "postgres://localhost/signups" };

for (const env of [monday, tuesday]) {
  try {
    readSettings(env);
    console.log("两样都有，开门");
  } catch (error) {
    console.log(error.message);
  }
}
```

打印出来：

```text
缺 DATABASE_URL，不启动
两样都有，开门
```

它说的是缺哪个**名字**，没有把手里已有的值打出来。星期一那次看着扫兴，其实最便宜：部署的人还坐在电脑前，看一眼就补上了。要是硬着头皮开门，得等到周六早上第一个家长报名，才发现连不上数据库，那时候你在吃早饭。

### 递之前，它在哪儿

环境变量是递东西的手，不是柜子。值总得存在一个地方，存的地方要能锁、能记下谁来拿过、能换。AWS 上常用的是两个：

| | Parameter Store | Secrets Manager |
|---|---|---|
| 适合放 | 网址、开关、不常换的设置 | 数据库密码、别家服务的密钥 |
| 换密码 | 自己换 | 能设成定期自动换 |
| 手滑删了 | 当场就没了 | 先等 7 到 30 天，来得及反悔 |
| 价钱 | 标准的那种不另外收 | 一条每月 0.40 美元，读取另算一点 |

价钱是 2026-12-29 查的 `us-east-1` 标价，会变，看 [Secrets Manager](https://aws.amazon.com/secrets-manager/pricing/) 和 [Parameter Store](https://aws.amazon.com/systems-manager/pricing/) 的价格页。Parameter Store 也能加密，存的时候类型选 `SecureString`。

那么问题来了：后端去开柜子，要不要先给它一把开柜子的钥匙？要是给，这把钥匙又放哪儿？

不用给。在 AWS 里跑的程序，身上有一个角色，柜子认的是角色。给这个角色的权限，只写它要的那一格。发提醒的程序拿得到发信的钥匙，拿不到数据库的密码；哪天它被人攻破了，丢的也只是那一格。

### 换锁那天

柜子里的值换了，正在跑的程序不知道。它早上开门时拿了一份，一直揣在兜里用。你在柜子里放了新的，又马上把旧的作废，它下一次发信就会被人家挡在门外。

所以换的时候，留一小段两把都能用的时间：先放新的，让程序重新拿，看着它用新的发出去一封，再把旧的作废。

### 已经漏了

回到那张截图。这时候留不留时间？不留。

1. **先让漏掉的那把作废，换上新的。** 去发信服务的后台做，不是去撤回图片。提醒会停几分钟，家长晚一点收到。换作别人拿着它，用学校的名义给全校家长发信，那就不是几分钟的事了。
2. **同时说一声。** “图里有密钥，我正在换，提醒会停一下。”比起漏，大家更怕不知道。
3. **再看它被用过没有。** 翻发信记录，从发出截图的那一刻看起。
4. **最后收拾痕迹**，删图、清记录，再想想下次怎么不发生，例如截图前先关掉左边那栏。

撤回图片是最顺手的，所以人人都先做它。可是删掉一份，别人手里那份照样开得了门；作废了，满世界都是截图也不要紧。

### 几种常见的好意

| 做了什么 | 哪里不对 |
|---|---|
| 把 `.env` 写进 `.gitignore`，就放心了 | 它防的是以后。已经提交过的，历史里还在 |
| 又提交一次，把那行密码删了 | 同上，而且提交信息写着“删掉密码”，等于插了个路牌 |
| 先把密码发群里，“大家先用着” | “先”往往是两年 |
| 所有环境都用同一个密码，好记 | 练习的那台漏了，正式的也跟着漏 |

下回连上真的数据库，第一样要放进柜子的，就是它的密码。

## 主题 · 放密钥的地方

### 开始前问

1. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
2. 用过 `.env` 吗？有没有不小心把它提交进 Git？
3. 会用 `git commit` 和 `git log` 吗？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账号：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 2 步起会用到 Parameter Store 和 KMS。标准参数、普通吞吐不另外收费，KMS 整个账户每月两万次以内也不收，照步骤做用不完，别处用完了才会收。真的按条收钱，是第 4 步在 Secrets Manager 建密钥起：2026-12-27 查到的 `us-east-1` 标价，一条每月 0.40 美元，按小时折算，读一万次再收 0.05 美元，不含税。当天标成删除，不到 0.01 美元；忘了删，每个月都收。
- **做到一半要走：** 照表删掉已经存进去的假密码，存了几处删几处，再收回临时加的权限。只做到第 1 步的，什么都不用删。
- **第二天查：** 账单里 Secrets Manager 那一行还涨不涨；表上那条密钥，是不是还标着要删。
- 不要自己新建 KMS 的钥匙，那个每把每月 1 美元，这里用不着。
- 价格会变，各地区也不一样。第 4 步之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方一分钱都不想花，就全在自己电脑上做：第 1 步照做；第 2 步不存参数，把 `DB_PASSWORD=fake-456` 写在 `node app.js` 前面；第 5 步只做演习。第 3、4 步看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- **全程只用随机生成的假密码。** 不要让对方拿自己真的密码、密钥来练，也不要贴给 AI。
- 不要对方的登录密码、验证码。贴结果前，请他把账户编号遮掉。

### 记下这次建的

**先起一个批号**：日期加三个随便的小写字母，例如 `1227kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 开头 | 内联权限 | `practice-secrets-批号` | 没有编号，记名字 |
| 2 | 参数（Parameter Store） | `/practice/批号/db-password` | 没有编号，名字写全 |
| 4 | 密钥（Secrets Manager） | `practice/批号/db-password` | `arn:` 开头，写全 |

- **建之前，先按全名查。** 查不通就停，先查明原因。撞名了，先按旧表收尾，另起一张表，换批号从第一样重新查。再撞再换，文件夹和临时权限也跟着换。
- **一建成就填一行。** 下手前记时间和全名，拿到编号马上补上。断线、该有编号却没拿到，都记“待查”。请管理员核对账户、地区、创建人和操作记录。仅凭同名或列表暂时为空，不能认领、重建或删除。
- **清理只认表上的编号。** 先分清原有、这次建的和待查的。只动这次建的，没做的跳过。待查的当天找管理员核实，别忘了它可能还在计费。
- **权限只收这次加的。** 按账户、实际用户名和 UserId 核对原权限，只撤这次新增且没被改过的。分两天做，回来先重新核对，只补清理还缺的那几条。
- 账户编号和 ARN 自己留着，贴给 AI 前，把里面的 12 位编号遮掉。

### 起始代码

文件放在 CloudShell 里的 `aws-practice`，不在自己电脑上。用练习身份登录，地区选 `us-east-1`，打开 CloudShell。没有这个文件夹的，先运行：

```bash
mkdir aws-practice &&
cd aws-practice
```

然后建一个只给这次用的文件夹，第一行换成自己的批号。说已经存在，就换一个批号：

```bash
RUN=1227kqx &&
mkdir ~/aws-practice/secrets-$RUN &&
cd ~/aws-practice/secrets-$RUN
```

成功了，再整段贴这个小程序，它假装是后端：

```bash
cat > app.js <<'EOF'
const password = process.env.DB_PASSWORD;

if (!password) {
  console.error("没有 DB_PASSWORD，不启动。");
  process.exit(1);
}

console.log(`拿到了密码，${password.length} 个字。不打印它。`);
EOF
```

第 2 步之前，练习身份要临时加一份内联权限，名字叫 `practice-secrets-批号`。请对方在一个无痕窗口里登录管理员身份来加（用“开账号”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步）。**加之前，先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停：可能是上次没收完，也可能别处在用，弄清再开始。再看一眼 Parameter Store 的 Settings，吞吐（throughput）要是普通的那种；有人开了高吞吐，每次读写都收钱，先停。下面两处 `批号` 换成自己的：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["ssm:PutParameter", "ssm:GetParameter", "ssm:DeleteParameter"],
      "Resource": "arn:aws:ssm:us-east-1:*:parameter/practice/批号/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "secretsmanager:CreateSecret",
        "secretsmanager:DescribeSecret",
        "secretsmanager:GetSecretValue",
        "secretsmanager:PutSecretValue",
        "secretsmanager:DeleteSecret"
      ],
      "Resource": "arn:aws:secretsmanager:us-east-1:*:secret:practice/批号/*"
    },
    {
      "Effect": "Allow",
      "Action": ["ssm:DescribeParameters", "secretsmanager:ListSecrets"],
      "Resource": "*"
    }
  ]
}
```

它只读写得到这次批号下面的，别的只看得到名字。东西都删掉、确认过以后收回。

用 Google、GitHub 账号登录的那种新账户，不用加，就用自己的身份，第 3 步看不到没有权限的结果，改成看着上面这段讲。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）密码提交进了 Git，再删掉、再提交一次，安全了吗？
2. （第 3 步）后端要读一个密码，权限写成能读所有密码，有什么不好？
3. （第 5 步）发现密钥漏到了网上，第一件事做什么？

### 学完能做到

- 说出密码不该出现在哪些地方，为什么。
- 让程序启动时从外面拿密码，拿不到就不启动。
- 密钥漏了，知道先做什么、后做什么。

### 不讲

自动换密码怎么配、自己管加密的钥匙、别家的密钥工具。

### 依据

[AWS：Parameter Store](https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html)、[AWS：谁能读哪些参数](https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-setting-up.html)、[AWS：加密的参数](https://docs.aws.amazon.com/systems-manager/latest/userguide/secure-string-parameter-kms-encryption.html)、[AWS：Secrets Manager 的建议做法](https://docs.aws.amazon.com/secretsmanager/latest/userguide/best-practices.html)、[AWS：删掉一条密钥](https://docs.aws.amazon.com/secretsmanager/latest/userguide/manage_delete-secret.html)、[GitHub：把密钥从仓库里拿掉](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)、价格：[Secrets Manager](https://aws.amazon.com/secrets-manager/pricing/)、[Parameter Store](https://aws.amazon.com/systems-manager/pricing/)、[KMS](https://aws.amazon.com/kms/pricing/)

安全复核（2026-12-28）：[参数记录](https://docs.aws.amazon.com/systems-manager/latest/APIReference/API_DescribeParameters.html)、[密钥编号](https://docs.aws.amazon.com/secretsmanager/latest/apireference/API_DescribeSecret.html)、[删除等待期](https://docs.aws.amazon.com/secretsmanager/latest/userguide/manage_delete-secret.html)。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把一个假密码提交进 Git 再删掉，看它还在不在 | 从历史里找得回那个假密码；看着自己手上的一个项目，说得出三处该去查有没有密码的地方 |
| 2 | 把假密码存进 Parameter Store，让程序启动时去拿 | 不给就不启动；给了，只看到几个字，看不到密码 |
| 3 | 试着读一个不归你的参数，再写出后端该有的权限 | 先猜过再试过，说得出它回答了什么；写的那条只读得到一个密码 |
| 4 | 在 Secrets Manager 里存一条，换一次，看程序什么时候才知道 | 先猜过再比过，说得出正在跑的程序拿着哪一个；说得出两样怎么选 |
| 5 | 演习一次“密钥漏了”，再删干净，收回权限 | 四件事顺序对，每一件都说得出去哪儿做；“清理”里每一样都查过，贴了结果 |

### 清理

第 5 步的后一半就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

- **参数：** 再查第 2 步记下的版本、修改时间和修改人，跟创建记录一起核。名字被复用、内容改过或来路不明，都别删。确认还是这一份、没人在改，才 `aws ssm delete-parameter --name 表上的参数名 --region us-east-1`。这条命令只认名字。
- **密钥：** `aws secretsmanager delete-secret --secret-id 表上那串ARN --recovery-window-in-days 7 --region us-east-1`。它不会立刻消失，先标成“要删”，至少等七天才会真正删除，删错了还来得及找回来。标上以后读不到，也不再收这条的钱。
- **确认：** `aws ssm describe-parameters --region us-east-1 --query "Parameters[].Name"`，表上的参数没有了，刚删完还看得到，等一两分钟再看。`aws secretsmanager describe-secret --secret-id 表上那串ARN --region us-east-1 --query DeletedDate`，打出一个日期就是标好了，打出 `null` 是还没有。
- **CloudShell 里的：** 这次的文件夹不收钱，里面只有假密码，也没有推到任何地方，留着就行。
- **换个地方再查一遍：** 在管理员窗口打开 Secrets Manager，再打开 Systems Manager 的 Parameter Store，地区先看 `us-east-1`，再看自己平时常用的那个。它们是分地区看的，不认识的记下来，去问，不删：它可能正被哪个程序用着。
- **收回权限：** 以上都确认了，在管理员窗口里，从练习身份上删掉内联权限 `practice-secrets-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws secretsmanager list-secrets --region us-east-1`，应该是没有权限（`AccessDeniedException`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 Secrets Manager 那一行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先做一次错的，看看它有多难收拾。只在 CloudShell 里做，不推到任何地方。
- 只说要求：在这次的文件夹里建一个 Git 仓库，写一个 `config.js`，里面放 `const password = "fake-123";`，提交；再把那一行删掉，再提交一次。然后想办法把 `fake-123` 找回来。
- 新仓库第一次提交会问你是谁，只给这个仓库设：`git config user.name "practice"`，`git config user.email "practice@example.com"`。
- 提示：① 删掉的是现在这一版，以前的版本呢？ ② `git log` 看得到两次提交。 ③ `git log -p` 把每次改了什么也打出来。
- 过关前问：拿你自己手上的一个项目说，密码可能漏在哪三处？只说地方，不要打开，也不要把内容贴出来。
- 参考答案：`git log -p` 里还在，谁拿到仓库都看得到。要的是具体的地方，例如“启动时那行日志”，不是背名词。常见的有：日志、报错、截图、聊天、镜像里、命令的历史记录里，还有发给 AI 的对话。`.env` 写进 `.gitignore` 能防提交，可是文件还在你电脑上，也传不到服务器。

**第 2 步**
- 先讲：程序只说“我要一个密码”，密码从哪来，由外面给。
- 必讲：参数是一格一格放的，名字像路径，`/practice/批号/db-password` 就是一格。类型选 `SecureString`，存的时候会加密。
- 先查有没有同名的，两边都看：`aws ssm describe-parameters --region us-east-1 --query "Parameters[].Name"` 和 `aws secretsmanager list-secrets --include-planned-deletion --region us-east-1 --query "SecretList[].Name"`。都没有这次的批号才往下。
- 命令他没见过，直接给。假密码由机器当场生成，不经过键盘，也就不会留在命令的历史里：`aws ssm put-parameter --name "/practice/$RUN/db-password" --type SecureString --tier Standard --value "$(node -p 'require("node:crypto").randomBytes(12).toString("hex")')" --region us-east-1`。
- 必讲：打出 `Version` 就是建成了，马上把名字填进表。没有回音，先跑上面查参数那条。说已经存在，就停，换批号。报错会教你加 `--overwrite`，不加，那会盖掉别人的值。用 `aws ssm describe-parameters --parameter-filters "Key=Name,Option=Equals,Values=/practice/$RUN/db-password" --region us-east-1`，把 Version、LastModifiedDate 和 LastModifiedUser 填表。
- 只说要求：先直接运行 `node app.js`，看它怎么说；再想办法在启动那一刻，把参数的值放进 `DB_PASSWORD`。
- 提示：① 拿出来的命令是 `aws ssm get-parameter --name "/practice/$RUN/db-password" --with-decryption --query Parameter.Value --output text --region us-east-1`。先别单独运行，它会把密码打在屏幕上。 ② `变量="$(命令)"` 会把命令的结果放进变量。 ③ 写在 `node app.js` 前面，同一行，就只给这一次用。 ④ 换了终端，`$RUN` 就空了，从表上贴回来，`echo` 看过再用。
- 过关前问：为什么没有密码时，程序直接不启动，而不是先跑起来再说？
- 参考答案：`DB_PASSWORD="$(aws ssm get-parameter …)" node app.js`，看到 24 个字。一开始就停，部署的人马上知道少了什么；先跑起来，要等到有人报名才出错。

**第 3 步**
- 先讲：柜子有了，再看谁有哪一格的钥匙。
- 请他先猜，再运行：`aws ssm get-parameter --name /other/db-password --region us-east-1`。这一格根本不存在，会说没有，还是说不许？
- 只说要求：写一段权限，给以后的后端用，只能读 `/practice/批号/db-password` 这一格，不能写，不能删。写在纸上或文档里就行，不加到账户上。
- 提示：① 照着这次加的那份改。 ② `Action` 只留一个。 ③ `Resource` 最后不要星号。
- 过关前问：这段权限该挂给谁？后端自己要不要存一把 AWS 的密钥，才能来拿密码？
- 参考答案：说的是没有权限，AWS 不会告诉你它在不在。`Action` 是 `ssm:GetParameter`，`Resource` 是 `arn:aws:ssm:us-east-1:*:parameter/practice/批号/db-password`。挂给后端的角色，例如 EC2 或 Lambda 的角色，凭证由 AWS 自动给、自动换，所以不用另存一把钥匙去开柜子。

**第 4 步**
- 先讲：密码要换。换的那一刻，正在跑的程序知不知道？
- 建之前请他说一次按什么收费、怎么删，他同意才建。同时当场查一次价格。
- 把第 2 步查密钥那条再跑一次，没有同名的，再给命令：`SECRET=$(aws secretsmanager create-secret --name "practice/$RUN/db-password" --secret-string old-fake --region us-east-1 --query ARN --output text)`，再 `echo "$SECRET"`。打出一串 `arn:` 就是建成，马上填进表。空的或者 `None`，不重复建。用 `aws secretsmanager describe-secret --secret-id "practice/$RUN/db-password" --region us-east-1 --query ARN --output text` 找完整 ARN。核对本次创建事件、身份、账号、地区和时间，确认后才 `SECRET='核实的完整ARN'`，再 `echo "$SECRET"` 对表。没核清就停，跟进费用；说已经存在，就停，换批号，不去改原来那条。这里故意用看得见的假值，好对比。
- 只说要求：用 `aws secretsmanager get-secret-value --secret-id "$SECRET" --query SecretString --output text --region us-east-1` 把值放进变量 `NOW`；再用 `put-secret-value` 换成 `new-fake`；先猜，再把 `NOW` 和重新拿的一次都打出来比。
- 提示：① `put-secret-value` 要的两样是 `--secret-id "$SECRET"` 和 `--secret-string`。 ② `NOW` 是什么时候拿的？ ③ 把 `NOW` 当成一个跑了三天的后端。
- 必讲：Secrets Manager 多出来的，是能自动换密码、能设删除的等待期，所以收钱。Parameter Store 的标准参数不另外收费，适合地址、开关这类设置；数据库密码这类，官方建议放 Secrets Manager。
- 过关前问：换了数据库密码，怎么让后端不断线？
- 参考答案：`NOW` 还是 `old-fake`，重新拿才是 `new-fake`。后端要隔一会儿重新拿一次，或者登录失败时再拿一次；也可以让新旧两个密码同时有效一小段，等都换过来，再停掉旧的。

**第 5 步**
- 先讲：漏了不丢人，藏着才麻烦。
- 场景：周五晚上，同事把 AWS 的访问密钥推上了公开的 GitHub，十分钟后发现了，说“我已经删掉那次提交了”。
- 只说要求：把这四件事排个顺序，说理由，再说每件去哪儿做：清理 Git 历史；作废这把密钥、换新的；查它被用来做过什么；告诉团队。
- 提示：① 哪一件做完，坏人手里那把就没用了？ ② 十分钟里，可能已经有人抄走了。 ③ 哪一件最花时间，又最不急？
- 过关前问：为什么删掉提交不算解决？
- 参考答案：先作废，再马上告诉团队，然后查用过什么、账单有没有异常、有没有多出来的机器，最后才整理历史，再想怎么不再发生。作废和告诉团队可以一起做。去哪儿做：作废在 IAM → Users → 那个用户 → Security credentials，先 Deactivate，确认没用错再 Delete；用过什么看 CloudTrail 的 Event history，它是分地区的，几个地区都要看；多出来的机器用 AWS Global View 找；历史照 GitHub 的说明清。推上去的东西，可能早就被别人复制走了，删掉只是你自己看不见。
- 然后照“清理”一样一样做。

### 跳过小题的答案（只给 AI 看）

1. 不安全，历史里还在。要把那个密码作废。
2. 后端一出事，所有的密码都跟着漏。只给它要用的那一个。
3. 作废它、换新的。删提交、改历史都放后面。

### 常见错误（只给 AI 看）

- 启动时把所有环境变量都打进日志。
- 把 `.env` 发到群里，说“先用着”。
- 前端代码里放密钥，以为别人看不到。浏览器拿得到的，就等于公开。

### 讲清楚

1. 环境变量、Parameter Store、Secrets Manager 各适合放什么？
2. 英文试一句：A key was pushed to a public repo. What do you do first?

答案要点（只给 AI 看）：

1. 环境变量是递给程序的方法，不是保管的地方；一般设置放 Parameter Store；数据库密码这类要常换的，放 Secrets Manager。
2. I revoke the key and create a new one right away, then tell the team and check what it was used for. Cleaning the history comes last.

### 下一个主题

CloudWatch：看日志和设告警。
