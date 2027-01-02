---
name: 变量和模块：去掉一家馆，为什么三家都要拆
line: 模子只刻一个。馅是后来才定的。
need: 做过“那本册子叫 state”
time: 约 60 分钟
out: 一个模子开出三家馆，去掉一家，另外两家一下也没动
where: courts-halls
checked: 2026-12-31
---
## 讲解

阿桃家的模子传了三代，梨木的，正面刻着一朵花，背面让手磨得发亮。

中秋前半个月，她一天要做四百个月饼。莲蓉的，豆沙的，蛋黄的，出来都是同一朵花。

### 模子上不写馅

刻模子的老师傅说过，花可以刻死，馅不能刻。馅每年不一样。

写单子也一样。东边那家馆写了一份，西边再抄一份，北边再抄一份，三个月以后，三份各长各的。抽出来做成一个模子，叫 module，就是另外一个文件夹，里面是平常的单子，只是会变的那几处留着空，叫变量（variable）。用的时候写一句，拿这个模子，馅是莲蓉。

```text
module "cake" {
  source   = "./mould"
  for_each = toset(["lotus", "bean", "yolk"])
  filling  = each.key
}
```

空也不是什么都能填。馅料槽就那么宽，老师傅在旁边刻了一道线，超过这里，合不上。变量上可以写 `validation`，不合规矩的，当场就说，不用等做到一半。

也有的空，十年里没有换过。模子边上那一圈绳纹，家家都一样，就让它刻死在那儿，不必每次来问你要不要绳纹。要是大多数时候一样，偶尔有人要换，就先填好一个平常的，叫默认值，不说就是它。

那刻几个空才好？阿桃有个表姐，也去刻了一个模子，花可以换，边可以换，厚薄大小都可以换，二十几个小零件。她后来都用手捏。

### 按号头，还是按名字

做好的月饼，要一格一格放进盒子。这里有个地方，很多人绊倒过。

阿桃的表弟来帮忙，在格子上贴号头。一号莲蓉，二号豆沙，三号蛋黄。写成单子，用的是 `count`。

第二天，莲蓉的不做了。他把莲蓉从单子上划掉，念给阿桃听：

```text
  # module.cake[0].docker_volume.box must be replaced
      ~ name        = "cake-lotus" -> "cake-bean" # forces replacement
  # module.cake[1].docker_volume.box must be replaced
      ~ name        = "cake-bean" -> "cake-yolk" # forces replacement
  # module.cake[2].docker_volume.box will be destroyed
```

中间略去了几行。只划掉一样，三格全要动。豆沙的倒掉，重新装成蛋黄，蛋黄那格不要了。因为他只认号头，莲蓉走了，后面的都往前挪了一格。

盒子里要是真的装着东西，豆沙和蛋黄就都没了。可是没有人说过不要豆沙，也没有人说过不要蛋黄，单子上那两样一个字也没有动过。

阿桃把号头撕下来，写上名字。莲蓉，豆沙，蛋黄。用 `for_each`，一样一个名字，谁走了，别人还在自己那一格。

已经贴了号头的，也不用倒掉重装，跟它说一声，一号就是莲蓉，二号就是豆沙，用上一个主题里的 `moved`。

### 做完了，往外说一句

模子里头的事，外面看不见，也不该伸手进去翻。要让外面知道的，专门留一个口子说出来，叫 `output`。例如这一盒放在哪儿，几点做的。别的留在里面，哪天里头换个做法，外面不用跟着改。

中秋那天晚上，还剩下一点面，不够一个。阿桃按进模子里，磕出来，花只有半朵。

表弟说，这个给我。

## 主题 · 变量和模块：去掉一家馆，为什么三家都要拆

### 开始前问

1. 写函数的时候，哪些做成参数，哪些写死，你怎么挑？
2. 上一个主题的 `moved`，是做什么的？
3. `terraform version` 和 `docker version` 都打得出字吗？

全在自己电脑上，用 Docker，不用云，不花钱。第一次 `terraform init` 要下载 Docker 的 provider，几十 MB；`node:24-slim` 没有用过的，还要下载三百多 MB。

### 起始代码

一家羽毛球馆开了三家分馆，人和数据都是编的。群里的话：

```text
小庄：三家馆的试用网站，我用一个模子写好了，都开着。

老唐：东边那家下礼拜关门，把它拿掉。西边北边正有人在试，别碰。

小庄：我把 east 那一行删了，plan 说要拆六样……
```

`cd` 到平时放练习的地方，新建文件夹 `courts-halls`，已经有同名的，别覆盖，也别接着用，里面可能有旧的 `terraform.tfstate`，换个名字新建。里面放 `app.mjs`、`main.tf`，再新建一个小文件夹 `hall`，里面也有一个 `main.tf`。

`app.mjs`：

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

`hall/main.tf`，模子：

```text
terraform {
  required_providers {
    docker = {
      source = "kreuzwerker/docker"
    }
  }
}

variable "name" {
  description = "英文小名，用在容器和卷的名字里"
  type        = string
  validation {
    condition     = can(regex("^[a-z]{3,10}$", var.name))
    error_message = "只用小写英文字母，3 到 10 个。"
  }
}

variable "title" {
  description = "客人看到的名字"
  type        = string
}

variable "port" {
  description = "自己电脑上的端口"
  type        = number
}

variable "memory" {
  description = "内存上限，MB"
  type        = number
  default     = 128
}

variable "image_id" {
  type = string
}

resource "docker_volume" "bookings" {
  name = "courts-${var.name}-bookings"

  labels {
    label = "practice"
    value = "kqxtmz"
  }
}

resource "docker_container" "web" {
  name    = "courts-${var.name}-web"
  image   = var.image_id
  command = ["node", "/srv/app.mjs"]
  env     = ["WHERE=${var.title}"]
  init    = true

  memory      = var.memory
  memory_swap = var.memory

  ports {
    ip       = "127.0.0.1"
    internal = 3000
    external = var.port
  }

  volumes {
    volume_name    = docker_volume.bookings.name
    container_path = "/data"
  }

  upload {
    file    = "/srv/app.mjs"
    content = file("${path.root}/app.mjs")
  }
}

output "url" {
  value = "http://localhost:${var.port}"
}
```

`main.tf`，小庄写的：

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

locals {
  halls = [
    { name = "east", title = "东边馆", port = 3321 },
    { name = "west", title = "西边馆", port = 3322 },
    { name = "north", title = "北边馆", port = 3323 },
  ]
}

module "hall" {
  source   = "./hall"
  count    = length(local.halls)
  name     = local.halls[count.index].name
  title    = local.halls[count.index].title
  port     = local.halls[count.index].port
  image_id = docker_image.node.image_id
}

output "urls" {
  value = module.hall[*].url
}
```

`.gitignore`，四行：`docker-here.txt`、`.terraform/`、`*.tfstate`、`*.tfstate.*`。

先看看 Docker 里有没有人用过这些名字。在 `courts-halls` 里敲，Mac 和 Linux 用这一段：

```bash
D=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
ID=$(docker info --format '{{.ID}}')
case "$D" in unix://*|npipe://*) NOW="${ID:+$D $ID}" ;; *) NOW= ;; esac
if [ -n "$NOW" ] && [ ! -e docker-here.txt ] && [ ! -e terraform.tfstate ]; then echo "$NOW" > docker-here.txt; fi
if [ -n "$NOW" ] && [ "$NOW" = "$(cat docker-here.txt)" ]; then
  unset DOCKER_CONTEXT; export DOCKER_HOST="$D"
  docker ps -a --filter name=courts-east --filter name=courts-west --filter name=courts-north &&
  docker volume ls --filter name=courts-east --filter name=courts-west --filter name=courts-north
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
  docker ps -a --filter name=courts-east --filter name=courts-west --filter name=courts-north
  docker volume ls --filter name=courts-east --filter name=courts-west --filter name=courts-north
} else {
  "停。没连上，或者不是开头那个 Docker：$D"
}
```

Docker 可以连到别的电脑上去，一台电脑上也可能开着两个。头一次敲，它把连的是哪一个记进 `docker-here.txt`；以后每次都拿来对，对得上，才让 Terraform 也连同一个，免得建在一边，拆的是另一边。每开一个新终端，还有最后拆以前，都在这个文件夹里把它再敲一遍，那时候看到的，应该只有这次建的。

写着“停”的，别往下做，也别删了 `docker-here.txt` 硬过，先弄清现在连的是谁。文件夹里有旧的 `terraform.tfstate`、没有 `docker-here.txt`，也会停：那是照以前的一版做的，留着别动，换个新文件夹从头来，自己写的抄过去；旧的那一套想收，照后面“清理”里“没有 `labels` 的”那一段做，不敲 `terraform destroy`。

头一次两张表都是空的，才往下做。报了错，先停下来查。有东西，就把 `hall/main.tf` 里两处 `courts-$` 的 `courts` 换成另一个词，比如 `courts2`，后面看到的名字也跟着换，换好再看一遍，不接着用，更不删。数据卷最要当心：名字已经有了，Terraform 不会说，会直接把旧的那个接上来，收尾的时候再当成自己的删掉。所以单子里给它贴了一张条子，`labels` 那一段。敲第一次 apply 以前，把 `kqxtmz` 换成自己随便按的六个字母。记进笔记，收尾时靠它认。

然后 `terraform init`，`terraform apply`。

### 跳过小题

1. （第 1 步）一个模块有三十个变量，每个都没有默认值。毛病在哪儿？
2. （第 2 步）用 `count` 开了五台机器，要去掉最后一台。会不会影响别的？
3. （第 3 步）把 `count` 改成 `for_each`，名字和设定一个字没变。直接 apply，会怎样？

### 学完能做到

- 把会变的留成变量，写上规矩，说得出哪些不该留。
- 看出 `count` 会怎么挪号头，换成按名字的。
- 换写法的时候，不拆一样已经在用的东西。

### 不讲

别人写好放在网上的模块（用以前要看里面建了什么、锁住版本）、模块里再套模块、每个环境一份 state。

### 依据

[Terraform：模块](https://developer.hashicorp.com/terraform/language/modules)、[变量和它的规矩](https://developer.hashicorp.com/terraform/language/values/variables)、[for_each](https://developer.hashicorp.com/terraform/language/meta-arguments/for_each)、[改写法的时候用 moved](https://developer.hashicorp.com/terraform/language/modules/develop/refactoring)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看懂模子：圈出哪几处是空的。把北边的名字改成 `North1`，看它怎么说，再改回来 | 三家都打得开，各订几次；看过自己写的那句“只用小写英文字母” |
| 2 | 照小庄的做，删掉 east 那一行，只看 plan | 说得出每一样为什么要拆；没有敲过 `yes` |
| 3 | 改成 `for_each`，加上 `moved`，plan 里一样也不拆，再 apply | 三家的次数都没变 |
| 4 | 这时候去掉东边。回老唐 | 只拆两样，都是东边的；西边北边的次数没变 |

### 清理

不花钱，可是容器还开着。先看单子里有没有 `labels` 那一段，两种收法不一样。

**有 `labels` 的：** 在 `courts-halls` 里，先把开头认 Docker 的那一块再敲一遍，没有写“停”，也没有报错，再在同一个终端里敲 `docker volume ls --filter label=practice=自己那六个字母`，这次的数据卷都在里面，才敲 `terraform destroy`；少了哪一个，那个就不是这次建的，停下来，别拆。敲了以后，看清楚只有这次建的，再敲 `yes`。拆完 `docker ps -a` 和 `docker volume ls` 里，没有 `courts-east`、`courts-west`、`courts-north` 才算。

**没有 `labels` 的：** 多半是照以前的一版做的。数据卷上没有条子，说不准是不是这次建的，所以别敲 `terraform destroy`，它会把数据卷也拆掉。只收容器：

1. 在那个旧文件夹里敲 `terraform show`，每个容器都有一行 `id`，长长的一串。一个一个来。
2. 敲 `docker inspect 那一串 --format '{{.Name}}'`。打出来的是这次练习的名字，比如 `courts-east-web`、`courts-west-web`、`courts-north-web`，才敲 `docker rm -f 那一串`。用编号，不用名字，别处同名的就碰不到。
3. 说 `no such object`，是容器已经没了，或者现在连的不是当时那个 Docker。停在这里，别改用名字去删。

数据卷留着，不花钱。这个文件夹里以后也别再敲 `terraform apply` 和 `terraform destroy`。

### 每步怎么带（只给 AI 看）

**通用**
- 每次 plan，请他先念最后一行，再找有没有 `docker_volume` 前面写着要拆的。
- 只有第 1、3、4 步可以 apply。不用 `-auto-approve`。

**第 1 步**
- 先讲：先看模子的上半，那几个 `variable`，就是空。
- 五个空：`name`、`title`、`port`、`memory`、`image_id`。`memory` 有默认，不填也行。
- 三家在 3321、3322、3323。每家打开 `/book` 几次，次数不一样才好认，记下来。
- 名字改成 `North1`，plan 该看到 `Invalid value for variable`，和模子里写的那句中文。
- 提示：① 改了 `source` 或者加了模块，要再 `terraform init`。 ② `file("${path.root}/app.mjs")`，说的是从最外面那个文件夹找。
- 过关前问：端口要不要也加一条规矩？
- 参考答案：可以，例如要在 1024 到 65535 之间。撞不撞得上别的，它看不出来。

**第 2 步**
- 先讲：小庄删的是一行，数数它要动几样。
- 该看到：`4 to add, 0 to change, 6 to destroy`。`module.hall[0]` 从东边变成西边，`[1]` 从西边变成北边，`[2]` 不要了。
- 请他画三个格子，写号头，把第一样抽走，看后面怎么挪。
- 看完把那一行放回去。
- 过关前问：老唐说的是别碰西边北边，这一下它们的次数会怎样？
- 参考答案：数据卷都是拆了重来的，次数全没了。

**第 3 步**
- 先讲：把号头换成名字。
- `locals` 里从一排改成一家一个名字，`for_each = local.halls`，里面用 `each.key`、`each.value.title`、`each.value.port`。下面的 `output` 也要跟着改。样子在“做完的样子”里，先别给。
- 先不加 `moved`，看一次 plan：`6 to add, 0 to change, 6 to destroy`。它不知道 `[0]` 就是 `["east"]`。**不敲 `yes`。**
- 加三段 `moved`，`from = module.hall[0]`，`to = module.hall["east"]`，另外两家一样。再 plan，写着 `has moved to`，三个零。apply，三家的次数没变。
- 提示：① 号头从 0 开始，对着原来那一排的次序写，写反了东边就成了西边。 ② 报 `Invalid index` 的，多半是 `output` 还在用旧写法。
- 过关前问：那 `count` 什么时候用？
- 参考答案：几个完全一样、谁是谁都无所谓的，或者只有要和不要两种，写 0 或者 1。

**第 4 步**
- 删掉 `east` 那一行，plan 该看到 `0 to add, 0 to change, 2 to destroy`，都写着 `module.hall["east"]`。
- 先停一停：东边的数据卷也在里面。请他问老唐，东边订过的次数要不要留一份。这里是练习，可以说不用。
- 东边那段 `moved` 留着没关系。
- 给老唐的样子：“东边拿掉了，拆了两样，网站和它的数据卷，里面的次数你说不用留。西边北边没有动，次数还是原来的。小庄那次要拆六样，是因为按号头排的，抽掉头一个，后面都往前挪。现在按名字排，以后去掉哪家只动哪家。”
- 过关前问：以后三家要的不一样了，北边想多一个小卖部，往模子里再加一个开关吗？
- 参考答案：先看还有没有别家要。只有它一家要，写在外面就好。模子里开关多了，谁也不敢动它。

### 跳过小题的答案（只给 AI 看）

1. 用的人要填三十格，跟自己写一遍差不多。大多数写死或者给默认，只留真的会变的几个。
2. 不会，前面的号头没有动。去掉中间的才会。
3. 全部拆掉重来，它当成是另外几样。先加 `moved`。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`main.tf` 从 `locals` 开始换成：

```text
locals {
  halls = {
    east  = { title = "东边馆", port = 3321 }
    west  = { title = "西边馆", port = 3322 }
    north = { title = "北边馆", port = 3323 }
  }
}

module "hall" {
  source   = "./hall"
  for_each = local.halls
  name     = each.key
  title    = each.value.title
  port     = each.value.port
  image_id = docker_image.node.image_id
}

moved {
  from = module.hall[0]
  to   = module.hall["east"]
}

moved {
  from = module.hall[1]
  to   = module.hall["west"]
}

moved {
  from = module.hall[2]
  to   = module.hall["north"]
}

output "urls" {
  value = { for name, hall in module.hall : name => hall.url }
}
```

### 常见错误（只给 AI 看）

- 只看 `Plan:` 那行有加有拆，差不多，就敲了 `yes`。
- 把每一格都做成变量。
- 数据卷的名字里没有带上馆名，三家抢同一个。
- 改完写法，没有先看不加 `moved` 会怎样，不知道自己躲过了什么。

### 讲清楚

1. 讲给小庄听：你只删了一行，为什么它要拆六样？
2. 英文试一句：When would you use for_each instead of count?

答案要点（只给 AI 看）：

1. 你那一排是按第几个来认的。头一个走了，西边变成第一，北边变成第二，它以为第一第二都改了名字，只好拆了重来。换成按名字认，走了谁就是谁。
2. When each item has its own identity, like a site or a customer. With count, items are tracked by position, so removing one from the middle shifts the rest and can replace things that hold data. With for_each they're tracked by a key, so only the one I remove is touched. If I switch from one to the other, I add moved blocks so nothing is destroyed.

### 下一个主题

单子写得好好的，半夜有人着急，绕开它，拿手改了一处。下一个主题，看看它怎么发现，谁说了算。
