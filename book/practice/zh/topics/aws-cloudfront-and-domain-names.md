---
name: CloudFront 和域名
line: 把网页放到离人近的地方，仓库照样锁着。
need: 做过“S3：放文件和静态网页”。这里会新建一个桶，不用以前的
time: 约 70 分钟，其中等它生效约 15 分钟
out: 一个有 HTTPS、桶却不公开的小网站，和一张域名怎么指过去的图
where: aws-practice
paid: aws
checked: 2026-12-29
---
## 讲解

演出海报上写着“周五晚上七点半”，网页却写成了八点半。你赶紧改了，刷新，好了。

十分钟后，朋友发来截图，还是八点半。

你又看了一遍自己的屏幕，七点半。两个人看的是同一个网址。

### 报纸已经送出去了

报社夜里印好报纸，送到各处的报亭。早上你在家门口就买得到，不用跑去印刷厂。要是六点钟发现一个错字，印刷厂里可以马上改，报亭架子上的那一摞，还是错的。

CloudFront 就是一大批报亭，开在世界各地。你的网页放在 S3 的桶里，那是印刷厂。有人来看，请求先到离他近的那一处，那儿有就直接给；没有，才回桶里拿一份，顺手留下一份给后面的人。

朋友看到的八点半，就是架子上的那一份。

它留多久？桶里的文件自己没说，又没有另外设的话，默认是 24 小时（[官方的说明](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html)，2026-12-30 查的）。

### 怎么知道手里是哪一份

不用猜，回答的开头写着。用 `curl -I` 问一下网址，只看开头，不要正文。下面的数字是编的：

```text
HTTP/2 200
last-modified: Tue, 15 Dec 2026 09:12:40 GMT
x-cache: Hit from cloudfront
age: 4210
```

`Hit` 是从架子上拿的，`age` 说它在那儿放了 4210 秒，一个多小时。写着 `Miss`，就是刚回桶里取的。

自己的浏览器也会留一份。`curl` 看到的是新的，浏览器里还是旧的，那就是自己家里的那份，强制刷新一下。

### 换报纸的两个办法

**通知报亭扔掉旧的。** 叫失效（invalidation）：告诉 CloudFront，某个路径留着的都别给了，下次有人要，回桶里拿新的。适合偶尔改一次。

**给新的起个新名字。** 样式文件叫 `poster.8f3a.css`，内容一改，名字也跟着变成 `poster.c21d.css`。网页里写的是新名字，架子上没有，自然会去取。旧的留着也没关系，没有人再要它。经常要改的，官方也建议用这个办法。

不过总有一个名字不能变，就是大门口那张 `index.html`。所以常见的搭配是：别的文件带着变化的名字，放多久都行；这一张只许放一小会儿，或者每次发布时通知扔一次。

### 桶一直锁着

网页全世界都能看，桶却不用公开。桶的权限里写一条：只许我的这一个分发（distribution）来拿。那张通行证叫 OAC。别人直接找到桶的网址，吃闭门羹。

锁住的只有后门。前面报亭里，凡是问得出名字的，谁都给。草稿、名单、没发布的照片，放进这个桶，就等于准备登报。

### 从名字到网页

CloudFront 会给你一个网址，前面一串没有意义的字母。想换成自己的名字，要凑齐几样。顺着一次访问走一遍，就知道各管哪一段：

| 走到哪 | 谁在管 | 这一段坏了，你看到 |
|---|---|---|
| 敲下 `yanchu.example` | 域名，按年租来的 | 忘了续费，找不到这个网站 |
| 名字换成一个地址 | DNS，一张对照表 | 指错了，去了别处；刚改的，要等它传开 |
| 确认对方真的是它 | 证书 | 浏览器拦一页，说连接不安全 |
| 拿到网页 | CloudFront，没有就去桶里 | 旧的内容，或者 403 |

证书有个地方卡住过很多人：给 CloudFront 用的，要在 `us-east-1` 申请。你的桶在东京也好，在悉尼也好，都一样。在别的地区申请了，配置的时候列表里就是没有它。

再说那个 403。看着像权限坏了，有时只是文件名打错了。桶为了不告诉外人里面有没有某样东西，一律说“不许”。所以先对一对名字，大小写也算。

周五那天，朋友七点就到了。他说改来改去的，早点来保险。

## 主题 · CloudFront 和域名

### 开始前问

1. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
2. 上个主题的桶删掉了吗？这次不用它，会新建一个。
3. 现在有没有七十分钟？删除也要等它生效，中间不能走开太久。

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账户：免费额度、预算提醒和 MFA”。
- CloudFront 有两种付法：按量付费（pay-as-you-go），和包月的方案。**练习只用按量付费。** 包月的要先退订才能删，还一定带着一样叫 WAF 的防护，退订以后另外收钱。页面上只让选包月的，就停在这里，后面看图讲。
- **从哪步起可能收钱：** 第 1 步的第一条 `aws s3` 命令起，S3 连请求也收，两个小文件不到 0.01 美元。第 2 步建分发起，2026-12-27 查到按量付费每月有 1 TB 传出和一千万次请求不收钱，整个账户合着算，照步骤做，连零头都用不到。
- **做到一半要走：** 只做到第 1 步的，桶里传成几个就照表删几个，不用补传，再删桶。分发建了的，先核本批 ID 再停用（Disable），传播完成前各地还可能打开，已下载的副本也不会消失；停用不是删除，日历上写好哪天回来删，桶也留到那天。临时加的权限先收回，回来先核当前权限，只补清理还缺的。
- **第二天查：** 账单里 CloudFront、S3 和 WAF 那几行还涨不涨；表上的分发和桶，是不是真的没了。
- WAF 安全防护选不开。按量付费的方案误开了会另外收费。AWS 已公告 2027 年 2 月 1 日起改计价，按使用日期看价格页。
- **域名只讲不买。** 买域名按年付，Route 53 托管一个域名每月约 0.5 美元，这里都不开。
- 价格会变，各地区也不一样。建之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- 当天就开始清理。还有没删完的，把费用、下次能删的日期和负责人记下，别把停用当结账。
- 对方不想花钱，就只做第 4 步，它不用账户。别的几步看图讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- **这个主题会做出一个全世界都打得开的网址。** 公开的只能是 `index.html` 和 `style.css` 这两个文件，里面都是练习的假内容。建分发之前要先列出来核对。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号遮掉。

### 记下这次建的

**先起一个批号**：日期加三个随便的小写字母，例如 `1227kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 开头 | 两份权限 | `CloudFrontFullAccess`、`practice-cloudfront-批号` | 没有编号，记名字 |
| 1 | 新建的桶 | `course-signup-practice-批号` | 名字就是编号，写全 |
| 1 | 桶里的文件，传成一个填一个 | `index.html`、`style.css` | 上传后打出来的 `ETag` |
| 2 | 分发 | `practice-site-批号` | 分发 ID，`E` 开头，还有它的网址 |
| 2 | 通行证（OAC） | 自动起的名字，写明“新建的”还是“原来就有” | 它自己的 ID |
| 2 | WAF 的 web ACL | 没开防护，应该写“没有” | 分发详情里真有，就记 ARN |

- **建之前，先按全名查。** 查不通就停，先查明原因。撞名了，先按旧表收尾，另起一张表，换批号从第一样重新查。再撞再换，文件夹和临时权限也跟着换。
- **一建成就填一行。** 下手前记时间和全名，拿到编号马上补上。断线、该有编号却没拿到，都记“待查”。请管理员核对账户、地区、创建人和操作记录。仅凭同名或列表暂时为空，不能认领、重建或删除。
- **清理只认表上的编号。** 先分清原有、这次建的和待查的。只动这次建的，没做的跳过。待查的当天找管理员核实，别忘了它可能还在计费。
- **权限只收这次加的。** 按账户、实际用户名和 UserId 核对原权限，只撤这次新增且没被改过的。分两天做，回来先重新核对，只补清理还缺的那几条。
- 账户编号和 ARN 自己留着，贴给 AI 前，把里面的 12 位编号遮掉。

### 起始代码

用练习身份登录，地区选 `us-east-1`，打开 CloudShell。上个主题的网页不拿来用，这次另写一份，改起来不碰旧的。没有 `aws-practice` 文件夹的，先运行：

```bash
mkdir aws-practice &&
cd aws-practice
```

然后建一个只给这次用的文件夹，第一行换成自己的批号。说已经存在，就换一个批号：

```bash
RUN=1227kqx &&
mkdir ~/aws-practice/site-$RUN &&
cd ~/aws-practice/site-$RUN
```

成功了，再整段贴这两个文件：

```bash
cat > index.html <<'EOF'
<!doctype html>
<html lang="zh">
  <meta charset="utf-8">
  <title>周末学校</title>
  <link rel="stylesheet" href="style.css">
  <h1>周末英语班</h1>
  <p>周六上午还有 3 个位子。</p>
</html>
EOF
cat > style.css <<'EOF'
body { font-family: sans-serif; margin: 3rem; background: #f3ece2; }
h1 { color: #a14a2a; }
EOF
```

第 1 步之前，练习身份要临时加两份权限。请对方在一个无痕窗口里登录管理员身份来加（用“开账户”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步）。**加之前，先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停：可能是上次没收完，也可能别处在用，弄清再开始。

| 临时加的权限 | 为什么要 | 什么时候收回 |
|---|---|---|
| `CloudFrontFullAccess` | 建、改、停用、删除分发 | 分发和桶都确认删掉以后 |
| 内联权限 `practice-cloudfront-批号`，内容在下面，两处 `批号` 换成自己的 | 建这次的桶、传文件，让 CloudFront 能读它。最后一段想拦住要付月费的方案，我们没有试过，点之前还是自己看清 | 同上 |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListAllMyBuckets",
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:CreateBucket",
        "s3:DeleteBucket",
        "s3:ListBucket",
        "s3:GetBucketLocation",
        "s3:GetBucketPublicAccessBlock",
        "s3:GetBucketPolicy",
        "s3:PutBucketPolicy"
      ],
      "Resource": "arn:aws:s3:::course-signup-practice-批号"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::course-signup-practice-批号/*"
    },
    {
      "Effect": "Deny",
      "Action": "pricingplanmanager:ApprovePaidSubscription",
      "Resource": "*"
    }
  ]
}
```

用 Google、GitHub 账号登录的那种新账户，不用加，就用自己的身份。桶的地区用 AWS 给的那个，下面写 `us-east-1` 的地方都换掉；CloudFront 是全球的，没有地区。

### 跳过小题

1. （第 2 步）前面放了 CloudFront，桶要不要公开？
2. （第 3 步）网页改了、也传上去了，别人看到的还是旧的，为什么？
3. （第 4 步）买了域名，怎么让它指到你的网站？

### 学完能做到

- 让所有人看到网站，同时让桶不公开，说得出中间是谁在递。
- 看懂一次访问是从附近拿的，还是回仓库拿的。
- 说得清域名、DNS、证书各管什么。

### 不讲

把后端接到 CloudFront、WAF 的规则、在边上跑代码、真的买域名。

### 依据

[AWS：建一个分发](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/GettingStarted.SimpleDistribution.html)、[AWS：同名的文件不覆盖](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html)、[AWS：包月的方案](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html)、[AWS：只让 CloudFront 读桶](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)、[AWS：只敲域名时给哪一页](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DefaultRootObject.html)、[AWS：让旧的内容失效](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html)、[AWS：失效收不收钱](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/PayingForInvalidation.html)、[AWS：用自己的域名](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/CNAMEs.html)、[AWS：证书放在哪个地区](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html)、[AWS：删除分发](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowToDeleteDistribution.html)、价格：[CloudFront](https://aws.amazon.com/cloudfront/pricing/pay-as-you-go/)、[S3](https://aws.amazon.com/s3/pricing/)、[Route 53](https://aws.amazon.com/route53/pricing/)

安全复核（2026-12-28）：[按 ETag 删除](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-deletes.html)、[核对桶策略](https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetBucketPolicy.html)、[WAF 计价变更](https://aws.amazon.com/waf/pricing/)。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新建一个不公开的桶，按名字放进那两个网页文件 | 列出来正好两个文件；直接打开桶里的网址，是没有权限 |
| 2 | 建一个分发，让 CloudFront 去读这个桶 | 用 `cloudfront.net` 的网址打得开，有颜色，是 `https`；直接打开桶里的网址，仍然没有权限 |
| 3 | 改一句话再传，看旧的为什么还在，再让它更新 | 说得出刚改完看到的是哪一份、为什么；让它更新以后，看到的是新的 |
| 4 | 画出从敲域名到看见网页的路，不买域名 | 图上有域名、DNS、CloudFront、桶、证书，每样说得出管什么 |
| 5 | 停用、删除、收回权限 | “清理”里每一样都查过，贴了结果 |

### 清理

第 5 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。**先删分发，再删桶。**

- **停用：** CloudFront → Distributions，对上表里的分发 ID，选中它，Disable。Status 马上变成 Disabled，可是还没传到各地。等 Last modified 从 Deploying 变成日期，要几分钟。
- **包月方案：** 照步骤没有选过，跳过。误选了的，先在分发里退订（Cancel plan），确认退订生效才删得掉：免费的当场就停，收费的要等这一期到头，那天再回来删。
- **删除：** 核对分发 ID、停用已传到各地、没有生效中的包月方案，再点 Delete。按钮仍是灰的，先查状态和权限，不要改别的分发。
- **WAF：** 表上写“没有”的，跳过。要是建分发时误开了，表上有它的 ARN：到管理员窗口的 WAF 里，地区选 Global (CloudFront)，对上 ARN，确认本批新建、没连着别的分发，才删。拿不准是不是这次建的，写“待查”，不删。
- **给 CloudFront 用的通行证（OAC）：** 左边 Origin access，表上写着“新建的”，对上 ID、确认没有其他分发在用才删。原来就有的、说还有分发在用的，都留着，它不收钱。
- **桶：** `aws s3api list-objects-v2 --bucket 表上的桶名 --query "Contents[].[Key,ETag]" --output text`。逐项对表，多了东西或内容变了，先停。只删这次传成的。逐个用 `aws s3api delete-object --bucket 表上的桶名 --key index.html --if-match '"这一份的ETag"'`。单引号里放表上带双引号的实际值。删 `style.css` 要换文件名和它自己的值。没传的不删。报 412、命令不支持或结果不明，都停下重查，别去掉条件。确认空桶才 `aws s3 rb s3://表上的桶名`，不加 `--force`。
- **确认真的删掉了：** 分发列表里没有表上那个 ID；`aws s3 ls` 打得出列表，里面没有表上那个桶名。网址打不开、命令报错，都只能说明这一次没成功，不能证明东西删了。
- **换个地方再查一遍：** 管理员窗口里，打开 CloudFront 和 S3 各看一眼，表上的都没有了。
- **收回权限：** 以上都确认了，这次加过才从练习身份上移除 `CloudFrontFullAccess`，删掉内联权限 `practice-cloudfront-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws cloudfront list-distributions` 和 `aws s3 ls`，两条都应该是没有权限（`AccessDenied`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 CloudFront、S3 和 WAF 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：仓库先备好货，门锁着。
- 必讲：这次一定新建一个桶，以前的一个都不用。桶一接上 CloudFront，里面的东西就都可能被外面打开，旧桶里放过什么，谁也记不全。换终端先对账户、地区，已经建桶才从表里恢复 `RUN` 和 `BUCKET`，确认桶名和批号对应。`cd ~/aws-practice/site-$RUN` 成功后看 `pwd`，再看两个文件的内容。路径不对、文件是链接或有别的内容，都停。
- 命令上个主题见过，直接给，一条一条跑：
  - `BUCKET="course-signup-practice-$RUN"`，再 `echo "$BUCKET"`
  - `aws s3 ls`，列得出来，里面没有这个名字，才接着建
  - `aws s3 mb "s3://$BUCKET" --region us-east-1`，建成就填表
  - 每次传之前，核账户、地区和本批桶，再用 `pwd -P` 对实际路径，确认两个文件都不是链接，打开看过，只有这次写的内容。
  - `aws s3api put-object --bucket "$BUCKET" --key index.html --body index.html --content-type text/html --if-none-match "*"`
  - 同一条，把 `--key` 和 `--body` 换成 `style.css`，`--content-type` 换成 `text/css`
- 提示：每次上传后，马上把 `ETag` 填进表。`PreconditionFailed` 说明条件没满足，先停。建桶没拿到结果，请管理员核对这次的 `CreateBucket` 记录和桶主，不能只看列表多了个名字。上传没拿到结果，先列对象、核对内容和来源，再补记 ETag。查不清就停。
- 过关前问：现在有哪些办法让朋友看到这个网页？各有什么毛病？
- 参考答案：公开桶，谁都能翻，没有现成的 HTTPS 域名；分享链接会过期，样式也拿不到。所以要第三种办法。

**第 2 步**
- 先讲：CloudFront 是开在世界各地的小店。客人去最近的店，店里没有才回你的仓库拿。
- 必讲：分发（distribution）就是这一套店面的设置，建好以后全世界都打得开。
- 建之前，记下已有 OAC 的 ID 和已有 web ACL 的 ARN。回到这一批的文件夹，核对文件内容。运行 `aws s3api list-objects-v2 --bucket "$BUCKET" --query "Contents[].[Key,ETag]"`，只有 `index.html` 和 `style.css`，两个 ETag 都对才继续。再查 `aws s3api get-bucket-policy --bucket "$BUCKET"`，只接受明确的 `NoSuchBucketPolicy`。让他念出桶名和文件名，确认“这两个会公开”。
- 只说要求：在 CloudFront 建一个分发，名字 `practice-site-批号`，Origin 选 S3，提交前把选中的桶全名、账户和表对一遍，用推荐的设置，让 CloudFront 自动去改桶的权限。价格方案选按量付费，安全防护不开。
- 提示：① 页面让选方案（pricing plan）时，找 pay-as-you-go。页面常常会变，没有这一项就不建了，别的都不要点。 ② Origin 不要选“website endpoint”，用 Browse S3 选桶。 ③ 点了创建，马上填表，不等它生效：分发 ID；点开它的 Origins 看用的是哪一个 OAC，到 Origin access 里抄它的 ID，刚才抄过的就是“原来就有”；再看它有没有连着 web ACL。没有回音，请管理员从创建记录核分发 ID、Origin、OAC 和 web ACL，未核清不重建。若源选错，先停用本次分发，请管理员核实公开范围和误加的授权。 ④ 等 Last modified 变成日期，再打开 `https://分发的域名/index.html`。
- 打开是没有权限的，多半是桶的权限没有自动改好。运行 `aws s3api get-bucket-policy --bucket "$BUCKET"` 看。明明白白报 `NoSuchBucketPolicy`，才是还没有：分发的 Origins 里能复制到那段权限，核对只给这个分发读本批桶，存成文件，写入前再查一次仍无策略才用 `put-bucket-policy` 放上去。已经有一份的，或者报的是别的错（没权限、网络断了），都停下，不往上放：它会整份换掉原来的。
- 接着请他只敲域名，后面什么都不写。会是没有权限，因为没说该给哪一页。到分发的设置里，把 Default root object 写成 `index.html`，前面不加斜杠，再等一次生效。
- 过关前问：桶还是没公开，CloudFront 凭什么读得到？
- 参考答案：桶的权限里写了：只许 CloudFront 这个服务来读，而且只许代表这一个分发。别人直接找桶，照样被拦。这张通行证叫 OAC（origin access control）。它锁的是桶那扇门：从分发的网址来，桶里的东西谁都看得到，所以才要先列清单。

**第 3 步**
- 先讲：网站上线以后，总要改。
- 把“3 个位子”改成“2 个位子”再传一次，先复核本批路径、文件、分发的 Origin 和桶里两份 ETag。只改自己的普通文件：`sed -i "s/3 个位子/2 个位子/" index.html`，再 `aws s3api put-object --bucket "$BUCKET" --key index.html --body index.html --content-type text/html --if-match '"表上的ETag"'`。最后那段是说，桶里还是表上那一份，才换掉它。新的 `ETag` 填进表。请他先猜，刷新网页会看到几个。
- 看完结果再讲：小店会囤货。文件没写能囤多久，推荐的设置就默认囤一天。这是默认，不是上限：写明了可以更长，没人来拿的也可能提早扔掉。所以多半看到旧的，看到新的也不奇怪。`curl -sI https://域名/index.html` 只看回信的信封。`x-cache` 那一行，Hit 是店里现成的，Miss 是回仓库拿的。
- 提示：① 桶里那份是新的吗？用 `aws s3 cp "s3://$BUCKET/index.html" -` 看，最后的 `-` 是打在屏幕上。 ② 桶里是新的，网页是旧的，那旧的存在哪？ ③ 让小店扔掉旧货，叫 invalidation：`aws cloudfront create-invalidation --distribution-id 分发ID --paths "/index.html"`。
- 自己浏览器也会存一份，看着不对，先强制刷新，或者用 `curl` 看。
- 过关前问：每次改样式都要去扔一次旧货吗？有没有别的办法？
- 参考答案：前端的构建工具会给文件名加一串字，例如 `style.a1b2.css`，内容变了名字就变，不用扔。只有 `index.html` 这种名字不变的，才让它少存一会儿，或者发布时扔一次。每月前一千条路径不收钱，整个账户合着算。

**第 4 步**
- 先讲：`d111.cloudfront.net` 谁也记不住。域名是给人看的门牌。
- 必讲：三样各管一件事。域名是租来的名字，按年付。DNS 是查号台，把名字换成去哪里找。证书证明“这个名字真的是我的”，有了它才有 `https`。
- 请他在终端运行 `nslookup www.wikipedia.org`，看查号台怎么回答。
- 只说要求：画出从敲下 `weekend-school.example` 到看见网页的路，标上每样东西，再写出要是真的买了域名，要做哪四件事。
- 提示：① 先问浏览器第一步要知道什么。 ② 名字指向谁，桶还是 CloudFront？ ③ 证书由 AWS 的 ACM 发，用在 CloudFront 上的，要在哪个地区申请？
- 过关前问：域名过期忘了续，网站会怎样？桶和分发还在吗？
- 参考答案：四件事：买域名；在 `us-east-1` 申请证书，并证明域名是自己的；把域名加进分发、选上证书；在 DNS 里把域名指到分发的地址。域名过期，桶和分发都还在，只是没人找得到，名字还可能被别人买走。

**第 5 步**
- 先讲：先关店，再清仓库。
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 提示：① 删除按钮是灰的，先看停用生效没有。 ② 等的时候别关页面，可以先做第 4 步没画完的图。 ③ 桶在分发之后删，权限最后收。
- 过关前问：分发停用了，还没删，现在还有人能打开网页吗？为什么还要删？
- 参考答案：传播中可能还能打开，生效后才不能从这个分发取新内容。可是它还占着，设置也还在，哪天点错又会打开；桶也还在收存放的钱。

### 跳过小题的答案（只给 AI 看）

1. 不要。让桶只认这一个分发。
2. 多半是 CloudFront 还存着旧的，没写期限时默认存一天。让它失效，或者换文件名。
3. 申请证书，把域名加进分发，再在 DNS 里指过去。

### 常见错误（只给 AI 看）

- 图省事，拿一个放过别的东西的旧桶来接。
- 看到没有权限，就把桶公开了。先查桶的权限里有没有写上这个分发。
- 先删了桶，分发还开着。
- 改了设置马上看，还没生效，又去改别的。

### 讲清楚

1. 为什么不直接公开桶，要多放一层 CloudFront？
2. 英文试一句：How would you host a static website on AWS?

答案要点（只给 AI 看）：

1. 桶不公开，只有一个入口；有 HTTPS 和自己的域名；离用户近，也少回仓库拿。
2. I keep the files in a private S3 bucket and put CloudFront in front. Only that distribution can read the bucket, and visitors get HTTPS and a nearby cache.

### 下一个主题

Lambda：不用管服务器的函数。
