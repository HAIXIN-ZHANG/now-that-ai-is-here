---
name: 先让机器看一遍 plan：它停得住什么，停不住什么
line: 剪以前，他把手按在你头顶上，说一遍。
need: 做过这一组前面几个主题；会一点 JavaScript
time: 约 60 分钟
out: 一个 ci.mjs，要丢数据的单子过不去，过得去的也还要有人看
where: courts-check
checked: 2026-12-31
---
## 讲解

阿财剃头，剪以前先说一遍。

两边推短，后面不动，前面剪到这里。他用手指夹住一绺，给你看镜子。是不是？你点了头，他才拿剪刀。

街上年轻的店不这样，坐下来就推，推完了问，还可以吧？头发是接不回去的。

### 说一遍，这件事本身

几个人一起改一份单子，改好了，提上来，等别人看。看的人光看改了哪几个字，不够。一个词换一个词，可能是当场改，也可能是拆了重来，要念过 plan 才知道。

所以有人提上来，就让一台机器先念一遍，把念出来的贴在旁边。这叫放进 CI。

机器做的几样，都不动真的东西。排版齐不齐，`terraform fmt -check`。写得通不通，`terraform validate`，用了一个没有的名字，这里就停了。最后念单子，`terraform plan`。前面不过，后面就不必念。

### 有几句话，要它喊出来

plan 印出来，有时候三百行。看的人一早上看了四份，第五份，眼睛从上面滑过去了。

阿财有个毛病，也算好处。平常他说话声音小，推子一响就听不见。只有剪到两样地方，他会停下来，大声问：鬓角要不要？刘海要不要？

因为这两处，剪错的人回来找过他。

plan 可以另外存成机器读得懂的一份，一样一样，写着打算怎么做，加，改，还是拆。写几行程序去读，只认自己最怕的那几件：有没有要拆数据卷的，有没有把门开给所有人的。有，就停下来，红的，写清楚是哪一样。

规矩别多。什么都喊的人，喊到第三天就没有人抬头了。

### 你点头的那一份

镜子里你点了头，电话响了，阿财去接。回来的时候，换了他徒弟拿着剪刀，徒弟说，知道了，两边推短，后面推短。

你点头的不是这一个。

所以念的时候，把那一份存下来，`plan -out=plan.out`，看过了，拿着同一份去做，`apply plan.out`。中间要是有别人先动过手，它不认，说这份已经旧了：

```text
Error: Saved plan is stale
```

那就重新念一遍。

存下来的那一份，里面什么都有，密码也在里面，明明白白的。屏幕上印出来是遮住的，文件里没有遮。所以别把它挂在谁都能下载的地方。

### 停不住的

全都过了，绿的，只是说它不认得什么不对。它不知道今天是比赛报名的日子，不知道 128 够不够，也不知道云那边真的做起来，会不会半路说没有权限。念得通，不等于做得成。

还有，机器念的是提上来的那份单子，单子里写了什么，它就跟着走。陌生人提上来的，先看过，再让它拿着你的钥匙去念。

阿财店里的镜子边上贴着一张纸，写着，剪前请看清楚。字是他女儿写的。

有个老客人闭着眼睛，每次都点头，从来没有看过镜子。阿财照样说一遍，手按在他头顶上，说完了，等一会儿。

## 主题 · 先让机器看一遍 plan：它停得住什么，停不住什么

### 开始前问

1. 你们提上来的改动，现在有哪几样是机器先看的？
2. 你最怕单子里出现的，是哪一两件事？
3. `terraform version`、`docker version`、`node --version` 都打得出字吗？

全在自己电脑上，用 Docker，不用云，不花钱，也不用真的放上 GitHub，`node ci.mjs` 就当是那台机器。第一次 `terraform init` 要下载 Docker 的 provider，几十 MB；`node:24-slim` 没有用过的，还要下载三百多 MB。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
老唐：上礼拜有人改了数据卷的名字，检查是绿的，我也看过，点了通过。
订场的次数全没了。我真的看过，三百行，我没看见。
这种要让它停下来。别的不要乱停，不然大家又不看了。
```

`cd` 到平时放练习的地方，新建文件夹 `courts-check`，已经有同名的，别覆盖，也别接着用，里面可能有旧的 `terraform.tfstate`，换个名字新建。里面放四个文件。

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
  name = "courts-check-bookings"

  labels {
    label = "practice"
    value = "kqxtmz"
  }
}

resource "docker_container" "web" {
  name    = "courts-check-web"
  image   = docker_image.node.image_id
  command = ["node", "/srv/app.mjs"]
  env     = ["WHERE=给教练试的", "DB_PASSWORD=${var.db_password}"]
  init    = true

  memory      = 128
  memory_swap = 128

  ports {
    ip       = "127.0.0.1"
    internal = 3000
    external = 3340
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

`ci.mjs`，那台机器：

```js
import { spawnSync } from 'node:child_process';

// 自动检查要做的几步，一步不过就停。只念单子，不动手
const steps = [
  ['排版', ['fmt', '-check', '-recursive', '-diff']],
  ['取 provider', ['init', '-input=false', '-lockfile=readonly']],
  ['写得通不通', ['validate']],
  ['念单子', ['plan', '-input=false', '-lock-timeout=30s', '-out=plan.out']],
];
for (const [name, args] of steps) {
  const done = spawnSync('terraform', [...args, '-no-color'], { encoding: 'utf8' });
  console.log((done.status === 0 ? '过了  ' : '没过  ') + name);
  if (done.status !== 0) { console.log(done.stdout + done.stderr); process.exit(1); }
}
const shown = spawnSync('terraform', ['show', '-json', 'plan.out'], { encoding: 'utf8', maxBuffer: 50e6 });
const { check } = await import('./rules.mjs');
const { lines, stop } = check(JSON.parse(shown.stdout));
console.log('\n' + lines.join('\n'));
console.log(stop ? '\n停：要人看过，说明白，才能往下' : '\n没有要停的，还是要有人看一眼');
process.exit(stop ? 1 : 0);
```

`rules.mjs`，规矩写在这里，现在一条也没有：

```js
// plan 是 terraform show -json 打出来的那一份
export function check(plan) {
  const lines = [];
  for (const one of plan.resource_changes ?? []) {
    const what = one.change.actions.join('+');
    if (what !== 'no-op' && what !== 'read') lines.push(what + '  ' + one.address);
  }
  return { lines, stop: false };
}
```

`.gitignore`，五行：`docker-here.txt`、`.terraform/`、`*.tfstate`、`*.tfstate.*`、`plan.out`。

密码是假的，从环境变量给，每开一个新终端都要敲一次：

```bash
export TF_VAR_db_password=fake-only-for-practice
```

PowerShell 是 `$env:TF_VAR_db_password = "fake-only-for-practice"`。

先看看 Docker 里有没有人用过这些名字。在 `courts-check` 里敲，Mac 和 Linux 用这一段：

```bash
D=$(docker context inspect --format '{{.Endpoints.docker.Host}}')
ID=$(docker info --format '{{.ID}}')
case "$D" in unix://*|npipe://*) NOW="${ID:+$D $ID}" ;; *) NOW= ;; esac
if [ -n "$NOW" ] && [ ! -e docker-here.txt ] && [ ! -e terraform.tfstate ]; then echo "$NOW" > docker-here.txt; fi
if [ -n "$NOW" ] && [ "$NOW" = "$(cat docker-here.txt)" ]; then
  unset DOCKER_CONTEXT; export DOCKER_HOST="$D"
  docker ps -a --filter name=courts-check &&
  docker volume ls --filter name=courts-check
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
  docker ps -a --filter name=courts-check
  docker volume ls --filter name=courts-check
} else {
  "停。没连上，或者不是开头那个 Docker：$D"
}
```

Docker 可以连到别的电脑上去，一台电脑上也可能开着两个。头一次敲，它把连的是哪一个记进 `docker-here.txt`；以后每次都拿来对，对得上，才让 Terraform 也连同一个，免得建在一边，拆的是另一边。每开一个新终端，还有最后拆以前，都在这个文件夹里把它再敲一遍，那时候看到的，应该只有这次建的。

写着“停”的，别往下做，也别删了 `docker-here.txt` 硬过，先弄清现在连的是谁。文件夹里有旧的 `terraform.tfstate`、没有 `docker-here.txt`，也会停：那是照以前的一版做的，留着别动，换个新文件夹从头来，自己写的抄过去；旧的那一套想收，照后面“清理”里“没有 `labels` 的”那一段做，不敲 `terraform destroy`。

头一次两张表都是空的，才往下做。报了错，先停下来查。有东西，就把 `main.tf` 和后面的 `courts-check` 都换成另一个词，比如 `courts-check2`，换好再看一遍，不接着用，更不删。数据卷最要当心：名字已经有了，Terraform 不会说，会直接把旧的那个接上来，收尾的时候再当成自己的删掉。所以单子里给它贴了一张条子，`labels` 那一段。敲第一次 apply 以前，把 `kqxtmz` 换成自己随便按的六个字母。记进笔记，收尾时靠它认。

然后 `terraform init`，`terraform apply`，再 `node ci.mjs`，四样都过了，才开始。

### 跳过小题

1. （第 1 步）`fmt`、`validate` 都过了，`plan` 说要拆一台数据库。前面两样为什么没有拦？
2. （第 2 步）规矩写成“只要有东西要拆就停”。过一个月会怎样？
3. （第 3 步）早上看过的 plan，下午才 apply，中间有别人改过。它会照早上那份做吗？

### 学完能做到

- 说得出排版、写得通、念单子这三样各拦得住什么。
- 读 plan 的 JSON，只拦真的怕的那两件。
- 看过哪一份，就做哪一份；存下来的那份当作秘密收好。

### 不讲

真的接上 GitHub Actions 怎么写、机器怎么拿到云的权限（用短的、只能看的）、现成的查单子的工具。

### 依据

[Terraform：自动跑的时候怎么做](https://developer.hashicorp.com/terraform/tutorials/automation/automate-terraform)、[plan](https://developer.hashicorp.com/terraform/cli/commands/plan)、[plan 的 JSON 长什么样](https://developer.hashicorp.com/terraform/internals/json-format)、[show](https://developer.hashicorp.com/terraform/cli/commands/show)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 弄坏三次，每次先猜停在哪一步：多一个空格、写错一个小名、数据卷换名字 | 前两次停了，第三次是绿的；说得出为什么 |
| 2 | 在 `rules.mjs` 里加第一条：要拆数据卷就停。再加第二条：端口不是只给自己电脑的，就停 | 两种都停，写得出是哪一样；只改 `WHERE` 的那种照样过 |
| 3 | 看过一份 plan，让别人先动了手，再拿旧的那份去做 | 看到 `Saved plan is stale`；说得出 `plan.out` 为什么不能随便放 |
| 4 | 写一段给老唐：哪些会停，哪些停不住，绿了以后谁还要看什么 | 停不住的至少写了三样 |

### 清理

不花钱，可是容器还开着。先看单子里有没有 `labels` 那一段，两种收法不一样。

**有 `labels` 的：** 在 `courts-check` 里，先把开头认 Docker 的那一块再敲一遍，没有写“停”，也没有报错，再在同一个终端里敲 `docker volume ls --filter label=practice=自己那六个字母`，这次的数据卷都在里面，才敲 `terraform destroy`；少了哪一个，那个就不是这次建的，停下来，别拆。敲了以后，看清楚只有这次建的三样，再敲 `yes`。`docker ps -a` 和 `docker volume ls` 里没有 `courts-check` 才算。`plan.out` 也删掉。

**没有 `labels` 的：** 多半是照以前的一版做的。数据卷上没有条子，说不准是不是这次建的，所以别敲 `terraform destroy`，它会把数据卷也拆掉。只收容器：

1. 在那个旧文件夹里敲 `terraform show`，每个容器都有一行 `id`，长长的一串。一个一个来。
2. 敲 `docker inspect 那一串 --format '{{.Name}}'`。打出来的是这次练习的名字，比如 `courts-check-web`，才敲 `docker rm -f 那一串`。用编号，不用名字，别处同名的就碰不到。
3. 说 `no such object`，是容器已经没了，或者现在连的不是当时那个 Docker。停在这里，别改用名字去删。

数据卷留着，不花钱。这个文件夹里以后也别再敲 `terraform apply` 和 `terraform destroy`。

### 每步怎么带（只给 AI 看）

**通用**
- `ci.mjs` 只念，不动手。真的要 apply，另外敲，而且先看过。
- 每次弄坏，看完就改回来，再跑一次，四样都过了才往下。
- 别叫他把 `plan.out` 或者它的 JSON 贴给你，里面有密码。

**第 1 步**
- 先讲：越便宜的检查放得越前。
- 三次：
  - `image` 后面删掉两个空格，停在“排版”，会印出要怎么改；
  - `docker_volume.bookings.name` 写成 `booking`，停在“写得通不通”，写着 `Reference to undeclared resource`；
  - `courts-check-bookings` 换成 `courts-check-booked`，四样都过，下面写着两样 `delete+create`，还是“没有要停的”。**不 apply。**
- 提示：① “取 provider”那步没过的，是没有先 `terraform init`，少了 `.terraform.lock.hcl`。 ② 第三次请他找，绿的旁边哪两行该看。
- 过关前问：第三次，检查坏了吗？
- 参考答案：没有。写得都对，打算也算得出来。没有人告诉过它，这件事是要紧的。

**第 2 步**
- 先讲：一样改动在 JSON 里长这样，`one.type` 是哪一种，`one.change.actions` 是一排打算，拆了重来是 `["delete", "create"]`，`one.change.after` 是做完的样子。
- 第一条：种类是 `docker_volume`，打算里有 `delete`，就 `stop`，写上为什么。
- 第二条：`after.ports` 里每个 `ip`，不是 `127.0.0.1` 就停。
- 该看到：换卷的名字，写着 `停  delete+create  docker_volume.bookings：会丢掉里面的东西`，最后退出码是 1。端口改成 `0.0.0.0`，也停。只改 `WHERE`，是换一个容器，不停。
- 提示：① 要拆的那一样，`after` 是 `null`，写 `one.change.after?.ports ?? []`。 ② 用 `includes('delete')`，别拿整排去比，次序有时候是反的。
- 过关前问：容器也是拆了重来，为什么不停？
- 参考答案：它里面没有舍不得的，天天都会换。这也喊，大家就不听了。

**第 3 步**
- 先讲：看过的和做的，是不是同一份？
- 把 `WHERE` 改成甲的字，`node ci.mjs`，留下 `plan.out`。再改成乙的字，直接 `terraform apply`，当作别人先动了手。再敲 `terraform apply plan.out`，该看到 `Saved plan is stale`。
- 改回甲的字，重新念，看过，`terraform apply plan.out`。它不再问 `yes`，因为拿着这份来，就是点过头的。
- 找密码：自己敲 `terraform show -json plan.out`，在里面搜 `fake-only`，有。`terraform show plan.out` 印出来的是遮住的。看完就删。
- 提示：① 真的机器上，这份要有个期限，只有那个流程拿得到。 ② 念的时候就要连得上真的东西，所以给它的权限，能只看就只看。
- 过关前问：下午重新念一遍，直接做，不给人看，行不行？
- 参考答案：那就不是看过的那份了。中间变了什么，没有人知道。

**第 4 步**
- 停不住的，常见的几样：
  - 不是数据卷，可是一样装着东西的，规矩里没有写；
  - 数字对不对，128 够不够；
  - 念得通，做到一半说没有权限，或者名字被人用了；
  - 没有走这里，直接在外面改的；
  - 今天该不该做。
- 给老唐的样子：“以后要拆数据卷的、把端口开给所有人的，会红，写着是哪一样。换容器不会红。绿了只是没有这两样，还是要有人看最后一行的三个数，和写着 `delete` 的每一行。看过的那份存着，就照它做，中间有人动过，它会叫你重来。真的要拆的那次，要两个人看过，先备份，再放行，不要把规矩删了。”
- 过关前问：真的有一次就是要拆那个卷，怎么放它过去？
- 参考答案：留一条要写名字、写理由的路，只放这一次、这一样。不是把规矩关掉。

### 跳过小题的答案（只给 AI 看）

1. 它们只看单子写得对不对，不去看外面有什么。拆不拆，念了才知道。
2. 天天都红，大家点惯了放行，真的要紧的那次也跟着放过去。
3. 不会。它看得出中间有人动过，会说这份旧了，要重新念。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`rules.mjs`：

```js
const keep = ['docker_volume']; // 里面装着东西的

export function check(plan) {
  const lines = [];
  let stop = false;
  for (const one of plan.resource_changes ?? []) {
    const { actions, after } = one.change;
    const what = actions.join('+');
    if (what === 'no-op' || what === 'read') continue;
    const reasons = [];
    if (actions.includes('delete') && keep.includes(one.type)) reasons.push('会丢掉里面的东西');
    for (const port of after?.ports ?? []) {
      if (port.ip !== '127.0.0.1') reasons.push('端口 ' + port.external + ' 对所有网卡开着');
    }
    if (reasons.length) stop = true;
    lines.push((reasons.length ? '停  ' : '    ') + what + '  ' + one.address + (reasons.length ? '：' + reasons.join('，') : ''));
  }
  if (!lines.length) lines.push('什么也不用改');
  return { lines, stop };
}
```

### 常见错误（只给 AI 看）

- 检查绿了，就没有人再看 plan。
- 在 CI 里直接 `apply -auto-approve`，看过的和做的不是同一份。
- 拿 plan 印出来的字去找 `destroy`，换个版本字就变了。读 JSON。
- 把 `plan.out` 传上去当附件，谁都下载得到。

### 讲清楚

1. 讲给小庄听：检查都绿了，为什么老唐还要看一眼？
2. 英文试一句：What would you check automatically in a Terraform pull request?

答案要点（只给 AI 看）：

1. 绿只是说没有碰到我们写下来的那两件事。它不知道别的地方装没装东西，也不知道今天合不合适，所以最后还要有人看要拆的那几行。
2. Formatting and validation first, because they're cheap. Then a plan, saved to a file, and a small check that reads the plan as JSON and stops if something holding data would be deleted or a port would be open to everyone. A person still reviews the plan, and we apply that exact saved plan, so if anything changed in between it's rejected as stale. The plan file can contain secrets, so I limit who can download it.

### 下一个主题

这一组到这里为止。拿一个你自己用 Docker 开着的小东西，照这样写成单子，拆一次，再搭一次，看看少了什么。
