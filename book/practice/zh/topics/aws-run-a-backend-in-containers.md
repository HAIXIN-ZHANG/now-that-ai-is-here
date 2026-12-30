---
name: 用容器跑后端
line: 把“在我电脑上能跑”，一起装进盒子里。
need: 做过“ECS 和 EKS 各是什么”，有练习身份
time: 约 60 分钟；选做的那一步再加 40 分钟
out: 一个装着后端的镜像，本地跑过，也存进了 AWS
where: aws-practice
paid: aws
checked: 2026-12-29
---
## 讲解

第一次见到自热火锅的人，多半会找插座。

不用。菜、料包、发热的那一袋都在盒子里，加一杯凉水，盖上，过一会儿就冒气了。在宿舍、在火车站、在山顶上，煮出来都是一个样。

你的后端就没有这么省事。在自己电脑上跑得好好的，换一台机器，少一个包，Node 的版本低了一点，它就不开火。

### 盒子里装了什么

**镜像**（image）就是那个盒子：你的代码，它要的包，跑它的 Node 或者 Python，连同底下一层小小的系统。封好以后不再变。照着它跑起来的一份，叫**容器**（container）。一个镜像，可以开很多份。

怎么装，写在一张叫 Dockerfile 的单子上，从上往下一行行做。一个要装包的 Node 后端，常见的写法是这样：

```dockerfile
FROM node:24-slim
WORKDIR /srv
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
CMD ["node", "src/main.js"]
```

看着有个地方多此一举：为什么先放两个 `package` 文件，装完包，再放代码，不一次放进去？

因为每一行做完，都会留着当下次的底子。从哪一行开始不一样，就从哪一行重做。代码一天改二十次，包一个月换一次。包放在前面，改代码的时候，装包那几分钟就省下来了。

倒数第二行也不起眼。不写它，程序在里面用的是最大的权限。

### 哪些不该进盒子

盒子是会送出去的，谁拿到都能打开看。

| 东西 | 放哪 |
|---|---|
| 密钥、数据库密码 | 开容器的时候从外面递进去 |
| 客人上传的照片、数据库里的数据 | 外面。容器一换新，里面写下的就没了 |
| 日志 | 直接打印出来，让外面的人收走 |
| 自己电脑上的 `node_modules`、`.git` | 写进 `.dockerignore`，别带上 |

密码放进去，后面再加一行把它删掉，也没有用。每一行都留着一层，上一层里它还在。

### 加的那杯水

盒子封好了，还要几样外面的东西才能用：端口接到哪，密码是什么，给多少内存。同一个盒子，自己电脑上递一套测试的，线上递一套真的，盒子不用重做。

端口最容易绕晕。容器里面像另一台电脑，有它自己的一套端口。程序在里面听 8000，外面并不知道。开的时候写 `-p 9000:8000`，意思是从外面敲 9000，转到里面的 8000。

### 上了云，它不开火

在自己电脑上能跑，盒子又是同一个，怎么还会出事？剩下的多半是盒子以外的事：

| 你看到 | 多半是 |
|---|---|
| `exec format error` | 两边的处理器不是一种。新的 Mac 是 ARM，云上那台常常是 x86，做镜像时要说明给谁用 |
| 里面显示已经启动，外面怎么都连不上 | 程序只听 `127.0.0.1`，那是容器自己。改成听 `0.0.0.0` |
| 跑一会儿就没了，退出码 137 | 它被强行停掉了，常见的是内存不够 |
| 一开就退，日志里说少一个变量 | 那杯水忘了加 |
| 明明更新了，还是老样子 | 只传了新盒子，没有让它换上；或者两个盒子贴了同一个标签 |

最后一条，跟标签有关。每个盒子上贴一张，写是哪一版，例如 `2026-12-30-a`。偷懒全贴 `latest`，出了事想退回昨天的，十个盒子长得一样。

### 盒子放好了，离上线还有几步

把镜像推到 AWS 的仓库 ECR，相当于把盒子放上货架。它还没有开火，也没有人找得到。

接着要有机器去跑它，要有人在它倒下的时候再开一份，要有一个网址和 HTTPS，要有人把客人分到几份上去。这些可以自己一样样接，也可以用一个打包好的服务，一次全开。一次全开很痛快，记得它也是好几样一起收钱，关的时候也要一样样看过。

火锅吃完，盒子扔掉，下次再开一盒新的。容器也是这么用的，别舍不得。

## 主题 · 用容器跑后端

### 开始前问

1. AWS 账户是自己练习用的吗，里面有没有要紧的东西？是免费方案还是付费方案，预算提醒在不在？
2. 用过 Docker 吗？镜像和容器分得清吗？
3. 选做的那一步会真的开服务，每小时约几美分，要不要做？现在有没有时间当场删？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账号：免费额度、预算提醒和 MFA”。
- **从哪步起可能收钱：** 第 3 步推上镜像起，ECR 就按存了多少收，每 GB 每月 0.10 美元。底下那层官方镜像压缩后约 63 MB，再加一个小文件，当天删估计不到 0.01 美元，推上去以后看一眼实际大小。第 1、2 步在 CloudShell 里做，不另外收费。
- **做到一半要走：** 照表删，建了几样删几样。做了第 4 步的，先删服务，它最贵；再删镜像和仓库，最后收回临时加的权限。
- **第二天查：** 账单里 ECR、ECS、Elastic Load Balancing 和 VPC 那几行还涨不涨；表上的服务和仓库，是不是真的没了。
- **第 4 步是选做，开服务起就贵得多。** 小容器每小时约 0.012 美元；负载均衡每小时 0.0225 美元，不满一小时也按一小时，请求另算一点；公网地址每个每小时 0.005 美元，我们估是三到七个：负载均衡在每个可用区占一个，任务自己占一个。合起来每小时约 0.05 到 0.07 美元，忘了删，一个月约 35 到 50 美元。这是估算，不是封顶。启动没等到结果，负载均衡也可能已在计费。仓库和日志剩下来还要算存储费。
- 上面都是 2026-12-27 查到的 `us-east-1` 标价，不含税。
- 价格会变，各地区也不一样。第 3、4 步之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。
- 免费方案能用哪些服务会变。用 Google、GitHub 登录的那种新账户，官方清单里有 ECS 和负载均衡；另一种账户用免费方案能不能开，没查到官方的说法。页面说要升级方案才能用，就不做第 4 步，不要为了练习去升级。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，就只做第 1、2 步，第 4 步看着讲，写明没有动手。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- **第 4 步会做出一个全世界都打得开的网址。** 公开的只有 `/health` 的一句话、`/seats` 的假座位，和一句“没有这个地址”。开之前，请他自己把这几样说一遍。
- 不要对方的密码、验证码、密钥。镜像里也不放密钥。贴结果前，请他把账户编号遮掉，镜像的地址里也有。

### 记下这次建的

**先起一个批号**：日期加三个随便的小写字母，例如 `1227kqx`。这次每样东西的名字里都带着它，后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 1 | 本地的镜像 | `practice-seats:批号` | 记两个标签和完整镜像 ID |
| 2 | 本地的容器，每开一次记一行 | `seats-批号` | `docker run` 打出来的那一串 |
| 3 | 内联权限；做第 4 步的还有一份 | `practice-container-批号`、`AmazonECS_FullAccess` | 没有编号，记名字 |
| 3 | 镜像仓库 | `practice-seats-批号` | 仓库的 ARN |
| 3 | 镜像 | `v1` | `sha256:` 开头，只记本次推送回执的摘要 |
| 4 | 两个角色 | `practice-express-task-批号`、`practice-express-infra-批号` | 角色的 ARN |
| 4 | 开服务之前就有的负载均衡 | 只记，**不删** | ARN，没有就写“没有” |
| 4 | 服务 | 和仓库同名 | 服务的 ARN |
| 4 | 服务用的负载均衡 | 自动起的名字 | ARN，从服务自己的记录里查 |
| 4 | 日志组 | `/aws/ecs/default/` 开头 | 名字写全 |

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
mkdir ~/aws-practice/container-$RUN &&
cd ~/aws-practice/container-$RUN
```

成功了，再整段贴这个后端，和租服务器那一个是同一份：

```bash
cat > server.js <<'EOF'
const http = require("node:http");

const port = Number(process.env.PORT ?? 3000);
const seats = { 周六上午: 3, 周日下午: 0 };

function reply(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

http
  .createServer((req, res) => {
    if (req.url === "/health") return reply(res, 200, { ok: true });
    if (req.url === "/seats") return reply(res, 200, seats);
    return reply(res, 404, { error: "没有这个地址" });
  })
  .listen(port, () => console.log(`在等请求，端口 ${port}`));
EOF
```

先运行 `docker version`。看得到 Server 那一段，就能往下做。说没有 `docker`，或者连不上，可能是这个地区的 CloudShell 还不带它，官方没有写明哪些地区有。自己电脑上装过 Docker 的，把文件夹建在电脑上做第 1、2 步；都没有，就看着讲，写明没有动手。

第 3 步之前，请对方在一个无痕窗口里登录管理员身份（用“开账号”第 4 步记下的那个管理员，不用 root；还没有的，先回去补那一步），给练习身份临时加权限。**加之前，先把练习身份 Permissions 里现有的几条抄进表。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停：可能是上次没收完，也可能别处在用，弄清再开始。

| 临时加的权限 | 为什么要 | 什么时候收回 |
|---|---|---|
| 内联权限 `practice-container-批号`，内容在下面，三处 `批号` 换成自己的 | 建镜像仓库、推镜像、删掉；第 4 步把两个角色交给 ECS、删日志；拦住开机器和建域名 | 清理那几样都确认删掉以后 |
| `AmazonECS_FullAccess`，**只有做第 4 步才加** | 建服务、看它、删掉。它很大，ECS 的事全放开了，账户里别的服务和负载均衡它也删得掉。上面那份只多拦了开机器和建域名几样，所以删的时候一定照编号来，做完马上收回 | 同上 |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ecr:GetAuthorizationToken",
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ecr:CreateRepository",
        "ecr:DeleteRepository",
        "ecr:BatchDeleteImage",
        "ecr:DescribeRepositories",
        "ecr:DescribeImages",
        "ecr:ListImages",
        "ecr:BatchGetImage",
        "ecr:BatchCheckLayerAvailability",
        "ecr:GetDownloadUrlForLayer",
        "ecr:InitiateLayerUpload",
        "ecr:UploadLayerPart",
        "ecr:CompleteLayerUpload",
        "ecr:PutImage"
      ],
      "Resource": "arn:aws:ecr:us-east-1:*:repository/practice-seats-批号"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::*:role/practice-express-*-批号",
      "Condition": {
        "StringEquals": {
          "iam:PassedToService": ["ecs.amazonaws.com", "ecs-tasks.amazonaws.com"]
        }
      }
    },
    {
      "Effect": "Allow",
      "Action": "logs:DeleteLogGroup",
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/ecs/default/practice-seats-批号-*"
    },
    {
      "Effect": "Deny",
      "Action": [
        "ec2:RunInstances",
        "ec2:RequestSpotFleet",
        "autoscaling:CreateAutoScalingGroup",
        "route53:CreateHostedZone"
      ],
      "Resource": "*"
    }
  ]
}
```

用 Google、GitHub 账号登录的那种新账户，不用加，就用自己的身份。地区用 AWS 给的那个，`us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）改了 `server.js`，不重新 build，新开的容器跑的是新代码还是旧代码？
2. （第 2 步）`-p 8080:3000`，浏览器该打开哪个端口？
3. （第 4 步）停掉 ECS 里的一个 task，就不收钱了吗？

### 学完能做到

- 写一份 Dockerfile，说得出每一行做什么。
- 在本地跑起来、看日志、停掉，知道端口是怎么接上的。
- 把镜像推到仓库，说得清它离上线还差什么。

### 不讲

几个容器一起开、把镜像做到最小、自动部署、Kubernetes。

### 依据

[AWS：在 CloudShell 里做镜像、推上去](https://docs.aws.amazon.com/cloudshell/latest/userguide/tutorial-docker-cli.html)、[AWS：ECR 从头做一遍](https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html)、[AWS：推镜像要的权限](https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-push-iam.html)、[Docker：写 Dockerfile](https://docs.docker.com/reference/dockerfile/)、[AWS：ECS Express Mode](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-overview.html)、[AWS：它会建出哪些东西](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-work.html)、[AWS：删掉它](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-delete-task.html)、价格：[ECR](https://aws.amazon.com/ecr/pricing/)、[Fargate](https://aws.amazon.com/fargate/pricing/)、[负载均衡](https://aws.amazon.com/elasticloadbalancing/pricing/)

安全复核（2026-12-28）：[本地镜像](https://docs.docker.com/reference/cli/docker/image/inspect/)、[ECR 删除](https://docs.aws.amazon.com/AmazonECR/latest/userguide/delete_image.html)、[服务查询](https://docs.aws.amazon.com/cli/latest/reference/ecs/describe-services.html)、[部署资源](https://docs.aws.amazon.com/cli/latest/reference/ecs/describe-service-revisions.html)、[服务清理](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-delete-task.html)、[负载均衡事件](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/cloudtrail-logs.html)。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写一份 Dockerfile，把后端做成镜像 | `docker images` 里有 `practice-seats` 和自己的批号；五行每行说得出做什么 |
| 2 | 用镜像开一个容器，看座位、看日志、停掉 | `curl` 看到座位；改了代码不重做镜像，说得出为什么没变 |
| 3 | 把镜像存进 ECR，再找出它离上线还差什么 | 仓库里看得到这个镜像；至少说出三样还差的 |
| 4 | 选做：用 Express Mode 跑一小会儿，手动停一份看它重开 | 网址看得到座位；停掉一个 task 会怎样，先猜过再试过；马上删 |
| 5 | 照表删干净，收回权限 | “清理”里每一样都查过，贴了结果 |

### 清理

第 5 步就是做这个，收尾前先确认都做完了。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从原回执和操作记录找回批号、编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。没做第 4 步的，跳过写着“第 4 步”的几条。

- **服务（第 4 步）：** 编号从表上贴：`aws ecs delete-express-gateway-service --service-arn 表上服务的ARN --region us-east-1 --monitor-resources`。等它一样一样删完，最后留下没删的，记下来。
- **负载均衡（第 4 步）：** 再查第 4 步的 ARN 清单。旧的、共享的都不动。新建的还在，或一直没拿到编号，记“待查，可能还在收费”，当天找管理员。只看监听规则数不够，别手动删。
- **日志（第 4 步）：** 先看服务删除结果。没记到名字就查资源记录。用 `aws logs describe-log-groups --log-group-name-prefix 表上的名字 --region us-east-1` 对全名。已没有就跳过。还在、能证明这次新建且没人合用，才用 `aws logs delete-log-group --log-group-name 表上的名字 --region us-east-1`。
- **镜像和仓库：** 核实本次仓库的 ARN、创建时间，再看 `aws ecr list-images --repository-name 表上的仓库 --region us-east-1`。空仓库直接跳到最后。只有 `v1` 且摘要对上推送回执，才运行 `aws ecr batch-delete-image --repository-name 表上的仓库 --image-ids imageTag=v1 --region us-east-1`。核对 failures 为空，再列一次。有其他标签或无标签的摘要就停，请管理员查来源。确认空了才 `aws ecr delete-repository --repository-name 表上的仓库 --region us-east-1`，别加 `--force`。
- **CloudShell 里的：** `docker ps -a --no-trunc`，编号和表上一样的，`docker stop 那一串`，再 `docker rm 那一串`。再用 `docker image inspect 标签 --format '{{.Id}}'` 逐个核表里的标签。完整 ID 一样才 `docker rmi 那个标签`，不按 ID 删。
- **换个地方再查一遍：** 在管理员窗口搜 AWS Global View，看所有地区的 ECS services、ECS tasks 和 Network interfaces，没有这次的；再到 EC2 → Load Balancers 看 `us-east-1`；到 ECR 看表上那个仓库没有了。不认识的记下来，不删。Global View 在 Firefox 的隐私窗口里打不开，换 Chrome、Edge 或 Safari。
- **角色（第 4 步）：** 管理员窗口的 IAM → Roles，对上 ARN，删掉这次的两个。一定等服务和关联资源清理完、待查项结清再删，不然它没有权限收拾负载均衡。
- **收回权限：** 以上都确认了，从练习身份上移除 `AmazonECS_FullAccess`（这次新增才收），删掉内联权限 `practice-container-批号`。剩下的几条，要和开头抄的一样。
- **确认真的收回了：** 等几秒，在 CloudShell 里运行 `aws ecr describe-repositories --repository-names 表上的仓库 --region us-east-1`，应该是没有权限（`AccessDeniedException`）。要是说仓库不存在，就是权限还在。做过第 4 步的，再运行 `aws ecs list-clusters --region us-east-1`，也应该是没有权限。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 ECR、ECS、Elastic Load Balancing 和 VPC 那几行。删没删，以列表里看到的为准。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：同一份代码，换一台机器就跑不起来，多半是周围的东西不一样。镜像把周围的东西也装进去。
- 必讲：Dockerfile 是一张装箱单，从上到下照着做。镜像是装好的盒子，做好就不变。
- 只说要求：在这次的文件夹里写一个 `Dockerfile`，要做到：从装好 Node 24 的小镜像开始，用 `public.ecr.aws/docker/library/node:24-alpine`；工作文件夹是 `/app`；放进 `server.js`；不用管理员身份跑；启动命令是 `node server.js`。再做成镜像，名字 `practice-seats:批号`，冒号后面是标签，先用 `docker image ls --no-trunc` 查两个标签（包括第 3 步带仓库地址的）。撞名就换批再查，构建和打标签前各复查一次。
- 提示：① 五行分别用到 `FROM`、`WORKDIR`、`COPY`、`USER`、`CMD`。 ② 这个镜像里已经有一个叫 `node` 的普通用户。 ③ 命令是 `BUILDX_NO_DEFAULT_ATTESTATIONS=1 docker build -t "practice-seats:$RUN" .`，最后那个点是“就用这个文件夹”。最前面那一截让它只做镜像本身，不附带制作说明；不写的话，新版的 Docker 推上去可能多出几行没有标签的东西，清理时对不上表。成功就用 `docker image inspect "practice-seats:$RUN" --format '{{.Id}}'` 记完整编号。
- 过关前问：`COPY . .` 更省事，为什么这里只放一个文件？
- 参考答案：`FROM public.ecr.aws/docker/library/node:24-alpine`、`WORKDIR /app`、`COPY server.js .`、`USER node`、`CMD ["node", "server.js"]`。整个文件夹都放进去，`.env`、日志、没用的东西也会一起进去，推上仓库就收不回来。

**第 2 步**
- 先讲：盒子做好了，打开一份看看。
- 必讲：容器有自己的一套端口。`-p 8080:3000` 是把外面的 8080 接到里面的 3000，左边是外，右边是里。前面再写 `127.0.0.1:`，就只有这台机器自己连得上；不写，默认谁都能连。
- 只说要求：用 `docker run` 在后台开一个容器，名字 `seats-批号`，外面用 8080，只给本机用；打出来的编号填进表；用 `curl` 看 `/seats`；看日志；再把 `server.js` 里的 3 改成 9，不重做镜像，重开一个，看是几。
- 提示：① `docker run -d --init --name "seats-$RUN" -p 127.0.0.1:8080:3000 "practice-seats:$RUN"`，`-d` 是放到后台，`--init` 让它听得懂停止的信号。 ② 日志用 `docker logs 编号`，没起来也先看它。 ③ 重开之前，对上表里的编号，`docker stop 编号`，再 `docker rm 编号`。新开的那个编号不一样，另记一行。说名字或端口被占了，先 `docker ps -a` 看是谁，不是表上的不动。
- 过关前问：重开以后为什么还是 3？怎么才变成 9？
- 参考答案：镜像是做的时候复制的，后来改文件不影响它。要重新 build，再用新镜像开一个。线上也是这样：换版本就是换镜像，不是进去改文件。

**第 3 步**
- 先讲：镜像现在只在这个 CloudShell 里。别的机器要用，得放到大家拿得到的地方。
- 建之前请他说一次按什么收费、怎么删，他同意才建。
- 命令他没见过，直接给，一条一条跑，说清每条做什么：
  - `ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
  - `REGISTRY="$ACCOUNT.dkr.ecr.us-east-1.amazonaws.com"`
  - `REPO="practice-seats-$RUN"`，再 `echo "$REPO"`，看批号在不在里面
  - `aws ecr describe-repositories --repository-names "$REPO" --region us-east-1`，说 `RepositoryNotFoundException` 才是没有，才往下；别的报错都停
  - `aws ecr create-repository --repository-name "$REPO" --region us-east-1 --query repository.repositoryArn --output text`。没拿到 ARN 就停在这里，先看下面的说明。
  - `aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin "$REGISTRY"`
  - 复核本地镜像 ID、目标标签仍空、云端本批仓库为空，才 `docker tag "practice-seats:$RUN" "$REGISTRY/$REPO:v1"`。核对两个标签的完整 ID 一样，填表。
  - `docker push "$REGISTRY/$REPO:v1"`。抄下末尾的 digest。没拿到就停，不补推。
  - `aws ecr list-images --repository-name "$REPO" --region us-east-1`
- 必讲：建仓库返回 ARN，马上填表。已存在就停，换批重查。断线先核创建记录里的身份、地区、时间和仓库 ARN，不能光凭名字接着推。最后查到的 `v1` 要和推送摘要一样。列表只能帮忙核对，别把整张抄成自己的。
- 必讲：最后那个 `v1` 是标签（tag），用来分清是哪一版。
- 提示：① 登录的密码过半天就失效，不用记，也不要贴出来。 ② 说没有权限，看权限里的批号和仓库名是不是同一个。 ③ 用 `aws ecr describe-images --repository-name "$REPO" --region us-east-1` 看推上去没有、有多大。
- 过关前问：镜像在仓库里了，别人打得开你的网站吗？还差什么？
- 参考答案：打不开。还差：有机器去跑它；一个网址和 HTTPS，通常是负载均衡；坏了有人重开；日志；密钥怎么给它。标签都写 `latest`，出了事就分不清线上是哪一版，也不好退回去。

**第 4 步，选做**
- 不做的，照参考答案讲一遍，写明没有动手，直接去第 5 步。
- 先讲：Express Mode 是 ECS 里省事的一种：你给镜像，它把集群、负载均衡、网址、日志都搭好。省事，也就是一下子开了好几样收钱的。
- 开之前请他说一遍按什么收费、怎么删，还有“我知道这个网址是公开的”，他同意才开。同时当场查一次价格。
- 管理员窗口里先建两个角色，都在 IAM → Roles → Create role，先搜这次的名字，没有再建，建好把 ARN 填进表：`practice-express-task-批号`，给 Elastic Container Service Task 用，权限 `AmazonECSTaskExecutionRolePolicy`；`practice-express-infra-批号`，给 ECS 用，权限 `AmazonECSInfrastructureRoleforExpressGatewayServices`。再给练习身份加 `AmazonECS_FullAccess`。
- 第二个角色在页面上选不到的，选 Custom trust policy，把 `Principal` 写成 `{"Service": "ecs.amazonaws.com"}`，`Action` 写 `sts:AssumeRole`。
- 运行之前先 `echo "$RUN" "$ACCOUNT" "$REGISTRY" "$REPO"`。CloudShell 放一会儿会断开，变量就空了；空的就把第 3 步前两条再跑一次，`RUN` 和 `REPO` 从表上贴回来。
- 再记下现在就有的负载均衡：`aws elbv2 describe-load-balancers --region us-east-1 --query "LoadBalancers[].LoadBalancerArn"`。这些不是这次的，清理时不动。
- 先查同名服务，保留完整结果：`aws ecs describe-services --cluster default --services "$REPO" --region us-east-1`。只有这次查询的服务明确报 `MISSING` 且 services 为空，或明确报 `ClusterNotFoundException`，才能首次创建。别漏看 `failures`。提交过就不能用这条判断重试。
- 命令直接给，整段运行：

```text
SERVICE=$(aws ecs create-express-gateway-service \
  --service-name "$REPO" \
  --execution-role-arn "arn:aws:iam::$ACCOUNT:role/practice-express-task-$RUN" \
  --infrastructure-role-arn "arn:aws:iam::$ACCOUNT:role/practice-express-infra-$RUN" \
  --primary-container "image=$REGISTRY/$REPO:v1,containerPort=3000" \
  --health-check-path /health \
  --cpu 256 --memory 512 \
  --scaling-target "minTaskCount=1,maxTaskCount=1" \
  --region us-east-1 \
  --query service.serviceArn --output text)
```

- `echo "$SERVICE"`，拿到 ARN 先填表。空值、`None`、断线，一律先停。重连先恢复前面的变量，再查同名服务，对照创建事件核对身份、账户、地区、集群和时间。确认是这批才 `SERVICE='核实的完整ARN'`，再 `echo "$SERVICE"` 对表。查不到也不重建，按待查跟进费用。
- 先查资源，再等健康。网址和日志组的名字这样看：`aws ecs describe-express-gateway-service --service-arn "$SERVICE" --region us-east-1 --query "service.activeConfigurations[].[ingressPaths[].endpoint, primaryContainer.awsLogsConfiguration.logGroup, serviceRevisionArn]"`。没有日志组名字的，到 ECS 控制台这个服务的日志那一页找。名字填进表。
- 上一条最后那串 `serviceRevisionArn`，拿来查它用的是哪个负载均衡：`aws ecs describe-service-revisions --service-revision-arns 那一串 --region us-east-1 --query "serviceRevisions[].ecsManagedResources.ingressPaths[].loadBalancer.[arn,status]"`。不等它健康，查到就填进表；还是空的，过一分钟再查。开服务以前就有的那个，注明“原来就有”。
- 记完再看进度：`aws ecs monitor-express-gateway-service --service-arn "$SERVICE" --region us-east-1`。没有 revision 就先看资源进度和清理时的保留清单。请管理员在同区 CloudTrail 查 `CreateLoadBalancer`，拿返回的负载均衡 ARN 对照原清单、本批基础设施角色的会话签发者、账户和创建时间。复用旧资源可能没有新事件。即使知道谁建的，也不能断言现在没人合用。
- 提示：① 说不能使用角色，先查创建结果和角色是否已生效，不重发创建命令，新角色要过一会儿才生效。 ② 说没有默认 VPC，就停在这里，照参考答案讲完。 ③ 一直不健康，先看日志，再对端口和 `/health`。
- 网址打得开以后，请他先猜，再到 ECS 控制台停掉那个 task，看几分钟内会怎样。
- 看完马上做“清理”，不等到最后。
- 过关前问：`--health-check-path /health` 是谁在用？这个地址要是一直报错，会怎样？
- 参考答案：负载均衡隔一会儿就去敲一次，不回 200，就当它坏了，不给它分请求，ECS 会换一份新的。停掉 task，服务发现少了一份，又开一份。所以想停，要删的是服务，不是 task。

**第 5 步**
- 先讲：先关店，再清仓库，最后收钥匙。
- 只说要求：照“清理”一样一样做，每样说出去哪里看、看到什么。
- 提示：① 命令里的编号都从表上贴，不靠变量。 ② 删服务要几分钟，别关页面。 ③ 角色和权限最后收。
- 过关前问：为什么基础设施那个角色要等服务删完再删？
- 参考答案：ECS 是用那个角色去拆负载均衡的。先删了角色，它拆不动，负载均衡就留在那里一直收钱。没做第 4 步的，这题当一道想象题。

### 跳过小题的答案（只给 AI 看）

1. 旧代码。镜像是 build 那一刻复制的。
2. 8080，左边是外面的。
3. 还收。服务要一直保持一份，少了就补，负载均衡也一直开着。要停得删服务。

### 常见错误（只给 AI 看）

- `docker build` 忘了最后那个点。
- 容器一开就停，不看日志就重做镜像。先 `docker logs`。
- 把密钥写进 Dockerfile，或者跟着文件夹一起放了进去。
- 停了 task 就以为删掉了，服务还在，钱也还在走。

### 讲清楚

1. 容器和一台虚拟的服务器，差在哪？
2. 英文试一句：How do you deploy a new version with containers?

答案要点（只给 AI 看）：

1. 虚拟的服务器有自己的一整套系统；容器共用下面那台机器的系统内核，只带程序和它要的东西，所以更小、开得更快。
2. I build a new image with a new tag, push it to the registry, and tell the service to use it. It starts new containers, checks their health, then stops the old ones.

### 下一个主题

RDS：托管的 Postgres。
