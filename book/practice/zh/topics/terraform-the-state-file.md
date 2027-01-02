---
name: 那本册子叫 state：丢了它，东西还在，它不认得了
line: 羊都在山上，一只没少。可是本子丢了，他又去买了三只。
need: 做过“第一次 plan 和 apply”
time: 约 60 分钟
out: 丢过一次 state、又认了回来，订场的次数一次没少
where: courts-state
checked: 2026-12-31
---
## 讲解

羊倌阿来有个本子，用绳子拴在腰上。

第一页写着，白脸，耳朵上有个缺口的，是我的。第二页，一只角歪的，是我的。山上还有别人家的羊，混在一起吃草，他不看，也不赶。

### 它凭什么说是自己的

单子上写着要三只羊，山上有十几只，Terraform 怎么知道哪三只是它养的？

它也有个本子，是一个文件，叫 `terraform.tfstate`。每做好一样，就记一笔，单子里叫这个名字的，就是外面那一个，号码多少，长什么样。

```text
$ terraform state list
docker_volume.sheep[0]
docker_volume.sheep[1]
docker_volume.sheep[2]
```

所以它每次来，看的是三样东西。单子上写要什么，本子上记着自己有什么，再上山看一眼，羊是不是还那样。三样对上了，才说没有事要做。

### 本子掉进河里

有一年发大水，阿来过河，绳子断了，本子漂走了。

羊好好的，都在坡上。他上去看，白脸的，歪角的，看着眼熟，可是哪只是自己的，他不敢说。单子还在口袋里，写着要养三只。他数了数自己名下的，零只。

```text
Plan: 3 to add, 0 to change, 0 to destroy.
```

山上一只没少，它打算再买三只。

真的让它去做，运气好的，会撞上，说这个名字已经有人用了。运气不好的，在云上，名字可以一样的那些东西，它就真的又开了一套，两套一起算钱。

这时候最不该做的，是把山上那几只赶走，照单子重新买。羊里面有怀着小羊的。

### 一只一只认回来

阿来坐下来，把羊叫到跟前，一只一只看耳朵，对着旧照片，写进新的本子。这叫 `import`，告诉它，外面那一个，号码是这个，就是单子里的那一个。

认回来，不等于一模一样。有时候单子上写的，和它身上看得到的，有几处对不上，它就说，这只要换一只。认完还是要看 plan，拆的那几行，是能换的，还是不能换的。

不过要是另外抄过一份本子，这些都不用做，拿出来就好。

### 本子不能随便放

本子里写得很全。养羊的钱藏在哪棵树下，也写在里面，明明白白的字。单子上写了这是秘密，念的时候它会遮住不念，本子上照样写着。所以本子不进 Git，也不发到群里。

两个人一起放羊，更不能各拿一本。上午你记了一笔，下午他照自己那本，又把你刚买的赶走。要用的是同一本，放在两个人都拿得到的地方，谁在写，谁就把它锁上，另一个人等着。这个地方叫 backend，云上的存储多半都行。放在那里的，还要开着留旧版本，写坏了翻得回去。

### 第二本

阿来后来有两本，一本在腰上，一本在家里灶台上面的罐子里，每个月下山抄一次。

抄的时候他会念出声。白脸的，耳朵有缺口。歪角的。还有一只，今年春天生的，脸上一块黑，还没有起名字。

他拿着笔想了一会儿，先空着。

## 主题 · 那本册子叫 state：丢了它，东西还在，它不认得了

### 开始前问

1. 上一个主题的文件夹里，有没有看到过 `terraform.tfstate`？打开看过吗？
2. `terraform version` 和 `docker version` 都打得出字吗？
3. 你和另一个人改过同一份东西，互相盖掉过吗？

全在自己电脑上，用 Docker，不用云，不花钱。第一次 `terraform init` 要下载 Docker 的 provider，几十 MB；`node:24-slim` 没有用过的，还要下载三百多 MB。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。老唐说：

```text
老唐：小庄换了新电脑，把 courts-state 整个文件夹重新 clone 了一份，
敲 plan，它说要加三样。可是网站明明开着，教练正在用。
先别 apply。想办法让它重新认得，订场的次数一次也不能少。
```

`cd` 到平时放练习的地方，新建文件夹 `courts-state`，已经有同名的，别覆盖，也别接着用，里面可能有旧的 `terraform.tfstate`，换个名字新建。里面放三个文件。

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

`main.tf`：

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

resource "docker_volume" "bookings" {
  name = "courts-state-bookings"

  labels {
    label = "practice"
    value = "kqxtmz"
  }
}

resource "docker_container" "web" {
  name    = "courts-state-web"
  image   = docker_image.node.image_id
  command = ["node", "/srv/app.mjs"]
  env     = ["WHERE=给教练试的", "DB_PASSWORD=${var.db_password}"]
  init    = true

  ports {
    ip       = "127.0.0.1"
    internal = 3000
    external = 3310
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

variable "db_password" {
  type      = string
  sensitive = true
}
```

`.gitignore`，五行：`docker-here.txt`、`.terraform/`、`*.tfstate`、`*.tfstate.*`、`safe/`。

密码是假的，从环境变量给，每开一个新终端都要敲一次：

```bash
export TF_VAR_db_password=fake-only-for-practice
```

PowerShell 是 `$env:TF_VAR_db_password = "fake-only-for-practice"`。

先看看 Docker 里有没有人用过这些名字。在 `courts-state` 里敲，Mac 和 Linux 用这一段：

```bash
D=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
ID=$(docker info --format '{{.ID}}')
case "$D" in unix://*|npipe://*) NOW="${ID:+$D $ID}" ;; *) NOW= ;; esac
if [ -n "$NOW" ] && [ ! -e docker-here.txt ] && [ ! -e terraform.tfstate ]; then echo "$NOW" > docker-here.txt; fi
if [ -n "$NOW" ] && [ "$NOW" = "$(cat docker-here.txt)" ]; then
  unset DOCKER_CONTEXT; export DOCKER_HOST="$D"
  docker ps -a --filter name=courts-state &&
  docker volume ls --filter name=courts-state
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
  docker ps -a --filter name=courts-state
  docker volume ls --filter name=courts-state
} else {
  "停。没连上，或者不是开头那个 Docker：$D"
}
```

Docker 可以连到别的电脑上去，一台电脑上也可能开着两个。头一次敲，它把连的是哪一个记进 `docker-here.txt`；以后每次都拿来对，对得上，才让 Terraform 也连同一个，免得建在一边，拆的是另一边。每开一个新终端，还有最后拆以前，都在这个文件夹里把它再敲一遍，那时候看到的，应该只有这次建的。

写着“停”的，别往下做，也别删了 `docker-here.txt` 硬过，先弄清现在连的是谁。文件夹里有旧的 `terraform.tfstate`、没有 `docker-here.txt`，也会停：那是照以前的一版做的，留着别动，换个新文件夹从头来，自己写的抄过去；旧的那一套想收，照后面“清理”里“没有 `labels` 的”那一段做，不敲 `terraform destroy`。

头一次两张表都是空的，才往下做。报了错，先停下来查。有东西，就把 `main.tf` 和后面的 `courts-state` 都换成另一个词，比如 `courts-state2`，换好再看一遍，不接着用，更不删。数据卷最要当心：名字已经有了，Terraform 不会说，会直接把旧的那个接上来，收尾的时候再当成自己的删掉。所以单子里给它贴了一张条子，`labels` 那一段。敲第一次 apply 以前，把 `kqxtmz` 换成自己随便按的六个字母。记进笔记，收尾时靠它认。

再敲 `terraform init`。

### 跳过小题

1. （第 1 步）一个密码在 `main.tf` 里标了 `sensitive`，plan 上看不到。把 state 发给同事帮你看问题，安全吗？
2. （第 2 步）一台云上的数据库还开着，state 丢了。直接 `terraform apply` 会怎样？
3. （第 3 步）你把单子里的小名从 `db` 改成 `main_db`，别的都没动。plan 会说什么？

### 学完能做到

- 说得出 state 记了什么、没有它会怎样。
- 丢了 state，不拆东西，把它们认回来，里面的数据还在。
- 改小名的时候，用 `moved` 告诉它是同一个。

### 不讲

云上的 backend 怎么设、把一份大的 state 拆成几份、直接用手改 state 文件（不要改）。

### 依据

[Terraform：state 是做什么的](https://developer.hashicorp.com/terraform/language/state)、[import](https://developer.hashicorp.com/terraform/language/import)、[moved](https://developer.hashicorp.com/terraform/language/block/moved)、[锁](https://developer.hashicorp.com/terraform/language/state/locking)、[backend](https://developer.hashicorp.com/terraform/language/backend)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 搭起来，打开 `/book` 三次。看本子里有哪几样，找一找那个假密码 | 写着订了 3 次；说得出 plan 上遮住的，本子里有没有遮 |
| 2 | 把 `terraform.tfstate` 移走，看 plan 怎么说。不 apply，用 `import` 认回来 | 网站还写着 3 次；再 plan，`No changes` |
| 3 | 把数据卷的小名换掉，先看它打算做什么，再加上 `moved` | 从拆一样变成一样也不拆；次数还是 3 |
| 4 | 开两个终端一起动手，看第二个怎么说。回老唐的话 | 看过锁；写着本子以后放哪儿、谁拿得到 |

### 清理

不花钱，可是容器还开着。先看单子里有没有 `labels` 那一段，两种收法不一样。

**有 `labels` 的：** 在 `courts-state` 里，先把开头认 Docker 的那一块再敲一遍，没有写“停”，也没有报错，再在同一个终端里敲 `docker volume ls --filter label=practice=自己那六个字母`，这次的数据卷都在里面，才敲 `terraform destroy`；少了哪一个，那个就不是这次建的，停下来，别拆。敲了以后，看清楚只有这次建的三样，再敲 `yes`。拆完 `docker ps -a` 和 `docker volume ls` 里找一下 `courts-state`，没有了才算。`safe` 文件夹里的旧本子也删掉。

**没有 `labels` 的：** 多半是照以前的一版做的。数据卷上没有条子，说不准是不是这次建的，所以别敲 `terraform destroy`，它会把数据卷也拆掉。只收容器：

1. 在那个旧文件夹里敲 `terraform show`，每个容器都有一行 `id`，长长的一串。一个一个来。
2. 敲 `docker inspect 那一串 --format '{{.Name}}'`。打出来的是这次练习的名字，比如 `courts-state-web`，才敲 `docker rm -f 那一串`。用编号，不用名字，别处同名的就碰不到。
3. 说 `no such object`，是容器已经没了，或者现在连的不是当时那个 Docker。停在这里，别改用名字去删。

数据卷留着，不花钱。这个文件夹里以后也别再敲 `terraform apply` 和 `terraform destroy`。

### 每步怎么带（只给 AI 看）

**通用**
- 每次 apply 以前，请他念 plan 最后一行。这一回要是写着拆 `docker_volume`，不敲 `yes`。
- 不要他把 state 的内容贴给你。看 `terraform state list` 就够。
- 不用 `-auto-approve`。

**第 1 步**
- 先讲：做完了，它把什么记在哪儿？
- `terraform apply` 以后，`terraform state list` 有三样。`terraform state show docker_container.web`，环境变量那里写着 `(sensitive value)`。
- 找密码：请他在自己的编辑器里打开 `terraform.tfstate`，搜 `fake-only`，搜得到，明着写的。
- 过关前问：那 `sensitive` 有什么用？
- 参考答案：让它不在屏幕上、日志里打出来。本子要另外看好。

**第 2 步**
- 先讲：小庄的新电脑上就是这样，单子有，本子没有。
- 新建文件夹 `safe`，把 `terraform.tfstate` 和旁边带 `backup` 的移进去。plan 写着 `3 to add`。请他打开网站，还在，3 次。
- 问他：敲 `yes` 会怎样？可以讲给他听，不必做：数据卷它会当成是自己刚建的，容器那里报错，说名字已经有人用。做到一半停下来，更乱。
- 认回来，新建 `found.tf`：

  ```text
  import {
    to = docker_volume.bookings
    id = "courts-state-bookings"
  }

  import {
    to = docker_container.web
    id = "容器的整串号码"
  }
  ```

  号码用 `docker inspect courts-state-web --format '{{.Id}}'` 看。
- plan 该看到：`2 to import, 2 to add, 0 to change, 1 to destroy`。停下来，请他找拆的是哪一样。是容器，因为有几格它从外面看不出来，只好换一个。数据卷写着 `will be imported`，不动。
- 说得出来了，才 apply。再打开网站，3 次。删掉 `found.tf`，再 plan，`No changes`。
- 提示：① 镜像那一样是“加”，它本来就在，只是记一笔。 ② 拆的那一行要是数据卷，停，多半是名字写错了。
- 过关前问：有 `safe` 里那一份，刚才要不要这么麻烦？
- 参考答案：不用，放回来就好。所以本子要有第二份，不是在同一个文件夹里的那种。

**第 3 步**
- 先讲：小名只是单子里的叫法，外面的东西没有变。它知道吗？
- 把 `"docker_volume" "bookings"` 换成 `"docker_volume" "booked"`，下面用到的那一处也换。plan 写着 `1 to add, 0 to change, 1 to destroy`，它当成旧的不要了，另外要一个新的。**不敲 `yes`。**
- 加上：

  ```text
  moved {
    from = docker_volume.bookings
    to   = docker_volume.booked
  }
  ```

  再 plan，写着 `has moved to`，三个零。apply，次数还是 3。
- 提示：① `from` 写旧的，`to` 写新的。 ② 别人也都 apply 过以后，这一段才能拿掉。
- 过关前问：直接去本子里把名字改掉，不行吗？
- 参考答案：有一句命令能改，可是只改了你这一本，别人看不见，也没有人能先看一眼。写在单子里，进得了 Git。

**第 4 步**
- 先讲：本子只有一本，两个人同时写会怎样？
- 改一样小的，例如 `WHERE` 的字。终端一敲 `terraform apply`，停在问 `yes` 的地方，先别答。终端二敲 `terraform plan`，该看到 `Error acquiring the state lock`，还写着是谁、几点锁的。终端一答 `no`，终端二就好了。
- 提示：① 两个终端都要有那个环境变量。 ② 锁一直不放，先去问写着名字的那个人，不要一上来就 `force-unlock`。
- 给老唐的样子：“本子没有跟着 Git 走，新电脑上没有，所以它说要加三样。已经把数据卷和容器认回来，容器换了一个新的，次数还是 3。以后本子不放在各人的电脑里，放到一个共用的地方，开着锁和旧版本，只有要发布的人拿得到，里面有密码。放哪家的，你定。”
- 过关前问：把 `terraform.tfstate` 放进 Git，不就人人都有了？
- 参考答案：密码跟着进去了，也没有锁，两个人各改一份，合不起来。

### 跳过小题的答案（只给 AI 看）

1. 不安全，里面是明着写的。
2. 它当成没有，打算再开一台。有的会撞名字报错，有的就真的开了第二台，两边算钱。先认回来。
3. 拆一个，加一个。它不知道是同一个，要加 `moved`。

### 常见错误（只给 AI 看）

- 看到 `3 to add`，心想反正是加，就敲了 `yes`。
- 为了省事，把外面的拆了照单子重搭，数据跟着没了。
- 认完没有再 plan，以为都对了。
- 用编辑器直接改 state。

### 讲清楚

1. 讲给小庄听：网站明明开着，它为什么说要加三样？
2. 英文试一句：What is Terraform state, and what would you do if it were lost?

答案要点（只给 AI 看）：

1. 它不会满世界去找哪些是自己的，只看本子。新电脑上没有本子，它就当自己一样也没有做过。东西没丢，是它不认得了。
2. State is Terraform's record of which real resources belong to which blocks in my code. If it's lost, the resources still exist, but Terraform plans to create them again, so I don't apply. I restore the state from a backup if I have one. If not, I import the existing resources, read the plan to see whether anything that holds data would be replaced, and then keep the state in a shared backend with locking and versioning.

### 下一个主题

一家馆的单子，写好了，也认得回来了。东边西边北边都要一套，抄三遍吗？下一个主题，刻一个模子。
