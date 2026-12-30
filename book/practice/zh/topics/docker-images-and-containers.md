---
name: 镜像和容器
line: 删掉重开一个，怎么昨天写的东西没了？
need: 会在终端里运行命令
time: 约 40 分钟
out: 从同一个镜像开出两个容器，亲眼看过东西留在哪、什么时候没的
checked: 2026-12-30
---
## 讲解

楼下便利店的泡面，每一杯出厂时都一样。同事买了一杯，你也买了一杯。他往自己那杯里打了个蛋，你这杯不会跟着多出一个蛋来。

他吃完，把杯子扔了，蛋也就没了。再买一杯，还是出厂的样子。

镜像和容器，差不多就是这么回事。

### 封好的那一款，和泡开的这一杯

镜像（image）是工厂里封好的：一个能跑起来的程序，连同它要用的语言、库和系统里的小工具，全打包在一起。封好就不改了，谁拿到都一样。

容器（container）是从镜像开出来的一杯，正在跑着，或者跑过了停在那里。一个镜像可以开很多个容器，各有各的进程和文件，互不相干。

这样做，图的是把“在我电脑上是好的”这句话说到做到。你的电脑上是 Python 3.14，他的是 3.11；你装过某个库，他没有。把这些一起封进去，他打开的就是你试过的那一杯。

### 名字后面那一截

```bash
docker run --rm node:24-slim node -e "console.log(process.version)"
```

`node:24-slim` 是镜像的名字，冒号后面叫标签（tag），说的是哪一款：24 版，瘦身过的。电脑上没有，它就去 Docker Hub 取，那是放公共镜像的地方。取过一次就留在电脑里，第二次不用再取。

不写标签，它当你要 `latest`。这个词听着像“最新的”，其实只是一个普通的标签，今天指这个，明天可能指那个。写进项目里的，把版本写明白。

标签也能换里面的东西。`24-slim` 隔一阵就会换成修过漏洞的新货，名字不变。多数时候这是好事，只是别以为名字一样，东西就一个字节都不差。

镜像后面跟着的，是进去以后要做的事。上面那句做完就结束，`--rm` 是说结束以后把这杯收走。

### 它活多久，看里面那一个

容器里总有一个主进程，就是开的时候叫它做的那件事。它在，容器就在；它做完了，或者摔倒了，容器跟着停下。

所以有时候 `docker run -d` 说得好好的，还回了你一长串编号，`docker ps` 里却找不到它。没有出错，它只是没活干，已经下班了。`docker ps` 只看还在跑的，`docker ps -a` 才连停下的一起看。停下的原因在 `docker logs` 里，那是它说过的话。

`-d` 是放到后面去跑，把终端还给你。`--name` 给它起个名字，不起的话，Docker 会替你起一个，形容词加上一位科学家的姓。

### 停，和扔，是两回事

`docker stop` 是把它按停，里面写过的文件还在，`docker start` 又接着来。

`docker rm` 是连杯子带蛋一起扔。再 `docker run`，是从同一个镜像重新开一杯，干干净净，昨天的一个字也没有。

很多人第一次丢东西就在这里：把数据库跑在容器里，录了一下午，然后为了改一个参数，删掉重开。所以有一条规矩：容器随时可以扔，要留的东西，别放在它肚子里。放哪儿，后面有一个主题专门讲。

这不是缺点。随时能扔，才敢随时换新的。

### 它不是一台小电脑

和虚拟机比，容器轻得多。虚拟机连操作系统的内核都自带一份；容器用外面那台机器的内核，只是给进程围了一圈，让它看见自己的文件、自己的网络。所以它开起来往往不到一秒。

常见的镜像都是 Linux 的。Mac 和 Windows 没有 Linux 内核，Docker Desktop 就在后面悄悄开了一台很小的 Linux 虚拟机，所有容器都挤在里头。它吃内存和硬盘，多半是因为这个。

围的那一圈也不是保险箱。来路不明的镜像，和来路不明的程序一样，不要随便跑。

### 几个词，对着看

| 你说的 | 它听到的 |
|---|---|
| `docker images` | 有哪几款，占多大 |
| `docker ps -a` | 开过几杯，停着的也算 |
| `docker exec` | 到正在跑的那一杯里，再做一件事 |
| `docker rm` | 扔掉这一杯 |
| `docker image rm` | 连这一款也不要了，下次要重新取 |

同事第二天又买了一杯，忘了打蛋。他尝了一口，说今天的味道不对。便利店的人说，出厂就是这个味道，昨天的才不对。

## 主题 · 镜像和容器

### 开始前问

1. 听过“在我电脑上是好的”吗？那次后来发现差在哪里？
2. 电脑是 Mac 还是 Windows？平时写 Python 多，还是写 JavaScript 多？

### 起始代码

先敲 `docker version`。看到 `Client` 和 `Server` 两段，就能用。只有上面一段，或者说连不上，是 Docker Desktop 没打开。没装过的，从 [Docker 官网](https://docs.docker.com/get-started/get-docker/)装；公司的电脑，先问能不能装，Docker Desktop 在大一点的公司里要付费。

用 Windows 的，在 Git Bash 里敲。命令里有 `/data` 这样斜线开头的路径，它会自作主张改成 `C:/…`，这时在命令最前面加上 `MSYS_NO_PATHCONV=1`。

这次不写文件，只敲命令。会下载一个官方的 Python 镜像，约 46 MB，解开以后一共占约 200 MB（2026-12-30 看到的大小）。平时写 JavaScript 的，把下面的 `python:3.14-slim` 都换成 `node:24-slim`，约 84 MB，一共占约 350 MB，`python -c "print('你好')"` 换成 `node -e "console.log('你好')"`，别的一样。

先看一眼现在有什么，抄下来，别碰原来就有的：

```bash
docker ps -a
docker images
docker system df
```

再开一张单子，记自己开的容器。`docker run -d` 会打出一长串字母数字，那就是它的编号，抄前十二位就够。删容器用编号，不用名字。没打出编号，先看它说什么，再拿 `docker ps -a` 和开头那次对一对，说不准是谁的就留着。

### 跳过小题

1. （第 1 步）同一句 `docker run`，为什么第二次快得多？
2. （第 2 步）在一个容器里新建了文件，从同一个镜像开的另一个容器看得到吗？
3. （第 3 步）用 `docker run --rm` 开的容器，里面写了一份名单，然后 `docker stop`。还能 `docker start` 回来拿吗？
4. （第 3 步）一个容器的主进程是 `sleep 60`。过两分钟，`docker ps` 里还有它吗？

### 学完能做到

- 说得出镜像和容器各是什么，一个镜像能开几个容器。
- 开、看、进去、停、删一个容器，知道每一步东西还在不在。
- 收拾干净自己开过的，不碰别人的。

### 不讲

自己做镜像、端口、怎么把数据留下来、Compose、镜像里一层一层是怎么存的。

### 依据

[Docker：容器是什么](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)、[Docker：镜像是什么](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/)、[Docker：docker run](https://docs.docker.com/reference/cli/docker/container/run/)、[Docker：清理不用的东西](https://docs.docker.com/engine/manage-resources/pruning/)、[Docker Hub：python](https://hub.docker.com/_/python)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把 `docker run --rm python:3.14-slim python -c "print('你好')"` 跑两遍，再看 `docker images` 和 `docker ps -a` | 第二遍没有再下载；镜像多了一个，容器一个也没多；说得出 `--rm` 做了什么 |
| 2 | 从同一个镜像开两个一直开着的，叫 `box-a` 和 `box-b`；在 `box-a` 里写一个名单，再去 `box-b` 里找 | 两个都在 `docker ps` 里；`box-b` 说没有这个文件 |
| 3 | 停掉 `box-a` 再打开，看名单；删掉它、用同样的名字重开，再看；最后开一个什么也不做的 `box-c` | 停了再开，名单还在；删了重开，没有了；`box-c` 只在 `docker ps -a` 里，写着 `Exited (0)` |
| 4 | 收拾：照单子删掉自己开的容器，看占了多少，再决定镜像留不留 | 和开头抄的那张对得上，只多了自己决定留下的那个镜像 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：这一句做了三件事，没有就下载，开一个容器，在里面跑后面那句。
- 必讲：`--rm` 是跑完就把容器删掉，所以 `docker ps -a` 里找不到。镜像还留着。
- 提示：① 第一遍多出来的那几行在做什么？ ② `docker images` 看的是镜像，`docker ps -a` 看的是容器。 ③ 去掉 `--rm` 再跑一次，比一比。
- 去掉 `--rm` 多出来的那一个，从 `docker ps -a` 里抄下它的编号，第 4 步一起删。
- 过关前问：你的电脑上装的 Python 是几，和这次跑的有关系吗？
- 参考答案：没关系，用的是镜像里带的那一个。电脑上一个都没装也能跑。

**第 2 步**
- 给他开第一个的写法，第二个自己来：`docker run -d --name box-a python:3.14-slim sleep infinity`。
- 必讲：`sleep infinity` 就是一直睡着，给容器一件做不完的事，它才不会停。`docker exec` 是到正在跑的容器里再做一件事。
- 写名单：`docker exec box-a sh -c "echo xiaolin > /tmp/list.txt"`；看名单：`docker exec box-a cat /tmp/list.txt`。
- 提示：① 名字换成 `box-b`。 ② 两个都开着吗？用 `docker ps` 看。 ③ 报 `No such file or directory`，说的是哪边没有？
- 过关前问：镜像里现在有没有那个名单？
- 参考答案：没有。镜像封好就不改了，写进去的只在 `box-a` 这一个容器里。

**第 3 步**
- 先请他猜三次的结果，再做。
- `docker stop box-a` 要等上几秒，默认最多十秒：`sleep` 不理会“请你停下”，Docker 等够了才强行关掉。正常写的程序，应该自己听话地收尾。
- 必讲：停掉，东西还在；删掉再开，是从镜像重新来一个。
- 提示：① `docker start box-a` 是接着用，`docker run` 是新开。 ② 名字被占着，说 `is already in use`，`docker ps -a` 里找到它的编号：单子上有，是自己刚开的，`docker rm 编号`；单子上没有，那是别人的，自己换个名字。 ③ `box-c`：`docker run -d --name box-c python:3.14-slim`，后面什么也不写。
- `box-c` 里默认是打开 Python，等人打字。放到后面跑，没有人能打字，它就结束了。换成 Node 的也一样。
- 过关前问：以后数据库跑在容器里，删掉重开，数据怎么办？
- 参考答案：会没有，所以要把数据放到容器外面，讲数据卷的那个主题会做。

**第 4 步**
- 先请他念一遍单子上的编号，和 `docker ps -a` 对上。
- 必讲：还在跑的，先停再删，或者 `docker rm -f 编号`。一个一个写，不要一上来就全删。
- 提示：① `docker ps -a` 里有没有忘掉的？ ② 镜像用 `docker image rm python:3.14-slim`，后面的主题还要用，可以留着。 ③ 最后跑一次 `docker system df`。
- `docker container prune` 会删掉所有停着的容器，里面可能有别的项目的。先看清楚名单，再决定用不用。
- 过关前问：删了镜像，下次还能用吗？
- 参考答案：能，再下载一次就是了。删了容器里没存出来的东西，才是真的没了。

### 跳过小题的答案（只给 AI 看）

1. 镜像已经在电脑上了，不用再下载。
2. 看不到，各有各的文件。
3. 不能。带着 `--rm` 的，一停就收走，名单也跟着没了。
4. 没有了，事做完，它跟着停。没带 `--rm` 的，`docker ps -a` 里还看得到。

### 常见错误（只给 AI 看）

- `Cannot connect to the Docker daemon`：Docker Desktop 没打开。
- 改了容器里的文件，以为镜像也变了。
- 每次都用 `docker run`，积了一串停着的容器。用完就停的，加 `--rm`。
- 从网上抄一句 `docker system prune -a --volumes` 就敲。它会把没在用的镜像、停着的容器和没名字的数据卷都清掉，别的项目的也算。

### 讲清楚

1. 同事说“我进容器里改好了配置，应该没问题了”，你会提醒他什么？
2. 英文试一句：What's the difference between an image and a container?

答案要点（只给 AI 看）：

1. 他改的只是这一个容器，下次重新开就没了，别的机器上也没有。要改做镜像的那份文件，或者开的时候把配置传进去。
2. An image is the packaged, read-only version. A container is one running copy of it, with its own files that disappear when I remove it.

### 下一个主题

写一个 Dockerfile。
