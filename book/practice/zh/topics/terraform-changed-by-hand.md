---
name: 有人拿手改过了：听它的，还是听单子的
line: 谱子上写的是轻。吹出来的是响。两边都说自己没有错。
need: 做过“第一次 plan 和 apply”，知道 state 是什么
time: 约 50 分钟
out: 一处半夜改的设定，查出来了，问清楚了，该留的写回单子里
where: courts-hand
checked: 2026-12-31
---
## 讲解

管乐队的总谱锁在柜子里，每人手上一份抄的。

演出前一晚，指挥站在台下听，第二段那句，长号比谱子上响。谱子写的是轻轻地。没有人吹错，几个人一样响。

### 铅笔写的

他去翻吹长号的老蔡的那一份，那句旁边有铅笔字，“大声点”。上个月在一个露天的地方吹，风大，后排听不见，有人临时说的，大家就都写上了。后来也没有人擦掉。

服务器上也有铅笔字。半夜网站喘不过气，值班的人直接敲了一句，把内存加大，好了，回去睡觉。单子还是老样子，写着原来那个数。

```text
$ docker update --memory 96m --memory-swap 96m band
```

这叫 drift，外面的样子跟单子对不上了。

### 下一次念单子的时候

Terraform 每次来，先上去看一眼真的样子，再跟单子比。它看得见那行铅笔字：

```text
  ~ resource "docker_container" "band" {
      ~ memory                                      = 96 -> 64
      ~ memory_swap                                 = 96 -> 64
```

箭头要看准，左边是现在的，右边是它打算弄成的。它要擦掉。

它不知道那是谁写的，为什么写的，它也不问。单子上是 64，它就改回 64。要是这时候有个人为了别的事来 apply，看也没看这两行，敲了 `yes`，那天半夜的毛病，过几天又回来了，来的时候也多半是半夜。

### 擦掉以前，先问

指挥没有当场叫大家擦。他问了一声，这是谁让写的？

老蔡举手，说了那天的风。

有两条路。那天的事过去了，谱子是对的，擦掉。或者，其实这句本来就该响一点，那就去开柜子，改总谱，用墨水。改好了，再对一遍，两边一样，没有话说。

最坏的是第三条，两边都不动，心里记着“这里不一样，不用管”。过半年，记得的人走了，念单子的时候总有那两行，大家看惯了，哪天多出来第三行，也没有人看见。

也有本来就该让别人去改的。例如来的人多，机器自己加，人少了自己减，几台是那个东西说了算，不归单子管。那就在单子上写明白，这一格我不管，叫 `ignore_changes`。写了以后，这一格不管谁改的，它都不再提了，所以越少越好。

### 它听不见的

它只对自己单子上有的那几样，别处多出来一个人，它不会数。有人在台边多放了一把椅子，它也看不见。每一样里头，它也只看得到几格。钻进容器里改了一个文件的，它说，都一样，没事。

所以它说 `No changes`，意思是它认得的那几格都对上了。

演出那天没有风。第二段那句，几支长号一起轻下来，后排有个小孩本来在说话，也不说了。

老蔡的谱子上，铅笔字擦过，还看得出来一点印子。

## 主题 · 有人拿手改过了：听它的，还是听单子的

### 开始前问

1. 有没有绕开平常的做法，直接在服务器上改过什么？后来写回去了吗？
2. plan 里 `512 -> 128`，哪个是现在的？
3. `terraform version` 和 `docker version` 都打得出字吗？

全在自己电脑上，用 Docker，不用云，不花钱。第一次 `terraform init` 要下载 Docker 的 provider，几十 MB；`node:24-slim` 没有用过的，还要下载三百多 MB。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。`cd` 到平时放练习的地方，新建文件夹 `courts-hand`，已经有同名的，别覆盖，也别接着用，里面可能有旧的 `terraform.tfstate`，换个名字新建。里面放两个文件。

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
  name = "courts-hand-bookings"

  labels {
    label = "practice"
    value = "kqxtmz"
  }
}

resource "docker_container" "web" {
  name    = "courts-hand-web"
  image   = docker_image.node.image_id
  command = ["node", "/srv/app.mjs"]
  env     = ["WHERE=给教练试的"]
  init    = true
  restart = "no"

  memory      = 128
  memory_swap = 128

  ports {
    ip       = "127.0.0.1"
    internal = 3000
    external = 3330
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

`.gitignore`，四行：`docker-here.txt`、`.terraform/`、`*.tfstate`、`*.tfstate.*`。

先看看 Docker 里有没有人用过这些名字。在 `courts-hand` 里敲，Mac 和 Linux 用这一段：

```bash
D=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
ID=$(docker info --format '{{.ID}}')
case "$D" in unix://*|npipe://*) NOW="${ID:+$D $ID}" ;; *) NOW= ;; esac
if [ -n "$NOW" ] && [ ! -e docker-here.txt ] && [ ! -e terraform.tfstate ]; then echo "$NOW" > docker-here.txt; fi
if [ -n "$NOW" ] && [ "$NOW" = "$(cat docker-here.txt)" ]; then
  unset DOCKER_CONTEXT; export DOCKER_HOST="$D"
  docker ps -a --filter name=courts-hand &&
  docker volume ls --filter name=courts-hand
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
  docker ps -a --filter name=courts-hand
  docker volume ls --filter name=courts-hand
} else {
  "停。没连上，或者不是开头那个 Docker：$D"
}
```

Docker 可以连到别的电脑上去，一台电脑上也可能开着两个。头一次敲，它把连的是哪一个记进 `docker-here.txt`；以后每次都拿来对，对得上，才让 Terraform 也连同一个，免得建在一边，拆的是另一边。每开一个新终端，还有最后拆以前，都在这个文件夹里把它再敲一遍，那时候看到的，应该只有这次建的。

写着“停”的，别往下做，也别删了 `docker-here.txt` 硬过，先弄清现在连的是谁。文件夹里有旧的 `terraform.tfstate`、没有 `docker-here.txt`，也会停：那是照以前的一版做的，留着别动，换个新文件夹从头来，自己写的抄过去；旧的那一套想收，照后面“清理”里“没有 `labels` 的”那一段做，不敲 `terraform destroy`。

头一次两张表都是空的，才往下做。报了错，先停下来查。有东西，就把 `main.tf` 和后面的 `courts-hand` 都换成另一个词，比如 `courts-hand2`，换好再看一遍，不接着用，更不删。数据卷最要当心：名字已经有了，Terraform 不会说，会直接把旧的那个接上来，收尾的时候再当成自己的删掉。所以单子里给它贴了一张条子，`labels` 那一段。敲第一次 apply 以前，把 `kqxtmz` 换成自己随便按的六个字母。记进笔记，收尾时靠它认。

然后敲 `terraform init`，`terraform apply`，打开 `http://localhost:3330/book` 一次。

再敲一次 `terraform plan`，写着 `No changes`，才往下。然后演一下小庄半夜做的事：

```bash
docker update --memory 512m --memory-swap 512m --restart unless-stopped courts-hand-web
docker volume create --label practice=kqxtmz courts-hand-extra
```

`--label` 是贴一张条子，收尾的时候认得出是这次建的。敲以前，把 `kqxtmz` 换成单子里用的那六个字母。

第二天早上，群里：

```text
老唐：我就想把 WHERE 那几个字改一下，plan 里怎么多出来别的？
小庄：……昨天半夜网站老是停，我加了点内存，好了。别的我记不清了。
```

### 跳过小题

1. （第 1 步）plan 说 `No changes`。能不能说，服务器上没有人动过？
2. （第 2 步）数据库的磁盘，单子上 100，有人在网页上加到了 200。你为别的事 apply，会怎样？
3. （第 3 步）为了不再看见这几行，把整段都写进 `ignore_changes`。少了什么？

### 学完能做到

- 从 plan 里分得出，哪些是自己要改的，哪些是别人改过的。
- 每一处先问清楚，再决定是改回去，还是写进单子。
- 说得出它看不见什么。

### 不讲

自动定时查 drift、云上的操作记录怎么查（要知道是谁改的，去看那个）、不让人手改的权限怎么设。

### 依据

[Terraform：外面被改过了怎么办](https://developer.hashicorp.com/terraform/tutorials/state/resource-drift)、[plan 和 -refresh-only](https://developer.hashicorp.com/terraform/cli/commands/plan)、[ignore_changes](https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle)、[docker update](https://docs.docker.com/reference/cli/docker/container/update/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 单子一个字不改，看外面变了哪几样。再找出它没有提的那一样 | 三格改过的都说得出；说得出它为什么没有提多出来的卷 |
| 2 | 先不敲 `yes`，说出这时候 apply 会怎样。替小庄想好每一处要问他什么 | 一张小表：哪一格、原来、现在、要问的话 |
| 3 | 小庄答了：内存要留，重启那个是随手加的，不要。照着做 | 单子改过一处；apply 以后 `No changes`；容器没有换新的 |
| 4 | 钻进容器改一个字，看它知不知道。再改老唐要的那几个字，回话 | 说得出 `No changes` 管不到哪里；次数还是 1 |

### 清理

不花钱，可是容器还开着。先看单子里有没有 `labels` 那一段，两种收法不一样。

**有 `labels` 的：** 在 `courts-hand` 里，先把开头认 Docker 的那一块再敲一遍，没有写“停”，也没有报错，再在同一个终端里敲 `docker volume ls --filter label=practice=自己那六个字母`，这次的数据卷都在里面，才敲 `terraform destroy`；少了哪一个，那个就不是这次建的，停下来，别拆。敲了以后，看清楚只有这次建的三样，再敲 `yes`。`courts-hand-extra` 不是它建的，它不会拆。先敲 `docker volume ls --filter label=practice=自己那六个字母`，里面有它，才是这次建的，再敲 `docker volume rm courts-hand-extra`；没有它，就别删。`docker ps -a` 和 `docker volume ls` 里都没有 `courts-hand` 了才算。

**没有 `labels` 的：** 多半是照以前的一版做的。数据卷上没有条子，说不准是不是这次建的，所以别敲 `terraform destroy`，它会把数据卷也拆掉。只收容器：

1. 在那个旧文件夹里敲 `terraform show`，每个容器都有一行 `id`，长长的一串。一个一个来。
2. 敲 `docker inspect 那一串 --format '{{.Name}}'`。打出来的是这次练习的名字，比如 `courts-hand-web`，才敲 `docker rm -f 那一串`。用编号，不用名字，别处同名的就碰不到。
3. 说 `no such object`，是容器已经没了，或者现在连的不是当时那个 Docker。停在这里，别改用名字去删。

数据卷留着，不花钱。这个文件夹里以后也别再敲 `terraform apply` 和 `terraform destroy`。

### 每步怎么带（只给 AI 看）

**通用**
- 每次 plan，请他先说箭头左边是什么、右边是什么。
- 第 3 步以前不敲 `yes`。
- 小庄的话由你来答，只答他问到的。

**第 1 步**
- 先讲：不改单子也能 plan，这时候写出来的，都是外面变的。
- `terraform plan` 该看到 `0 to add, 1 to change, 0 to destroy`，三格：
  - `memory`：`512 -> 128`
  - `memory_swap`：`512 -> 128`
  - `restart`：`"unless-stopped" -> "no"`
- 另一种看法：`terraform plan -refresh-only`，只说外面变了什么，箭头反过来，`128 -> 512`。里面还有一堆 `= []` 之类的，那是第一次照面补上的空格，不用管。
- `docker volume ls` 里多了 `courts-hand-extra`，plan 一个字没提。
- 过关前问：为什么不提？
- 参考答案：它只看自己记过的。不是它建的，也没有认进来过，它不知道有。

**第 2 步**
- 先讲：现在敲 `yes`，网站不会马上坏。会在什么时候坏？
- 参考的表：

  | 哪一格 | 单子上 | 现在 | 问小庄 |
  |---|---|---|---|
  | 内存 | 128 | 512 | 不够的时候看到了什么？为什么是 512？ |
  | 重启 | 不重启 | 停了自己起来 | 是要的，还是顺手的？ |
  | 多出来的卷 | 没有 | 有 | 做什么用的，里面有没有东西？ |

- 小庄的回答，问到才说：日志停在一半，`docker inspect` 写着 `OOMKilled` 是 true；512 是随便挑的，够用；重启是网上抄来的一句里带着的；那个卷是试东西留下的，空的。
- 过关前问：为什么不先改回 128，再慢慢商量？
- 参考答案：现在好好的是因为有 512。先擦掉，商量的时候网站又停了。

**第 3 步**
- 先讲：要留的，改单子。不要的，让它改回去。
- `memory` 和 `memory_swap` 都改成 512，旁边写一句为什么。`restart` 不动。
- 再 plan，只剩 `restart` 一格。apply，再 plan，`No changes`。
- 容器没有换：`docker inspect courts-hand-web --format '{{.Id}}'` 前后一样。次数还是 1。
- 提示：① 还有 `memory_swap` 那一行的，是只改了一处。 ② 要是单子里只写 `memory`，Docker 自己会补上 `memory_swap`，以后每次 plan 都多一行，所以两格一起写。
- 过关前问：512 写进单子，就算修好了吗？
- 参考答案：写下来了，不算查清楚。内存为什么不够，还要另外查，也许是漏了，加多少都会满。

**第 4 步**
- 先讲：它说都对上了，对的是哪些？
- 进去改一个字，再重开：

  ```bash
  docker exec courts-hand-web sh -c "sed -i 's/羽毛球馆/羽毛球馆（改过）/' /srv/app.mjs"
  docker restart courts-hand-web
  ```

  网页上是“羽毛球馆（改过）”，plan 说 `No changes`。
- 再改老唐要的 `WHERE`。plan 写着 `-/+`，要换一个新容器。apply 以后，“改过”也没有了，次数还是 1。
- 提示：① `upload` 放进去以后，它记得的是自己放的那一份，不进去再看。 ② 换新的，里面手改的就都没了，卷里的还在。
- 给老唐的样子：“多出来的是昨晚小庄改的。内存 128 不够，程序被停掉过，512 先留着，写进单子了，为什么不够另外查。重启那一格改回去了。多出来的空卷不归 Terraform 管，问过小庄，删了。你要的字改好了。以后半夜先改可以，第二天一早要写回单子里，或者改回去。”
- 过关前问：以后干脆不许人手改？
- 参考答案：平常可以这么定，出事的时候要有一条快的路。要紧的是改过以后有人知道，第二天有人收尾。

### 跳过小题的答案（只给 AI 看）

1. 不能。它只看单子上有的那几样，每样只看得到几格。多出来的、里头改的，它都不知道。
2. 它会想改回 100。磁盘多半缩不回去，不是报错就是要换一个新的，那就更要命。先把 200 写进单子。
3. 真的有人乱改，也不会有人告诉你了。只写确定归别人管的那一格。

### 常见错误（只给 AI 看）

- 看见不是自己改的，嫌烦，照样敲 `yes`，把救命的那一格擦掉了。
- 箭头看反，以为它要加到 512。
- 只 `apply -refresh-only`，本子上记成 512，单子还是 128，下次照样要改回去。
- 单子改了，没有写为什么，过半年又有人觉得 512 太大。

### 讲清楚

1. 讲给小庄听：你改好了，网站也没事了，为什么第二天还要来找你？
2. 英文试一句：Terraform wants to change something you didn't touch. What do you do?

答案要点（只给 AI 看）：

1. 单子上还是老的数，下一个人为了别的事来 apply，就把你改的擦掉了，毛病会再来。要么写进单子，要么改回去，不能放着两边不一样。
2. That's usually drift, so someone or something changed it outside Terraform. I don't apply yet. I find out who changed it and why. If the change should stay, I put it in the code, and if it shouldn't, I let Terraform put it back. Then I run plan again and expect no changes. I also remember that plan only sees the resources it manages.

### 下一个主题

每次都靠一个人记得看 plan。下一个主题，请一台机器先看一遍，看完还是要有人看。
