---
name: 端口、数据卷和环境变量
line: 容器里好好的，外面就是打不开。
need: 会写 Dockerfile，会开、看、删容器
time: 约 50 分钟
out: 一个打得开、改得了设置、删掉重开名单还在的小应用
where: docker-signup
checked: 2026-12-30
---
## 讲解

市集上有间奶茶铺，开在一只旧集装箱里。

第一天开张，老板在里面忙得热火朝天，一个客人也没有。中午他推门出去看，发现箱子朝着后巷，窗口对着墙。

第二天换了只新箱子。茶是能卖了，可昨天剩下的半桶珍珠，和旧箱子一起被拖走了。

第三天去了另一个市集，招牌上印着上一个市集的名字，刷在铁皮上，抠不掉。

三天，三件事，刚好是把东西放进容器以后，头三个会撞上的坎。

### 开一扇朝外的窗：端口

容器有自己的网络。里面的程序听着 8000，说的是它自己的 8000，和你电脑的 8000 没有关系。要把两边接起来：

```bash
docker run --rm --init -p 127.0.0.1:8081:8000 node:24-slim node -e "require('http').createServer((q,s)=>s.end('open\n')).listen(8000,'0.0.0.0')"
```

`-p 127.0.0.1:8081:8000` 从右往左读：容器里的 8000，接到这台电脑的 8081，只有这台电脑自己能进。浏览器里打开 `http://127.0.0.1:8081`，看见 `open`。看完了按 Ctrl + C，`--rm` 会把它收走。中间那个 `--init` 是请一位管事的站在门口，没有它，这一个听不见 Ctrl + C。

前面那段 `127.0.0.1` 常常被省掉，写成 `-p 8081:8000`。省了，就是对每一个网络都开，咖啡馆里同一个 Wi-Fi 的人也可能敲得进来，有些电脑上的防火墙还拦不住它。自己练习，一直写着。

接好了还打不开，多半是窗开对了，里面的人却背对着窗。程序自己写着听 `127.0.0.1`，在容器里，那是“只听容器自己”。外面来的不算自己。得听 `0.0.0.0`，意思是哪边来的都理。

Dockerfile 里的 `EXPOSE 8000` 是贴一张条子，说我用的是 8000。它不开窗。

### 会变的，别刷在铁皮上：环境变量

同一只箱子，要能去不同的市集。学校叫什么、连哪个数据库、是不是测试用的，这些会变的，不写死在镜像里，等开的时候再给：

`docker run -e CITY=Perth …`，里面的程序用 `os.environ` 或者 `process.env` 去读。要给的多了，写进一个文件，用 `--env-file`。

有两点容易想当然。环境变量是开容器的那一刻定下的，改了要重新开一个，`docker restart` 只是让原来那个再来一遍，用的还是老的。

另外，它藏不住秘密。能在这台电脑上用 Docker 的人，敲一句 `docker inspect` 就全看见了。给密码可以走这条路，比写进镜像强得多，只是别当它上了锁。

### 要留的东西，放在箱子外面：数据卷

容器里写的文件，跟着容器走。要留下来，就接一个外面的冰柜，这叫数据卷（volume）。先敲 `docker volume ls --filter name=tea-box`，空的，说明这个名字没人用。已经有一个，就换个名字，不然会写进人家的冰柜里：

```bash
docker run --rm -v tea-box:/box node:24-slim sh -c "echo pearls >> /box/left.txt; cat /box/left.txt"
```

`tea-box` 是冰柜的名字，没有就新建一个；`/box` 是它在容器里的位置。往 `/box` 里写的，其实写进了 `tea-box`。

把同一句敲两遍，第二遍打出两行。中间那个容器早就没了，冰柜没动。试完了，`docker volume rm tea-box` 把它撤掉，换过名字的，写新的那个。

接的位置要对准。程序把东西写在 `/data`，你却接在 `/box`，它不报错，就是一样也没留下。数据库的镜像尤其要看说明，它把数据放在哪，哪个版本开始换了地方，写得清清楚楚，也只有出事的人才去读。

### 还有一种接法

`-v` 前面写的要是一个路径，像 `-v "$PWD/notes:/box"`，接的就是你电脑上那个文件夹，叫绑定挂载（bind mount）。两边看的是同一份，你在编辑器里改，里面马上跟着变。

写代码的时候用它顺手。数据库这种自己管文件的，用起名字的数据卷，让 Docker 去管，Mac 上也快一些。

绑定挂载是真的把门打开了，容器里删，外面就没了。来路不明的镜像，别把你的用户文件夹接给它。只让它看，就在最后加 `:ro`。

### 打不开，留不住，改不动

| 看到的 | 去看看 |
|---|---|
| `Connection refused` | 有没有写 `-p`，数字左右有没有反，应用是不是还没起来 |
| 连上了又马上断，空的 | 程序听的是不是 `127.0.0.1` |
| `port is already allocated` | 那个端口有别人在用，换左边的数 |
| 重开以后数据没了 | 有没有接数据卷，接的地方对不对 |
| 改了设置没反应 | 是不是只 `restart`，没有重开 |

`docker rm` 不会带走起了名字的数据卷，这是好事。只是日子久了，数据卷越攒越多，`docker volume ls` 里一排名字，谁也不敢动。起名的时候多写两个字，以后的自己会谢你。

第四天，窗口朝着街，招牌换成了一块小黑板，珍珠放在外面的冰柜里。生意很好。晚上收摊，有人把冰柜的插头拔了，给手机充电。

## 主题 · 端口、数据卷和环境变量

### 开始前问

1. 有没有遇到过服务明明在跑，浏览器却打不开？后来是哪里的事？
2. 平时写 Python 多，还是写 JavaScript 多？电脑是 Mac 还是 Windows？

### 起始代码

先敲 `docker version`。看到 `Client` 和 `Server` 两段，就能用。只有上面一段，或者说连不上，是 Docker Desktop 没打开。没装过的，从 [Docker 官网](https://docs.docker.com/get-started/get-docker/)装；公司的电脑，先问能不能装，Docker Desktop 在大一点的公司里要付费。

用 Windows 的，在 Git Bash 里敲。命令里有 `/data` 这样斜线开头的路径，它会自作主张改成 `C:/…`，这时在命令最前面加上 `MSYS_NO_PATHCONV=1`。

Docker 这一组的文件都放进 `docker-signup`，每个主题一个小文件夹。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir docker-signup &&
cd docker-signup
```

终端说 `File exists`，是这里已经有一个 `docker-signup`，里面的文件没动。用 `ls docker-signup` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处都换掉。

这次会建两个容器、两个数据卷和一个镜像，名字都是 `desk` 开头。先看看有没有人用过这些名字：

```bash
docker ps -a --filter name=desk
docker volume ls --filter name=desk
docker images desk
```

三张表都是空的，才往下做。有东西，就停一下，把后面的 `desk` 都换成另一个词，比如 `desk2`，不接着用，更不删。数据卷最要当心：名字已经有了，Docker 不会说，会直接把旧的那个接上来。

再开一张单子，每建一样就记下来，最后只收单子上的。容器记编号：`docker run -d` 会打出一长串字母数字，那就是它的编号，抄前十二位就够。端口被占时它也会打，容器建好了，只是没开起来，一样要记。删容器用编号，不用名字。没打出编号，先看它说什么，再拿 `docker ps -a` 和开头那次对一对，说不准是谁的就留着。

在里面新建文件夹 `desk`，放两个文件。这是一个最小的前台：打开就看见学校的名字和报了名的人，交一个名字就记下来。只用 Python 自带的，不用装别的库。`app.py`：

```python
import os
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

SCHOOL = os.environ.get("SCHOOL", "还没起名的学校")
HOST = os.environ.get("HOST", "127.0.0.1")
FILE = Path(os.environ.get("DATA_DIR", "/data")) / "signups.txt"


class Handler(BaseHTTPRequestHandler):
    def reply(self, text):
        body = text.encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        names = FILE.read_text() if FILE.exists() else ""
        self.reply(f"{SCHOOL}\n{names}")

    def do_POST(self):
        size = int(self.headers.get("Content-Length", 0))
        name = self.rfile.read(size).decode().strip()
        FILE.parent.mkdir(parents=True, exist_ok=True)
        with FILE.open("a") as file:
            file.write(name + "\n")
        self.reply("ok\n")


print(f"listening on {HOST}:8000", flush=True)
HTTPServer((HOST, 8000), Handler).serve_forever()
```

`Dockerfile`：

```dockerfile
FROM python:3.14-slim
WORKDIR /app
COPY app.py ./
CMD ["python", "app.py"]
```

**写 JavaScript 的，换成这一套**，`app.mjs`：

```js
import { createServer } from 'node:http';
import { appendFile, mkdir, readFile } from 'node:fs/promises';
import { text } from 'node:stream/consumers';

const SCHOOL = process.env.SCHOOL ?? '还没起名的学校';
const HOST = process.env.HOST ?? '127.0.0.1';
const DIR = process.env.DATA_DIR ?? '/data';
const FILE = DIR + '/signups.txt';

const server = createServer(async (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.method === 'POST') {
    const name = (await text(req)).trim();
    await mkdir(DIR, { recursive: true });
    await appendFile(FILE, name + '\n');
    return res.end('ok\n');
  }
  const names = await readFile(FILE, 'utf8').catch(() => '');
  res.end(`${SCHOOL}\n${names}`);
});

server.listen(8000, HOST, () => console.log(`listening on ${HOST}:8000`));
```

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY app.mjs ./
CMD ["node", "app.mjs"]
```

在 `desk` 里做好镜像：`docker build -t desk:1 .`。代码从头到尾不用改，这次只动开容器的那一句。

### 跳过小题

1. （第 1 步）`-p 127.0.0.1:8080:8000`，浏览器里打开哪个数？
2. （第 1 步）程序听的是 `0.0.0.0`，开的时候写 `-p 127.0.0.1:8080:8000`。同一个 Wi-Fi 的人进得来吗？
3. （第 2 步）改了 `--env-file` 用的那个文件，存好了，再 `docker restart`，页面没变。是文件没存上吗？
4. （第 3 步）两个容器接着同一个数据卷。在一个里报的名，另一个看得到吗？

### 学完能做到

- 把容器里的端口接出来，只给自己的电脑用，打不开时知道查哪两处。
- 用环境变量换设置，不改镜像；说得出它为什么不算保密。
- 用数据卷把数据留在容器外面，删掉重开还在。

### 不讲

容器之间怎么互相找到、Compose、数据卷怎么备份、线上怎么存密码。

### 依据

[Docker：把端口接出来](https://docs.docker.com/engine/network/port-publishing/)、[Docker：数据卷](https://docs.docker.com/engine/storage/volumes/)、[Docker：绑定挂载](https://docs.docker.com/engine/storage/bind-mounts/)、[Docker：docker run 的选项](https://docs.docker.com/reference/cli/docker/container/run/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不写 `-p` 开一次，再写上 `-p 127.0.0.1:8080:8000` 开一次，都打不开；找出第二个原因，再开一次 | 先后遇到两种打不开；最后浏览器里看到“还没起名的学校”；两处原因各说得出一句 |
| 2 | 不改代码，把学校的名字换成自己起的；再用 `docker inspect` 找到它 | 页面第一行变了；在 `inspect` 里看见了同样的字，说得出密码走这里要注意什么 |
| 3 | 报两个名字，删掉容器重开，名单没了；接上一个叫 `desk-data` 的数据卷，再来一遍 | 第一遍重开是空的，第二遍重开两个名字都在 |
| 4 | 同时开两个：8080 一个学校，8081 另一个学校，各有各的名单；最后照单子收拾 | 两个页面名字和名单都不同，镜像只有一个；单子上的都划掉了，原来就有的一样没少 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 第一次：`docker run -d --name desk desk:1`。第二次之前，先用刚抄下的编号 `docker rm -f 编号`，每次重开都要，单子上的编号也跟着换。
- 先请他自己查，别直接说。两样线索：`docker ps` 的 `PORTS` 那栏，`docker logs desk` 的第一行。
- 必讲：没有 `-p`，外面根本没有路。有了 `-p`，`docker logs` 里写的却是 `listening on 127.0.0.1:8000`，它只听容器自己。代码从 `HOST` 读地址，开的时候加 `-e HOST=0.0.0.0`。
- 提示：① 两次报错一样吗？第一次多半是 refused，第二次多半是连上了又断，或者说空的回应。 ② 日志里写它在听哪里？ ③ 代码第二个 `os.environ` 或 `process.env`，叫什么名字？
- `/data` 这时候写在容器里，先不管。
- 过关前问：听 `0.0.0.0`，是不是全世界都能进来了？
- 参考答案：不是，那只是在容器里面谁来都理。外面能不能进，看 `-p` 前面写的地址，`127.0.0.1` 就只有这台电脑。

**第 2 步**
- 只说要求，不给写法。
- 必讲：开容器的那一刻定下来，要换就删掉重开。`docker inspect desk` 里有 `Env`，明明白白写着。
- 提示：① 代码里读的是哪个名字？ ② 再加一个 `-e SCHOOL=河边学校`。 ③ Windows 上中文变乱码，就换成英文的名字。
- 多了以后，写进 `desk.env`，一行一个 `名字=值`，用 `--env-file desk.env`。里面要是有密码，写进 `.gitignore`。
- 过关前问：把学校的名字写进 Dockerfile 的 `ENV`，行不行？
- 参考答案：当默认值可以。每个学校不一样的，写进去就得给每个学校做一个镜像。密码不能写，会留在镜像里。

**第 3 步**
- 报名用这句：`curl -d xiaolin http://127.0.0.1:8080/`，看名单用浏览器或 `curl http://127.0.0.1:8080/`。
- 先请他猜，`docker rm -f` 再重开，名单还在不在。
- 必讲：`-v desk-data:/data`，左边是名字，右边是容器里的位置，要和程序写的地方一样。
- 提示：① 代码把名单写在哪个文件夹？ ② 第一次用这个名字，Docker 会新建；早就有的，它一声不响接上旧的，所以开头先看过一遍。 ③ `docker volume inspect desk-data` 看得到它真的在。
- 故意接错一次，接在 `/box`，看名单又没了，也没有报错。
- 过关前问：数据卷就等于备份了吗？
- 参考答案：不是。它只有一份，误删了、写坏了，就都没了。备份要另外抄一份，放到别处，还要试过能恢复。

**第 4 步**
- 只说要求，不给写法。名字、端口、学校、数据卷，四样都要不同。
- 必讲：同一个镜像，靠开的时候给的东西不同，变成两个学校。右边的 8000 两个都一样，因为各在各的容器里；左边的要不同。
- 提示：① `--name desk-b`。 ② `-p 127.0.0.1:8081:8000`。 ③ `-v desk-b-data:/data`，用同一个数据卷会怎样，也可以试。
- 收拾：请他把单子念一遍，单子上有的才删。照原来的名字做下来，是 `docker rm -f` 后面写那两个编号；`docker volume rm desk-data desk-b-data`，里面的名单找不回来；`docker image rm desk:1`。第 3 步接错时另起了名字的数据卷，也该在单子上。不在单子上的，长得再像也不碰，先弄清是谁的。
- 过关前问：为什么不用 `docker volume prune --all`？
- 参考答案：它会把所有没接着容器的数据卷都删掉，别的项目停着没用的也算，删了没有回收站。一个一个写名字。

### 跳过小题的答案（只给 AI 看）

1. 8080，左边是这台电脑的。
2. 进不来。`0.0.0.0` 说的是容器里面，外面那扇窗只给这台电脑开。
3. 不是。那个文件只在开容器的时候读一次，要删掉重开。
4. 看得到。容器是两个，冰柜是同一个。

### 常见错误（只给 AI 看）

- 数字写反，`-p 8000:8080`。左边是外面，右边是里面。
- 选项写在镜像名字后面，`docker run desk:1 -p …`，它就当成给程序的话了。选项都写在镜像前面。
- `Conflict. The container name "/desk" is already in use`：`docker ps -a` 里找到它的编号，单子上有，是自己刚才开的，先删旧的再开；单子上没有，就换个名字。
- 写成 `-p 8080:8000`，对整个网络都开了。练习一直带着 `127.0.0.1`。
- `docker stop desk` 要等上几秒：它是容器里的头一个程序，没有写怎么听“请停下”。练习里直接 `docker rm -f 编号`；正式的，要自己写收尾。

### 讲清楚

1. 同事的容器在跑，日志也正常，浏览器就是打不开。你问他哪两件事？
2. 英文试一句：Where should data live if containers can be thrown away?

答案要点（只给 AI 看）：

1. 有没有把端口接出来，左右有没有写反；程序在容器里听的是 `0.0.0.0` 还是 `127.0.0.1`。
2. Outside the container, in a named volume or a database service. Then I can remove the container, start a new version, and the data is still there.

### 下一个主题

用 Compose 同时跑应用和数据库。
