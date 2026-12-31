---
name: EC2：租一台服务器
line: 租一台别人的电脑，用完记得退房。
need: 做过“IAM：谁能做什么”，有练习身份；看得懂一小段 JavaScript
time: 约 60 分钟
out: 一个从自己浏览器打得开的小后端，和一张退干净的清单
where: aws-practice
paid: aws
checked: 2026-12-29
---
## 讲解

假期租了一辆车，头两天下雨，它一直停在酒店楼下。还车的时候，账单上是五天。

你说有两天没开。柜台的人很客气：车在您那儿呀。

EC2 租机器，也是这个算法。

### 租到的是什么

一台放在 AWS 机房里的电脑，没有屏幕，没有键盘，从网上连进去用。开的时候要挑几样：

| 要挑的 | 它是什么 | 挑的时候想什么 |
|---|---|---|
| 镜像（AMI） | 开机时硬盘里装着的系统，常见的是 Linux | 用官方给的，别用不认识的人做的 |
| 机型 | 几个处理器、多少内存，例如 `t3.micro` 有 1 GB 内存 | 从小的开始，不够再换 |
| 硬盘 | 系统和你的文件放在上面 | 默认的大小，练习够用了 |
| 公网地址 | 外面的人凭它找过来 | 要给外面看，才需要 |
| 安全组 | 谁能从哪个端口进来 | 只开要用的那几个 |

选完，等一两分钟，它就醒了。里面空空的，连 Node.js 都没有，和刚买回来的电脑一样。

### 停着，和还掉

车停在楼下，算天数。机器也有几种“不在用”，差得很远。拿一台 `t3.micro`、8 GB 硬盘、一个公网地址来算，2026-12-27 查到的 `us-east-1` 标价，不含税：

| 你做了什么 | 放一个月约 | 还收什么 |
|---|---|---|
| 关掉浏览器，或者按 Ctrl + C 停了程序 | 12 美元 | 机器、公网地址、硬盘，一样没少 |
| 停止（stop），相当于关机 | 0.6 美元 | 只剩硬盘。自动给的公网地址会收回去 |
| 终止（terminate），相当于还车 | 0 | 没有了。跟着机器的那块硬盘，默认一起删 |

第一行最冤。窗口关了，看不见了，心里就当它没了。

停止也有一个后果，要用的时候才发现：再开起来，公网地址换了一个。昨天发给朋友的网址，今天打不开，机器却好好的。想要一个不变的，得另外要一个弹性地址（Elastic IP），那个机器停着也照样收钱。

终止没有后悔药。点之前看两样：是不是这一台，硬盘里有没有只此一份的东西。

### 打不开，先看它怎么打不开

程序在机器里跑起来了，自己问自己有回答，从家里的浏览器却打不开。这时候别急着改代码，先看浏览器或者 `curl` 是怎么说的：

- **转了很久，说超时**（timed out）。话没送到。多半是安全组没放行这个端口，或者地址已经换了。安全组拦人的时候不出声，你就一直等着。
- **马上说拒绝连接**（connection refused）。话送到了，那台电脑回答你：这个端口没有人在听。程序没起来，或者端口写错了。
- **有回答，是 404 或者 500。** 路是通的，这时候才轮到看代码。

有一种特别容易上当：程序只听 `127.0.0.1`，也就是只理机器里面的人。里面测十遍都好，外面来的一律是“没人在听”。要让外面找得到，得听 `0.0.0.0`，再用安全组管住谁能来。

### 从此它归你管

租来的车，加油、找车位、半夜抛锚，都是租的人的事。机器也一样。

重启以后，你的程序不会自己跟着起来，除非你教过它。系统要打补丁。日志写满了硬盘，程序会以很奇怪的方式出错，报错里不一定提到硬盘。凌晨三点它停了，没有人知道，直到有人来问。

所以才有后来那些服务，一样一样地替你接过去：函数不用管机器，容器坏了有人重开，数据库有人养。它们各收各的钱，也各有各的规矩。

自己租一台的好处是，什么都看得见。知道一个网站底下到底有些什么，以后用别的，就晓得人家替你省了哪几样。

还车那天，记得看看后备箱。

## 主题 · EC2：租一台服务器

### 开始前问

1. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
2. 练习身份还在吗？开了 MFA 吗？
3. 现在有没有一个小时，能一口气做完再删掉？没有就先别开机器。

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账户：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 2 步开机器起，到机器和硬盘都删掉为止。三样按时间收：机器、它的公网 IPv4 地址、它的硬盘。2026-12-27 查到的标价，`us-east-1` 的一台 `t3.micro`（Linux，按需）加 8 GB 的 gp3 硬盘，合起来每小时约 0.016 美元，不含税。忘了删，一个月约 12 美元。这是按机器不忙算的，流量也没有算。
- **做到一半要走：** 照表删，建了几样删几样：机器先删，下次几分钟就能重开；只建了安全组的，删安全组就行。删完再收回这次加的权限。非要留着机器，先算清每小时多少钱，写下哪天删。
- **第二天查：** 账单里 EC2 和 VPC 那两行还涨不涨；表上那台机器和那块硬盘，是不是真的没了。
- 价格会变，各地区也不一样。开机器之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，就只做第 1 步，它在 CloudShell 里跑，本身不另外收费。后面几步看图讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号和自己家的 IP 遮掉。

### 记下这次建的

**先起一个批号**：日期加三个随便的小写字母，例如 `1227kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 1 | CloudShell 里的后端 | `node server.js` | 运行后打出来的数字（PID） |
| 2 | 两份权限 | `AmazonEC2FullAccess`、`practice-ec2-批号` | 没有编号，记名字 |
| 2 | 安全组 | `practice-web-批号` | `sg-` 开头 |
| 2 | 机器 | `practice-web-批号` | `i-` 开头 |
| 2 | 机器带的硬盘 | 多半没有名字 | `vol-` 开头 |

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
mkdir ~/aws-practice/ec2-$RUN &&
cd ~/aws-practice/ec2-$RUN
```

成功了，再整段贴这个小后端。它只用 Node 自带的东西，不用装包：

```bash
cat > server.js <<'EOF'
const http = require('node:http');

const seats = { 周六上午: 3, 周日下午: 0 };

const server = http.createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (request.url === '/health') {
    response.end('{"ok":true}\n');
  } else if (request.url === '/seats') {
    response.end(JSON.stringify(seats) + '\n');
  } else {
    response.statusCode = 404;
    response.end('{"error":"没有这个地址"}\n');
  }
});

const port = process.env.PORT ?? 3000;
server.listen(port, () => console.log('在等请求，端口', port));
EOF
```

在这个地区 120 天没打开 CloudShell，AWS 会删掉里面的文件。没了就照这段重建，不要把唯一的一份放在那里。

第 2 步之前，练习身份要临时加两份权限。请对方在一个无痕窗口里登录管理员身份来加（用“开账户”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步）。**加之前，先把练习身份 Permissions 里现有的几条抄进表，附加的（Directly）和内联的（Inline）都抄。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停：可能是上次没收完，也可能别处在用，弄清再开始。

| 临时加的权限 | 为什么要 | 什么时候收回 |
|---|---|---|
| `AmazonEC2FullAccess` | 开机器、设安全组、查看、删除 | 清理那几样都确认删掉以后 |
| 内联权限 `practice-ec2-批号`，内容在下面 | 只能从网页连上名字叫 `practice-web-批号` 的那台；机器只许开 `t3.micro`；上面那份带来的几样服务，只许在 `us-east-1` 用 | 同上 |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ec2-instance-connect:SendSSHPublicKey",
      "Resource": "arn:aws:ec2:us-east-1:*:instance/*",
      "Condition": {
        "StringEquals": { "ec2:osuser": "ec2-user", "aws:ResourceTag/Name": "practice-web-批号" }
      }
    },
    {
      "Effect": "Deny",
      "Action": "ec2:RunInstances",
      "Resource": "arn:aws:ec2:*:*:instance/*",
      "Condition": { "StringNotEquals": { "ec2:InstanceType": "t3.micro" } }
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

第一份不小，还管着负载均衡这些会收费的东西，所以用完就收。第二份里的 `批号` 也要换掉。照实跟他说：这不是账单上限。开几台、硬盘多大、在这个地区里动别的机器，它都不管，还是要靠那张表和当天删。这份内容照官方文档写的，没有在真的 AWS 上试过；哪一步说没有权限，先停，对一对地区和机器的名字，别为了过去就把限制删掉。

用 Google、GitHub 账号登录的那种新账户，不用加这两份，就用自己的身份，也就没有这几条限制，选机器时多看一眼。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 2 步）安全组把 22 端口对 `0.0.0.0/0` 打开，是什么意思？
2. （第 4 步）程序在机器上跑得好好的，浏览器却打不开，先查什么？
3. （第 5 步）停止（stop）和终止（terminate）差在哪？

### 学完能做到

- 开一台小机器，说得出它身上哪几样在收钱。
- 只把要用的端口，开给要用的人。
- 把机器删干净，用不同的地方查过，证明真的没了。

### 不讲

域名和 HTTPS、自动重启、负载均衡、用自己的 SSH 密钥登录、网络怎么搭（下一个主题讲）。

### 依据

[AWS：开一台机器](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-launch-instance-wizard.html)、[AWS：从网页连上机器](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-connect-tutorial.html)、[AWS：连机器要哪些权限](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-connect-configure-IAM-role.html)、[AWS：只许开某种机器的例子](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ExamplePolicies_EC2.html)、[AWS：连机器的权限能按标签限](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonec2instanceconnect.html)、[AWS：只许在一个地区](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_aws_deny-requested-region.html)、[AWS：这台系统上怎么装 Node](https://docs.aws.amazon.com/linux/al2023/ug/nodejs.html)、[AWS：终止以后什么还在](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/how-ec2-instance-termination-works.html)、[AWS：删安全组](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/deleting-security-group.html)、[AWS：一次看所有地区](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/global-view.html)、[AWS：免费方案能开哪些机器](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html)、[AWS：CloudShell 的文件留多久](https://docs.aws.amazon.com/cloudshell/latest/userguide/limits.html)、价格：[EC2](https://aws.amazon.com/ec2/pricing/on-demand/)、[公网 IPv4](https://aws.amazon.com/vpc/pricing/)、[硬盘](https://aws.amazon.com/ebs/pricing/)

安全复核（2026-12-28）：[查创建记录](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html)、[终止后核盘](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/terminating-instances.html)。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不租机器，在 CloudShell 里把小后端跑起来，问它一次 | 看到两个时段的位子数；说得出等一下要租的机器哪三样会收钱 |
| 2 | 先建安全组，再开一台 `t3.micro` | 机器显示 Running；安全组只有两条进来的规则，来源都不是 `0.0.0.0/0` |
| 3 | 从网页连上机器，装 Node，把同一个后端搬上去 | 在机器里面问它，看到同样的位子数 |
| 4 | 从自己的浏览器打开它，再换一个网络试 | 自己的网络打得开，手机用流量打不开，说得出是谁拦的 |
| 5 | 终止机器，删干净，收回权限 | “清理”里每一样都查过，贴了结果 |

### 清理

第 5 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。前五样用练习身份做，地区是 `us-east-1`。

- **机器：** 对上 `i-` 开头的编号，再选中它，Instance state → Terminate (delete)。状态变成 Terminated 才算，这一行过一阵会自己消失。写着 Stopped 不算，硬盘还在收钱。
- **硬盘：** 左边 Volumes，表上那个 `vol-` 编号不见了才算。它还在，就是没跟着删，对上编号再删。别的硬盘不是这次的，大小一样也不动。
- **快照和固定 IP：** Snapshots（只看自己的）和 Elastic IPs，这次都没有建过，看一眼就好。里面有东西，也不是这次的，记下来，不删。
- **安全组：** 机器终止后等一两分钟，对上 `sg-` 编号再删。它不收钱，留着是一扇忘了关的门。名字叫 `default` 的不用删，也删不掉。
- **CloudShell：** 停掉第 1 步的后端，照第 1 步的提示 ③ 做。
- **换个地方再查一遍：** 在管理员窗口搜 AWS Global View，看所有地区的 Instances 和 Volumes。表上那台写着 Terminated，或者已经不在了；那块硬盘不在了，就算完。不认识的点进去看清，记下来，不删。它在 Firefox 的隐私窗口里打不开，换 Chrome、Edge 或 Safari。
- **收回权限：** 以上都确认了，在管理员窗口里，从练习身份上移除 `AmazonEC2FullAccess`，删掉内联权限 `practice-ec2-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws ec2 describe-instances --region us-east-1`，应该是没有权限（`UnauthorizedOperation`）。这只证明看不了机器。再回到管理员窗口，刷新练习身份的 Permissions，附加的和内联的一条条念，跟开头抄的一样，才算收完。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 EC2 和 VPC 那两行。删没删，以列表里看到的为准。预算提醒留着。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：服务器没什么神秘的，就是一台一直开着、等人来问的电脑。先在不花钱的地方跑通，再去租。
- 必讲：租机器，一开始就按时间收，不管有没有人来问。收钱的是三样：机器、公网地址、硬盘。
- 提示：① `node server.js &` 让它在后面跑，`&` 是不占着终端的意思。 ② `curl localhost:3000/seats` 是在同一台电脑上问它。 ③ 运行后打出 `[1] 4321` 这样一行，后面那个数是它的编号（PID），填进表。4321 只是例子。记下 `ps -p 实际PID -o pid,lstart,args` 显示的启动时间和命令。要停时再查一次，同一环境、时间和命令都对上才 `kill 实际PID`。断线后看不准就不动。
- 过关前问：在 CloudShell 里跑通了，朋友能打开吗？
- 参考答案：不能，`localhost` 只有它自己听得到，CloudShell 也不给人从外面进来。所以才要一台有公网地址的机器。

**第 2 步**
- 先讲：先装门，再搬家。门就是安全组（security group），写着谁能从哪个端口进来。
- 必讲：端口 22 是远程登录的门。对 `0.0.0.0/0` 打开，就是对全世界打开，很快就会有程序来一遍遍试着登录。开机器的页面，默认给的常常就是这个，要改掉。
- 开之前请他再说一次三样收费的东西和怎么删，他同意才开。同时当场查一次价格。
- 只说要求：安全组名字叫 `practice-web-批号`，用默认的 VPC，进来的规则只有两条。登录用的 22，来源选 EC2 Instance Connect 的地址清单（prefix list）。后端用的 3000（Custom TCP），来源选 My IP。出去的规则不动。
- 先到 Security Groups 和 Instances 里搜这个名字，两边都没有，才开始建。
- 提示：① EC2 → Security Groups → Create。22 那条，在来源框里搜 `ec2-instance-connect`，选 `com.amazonaws.us-east-1.ec2-instance-connect`，不要选带 `ipv6` 的。 ② 开机器：名字 `practice-web-批号`，系统选 Amazon Linux 2023，类型 `t3.micro`，Key pair 选不要（Proceed without a key pair），安全组选现成的那个。 ③ 硬盘不改，自动分配公网 IP 要是开着的；高级选项一样都不动。点了 Launch 就马上抄下 `i-` 编号，再点开它，把 Storage 那一页里硬盘的编号也填进表，不等它 Running。页面没有回音，先到 Instances 里搜这个名字，不重复点。同名可能有好几台。让管理员从创建记录核对实例编号，再核子网、安全组和盘，不能挑最新那台猜。
- 选不要密钥时，页面会写“不推荐”。这里可以，因为从网页连用不着它，也就没有密钥文件会丢。
- 开不起来，说没有权限的，先看类型是不是 `t3.micro`，地区是不是 `us-east-1`，别的都会被拦下。
- 过关前问：为什么 22 和 3000 的来源不一样？
- 参考答案：22 是 AWS 的网页替他连进来，所以只放行 AWS 那段地址。3000 是他自己的浏览器来问，所以放行他家的地址。

**第 3 步**
- 先讲：这台电脑是空的，你会的命令在这里都一样用。
- 必讲：连上以后，敲的命令都在那台机器上运行，不在自己电脑上。看提示符，`ec2-user@` 开头的才是它。
- 提示：① 选中机器 → Connect → EC2 Instance Connect，用户名是 `ec2-user`。 ② 装 Node：`sudo dnf install -y nodejs24`，`dnf` 是这个系统装软件的命令，版本先对照依据里那一页。 ③ 把起始代码里 `cat > server.js` 那一整段再贴一次，运行 `nohup node server.js > server.log 2>&1 &`，然后 `curl localhost:3000/seats`。
- `nohup` 是关掉窗口也别停，`> server.log 2>&1` 是把它说的话都记进这个文件。这两样他没见过，直接讲。
- 连不上，先查：机器是不是 Running，状态检查（Status checks）都过了没有；22 那条的来源对不对；机器有没有公网 IP；说没有权限的，看机器的名字和内联权限里写的是不是一字不差。
- 过关前问：现在有几份 `server.js`？改了一份，另一份会变吗？
- 参考答案：两份，一份在 CloudShell，一份在机器上，各是各的。以后用 Docker 和自动部署，就是为了不用这样手抄。

**第 4 步**
- 先讲：程序在听是一回事，门开没开是另一回事。
- 必讲：地址是 `http://公网IP:3000/seats`，要写明 `http`，因为没有证书，浏览器自己换成 `https` 就打不开。没有加密，所以只放假数据。Chrome 可能先拦一页，说这个网站不安全，那是提醒没有加密，不是安全组拦的。这是他自己的机器，可以选继续；别的网站不要养成这个习惯。
- 提示：① 公网 IP 在机器的详情里。 ② 打不开，按顺序查：是不是停在浏览器的提醒页、网址是不是 `http`、端口写没写、程序还在不在、安全组里的 My IP 是不是现在这个网络的。 ③ 手机关掉 Wi-Fi，用流量打开同一个网址，应该一直转圈。
- 再请他关掉连机器的那个网页，回来刷新浏览器，还打得开。
- 过关前问：关了网页，它还在跑，也还在收钱。那怎样才算停？
- 参考答案：手机打不开，是安全组拦的，程序根本没收到。机器要终止才算停；只关网页、只停程序，钱都照收。

**第 5 步**
- 先讲：退房不是关灯。要交钥匙，还要回头看一眼抽屉。
- 必讲：停止（stop）是关机，机器不收钱了，硬盘还收。终止（terminate）是退掉，找不回来。
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。他自己找入口，找不到再提示。
- 提示：① 先机器，再硬盘，再安全组，顺序反了删不掉。 ② 列表是空的，先看右上角地区对不对。 ③ 权限最后收，收早了就没法删东西了。
- 过关前问：怎么证明真的删掉了，而不是看错了地区？
- 参考答案：在原来的地区，用编号看到它是 Terminated，那块硬盘的编号也没有了；再到能看所有地区的页面查一遍；最后过几天看账单不再涨；用免费方案的，看额度不再往下掉。

### 跳过小题的答案（只给 AI 看）

1. 全世界都能来敲这个登录的门。
2. 网址是不是 `http`、端口对不对，再看安全组有没有放行你现在的地址。
3. 停止是关机，硬盘照收钱，能再开。终止是退掉，回不来。

### 常见错误（只给 AI 看）

- 换了网络或开了 VPN，My IP 就变了，昨天还通，今天打不开。改那条规则，不要改成对所有人开放。
- 点了 Stop 就以为完了。
- 为了连上去，把 22 开给了 `0.0.0.0/0`。
- 让程序在机器上长时间占满 CPU。`t3` 默认会为超出的部分另外收钱。

### 讲清楚

1. 从浏览器敲下网址，到看见位子数，中间经过了哪几道？
2. 英文试一句：How did you keep your EC2 instance secure and cheap?

答案要点（只给 AI 看）：

1. 浏览器找到公网 IP，安全组看来源和端口，放行了才到机器，机器上的 Node 程序在 3000 端口接到请求，回一段 JSON。
2. I opened only the ports I needed, to known addresses. I used a small instance and terminated it the same day, then checked that the disk was gone too.

### 下一个主题

网络：公网、私网和安全组。
