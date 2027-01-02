---
name: 先说要做什么，点了头再动手：第一次 plan 和 apply
line: 只改了一个名字。它说，那口箱子要扔掉，换一口新的。
need: 用 Docker 开过容器，知道数据卷是什么；会用 Git 提交
time: 约 60 分钟
out: 一份写着试用环境有哪几样的 main.tf，和一次看懂了才点头的改动
where: courts-terraform
checked: 2026-12-31
---
## 讲解

老郑上门收拾阁楼，来的时候手里没拿锤子，拿了一张单子。

他站在梯子底下念：楼梯口加一个架子，靠窗放一口箱子。别的不动。一共加两样。

奶奶想了想，说，好。他才上去。

### 单子上写的是要有什么

在电脑上搭一套东西，也常有人来帮忙，一句一句敲，敲完就走。过半年要再搭一套，谁也说不出当时敲过什么。

Terraform 是照单子干活的。单子是一个文件，写着这里要有哪几样：

```text
resource "docker_network" "stairs" {
  name = "attic-stairs"
}

resource "docker_volume" "box" {
  name = "attic-box"
}
```

一段一样东西。`docker_volume` 是哪一种，`box` 是单子里叫它的小名，大括号里是它的样子。没有写先放哪个，后放哪个，那是它的事。

它自己不认识 Docker，也不认识哪一家的云。认识的是另外一些小程序，叫 provider，要用哪家，写在单子最上面，敲一次 `terraform init`，它去取来。有 Docker 的，有 AWS 的，单子的写法都一样。

### 先念，再问，再动手

`terraform plan` 是念单子。它去看一眼现在有什么，跟写的比一比，告诉你打算怎么做，一样也不碰：

```text
Terraform will perform the following actions:

  # docker_network.stairs will be created
  ……
  # docker_volume.box will be created
  ……
Plan: 2 to add, 0 to change, 0 to destroy.
```

每一样下面还有一长串，这里省了，写着 `known after apply` 的，是做完才知道。先看最后一行，三个数：加几样，改几样，拆几样。

`terraform apply` 会再念一遍，然后停下来问你。只认 `yes` 三个字母，敲别的，它就下梯子走了。

做完了，再叫它来一次：

```text
No changes. Your infrastructure matches the configuration.
```

看了一圈，都对，没事可做。换成一句一句敲的办法，再敲一遍，不是报错，就是多出一份。它是拿写的和有的去比，所以叫几次都行。

单子上没有的，它看见了也不管。奶奶自己放在角落里的缝纫机，他不会顺手替她扔了。它只认自己经手的那几样，记在旁边一个文件里，那是另一回事，下一个主题再说。

### 换一口箱子

过了一个月，奶奶说，箱子的名字起得不好，叫大箱子吧。改两个字的事。

老郑又站在梯子底下念：

```text
  # docker_volume.box must be replaced
-/+ resource "docker_volume" "box" {
      ……
      ~ name        = "attic-box" -> "attic-big-box" # forces replacement
    }

Plan: 1 to add, 0 to change, 1 to destroy.
```

奶奶听到“拆一样”，把手里的茶杯放下了。

箱子不能改名字。能做的只有把旧的扔掉，换一口新的，写上新名字。旧箱子里有四十年的信。

单子上看，改的都只是一个词。有的能当场改，前面是一个 `~`；有的改不了，只好拆了重来，前面是 `-/+`，要命的那一格后面写着 `forces replacement`。哪个能改哪个不能，每样东西不一样，没有人背得下来，所以才每次都念。

看见 `destroy` 不是零，就停一停，问两句：拆的是哪一样，里面有没有东西。拆一个容器，多半没什么，它本来就是随时能换的。拆数据卷、数据库，里面的就跟着走了。

实在舍不得的，在那一段里写上 `prevent_destroy = true`，凡是要拆它的打算，念到一半就报错。它也有拦不住的时候：有人把那一整段从单子上划掉了，这句话也跟着划掉了。

奶奶说，那就还叫老名字。

### 别背着单子动手

临时着急，绕开单子，直接拿手改了一处。单子不知道。下回它来念，要么说要改回去，要么把你没想到的一起拆了。

也别为了省事，给 `apply` 加上 `-auto-approve`，那是告诉它不用念给我听。自己一个人的小练习里，也还是听它念一遍，花不了十秒。

箱子留下来了。老郑下楼的时候，单子折好放在口袋里，奶奶叫住他，问，这张能不能给我一份。

她想自己先改改看。

## 主题 · 先说要做什么，点了头再动手：第一次 plan 和 apply

### 开始前问

1. 用的是 Mac 还是 Windows？`docker version` 打得出 Client 和 Server 两段吗？
2. 数据卷是做什么的，讲一句。讲不出的，先做“端口、数据卷和环境变量”。
3. `terraform version` 打得出字吗？没有装过的，照官方页面装：<https://developer.hashicorp.com/terraform/install>。

全在自己电脑上，用 Docker 当那个“要搭东西的地方”，不用云，不花钱。第一次 `terraform init` 要下载 Docker 的 provider，几十 MB；`node:24-slim` 没有用过的，还要下载三百多 MB。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
小庄：给教练试用的那一套没了。去年有人一句一句敲出来的，人走了，
敲过什么没有人知道。

老唐：重搭一套，这次写下来，放进 Git。要有三样：
- 一个数据卷，放订场的次数，容器扔了它还在
- 一个容器，用 node:24-slim，跑下面这个 app.mjs，只给 128 MB 内存
- 自己电脑上 3300 打得开

老唐：以后谁要改，先把 plan 贴给我看。
```

`cd` 到平时放练习的地方，新建文件夹 `courts-terraform`，已经有同名的，别覆盖，也别接着用，里面可能有旧的 `terraform.tfstate`，换个名字新建。在里面新建 `app.mjs`：

```js
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';

const file = '/data/count.txt';
const count = () => (existsSync(file) ? Number(readFileSync(file, 'utf8')) : 0);

// 练习用的：打开 /book 就算订了一次
createServer((req, res) => {
  if (req.url === '/book') writeFileSync(file, String(count() + 1));
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('羽毛球馆，' + process.env.WHERE + '，一共订了 ' + count() + ' 次\n');
}).listen(3000);
```

再新建 `main.tf`，先只有开头：

```text
terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 4.7"
    }
  }
}

resource "docker_image" "node" {
  name         = "node:24-slim"
  keep_locally = true
}
```

第一段是要用哪个 provider。第二段是那个镜像，`keep_locally` 是说以后拆的时候，别把电脑上的镜像也删了。再新建 `.gitignore`，四行：`docker-here.txt`、`.terraform/`、`*.tfstate`、`*.tfstate.*`。

数据卷和容器的名字，都用 `courts-test` 开头。先看看 Docker 里有没有人用过这些名字。在 `courts-terraform` 里敲，Mac 和 Linux 用这一段：

```bash
D=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
ID=$(docker info --format '{{.ID}}')
case "$D" in unix://*|npipe://*) NOW="${ID:+$D $ID}" ;; *) NOW= ;; esac
if [ -n "$NOW" ] && [ ! -e docker-here.txt ] && [ ! -e terraform.tfstate ]; then echo "$NOW" > docker-here.txt; fi
if [ -n "$NOW" ] && [ "$NOW" = "$(cat docker-here.txt)" ]; then
  unset DOCKER_CONTEXT; export DOCKER_HOST="$D"
  docker ps -a --filter name=courts-test &&
  docker volume ls --filter name=courts-test
else
  echo "停。没连上，或者不是开头那个 Docker：$D"
fi
```

Windows 在 PowerShell 里敲这一段，意思一样：

```powershell
$D = docker context inspect --format '{{.Endpoints.docker.Host}}'
$ID = docker info --format '{{.ID}}'
$NOW = if ($D -match '^(unix|npipe)://' -and $ID) { "$D $ID" }
if ($NOW -and -not (Test-Path docker-here.txt) -and -not (Test-Path terraform.tfstate)) { $NOW > docker-here.txt }
if ($NOW -and (Test-Path docker-here.txt) -and (Get-Content docker-here.txt) -eq $NOW) {
  Remove-Item Env:DOCKER_CONTEXT -ErrorAction SilentlyContinue; $env:DOCKER_HOST = $D
  docker ps -a --filter name=courts-test
  docker volume ls --filter name=courts-test
} else {
  "停。没连上，或者不是开头那个 Docker：$D"
}
```

Docker 可以连到别的电脑上去，一台电脑上也可能开着两个。头一次敲，它把连的是哪一个记进 `docker-here.txt`；以后每次都拿来对，对得上，才让 Terraform 也连同一个，免得建在一边，拆的是另一边。每开一个新终端，还有最后拆以前，都在这个文件夹里把它再敲一遍，那时候看到的，应该只有这次建的。

写着“停”的，别往下做，也别删了 `docker-here.txt` 硬过，先弄清现在连的是谁。文件夹里有旧的 `terraform.tfstate`、没有 `docker-here.txt`，也会停：那是照以前的一版做的，留着别动，换个新文件夹从头来，自己写的抄过去；旧的那一套想收，照后面“清理”里“没有 `labels` 的”那一段做，不敲 `terraform destroy`。

头一次两张表都是空的，才往下做。报了错，先停下来查。有东西，就把后面的 `courts-test` 都换成另一个词，比如 `courts-test2`，换好再看一遍，不接着用，更不删。数据卷最要当心：名字已经有了，Terraform 不会说，会直接把旧的那个接上来，收尾的时候再当成自己的删掉。第 1 步写数据卷的时候，也给它贴一张条子：`labels` 里 `label` 写 `practice`，`value` 写自己随便按的六个字母。记进笔记，收尾时靠它认。

在这个文件夹里敲 `terraform init`。

### 跳过小题

1. （第 1 步）没有改过任何东西，连着敲两次 `terraform apply`，第二次会多出一份吗？
2. （第 3 步）plan 的最后一行写着 `1 to add, 0 to change, 1 to destroy`，单子上只改了一个字。发生了什么？
3. （第 4 步）全拆了，再照单子搭一次，以前存的数据会回来吗？

### 学完能做到

- 写一个 `main.tf`，用 `plan` 和 `apply` 搭出一个数据卷和一个容器。
- 看 plan 的最后一行和每样前面的记号，说得出是加、是当场改，还是拆了重来。
- 拆以前，先说得出里面有没有舍不得的东西。

### 不讲

记着自己经手过什么的那个 state 文件、变量和 module、几个人一起用、云上的 provider。

### 依据

[Terraform：安装](https://developer.hashicorp.com/terraform/install)、[plan](https://developer.hashicorp.com/terraform/cli/commands/plan)、[apply](https://developer.hashicorp.com/terraform/cli/commands/apply)、[destroy](https://developer.hashicorp.com/terraform/cli/commands/destroy)、[lifecycle 和 prevent_destroy](https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle)、[Docker 的 provider](https://registry.terraform.io/providers/kreuzwerker/docker/latest/docs)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 `main.tf` 里加上数据卷，名字 `courts-test-bookings`，贴上条子。plan，apply，再 plan 一次 | 第二次 plan 说 `No changes`；用 Docker 自己的命令也看得到这个卷 |
| 2 | 加上容器 `courts-test-web`，再 plan、apply | plan 说只加一样；浏览器打开 `http://localhost:3300/book` 三次，写着订了 3 次 |
| 3 | 三处改动，每处先写下你猜它会怎么做，再 plan：内存改成 256；`WHERE` 换几个字；数据卷换名字。前两处可以 apply，第三处只看 | 三处各说得出记号和理由；次数一直是 3；给数据卷加上一句，让它拆不了 |
| 4 | 提交进 Git，写三句给老唐。再把整套拆掉，照单子搭一遍 | 又打得开了；说得出什么回来了，什么没有 |

### 清理

不花钱，可是容器还开着。先看单子里有没有 `labels` 那一段，两种收法不一样。

**有 `labels` 的：** 在 `courts-terraform` 里，先把开头认 Docker 的那一块再敲一遍，没有写“停”，也没有报错，再在同一个终端里敲 `docker volume ls --filter label=practice=自己那六个字母`，这次的数据卷都在里面，才敲 `terraform destroy`；少了哪一个，那个就不是这次建的，停下来，别拆。敲了以后，看清楚它列的只有这次建的三样，再敲 `yes`。写了 `prevent_destroy` 的，它会报错，先把那几行去掉。镜像会留在电脑上。拆完用 `docker ps -a` 和 `docker volume ls` 找一下 `courts-test`，都没有了才算。文件夹可以留着，以后翻看，下一个主题另开一个。

**没有 `labels` 的：** 多半是照以前的一版做的。数据卷上没有条子，说不准是不是这次建的，所以别敲 `terraform destroy`，它会把数据卷也拆掉。只收容器：

1. 在那个旧文件夹里敲 `terraform show`，每个容器都有一行 `id`，长长的一串。一个一个来。
2. 敲 `docker inspect 那一串 --format '{{.Name}}'`。打出来的是这次练习的名字，比如 `courts-test-web`，才敲 `docker rm -f 那一串`。用编号，不用名字，别处同名的就碰不到。
3. 说 `no such object`，是容器已经没了，或者现在连的不是当时那个 Docker。停在这里，别改用名字去删。

数据卷留着，不花钱。这个文件夹里以后也别再敲 `terraform apply` 和 `terraform destroy`。

### 每步怎么带（只给 AI 看）

**通用**
- 每次 apply 以前，请他先念出 plan 最后一行的三个数，再敲 `yes`。不用 `-auto-approve`。
- plan 很长，别让他整份贴。只看 `#` 开头的那几句、带 `forces replacement` 的那一行和最后一行。
- 列出来的要是有不是这次建的，停，不敲 `yes`。
- 某一格怎么写，请他去 provider 的说明里查，版本不同，写法可能有出入。

**第 1 步**
- 先讲：单子写的是要有什么，不是怎么做。
- 必讲：先 `terraform plan`，再 `terraform apply`。第一次应该是 `2 to add`，一个镜像，一个卷。镜像本来就在电脑上也算加，意思是从现在起归它记着。
- 该看到：再 plan 是 `No changes`。`docker volume ls --filter label=practice=自己那六个字母` 里有 `courts-test-bookings`。没有它，就是接上了别人的，停下来，别拆。
- 提示：① 一段是 `resource "种类" "小名" { 样子 }`。 ② 说连不上 Docker 的，先看 Docker 开着没有；开着还连不上，把开头认 Docker 的那一块再敲一遍，每个新终端都要敲。 ③ `terraform fmt` 会把空格排整齐。
- 过关前问：两段换一下前后，会不会有事？
- 参考答案：不会。先做哪个，它看谁用到了谁，不看写在第几行。

**第 2 步**
- 先讲：容器要用镜像和卷，直接写它们的小名，不要再抄一遍名字。写了小名，它就知道先后。
- 只说要求：名字、镜像、启动的命令、环境变量 `WHERE`、内存 128（`memory` 和 `memory_swap` 都写 128）、端口只给自己电脑、数据卷挂到 `/data`、把 `app.mjs` 放进容器。放文件用 `upload`，内容用 `file("app.mjs")`。
- 该看到：`Plan: 1 to add, 0 to change, 0 to destroy`。打开 `/book` 三次以后是 3 次。
- 提示：① 镜像写 `docker_image.node.image_id`，卷写 `docker_volume.bookings.name`。 ② 端口里写 `ip = "127.0.0.1"`，不写就所有网卡都开。 ③ 开了马上又停，看 `docker logs courts-test-web`。 ④ 只写 `memory` 的，Docker 会自己补上 `memory_swap`，以后每次 plan 都说要改这一格，所以两格一起写。
- 过关前问：为什么写 `docker_volume.bookings.name`，不直接写那串名字？
- 参考答案：以后只改一处；而且它从这里知道容器要等卷先有。

**第 3 步**
- 先讲：同样是改一个词，轻重差很多。先猜，再看，猜错了记得牢。
- 该看到：
  - 内存两格都从 128 改成 256：`~`，`1 to change`。容器还是原来那一个，次数是 3。
  - `WHERE` 换字：`-/+`，`env` 那里写着 `forces replacement`，`1 to add, 0 to change, 1 to destroy`。容器是新的，次数还是 3，因为存在卷里。
  - 卷换名字：`2 to add, 0 to change, 2 to destroy`，卷和容器都要重来。**只看，不要敲 `yes`**，然后把名字改回去。
- 给卷加上：`lifecycle { prevent_destroy = true }`，分三行写。再把名字改一次试试，会报 `Instance cannot be destroyed`。看完改回来。
- 提示：① 猜以前先想：Docker 能不能给一个开着的容器换这一样？ ② 为什么卷换名字，容器也要跟着重来？它挂着那个卷。 ③ `docker inspect courts-test-web --format '{{.Id}}'`，前后比一比，是不是同一个。
- 过关前问：有了 `prevent_destroy`，这个卷就丢不了了？
- 参考答案：不是。它只拦 Terraform 自己的打算；有人把这一段整个删掉，或者直接用 `docker volume rm`，都拦不住。舍不得的数据，还是要另外备份。

**第 4 步**
- 先讲：单子值不值钱，拆一次就知道。
- 提交 `main.tf`、`app.mjs`、`.gitignore`、`.terraform.lock.hcl`。最后一个记着用的是哪一版 provider，别人搭的时候才一样。`terraform.tfstate` 不提交，里面的东西是明着写的，以后会有密码。
- 给老唐的样子：“试用那一套写在 `main.tf` 里，三样：镜像、数据卷、容器，敲两句就搭得起来。改内存是当场改，改 `WHERE` 会换一个新容器，次数不受影响。给数据卷换名字会把旧的删掉，我加了一句拦住，要换先找我说。”
- 拆以前，跟收尾时一样先认一遍：开头认 Docker 的那一块没有写“停”，`docker volume ls --filter label=practice=自己那六个字母` 里有 `courts-test-bookings`。少一样就不拆。单子里没写 `labels` 的，也停在这里，这一步只看不做，不拆，照“清理”里没有 `labels` 的那一段收。
- 拆：先去掉 `prevent_destroy`，`terraform destroy`，应该是 `3 to destroy`，三样都是这次建的，再敲 `yes`。再 `terraform apply`，不到一分钟又打得开，写着订了 0 次。
- 提示：① 哪三样回来了？ ② 那 3 次在哪里？ ③ 要是想让它也回来，单子里还差什么？
- 过关前问：所以写成了单子，还要不要备份？
- 参考答案：要。单子记的是有哪几样、什么样，里面装的它不管。

### 跳过小题的答案（只给 AI 看）

1. 不会。它先比一比，一样就什么也不做。
2. 那一样改不了，只能拆掉旧的，换一个新的。
3. 不会。搭回来的是空的。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。接在开头那段后面：

```text
resource "docker_volume" "bookings" {
  name = "courts-test-bookings"

  labels {
    label = "practice"
    value = "kqxtmz"
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "docker_container" "web" {
  name    = "courts-test-web"
  image   = docker_image.node.image_id
  command = ["node", "/srv/app.mjs"]
  env     = ["WHERE=给教练试的"]
  init    = true

  memory      = 256
  memory_swap = 256

  ports {
    ip       = "127.0.0.1"
    internal = 3000
    external = 3300
  }

  volumes {
    volume_name    = docker_volume.bookings.name
    container_path = "/data"
  }

  upload {
    file    = "/srv/app.mjs"
    content = file("app.mjs")
  }
}
```

### 常见错误（只给 AI 看）

- 只看见满屏绿色就敲 `yes`，没有看最后一行。
- 把两种“改”当成一回事，以为 `-/+` 也只是改一改。
- 绕开单子，用 `docker rm` 删了容器，然后说 Terraform 坏了。再 plan 一次，它会说要加一个。
- 把 `terraform.tfstate` 提交进 Git。
- 忘了 `keep_locally`，拆的时候它会连电脑上的镜像一起去删。

### 讲清楚

1. 讲给小庄听：以后有人说“我就改个名字”，你为什么还要先看一眼 plan？
2. 英文试一句：What do you look for in a Terraform plan before you approve it?

答案要点（只给 AI 看）：

1. 有的东西改不了名字，只能删掉旧的、换一个新的，里面存着的就没了。单子上看着都是改一个词，plan 会说清楚是当场改还是拆了重来。
2. I read the last line first: how many to add, change and destroy. If anything is destroyed or replaced, I find which attribute forces it and ask whether that thing holds data. I also check that it only touches what I meant to change. If I can't explain a line, I don't type yes.

### 下一个主题

它怎么知道哪几样是自己建的？都记在 `terraform.tfstate` 里。下一个主题把它弄丢一次，看看会怎样。
