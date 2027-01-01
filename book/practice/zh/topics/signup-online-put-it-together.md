---
name: 合起来做：放到网上，一个下午
line: 手机连着家里的网打得开，换成流量就打不开。这次就要这样。
need: 有第 2 版做完的接口和页面，会写 Dockerfile 和 compose.yaml；花钱的那几步，还要做过“EC2：租一台服务器”
time: 约 75 分钟；租机器的那几步再加 60 分钟
out: 一句命令开得起来的整个报名网站，在自己电脑上跑过，也可以在租来的机器上放一个下午
where: signup-api
paid: aws
checked: 2026-12-31
---
## 讲解

五楼的邻居说，周六晚上在院子里放场电影，椅子自带。

投影仪在他家客厅用了三年，没出过毛病。搬下楼，头一件事是找插座。第二件，墙是黄的，放出来的月亮也是黄的。第三件最慢，他对着一个歪掉的画面蹲了半天，才想起在家的时候，机器底下一直垫着两本旧字典。

字典还在五楼。

### 在家，是谁垫在底下

你的报名网站在自己电脑上好好的。它底下也垫着东西，平时没有人会特意去看：

| 在家里靠的是 | 搬出去换成 |
|---|---|
| Vite 开着，现做现送页面，还替页面传话 | 先把页面打包成几个文件，让 Express 顺手送 |
| 电脑上装着 Node.js 和几个包 | 装进镜像里 |
| Postgres 一直开着，地址早在终端里设过 | 旁边再开一个容器，地址写进 `compose.yaml` |
| 密码是你自己敲的 | 不搬，到了那边现编一个 |

上一版说过，门口的传话人只在开发时上班，以后得另外请人。其实不用请。页面打包好，就是一个 `index.html`，加上几个样式和脚本，谁都能送。接口本来就开着门，让它一起送，页面和 `/api` 便是同一家，浏览器不再挑剔，也就没有话要传了。

送的时候要圈好是哪一格。圈了整个文件夹，等于谁来要什么都给，建表的那份文件里可还写着名字。

### 院门、屋门和抽屉

放电影那晚，院门上贴了张条：本院的，进来看电影。谁借了几把椅子，记在一个本子上，本子在厨房的抽屉里。

把下面这段存成 `yard.mjs`，用 `node yard.mjs` 跑一下：

```js
const gate = { 看电影: ['本院的'] };

function visit(from, want) {
  if (from === '放映的人') return '在屋里，拉开抽屉就是';
  if (!gate[want]) return '院门口没有这一项';
  if (!gate[want].includes(from)) return '敲了半天，没人应';
  return '进来坐';
}

for (const [from, want] of [
  ['本院的', '看电影'],
  ['马路对面的', '看电影'],
  ['本院的', '翻本子'],
  ['放映的人', '翻本子'],
]) {
  console.log(from + '，' + want + '：' + visit(from, want));
}
```

打印出来：

```text
本院的，看电影：进来坐
马路对面的，看电影：敲了半天，没人应
本院的，翻本子：院门口没有这一项
放映的人，翻本子：在屋里，拉开抽屉就是
```

院门是安全组，认的是你从哪里来。屋门是端口，只给网站开了一个。抽屉是数据库，它压根没有朝外的门，只有同一间屋里的程序拉得开。

第二行和第三行，都没进去，被挡在两个不同的地方。真出了问题，要先分清是哪一处。

### 带方子去，别带做好的

镜像是认芯片的。用苹果芯片的 Mac 做出来的那一份，默认给 `arm64` 用，租来的 `t3.micro` 是 `x86_64`，抬过去开不了。所以搬的是那张 Dockerfile，到了那边照着再做一次。

页面倒可以先打包好带过去。它只是给浏览器看的文字，不挑芯片。那台机器只有 1 GB 内存，少让它干一件重活，就少一次站在半路发愁。

2026 年 12 月 30 日，在自己电脑上把内存限到 1 GB，做过一次这个镜像，做得成，最费力的装包那一步，用了不到 120 MB。真的 `t3.micro` 上没有试过。

### 只放一场

这一场没有证书，地址是 `http` 开头，名字在路上像写在明信片上，经手的人都看得见。也没有登录，进得来的人都能报。猜一个名字再报一次，它会照实说“已经报过”，等于告诉人家谁在名单上。所以只写编的名字，院门只对自己家开，散场就拆。自己家，说的是家里那条网：一家人共用一个地址，连着 Wi-Fi 的都进得来。

真要天天开门，得有域名和证书，有登录，拦得住一口气报一千次的人，名单每天有备份，夜里停了，有人知道。这几样，一个下午置办不齐。

那天电影放完快十一点。椅子数过，一把没少，插线板也收了。邻居抱着投影仪上了五楼，放回桌上，画面是歪的。

字典在楼下。

## 主题 · 合起来做：放到网上，一个下午

### 开始前问

1. 第 2 版的接口和页面都做完了吗？两样都开着，换个浏览器还看得到同样的位子吗？
2. 电脑是 Mac 还是 Windows？`docker version` 看得到 `Client` 和 `Server` 两段吗？
3. 只做前三步，在自己电脑上，不花钱；后三步要用自己的 AWS 账户租一台机器，当天删。这次做到哪里？

### 先说钱

前三步不花钱。对方要做第 4 步的，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 4 步。

- 用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。只在专门练习、没有要紧东西的账户里做；公司的，或者和别人一起用的，只看着讲。没有账户、没设过预算提醒的，先去做“开账户：免费额度、预算提醒和 MFA”。没租过机器的，先去做“EC2：租一台服务器”。
- **从哪步起可能收钱：** 第 4 步开机器起，到机器和硬盘都删掉为止。三样按时间收：机器、它的公网 IPv4 地址、它的硬盘。2026-12-30 查到的标价，`us-east-1` 的一台 `t3.micro`（Linux，按需）加 8 GB 的 gp3 硬盘，合起来每小时约 0.016 美元，不含税。开三个小时约 0.05 美元；忘了删，一个月约 12 美元。这是按机器不忙算的：流量没有算，长时间忙起来，T3 还会另收一笔 CPU 积分的钱，也没有算。
- **做到一半要走：** 照表删，建了几样删几样：机器先删，只建了安全组的，删安全组就行。删完再收回这次加的权限。机器删了，那边的名单也没了，这次本来就都是编的。
- **第二天查：** 账单里 EC2 和 VPC 那两行还涨不涨；表上那台机器和那块硬盘，是不是真的没了。
- 价格会变，各地区也不一样。开机器之前，请 AI 当场查依据里的官方价格页，不凭记忆报。
- 免费方案先扣额度，用完账户会关；付费方案用完额度，就真的扣钱。页面说要升级方案才能用的，先停，把这一点讲清楚，升不升级由对方决定。
- **练完当天就删。** 没删产生的费用，也是对方自己承担。
- 对方不想花钱，就做完前三步，后面看着讲，写明没有动手。整个网站已经在他电脑上开得起来了。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 不要对方的密码、验证码、密钥。贴结果前，请他把账户编号、自己家的 IP 和机器的公网 IP 遮掉。
- 名字都用编的。这个网站没有加密，也没有登录，不给外人用。

### 记下这次建的

第 4 步之前再填。**先起一个批号**：日期加三个随便的小写字母，例如 `1230kqx`。后面写 `批号` 的地方，都换成自己的。请对方在笔记里抄这张表，最上面写好批号、账户编号、地区，和练习身份原来就有的权限。

| 第几步 | 是什么 | 名字 | 编号 |
|---|---|---|---|
| 4 | GitHub 上的公开仓库 | `signup-online` | 它的网址 |
| 4 | 两份权限 | `AmazonEC2FullAccess`、`practice-ec2-批号` | 没有编号，记名字 |
| 4 | 安全组 | `practice-web-批号` | `sg-` 开头 |
| 4 | 机器 | `practice-web-批号` | `i-` 开头 |
| 4 | 机器带的硬盘 | 多半没有名字 | `vol-` 开头 |

- **建之前，先按全名查。** 查不通就停，先查明原因。撞名了，先按旧表收尾，另起一张表，换批号从第一样重新查。再撞再换，临时权限也跟着换。
- **一建成就填一行。** 下手前记时间和全名，拿到编号马上补上。断线、该有编号却没拿到，都记“待查”。请管理员核对账户、地区、创建人和操作记录。仅凭同名或列表暂时为空，不能认领、重建或删除。
- **清理只认表上的编号。** 先分清原有、这次建的和待查的。只动这次建的，没做的跳过。待查的当天找管理员核实，别忘了它可能还在计费。
- **权限只收这次加的。** 按账户、实际用户名和 UserId 核对原权限，只撤这次新增且没被改过的。
- 账户编号和 ARN 自己留着，贴给 AI 前，把里面的 12 位编号遮掉。

### 起始代码

接着用第 2 版做完的两个文件夹：接口在 `signup-api`，页面在 `react-signup`，两个放在同一层。没有的，先去做“合起来做：报名接口”和“合起来做：换个浏览器，名单还在”。新的文件都放进 `signup-api`。

先敲 `docker version`，看到 `Client` 和 `Server` 两段，就能用。只有上面一段，是 Docker Desktop 没打开。这次会下载 Postgres 和 Node.js 的两个镜像，压缩后合起来约 200 MB，还有几个包。用 Windows 的，在 Git Bash 里敲。

在 `signup-api` 里看有没有撞名的。这几句只看，不改：

```bash
ls -d page Dockerfile compose.yaml .dockerignore .gitignore .env 2>/dev/null
docker compose ls -a --filter name=signup-online
docker volume ls --filter name=signup-online
env | cut -d= -f1 | grep -E '^(DESK_PASSWORD|SHOW_ON|COMPOSE_)'
docker info --format '{{.ID}}'
```

没有报错，前四句都是空的，才往下做。文件已经有了，先看是不是要留的；Docker 里已经有叫 `signup-online` 的，就把下面的都换个名字，不接着用，更不删；第四句打出了名字，用 `unset` 去掉，它们会盖过 `.env`。第五句是这个 Docker 的编号，记进笔记。每开一个新终端，第四句和第五句都再敲一遍：没有名字，编号也一样，后面的 `docker compose` 说的才是这一套。

**两个旧文件，各改一点。** `desk.sql` 最前面加一行。以前那一格是自己手建的，新的数据库里还没有：

```sql
CREATE SCHEMA IF NOT EXISTS lesson_desk;
```

`desk.ts` 最后几行换成这样。听哪个地址，让外面说了算，不说就还是只听自己：

```ts
const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 3000);
app.listen(port, host, (error) => {
  if (error) throw error;
  console.log('开了，在听 ' + host + ' 的 ' + port);
});
```

**再加四个小文件。** `.dockerignore`，三行：`.env`、`.git`、`node_modules`。`.gitignore`，两行：`.env`、`node_modules`，已经有的，缺哪行补哪行。

`.env`，密码让电脑编，谁也不用看，更不用发给 AI。已经有 `.env` 的先停，别盖掉：

```bash
PW=$(openssl rand -hex 16) && [ ! -e .env ] && printf 'DESK_PASSWORD=%s\n' "$PW" > .env && echo 写好了; unset PW
```

没有看到“写好了”，就是密码没编出来，或者已经有 `.env`，旧的没有动。先看是哪一样，再往下。

`compose.yaml`，它缺了四样，是故意的：应用该听哪个地址、到哪里找数据库、等数据库能用了再开、名单放在哪里才留得住。

```yaml
name: signup-online

services:
  app:
    build: .
    image: signup-online
    init: true
    ports:
      - "${SHOW_ON:-127.0.0.1}:3000:3000"
    environment:
      NODE_ENV: production
      PGHOST: localhost
      PGUSER: postgres
      PGDATABASE: signup
      PGPASSWORD: ${DESK_PASSWORD:?write it in .env first}

  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: signup
      POSTGRES_PASSWORD: ${DESK_PASSWORD:?write it in .env first}
    volumes:
      - ./desk.sql:/docker-entrypoint-initdb.d/desk.sql:ro
```

`init: true` 是请一位管事的站在门口，叫它停，它马上停。`SHOW_ON` 没写，就只有这台电脑自己打得开。`NODE_ENV: production` 是出错时，别把里面的文件路径写给外人看。Dockerfile 请对方自己写，写过的。

**第 4 步才用的权限。** 练习身份要临时加两份。请对方在一个无痕窗口里登录管理员身份来加，不用 root。**加之前，先把练习身份 Permissions 里现有的几条抄进表，附加的（Directly）和内联的（Inline）都抄。** 正常只有 `AWSCloudShellFullAccess`，做过 Bedrock 那组的有 `AmazonBedrockFullAccess`，还可能有 `IAMUserChangePassword`。多出别的，先停：可能是上次没收完，也可能别处在用，弄清再开始。

- `AmazonEC2FullAccess`：开机器、设安全组、查看、删除。它管的是账户里所有的 EC2，不只这一台，所以改和删以前，都要对名字和编号。
- 内联权限 `practice-ec2-批号`，内容在下面，里面的 `批号` 也换掉。三条：只能从网页连上名字叫 `practice-web-批号` 的那台；机器只许开 `t3.micro`；上面那份带来的几样服务，只许在 `us-east-1` 用。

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

照实跟他说：这不是账单上限。开几台、硬盘多大、在这个地区里动别的机器，它都不管，还是要靠那张表和当天删。这份内容照官方文档写的，没有在真的 AWS 上试过；哪一步说没有权限，先停，对一对地区和机器的名字，别为了过去就把限制删掉。

用 Google、GitHub 账号登录的那种新账户，不用加这两份，就用自己的身份，也就没有这几道保险，选机器和地区时多看一眼。地区用 AWS 给的那个，这一篇里的 `us-east-1` 都换掉。

### 跳过小题

1. （第 1 步）页面打包以后，Vite 不开了，`/api` 是谁在答？
2. （第 2 步）数据库没有写 `ports`，应用为什么还找得到它？
3. （第 3 步）密码为什么不能写进 Dockerfile？
4. （第 5 步）手机用流量打不开，怎么知道是安全组拦的，不是程序坏了？

### 学完能做到

- 把页面、接口和数据库装成一份，一句命令全开起来，关掉再开，名单还在。
- 说得出哪些东西要带走，哪些不能带，各是为什么。
- 只对自己家的网络开放，试得出谁被挡在哪一道门外。
- 当天删干净，拿得出证据；说得出离真的开门营业还差几样。

### 不讲

域名和 HTTPS、登录、每次推送自动上线、开几份应用、名单的备份、在线上接真的模型。

### 依据

本机这半：[Vite：打包](https://vite.dev/guide/build)、[Express：送文件](https://expressjs.com/en/starter/static-files.html)、[Express：出错时给外面看什么](https://expressjs.com/en/guide/error-handling/)、[Docker：Compose 的服务怎么写](https://docs.docker.com/reference/compose-file/services/)、[Docker：端口开给谁](https://docs.docker.com/engine/network/port-publishing/)、[Docker：postgres 镜像](https://hub.docker.com/_/postgres)、[Docker：芯片不一样怎么办](https://docs.docker.com/build/building/multi-platform/)、[Vite：`VITE_` 开头的值会进页面](https://vite.dev/guide/env-and-mode)、[GitHub：改成公开](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility)

机器那半：[AWS：开一台机器](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-launch-instance-wizard.html)、[AWS：从网页连上机器](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-connect-tutorial.html)、[AWS：连机器的权限能按标签限](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonec2instanceconnect.html)、[AWS：只许在一个地区](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_aws_deny-requested-region.html)、[AWS：公网 IP 那一格](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-launch-parameters.html)、[AWS：安全组的规则](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/changing-security-group.html)、[AWS：这台系统有哪些软件](https://docs.aws.amazon.com/linux/al2023/release-notes/all-packages-AL2023.12.html)、[Docker：在 Linux 上装 Compose](https://docs.docker.com/compose/install/linux/)、[Amazon Linux：Compose 说 buildx 太旧](https://github.com/amazonlinux/amazon-linux-2023/issues/1032)、[AWS：终止机器](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/terminating-instances.html)、[AWS：刚终止的机器还看得见](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html)、[AWS：删安全组](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/deleting-security-group.html)、[AWS：一次看所有地区](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/global-view.html)、价格：[EC2](https://aws.amazon.com/ec2/pricing/on-demand/)、[T3 忙起来的积分](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/burstable-performance-instances-unlimited-mode-concepts.html)、[公网 IPv4](https://aws.amazon.com/vpc/pricing/)、[硬盘](https://aws.amazon.com/ebs/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把页面打包进 `signup-api/page`，让 Express 送它；Vite 关掉，只开 `node desk.ts` | `http://127.0.0.1:3000` 看得到报名页，也报得上名；`/desk.sql` 是 404 |
| 2 | 写 Dockerfile，补齐 `compose.yaml` 缺的几样，一句命令把应用和数据库都开起来 | `docker compose ps` 里两个都开着，数据库写着 `healthy`；页面报得上一个名 |
| 3 | 关掉再开，看名单；再查三样：数据库从外面敲不敲得开、程序用谁的身份跑、镜像里有没有密码 | 报过的名还在；三样都贴了结果；写出一张“要带的、不能带的” |
| 4 | （要花钱，可以不做）只把要带的推上 GitHub；建安全组，开一台 `t3.micro` | 仓库里只有名单上的文件；安全组只有两条进来的规则，来源都不是 `0.0.0.0/0`；机器显示 Running |
| 5 | 在机器上做镜像，开起来；电脑、连着家里网的手机、用流量的手机，各打开一次 | 手机上报一个名，电脑刷新，位子跟着少；用流量打不开，说得出是谁拦的 |
| 6 | 终止机器，删干净，收回权限；写下要真的开门，还差哪几样、先补哪样 | “清理”里每一样都查过，贴了结果；至少写了三样，每样一句为什么 |

### 清理

第 6 步就是做这个。请对方一样一样确认，做完贴结果。只删“记下这次建的”那张表上的；表丢了，从操作记录找回编号，不能只凭列表认领；找不回、对不上的，写“待查”，今天不删。机器到安全组这四样用练习身份做，地区是 `us-east-1`。

- **机器：** 对上 `i-` 开头的编号，再选中它，Instance state → Terminate (delete)。状态变成 Terminated，这一样就算完。那一行还会留一阵子，官方说通常不到一个钟头，不用等它消失。写着 Stopped 不算，硬盘还在收钱。
- **硬盘：** 左边 Volumes，表上那个 `vol-` 编号不见了才算。它还在，就是没跟着删，对上编号再删。别的硬盘不是这次的，大小一样也不动。
- **快照和固定 IP：** Snapshots（只看自己的）和 Elastic IPs，这次都没有建过，看一眼就好。里面有东西，也不是这次的，记下来，不删。
- **安全组：** 机器终止后等一两分钟，对上 `sg-` 编号再删。名字叫 `default` 的不用删，也删不掉。
- **换个地方再查一遍：** 在管理员窗口搜 AWS Global View，看所有地区的 Instances 和 Volumes。表上那台写着 Terminated，或者已经不在了；那块硬盘不在了，就算完。不认识的记下来，不删。它在 Firefox 的隐私窗口里打不开，换 Chrome、Edge 或 Safari。
- **收回权限：** 以上都确认了，在管理员窗口里，从练习身份上移除 `AmazonEC2FullAccess`，删掉内联权限 `practice-ec2-批号`。
- **确认真的收回了：** 等几秒，用练习身份打开 CloudShell，运行 `aws ec2 describe-instances --region us-east-1`，应该是没有权限（`UnauthorizedOperation`）。这只证明看不了机器。再回到管理员窗口，刷新练习身份的 Permissions，附加的和内联的一条条念，跟开头抄的一样，才算收完。然后退出管理员身份。
- **账单：** 数据会晚到，隔天看一次，过两三天再看一次，都用管理员身份。免费方案看额度还掉不掉，付费方案看 EC2 和 VPC 那两行。预算提醒留着。
- **那张表留着：** 每一行后面写上删掉的时间，或者“待查”，不要扔。下一个主题查账单，要拿它来对。
- **用 Google、GitHub 账号登录的新账户：** 没加过权限，收回和确认收回那两条跳过；别的都用自己的身份做，账单和额度在 AWS Settings 的 Billing 里。
- **GitHub 上的仓库：** 不收钱，里面只有代码和编的名字，留着，或者改回私有，随他。
- **自己电脑上的：** 在 `signup-api` 里敲 `docker compose -f compose.yaml -p signup-online down` 就够，名单留着，下次再开。真不要了，先看一眼会删掉什么：

  ```bash
  docker info --format '{{.ID}}'
  docker compose ls -a --filter name=signup-online
  docker compose --dry-run -f compose.yaml -p signup-online down -v
  ```

  编号和开头记的一样；列出了路径的，是自己这个文件夹；第三句列的全是 `signup-online` 开头的。三样都对，才把第三句的 `--dry-run` 去掉再敲一次，名单会一起没。带着它的时候写着 `Removed`，其实什么也没动。有一样不对，或者报了错，就停。镜像另外用 `docker image rm signup-online` 删。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先问他：现在开发时，浏览器跟谁打交道？Vite 不在了，页面和 `/api` 该由谁来答？
- 照第 2 版那样把数据库接进来，`source ../signup-db/pg.sh`，走 Docker 那条路的把 `PG` 开头的几个变量也设一遍。
- 打包在 `react-signup` 里敲：`npm run build -- --outDir ../signup-api/page --emptyOutDir`。`--emptyOutDir` 会先清空 `signup-api/page`，所以开头要看那里有没有别的东西。
- 必讲：`desk.ts` 里加一行 `app.use(express.static('page'))`，只送 `page` 这一格。写成 `'.'`，建表的 `desk.sql` 谁都要得到，里面有名字。
- 提示：① 先把 Vite 停掉，不然分不清是谁送的。 ② 打包前看 `src/main.jsx`，引的是 `./SignupPage.tsx`。 ③ 顺手把 `react-signup/index.html` 的 `<title>` 改成“课程报名”，再打包一次。
- 改了页面，以后都要重新打包一次，这边才看得到。
- 过关前问：上一版页面在 5173、接口在 3000，浏览器说是两家。现在呢？
- 参考答案：都从 3000 来，是同一家，所以不用谁传话。

**第 2 步**
- 先停掉 `node desk.ts`，3000 要让出来。
- 先请他自己写 Dockerfile：从哪个镜像开始、先抄哪两个文件、装包、再抄什么、用谁的身份、怎么开。对照“做完的样子”。
- `COPY` 写明是哪几个文件，不写 `COPY . .`，这个文件夹里还有别的主题的东西。只做过第 2 版的，代码就 `desk.ts` 一个。做过“问得到还剩几个位子”的，再抄 `ask.ts`、`model.ts`、`fake-model.ts`；做过“规矩也问得到”的，还有 `handbook.ts` 和 `handbook.md`。名字改过的，从 `desk.ts` 开头的 `./` 一个个找，找到的那个里面又引了谁，也算。
- 再补 `compose.yaml` 的四样。**第一次开之前，先补数据卷，** 不然每收一次，就在电脑里留下一个没名字的。两处：`db` 的 `volumes` 里多一行 `- db-data:/var/lib/postgresql`；文件最下面、最左边写 `volumes:`，再缩进写 `db-data:`。
- 另外三样一样一样来，每补一样 `docker compose up -d --build` 一次，先请他猜会看到什么：
  1. 什么都没补，浏览器打不开，`curl` 说 `Empty reply from server`。补上 `HOST: 0.0.0.0`。
  2. 页面打得开，课程拿不到，日志里是 `ECONNREFUSED`。`PGHOST` 写着 `localhost`，改成 `db`。
  3. `app` 加 `depends_on` 和 `condition: service_healthy`，`db` 配上 `healthcheck`。
- 必讲：容器里听 `0.0.0.0`，不等于对外开了。对外开不开，看 `ports` 左边写的地址，现在是 `127.0.0.1`。
- 刚起来头一两秒可能还打不开，刷新一次。
- 课和名单回到了开头：这是一个新的数据库，`desk.sql` 又跑了一遍。原来那个 Postgres 没有动。
- 有助手的，照旧用假的那个，不写 `MODEL_NAME` 就是假的。`model.ts` 里已经引了 `real-model.ts` 的，那个文件也要抄，不然开不起来；密钥不写进镜像、仓库和 `compose.yaml`。
- 过关前问：为什么数据库不写 `ports`？
- 参考答案：只有应用要找它，走里面的网络，喊名字就行。不开，外面就没有路。

**第 3 步**
- 先请他猜：报一个名，`docker compose -f compose.yaml -p signup-online down`，两个容器都没了，再 `docker compose up -d`，那个名字还在不在？做完再问，是哪两行把它留住的。
- 查三样：
  1. `docker compose ps`，应用那行有箭头，数据库只写着 `5432/tcp`，没有箭头，就是没开给外面。
  2. `docker compose exec app whoami`，是 `node`，不是 `root`。
  3. `docker compose exec app ls -a`，没有 `.env`，没有 `desk.sql`；`docker history signup-online` 里也没有密码。
- 必讲：`docker compose config` 和 `docker inspect` 会把密码打出来，不要贴给 AI，也不截图。
- 提示，要带的：代码、打包好的页面、两张单子（Dockerfile 和 `compose.yaml`）、建表的文件。不能带的：`.env`，那边现编；`node_modules`，照着你的电脑装的；做好的镜像，芯片不一定一样，敲 `docker image inspect --format '{{.Architecture}}' signup-online` 看是哪种；真的名单。
- 只做到这里的，也请他做第 6 步的后半：写下要真的开门，还差哪几样。
- 过关前问：同事拿到这个文件夹，没有你的 `.env`，开得起来吗？
- 参考答案：开不起来，会说 `DESK_PASSWORD` 没写。他自己编一个就行，两个密码不用一样。

**第 4 步**
- 先讲“先说钱”，再讲“记下这次建的”。**碰到这几样就停，弄清了再往下：**
  1. 他没说“费用我自己承担”，或者页面要他升级方案。
  2. 仓库里有名单外的文件，或者以前提交过秘密。
  3. 练习身份多出不认识的权限，或者名字撞了。
  4. 不是 `t3.micro`，公网 IP 不是 Enable，进来的规则里有 `0.0.0.0/0`。
  5. 点了 Launch，没看到编号。不点第二次。
- **先推代码，再租机器，** 机器一开就在算钱。在 `signup-api` 里先敲 `git rev-parse --show-toplevel`：说不是仓库，就 `git init -b main`；是这个文件夹，接着用；是外面别的，先弄清那是谁的。
- 提交用的昵称和邮箱，照“用 GitHub Pages 放上网”那次用不公开的那个。不用 `git add .`，一个一个写：

  ```bash
  git add .gitignore .dockerignore Dockerfile compose.yaml package.json package-lock.json desk.ts desk.sql page
  git status --short
  ```

  Dockerfile 多抄了哪几个，这里也加上。提交以后敲 `git ls-files`，整张念一遍，跟上面这串对。旧仓库以前提交过的，连历史也一起公开；说不清的，另起一个。
- `page` 也看一眼：`react-signup` 里 `VITE_` 开头的变量，值会印进打包好的文件，谁都读得到。
- 在 GitHub 新建一个空的私有仓库 `signup-online`，推上去，在网页上看过，再改成公开，机器就不用登录，也不用放令牌。
- 然后加临时权限，再建安全组和机器。开之前当场查价格，请他说一遍三样收费的和怎么删，他同意才开。
- 只说要求，安全组：名字 `practice-web-批号`，默认的 VPC，进来的只有两条。登录用的 22，来源是 EC2 Instance Connect 的地址清单（prefix list）；网站用的 3000（Custom TCP），来源是 My IP。出去的不动，5432 不写。
- 只说要求，机器：名字也是 `practice-web-批号`，差一个字，网页就连不上它；Amazon Linux 2023，`t3.micro`，Key pair 选 Proceed without a key pair，用刚建的安全组；**Auto-assign public IP 必须是 Enable**。别的不动。
- 提示：① EC2 → Security Groups → Create security group。22 那条，搜 `ec2-instance-connect`，选 `com.amazonaws.us-east-1.ec2-instance-connect`，不要带 `ipv6` 的。 ② 公网 IP 在 Network settings 里，写着 Disable，多半是子网选错了。
- 点了 Launch 就抄下 `i-` 编号，再点开它，把 Storage 那一页里硬盘的编号也填进表，不等它 Running。没有回音，先在 Instances 里搜名字。同名有好几台，让管理员从创建记录核对，不挑最新那台猜。
- 过关前问：仓库公开了，谁都看得到代码。数据库的密码呢？
- 参考答案：不在里面。那台机器上的密码到了才编，只在那台机器上。

**第 5 步**
- 先等状态检查（Status checks）都过。选中机器 → Connect → EC2 Instance Connect，用户名 `ec2-user`。提示符是 `ec2-user@` 开头，才是在那台机器上。
- 装 Docker 和 Git：

  ```bash
  sudo dnf install -y docker git &&
  sudo systemctl start docker &&
  sudo docker version
  ```

- 这台系统自带的软件里没有 Compose，照 Docker 官网的办法下载一个，先对过指纹再装。版本写死，2026-12-30 在自己电脑上用的就是这个：

  ```bash
  F=docker-compose-linux-x86_64 &&
  U=https://github.com/docker/compose/releases/download/v5.6.1 &&
  curl -fsSLO $U/$F &&
  curl -fsSLO $U/$F.sha256 &&
  sha256sum -c $F.sha256 &&
  sudo install -D -m 755 $F /usr/local/lib/docker/cli-plugins/docker-compose &&
  sudo docker compose version
  ```

  看到 `OK` 和版本号才往下做。
- 拿代码，编密码，做镜像，开起来。第一行换成自己仓库的网址：

  ```bash
  git clone https://github.com/你的用户名/signup-online.git &&
  cd signup-online &&
  (umask 077; PW=$(openssl rand -hex 16) && printf 'DESK_PASSWORD=%s\nSHOW_ON=0.0.0.0\n' "$PW" > .env) &&
  sudo docker build -t signup-online . &&
  sudo docker compose up -d --no-build
  ```

- 必讲：为什么不直接 `up --build`。这台系统带的 `buildx` 比较旧，新的 Compose 会说 `compose build requires buildx 0.17 or later`。先用 `docker build` 做好，再让 Compose 只管开，就绕过去了。
- 先在机器里面问：`curl localhost:3000/api/courses`。里面通了，再从外面开 `http://公网IP:3000`，要写明 `http`。Chrome 可能先拦一页，说没有加密，这是他自己的机器，可以选继续；别的网站不要养成这个习惯。
- 请他试四次，记下看到什么：
  1. 电脑打开，三门课都在。
  2. 手机连家里的 Wi-Fi 打开，数字和电脑一样；手机上报一个名，电脑刷新，少一个。
  3. 手机关掉 Wi-Fi，用流量打开，一直转圈。
  4. 关掉连机器的那个网页，电脑再刷新，还打得开。
- 提示：① 手机连着 Wi-Fi 也打不开，看是不是开着 VPN，苹果手机还有 iCloud 专用代理，出去的地址不是家里的。 ② 转很久是没送到，看安全组和 My IP；马上说拒绝连接，是送到了没人听，看 `sudo docker compose ps`；打得开、没有课，看 `sudo docker compose logs app`。
- 装到一半被系统停掉（`Killed`），多半是内存不够，先贴结果，不要自己换大机器，那要另外算钱。
- 过关前问：第 3 次，程序的日志里会有手机来过的记录吗？
- 参考答案：没有。安全组在外面就挡住了，程序根本不知道有人来过。

**第 6 步**
- 先讲：散场要数椅子。照“清理”一样一样做，每样说出去哪里看、看到什么。他自己找入口，找不到再提示。
- 提示：① 先机器，再硬盘，再安全组，顺序反了删不掉。 ② 列表是空的，先看右上角地区对不对。 ③ 权限最后收，收早了就没法删东西了。
- 删完，再从电脑打开那个网址，应该打不开。这只说明网站没了，机器删没删，看编号。
- 还差哪几样，从这里面想：域名和证书、登录、同一个人一口气报很多次、备份、停了谁知道、重启以后谁把它开起来、系统打补丁、改了代码怎么换上去。请他挑最先补的一样，说为什么。
- 过关前问：朋友说：“都打得开了，把安全组改成谁都能进，发给家长用吧。”你怎么回？
- 参考答案：没有加密，名字在路上看得见；没有登录，谁都能报，也能一口气报满；只有这一台机器上有名单，机器没了，名单就没了。先补这几样。

### 跳过小题的答案（只给 AI 看）

1. Express。页面和 `/api` 都是它在同一个端口上答。
2. 两个容器在同一个网络里，喊服务的名字 `db` 就找到了。`ports` 只管给外面开。
3. 镜像推到哪儿，密码就跟到哪儿，`docker history` 也看得见。
4. 流量那次一直转圈，家里的网络打得开，日志里也没有那次的记录：程序好好的，话没送到。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`desk.ts` 在 `app.use(express.json());` 下面多一行，最后几行照起始代码换过，别的没有变：

```ts
app.use(express.static('page'));
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY desk.ts ./
COPY page ./page
USER node
CMD ["node", "desk.ts"]
```

`compose.yaml`：

```yaml
name: signup-online

services:
  app:
    build: .
    image: signup-online
    init: true
    ports:
      - "${SHOW_ON:-127.0.0.1}:3000:3000"
    environment:
      NODE_ENV: production
      HOST: 0.0.0.0
      PGHOST: db
      PGUSER: postgres
      PGDATABASE: signup
      PGPASSWORD: ${DESK_PASSWORD:?write it in .env first}
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: signup
      POSTGRES_PASSWORD: ${DESK_PASSWORD:?write it in .env first}
    volumes:
      - ./desk.sql:/docker-entrypoint-initdb.d/desk.sql:ro
      - db-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres -d signup"]
      interval: 3s
      retries: 20

volumes:
  db-data:
```

### 常见错误（只给 AI 看）

- 说 `no schema has been selected to create in`，数据库停了：`desk.sql` 最前面那一行没加。它只在空的数据卷上跑一次，所以改完要照“清理”里“自己电脑上的”那一条，先看、再连名单一起删，然后重新开。
- 说 `port is already allocated`：`node desk.ts` 还开着，或者 3000 上有别的程序。自己开的就停掉，别人的不动，把 `ports` 中间那个 3000 换成 3005。
- 改了页面没变：没有重新打包，或者没有重做镜像。
- 说 `Cannot find module '/app/…'`：那个文件，Dockerfile 里没有抄。
- 为了让手机打开，把安全组改成 `0.0.0.0/0`。改回 My IP。
- 在机器上改了 `.env` 里的密码，应用就连不上了：密码是数据库第一次开的时候定的。
- 点了 Stop 就以为完了。硬盘还在收钱。

### 讲清楚

1. 小林用手机点了“报名”，从她的手机到那张名单，经过了哪几道门？
2. 英文试一句：How do you keep a database private when the app is on the internet?

答案要点（只给 AI 看）：

1. 安全组看她从哪里来，机器的 3000 端口交给应用的容器，Express 查一遍，再喊 `db` 这个名字，从里面的网络找到 Postgres 记下来。说得出她的手机为什么到不了数据库。
2. I don't publish its port. The app reaches it by name on a private Docker network, and the firewall only lets my own address reach the app.

### 下一个主题

租过机器的，过两天去看一眼账单：查账单，把不用的删掉。
