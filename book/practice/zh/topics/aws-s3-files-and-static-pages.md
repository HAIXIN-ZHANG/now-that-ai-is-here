---
name: S3：放文件和静态网页
line: 放进去很容易，放给谁看才是难的。
need: 做过“IAM：谁能做什么”，有练习身份
time: 约 45 分钟
out: 一个没有公开的桶，和一条两分钟就过期的分享链接
where: aws-practice
paid: aws
checked: 2026-12-29
---
## 讲解

老师们把讲义传到报名网站，存在服务器的硬盘上。用了一年，好好的。

有天晚上你换了一台新机器，网站照样打得开，报名也正常。第二天早上英语老师来问：春季的讲义呢？

讲义在旧机器的硬盘里，旧机器已经退掉了。

代码丢了，仓库里还有一份。别人传上来的文件，只有那一份。

### 一个只管放东西的地方

所以文件要跟机器分开住。S3 就是放文件的地方：机器换几台都行，文件在那儿不动，要用时凭名字去取。

放东西的箱子叫**桶**（bucket）。桶的名字别人也看得见，普通的桶全世界不能重名，`school` 这种好名字早就没了。桶在建的时候就定好地区，以后搬不走。

箱子里的每个文件，有一个长长的名字，叫 **key**：

```text
handouts/2027-spring/english-01.pdf
handouts/2027-spring/math-01.pdf
photos/open-day.jpg
```

看着像三层文件夹，其实没有文件夹。斜杠只是名字里的一个字，控制台把它画成了文件夹的样子，让你看着舒服。它要紧的地方在这里：想把 `2027-spring` 改个名，没有“改名”这回事，得把里面的文件一个一个抄成新名字，再删旧的。

它也不是硬盘。不能打开文件改中间一行，只能整个换掉。所以讲义、照片、网页、导出的名单放这儿正好；谁报了哪个班，这种天天要改、要查的，放数据库。

### 从生到死，五条命令

拿一份讲义走一遍。先别照着敲，桶名是编的，权限也还没有：

```bash
aws s3 mb s3://weekend-school-handouts-ex7
aws s3 cp english-01.pdf s3://weekend-school-handouts-ex7/2027-spring/english-01.pdf
aws s3 ls s3://weekend-school-handouts-ex7/2027-spring/
aws s3 rm s3://weekend-school-handouts-ex7/2027-spring/english-01.pdf
aws s3 rb s3://weekend-school-handouts-ex7
```

`mb` 是建桶，`cp` 是抄一份上去，`ls` 是看有什么，`rm` 删文件，`rb` 删桶。桶里还有东西，`rb` 就不肯删。这个倔脾气救过不少人。

有两条不倔，要小心：

- `cp` 碰到同名的，直接盖掉，一句话也不问。要它“有了就别传”，得换一条能带条件的命令。
- `rm` 删了就没了，没有回收站。除非事先打开了版本管理，那是另一笔存储费。

抄上去以后，两边各过各的。你在自己电脑上改了错别字，桶里那份照旧错着，要再传一次。

### 门是关着的

新建的桶，默认谁都看不见。把文件的网址发给家长，他打开是一句 `AccessDenied`。这不是坏了，是对的。

可是家长确实要看这份讲义。这时候写一张条子：

```bash
aws s3 presign s3://weekend-school-handouts-ex7/2027-spring/english-01.pdf --expires-in 3600
```

它打出一条很长的网址，后面拖着一串签名。一个小时里，点开就能看。这叫**预签名链接**（presigned URL）。

条子上有三件事，写的时候要想到：

- 它**认条子，不认人**。家长转到群里，群里的人都能看。
- 它只管**这一个文件**。旁边的数学讲义还是打不开。
- 签条子的人自己要有权限。用临时身份签的，身份先到期，条子也跟着作废，哪怕上面写着还有五小时。用命令行签，最长能写 7 天，2026-12-29 查的，看[官方说明](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html)。

### 读一张桶上的纸

桶自己也能贴一张权限，写法和 IAM 的差不多，多一行 `Principal`，说的是给谁。

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "AWS": "arn:aws:iam::111122223333:role/print-room" },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::weekend-school-handouts-ex7/*"
    },
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::weekend-school-handouts-ex7/photos/*"
    }
  ]
}
```

第一段给的是文印室那个程序，有名有姓。第二段的 `"*"`，是所有人，不用登录，不用认识你。合照公开也许没关系，可是学期中间有人把一份带电话的名单放进了 `photos/`，它也一起公开了。纸上写的是地方，不是当初那几张照片。

好在桶上还有一道总闸，叫 Block Public Access，默认开着。开着的时候，第二段这种纸根本贴不上去；早就贴着的，也不算数。所以看一个桶公不公开，两样都要看：纸上有没有给所有人，闸有没有被人拉下来。

### 钱花在哪儿

2026-12-29 查到的 `us-east-1` 标价，存 1 GB 一个月约 0.023 美元。两千份讲义，每份 3 MB，一共 6 GB，一个月大约 0.14 美元，一年也买不了一杯咖啡。

另外两项是：每次存取的请求，和被人下载走的流量。自己人用，都是零头。公开了一个大文件，又被人贴到热闹的地方，零头就不零了。数字会变，看[官方价格页](https://aws.amazon.com/s3/pricing/)。

### 几种着急的时候

| 你看到 | 先别 | 去看 |
|---|---|---|
| `AccessDenied` | 先别拉总闸 | 到底该谁看。一个人看一次，签条子就够 |
| 改了文件，网页没变 | 先别怀疑浏览器 | 有没有再传一次 |
| 浏览器不显示网页，反而下载了 | 先别改网页 | 上传时写的类型对不对，网页要 `text/html` |
| `rb` 说桶不空 | 先别加 `--force` | 里面还剩什么，是谁放的 |

最常见的那次事故，和 S3 没多大关系：把整个项目文件夹一把传了上去，里面有 `.env`。传之前看一眼要传的是哪几个。

桶守着文件，可是网页还缺一个体面的网址和一把小锁。那是 CloudFront 站在它前面的事。

## 主题 · S3：放文件和静态网页

### 开始前问

1. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
2. 练习身份还在吗？会写最简单的 HTML 吗？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账号：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 1 步的第一条 `aws s3` 命令起，因为 S3 连“请求”也收；到桶删掉为止。它按三样收：存了多少、请求了多少次、传出去多少。2026-12-27 查到的标价，`us-east-1` 存 1 GB 一个月约 0.023 美元，建桶、上传、列清单这类请求一千次约 0.005 美元。这里只有两个小文件，做一次不到 0.01 美元，不含税。
- **做到一半要走：** 桶里传成了几个，就照表删几个，一个都没有也行，不用补传。再删桶，最后收回权限。
- **第二天查：** 账单里 S3 那一行还涨不涨；桶的列表里，表上那个名字是不是真的没了。
- 贵的不是存，是公开以后被人不停地下载。所以这里不公开。
- 价格会变，各地区也不一样。第 1 步之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，就只讲不做，第 4 步看着权限讲，照样能学会道理。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 只传练习用的假内容，不传证件、简历、公司文件。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号和分享链接里 `?` 后面的部分遮掉。

### 记下这次建的

**先起一个批号**：日期加三个随便的小写字母，例如 `1227kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 开头 | 内联权限 | `practice-s3-批号` | 没有编号，记名字 |
| 1 | 桶 | `course-signup-practice-批号` | 名字就是编号，写全 |
| 2 | 桶里的文件，传成一个填一个 | `index.html`、`style.css` | 上传后打出来的 `ETag` |

- **建之前，先按全名查。** 查不通就停，先查明原因。撞名了，先按旧表收尾，另起一张表，换批号从第一样重新查。再撞再换，文件夹和临时权限也跟着换。
- **一建成就填一行。** 下手前记时间和全名，拿到编号马上补上。断线、该有编号却没拿到，都记“待查”。请管理员核对账户、地区、创建人和操作记录。仅凭同名或列表暂时为空，不能认领、重建或删除。
- **清理只认表上的编号。** 先分清原有、这次建的和待查的。只动这次建的，没做的跳过。待查的当天找管理员核实，别忘了它可能还在计费。
- **权限只收这次加的。** 按账户、实际用户名和 UserId 核对原权限，只撤这次新增且没被改过的。分两天做，回来先重新核对，只补清理还缺的那几条。
- 账户编号和 ARN 自己留着，贴给 AI 前，把里面的 12 位编号遮掉。

### 起始代码

文件都放在 CloudShell 里的 `aws-practice`，不在自己电脑上。用练习身份登录，地区选 `us-east-1`，打开 CloudShell。没有这个文件夹的，先运行：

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

第 1 步之前，练习身份要临时加一份内联权限，名字叫 `practice-s3-批号`。请对方在一个无痕窗口里登录管理员身份来加（用“开账号”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步）。**加之前，先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停：可能是上次没收完，也可能别处在用，弄清再开始。再把下面的两处 `批号` 换成自己的，存进去：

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
        "s3:GetBucketPublicAccessBlock"
      ],
      "Resource": "arn:aws:s3:::course-signup-practice-批号"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::course-signup-practice-批号/*"
    }
  ]
}
```

它只动得了这次的这一个桶，也没有给“改成公开”的权限。桶删掉、确认过以后收回。

用 Google、GitHub 账号登录的那种新账户，不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）刚建好的桶，别人知道名字，能看到里面的文件吗？
2. （第 3 步）只想让一个人看一个文件，看十分钟，怎么做？
3. （第 4 步）把桶公开，最坏会出什么事？

### 学完能做到

- 用命令建桶、传文件、列出来、删干净。
- 不公开桶，也能把一个文件临时给别人看。
- 读一段桶的权限，看出它是不是对所有人公开。

### 不讲

把 S3 直接当公开网站、存很久的便宜档位、版本管理、大文件分段上传。

### 依据

[AWS：同名的文件不覆盖](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html)、[AWS：建桶，自己已有同名的会怎样](https://docs.aws.amazon.com/AmazonS3/latest/API/API_CreateBucket.html)、[AWS：桶的名字](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucketnamingrules.html)、[AWS：挡住公开访问](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html)、[AWS：临时的分享链接](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html)、[AWS：公开一个网站要改什么](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteAccessPermissionsReqd.html)、[AWS：删桶](https://docs.aws.amazon.com/AmazonS3/latest/userguide/delete-bucket.html)、[AWS：S3 的权限例子](https://docs.aws.amazon.com/AmazonS3/latest/userguide/example-policies-s3.html)、[AWS：S3 价格](https://aws.amazon.com/s3/pricing/)

安全复核（2026-12-28）：[按 ETag 删除](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-deletes.html)、[核对桶策略](https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetBucketPolicy.html)。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建一个桶，看它默认挡住了什么 | 桶在列表里；四个挡住公开的开关都是 `true` |
| 2 | 把两个网页文件传上去，再列出来核对 | 列出来正好两个文件，没有多传 `server.js` 这类东西 |
| 3 | 先直接打开它的网址，再做一条两分钟的分享链接 | 直接打开是没有权限；分享链接打得开；过了时间，同一条链接也打不开 |
| 4 | 读两段桶的权限，挑出会公开的那段，说出后果，不运行 | 挑对了，指得出是哪一行；说得出至少两个后果 |
| 5 | 照“清理”删干净，收回权限 | 两个地方都查过，表上那个桶没有了；`aws s3 ls` 变回没有权限 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。

- **先看**，命令里的桶名都从表上贴：`aws s3api list-objects-v2 --bucket 表上的桶名 --query "Contents[].[Key,ETag]" --output text`。打出来的每一行，名字和 `ETag` 都要和表上一样；`None` 就是空的。多出别的，或者对不上，先停，弄清是谁放的。
- **删文件：** 只删这次传成的。逐个用 `aws s3api delete-object --bucket 表上的桶名 --key index.html --if-match '"这一份的ETag"'`。单引号里放表上带双引号的实际值。删 `style.css` 要换文件名和它自己的值。没传的不删。报 412、命令不支持或结果不明，都停下重查，别去掉条件。
- **删桶：** `aws s3 rb s3://表上的桶名`。里面还有东西，它会拒绝，这是好事，不要加 `--force`。
- **确认真的删掉了：** 运行 `aws s3 ls`，列表打得出来，里面没有这个名字。报错不算，没有权限、网络断了，也会报错。
- **换个地方再查一遍：** 在管理员窗口打开 S3，它一次列出所有地区的桶，没有表上那个名字才算。
- 下一个主题“CloudFront 和域名”会新建一个桶，这个不用留。
- **收回权限：** 管理员窗口里，从练习身份上删掉内联权限 `practice-s3-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws s3 ls`，应该是没有权限（`AccessDenied`）。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 S3 那一行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：桶（bucket）就是一个放文件的大箱子。它不是硬盘，没有真的文件夹，每个文件有一个长长的名字，叫 key。
- 必讲：普通的桶名，全世界不能重复，也会出现在网址里，所以不要写真名、公司名。桶删掉以后，名字别人可以拿去用。
- 建之前请他说一次按什么收费、怎么删，他同意才建。
- 命令他没见过，直接给，一条一条跑：
  - `BUCKET="course-signup-practice-$RUN"`，再 `echo "$BUCKET"`，看批号在不在里面
  - `aws s3 ls`，列得出来，里面没有这个名字，才接着建
  - `aws s3 mb "s3://$BUCKET" --region us-east-1`，打出 `make_bucket` 就填表
- 为什么要先看：在 `us-east-1`，重复建自己已有的桶可能成功，还会重置访问控制列表。建桶没拿到结果，请管理员核对这次的 `CreateBucket` 记录和桶主，不能只看列表多了个名字。上传没拿到结果，先列对象、核对内容和来源，再补记 ETag。查不清就停。
- 再运行 `aws s3api get-public-access-block --bucket "$BUCKET"`，看那四个开关。
- 提示：说名字被占了，先按旧表收尾，连权限和文件夹一起换批号，重新查。没有权限先停。换终端先对账户、地区，从表里恢复 `RUN` 和 `BUCKET`，确认桶名和批号对应。`cd ~/aws-practice/site-$RUN` 成功后看 `pwd`，再看两个文件的内容。路径不对、文件是链接或有别的内容，都停。
- 过关前问：四个 `true` 是谁设的？要是以后有人写错了权限，它们还管用吗？
- 参考答案：AWS 建桶时默认就设好的。管用，它们会盖过写错的那条权限，好比总闸。

**第 2 步**
- 先讲：上传就是复制一份过去，两边以后各是各的。
- 每次传之前，核账户、地区和本批桶，再用 `pwd -P` 对实际路径，确认两个文件都不是链接，打开看过，只有这次写的内容。
- 第一个文件的命令直接给：`aws s3api put-object --bucket "$BUCKET" --key index.html --body index.html --content-type text/html --if-none-match "*"`。最后那段是说：桶里已经有同名的，就不传。把返回的 `ETag` 填进表。它能帮你发现内容变化，不能证明是谁传的。
- 只说要求：照样把 `style.css` 传上去，再用 `aws s3 ls "s3://$BUCKET/"` 列出来。
- 提示：① 要改三处：`--key`、`--body`、`--content-type`。 ② 样式文件的类型是 `text/css`。 ③ 说 `PreconditionFailed`，就是桶里已经有同名的：先列出来对表，不去掉最后那段硬传。每次上传前都要核对这一批的文件夹和文件。
- 必讲：也有命令能把整个文件夹一起传。先不用它。真的事故，常常是把 `.env` 或整个项目一起传了上去。
- 过关前问：你在 CloudShell 里改了 `index.html`，桶里那份会变吗？
- 参考答案：不会，要再传一次。

**第 3 步**
- 先讲：桶里的每个文件，都有一条自己的网址。
- 请他先猜，再在自己的浏览器里打开 `https://桶名.s3.us-east-1.amazonaws.com/index.html`。
- 命令他没见过，直接给：`aws s3 presign "s3://$BUCKET/index.html" --region us-east-1 --expires-in 120`，120 是秒数。
- 必讲：分享链接里带着签名。谁拿到这条网址，在过期之前都能看，不问他是谁。所以不要发到群里，也不要贴给 AI。
- 提示：① 链接很长，要整条复制，漏一段就会说签名不对。 ② 打开以后样子很素，先别急着改，看看是哪个文件没有拿到。 ③ 等两分钟再刷新。
- 过关前问：为什么分享链接打开的网页没有颜色？
- 参考答案：直接打开是 `AccessDenied`。链接只签了 `index.html` 这一个文件，浏览器再去拿 `style.css` 时没有签名，被拦了。所以它适合给人看一份文件，不适合放整个网站，放网站是下一个主题的事。

**第 4 步**
- 先讲：很多数据泄露的新闻，说到底就是贴错了一张纸，再关掉一道闸。
- 两段都给他看，不运行。先别说哪一段有问题：

甲：

```json
{
  "Effect": "Allow",
  "Principal": { "AWS": "*" },
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::桶名/*"
}
```

乙：

```json
{
  "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::111122223333:root" },
  "Action": ["s3:GetObject", "s3:PutObject"],
  "Resource": "arn:aws:s3:::桶名/*"
}
```

- 必讲：桶自己也能带一份权限，比 IAM 那种多一行 `Principal`，写的是给谁。
- 提示：① 每段四行里，哪一行说的是“谁”？ ② 甲的星号是什么意思？乙那串里的 12 位数字又是谁？ ③ 光贴上甲还不够，第 1 步的哪几个开关也得先关掉？
- 过关前问：同事说“先公开一下，方便测试”，你怎么回？
- 参考答案：公开的是甲。`{ "AWS": "*" }` 和直接写 `"*"` 一样，都是所有人，不是“AWS 里的人”。乙给的是 111122223333 这一个账户，由那边再分给自己人；它还能写，给之前要弄清那是谁家的账户。甲要先关掉挡住公开的开关，这段才存得进去。后果有：里面以后放进去的也一起公开；会被程序扫到，存下来就收不回；别人不停下载，钱由你付。要测试，用分享链接；要做网站，让桶保持不公开，前面放 CloudFront。

**第 5 步**
- 先讲：先拿出箱子里的东西，再扔箱子，最后还钥匙。
- 只说要求：照“清理”一样一样做，每样说出看到什么。
- 提示：① 命令里的名字从表上贴，不靠变量。 ② 说桶不空，先列出来看还剩什么，是谁的。 ③ 权限最后收。
- 过关前问：两个地方都看不到这个桶了，为什么还要过几天看账单？
- 参考答案：账单晚到。最后看一眼，才知道有没有漏掉别的地区、别的桶。

### 跳过小题的答案（只给 AI 看）

1. 不能，默认都不公开。
2. 做一条十分钟过期的分享链接。
3. 所有人都能下载，被人存走收不回来，流量的钱也由你付。

### 常见错误（只给 AI 看）

- 看到 `AccessDenied` 就去关挡住公开的开关。先想想谁该看到它。
- 把 `aws-practice` 整个传了上去。
- 桶删不掉，就加 `--force`。它会把里面所有的东西一起删。

### 讲清楚

1. 用户上传的头像和工资单，都放 S3，访问要怎么分开？
2. 英文试一句：How do you share a private file in S3?

答案要点（只给 AI 看）：

1. 两个桶，都不公开。头像经过 CloudFront 给大家看；工资单先查登录和权限，再给他本人一条很快过期的链接。
2. I keep the bucket private and create a presigned URL that expires in a few minutes. Anyone with the link can open it, so I keep the time short.

### 下一个主题

CloudFront 和域名。
