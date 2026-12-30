---
name: 写一个 Dockerfile
line: 只改了一个字，它又从头装了一遍。
need: 会开、看、删一个容器，写过一个小接口
time: 约 50 分钟
out: 一个自己做的镜像，改代码后几秒钟重做好，里面没有密码
where: docker-signup
checked: 2026-12-30
---
## 讲解

早点铺的老板要回老家几天，请外甥来看店，在墙上贴了一张纸：

一、支桌子。二、和面。三、发面，等一个钟头。四、切成条。五、下锅。

外甥照着做，没出错。第二天老板来电话，说切得再细一点。外甥只重做了四和五，面还是早上那盆。

第三天，老板说面里加点盐。这就得从第二步重来了，那一个钟头也省不掉。

Dockerfile 就是墙上那张纸。Docker 照着它，一行一行做出一个镜像。

### 一行，做一件事

这是一个小接口，读一句诗，用 Node.js 和 Express 写的：

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
USER node
CMD ["node", "server.js"]
```

- `FROM`：从哪一款开始。别人已经把系统和 Node.js 装好了，接着往上加。
- `WORKDIR`：以后都在这个文件夹里干活，没有就建一个。
- `COPY`：从你的电脑，抄进镜像。
- `RUN`：做镜像的时候跑一句命令，结果留在镜像里。
- `USER`：往后换成这个身份。
- `CMD`：开容器的时候才跑的那一句。

最容易搅在一起的是 `RUN` 和 `CMD`。`RUN` 是和面，做一次，封进镜像；`CMD` 是开门营业，每开一个容器就来一次。把启动服务器写进 `RUN`，镜像永远做不完，它在那儿一直等着服务器下班。

做镜像用 `docker build -t poem:1 .`。`-t` 是起名字，最后那个点不是句号，是说“这个文件夹里的东西可以拿”。漏了它，报错会说要一个参数。

### 没变过的，它不重做

每一行做完，Docker 都留一份底。下次再做，从上往下对：这一行没变，要抄的文件也没变，就直接拿上次的，写一个 `CACHED`。**一旦有一行变了，它下面的全部重来。**

所以上面抄了两次文件，看着啰嗦，是有意的。装依赖最慢，又不常变，放前面，只抄那两个清单。代码天天改，放最后。这样改一个字，前面全是 `CACHED`，几秒就好。

很多人写成一句 `COPY . .` 放在最前面，再装依赖。也能跑，只是每改一个字，都等于往面里加了一次盐。

### 别把整个文件夹都递过去

`COPY . .` 还有一样坏处，它真的什么都抄。`node_modules` 是照着你的电脑装的，抄进 Linux 里未必能用；`.git` 里有从前所有的版本；`.env` 里有密码。

写一个 `.dockerignore`，一行一个名字，这些就不会递给 Docker：

```text
node_modules
.git
.env
.venv
```

密码进了镜像，就很难算没发生过。后面再写一行 `RUN rm .env`，也只是在上面盖一层，底下那层还在，拿到镜像的人翻得出来。要用的密码，等开容器的时候再给。

写在 `ENV` 和 `ARG` 里也一样，`docker history` 看得见。

### 换个身份再开门

不写 `USER`，容器里的程序多半是以 root 身份跑的，里面什么都能改。平时没事，哪天你的程序被人钻了空子，对方一进来，手里就是最大的权限。换成普通用户，事情小很多。

`node` 这个用户，官方的 Node.js 镜像里已经有了。Python 的没有，自己加一个，一行的事。`USER` 要写在装完依赖以后，装的时候还用得着 root。

### CMD 为什么写成一格一格的

`["node", "server.js"]` 这种带方括号的，是直接叫程序起来。写成 `CMD node server.js`，中间会多隔一层 shell，`docker stop` 说“请收尾”，话传给了 shell，程序没听见。等上几秒，它被强行关掉，手上没写完的就没写完。

方括号只管把话送到，程序自己也得写上听到以后怎么收尾。2026 年 12 月 30 日，用 `node:24-slim` 和 `python:3.14-slim` 各停了几次，两种语言一个样：

| `CMD` 怎么写 | 程序里写了收尾吗 | `docker stop` 以后 |
|---|---|---|
| 带方括号 | 写了 | 0.1 秒，自己收好才走 |
| 带方括号 | 没写 | 等到时限，被强行关掉 |
| 不带方括号 | 写没写都一样 | 等到时限，被强行关掉 |

时限默认是十秒，试的那台电脑上只等了三秒。那句“请收尾”叫 `SIGTERM`，Node.js 里用 `process.on('SIGTERM', …)` 来听。FastAPI 用的 Uvicorn 已经替你写好了。

不带方括号的，换一个镜像结果又可能不同，`alpine` 里的 shell 就会把位子让给程序。写上方括号，就不用去猜。

### 做出来以后

| 看到的 | 去看看 |
|---|---|
| 每次都从头装 | 代码是不是抄在了装依赖的前面 |
| `not found`，说没有某个文件 | 它在不在这个文件夹里，有没有被 `.dockerignore` 挡住 |
| 镜像一个多 G | 是不是用了不带 `slim` 的，或者把 `.git`、`node_modules` 抄进去了 |
| 改了代码，跑出来还是旧的 | 做了新镜像，可开着的还是旧容器，要重新开一个 |

## 主题 · 写一个 Dockerfile

### 开始前问

1. 平时写 Python 多，还是写 JavaScript 多？这次的小应用两种都有，挑一种做。
2. 做过“镜像和容器”吗？电脑是 Mac 还是 Windows？

### 起始代码

先敲 `docker version`。看到 `Client` 和 `Server` 两段，就能用。只有上面一段，或者说连不上，是 Docker Desktop 没打开。没装过的，从 [Docker 官网](https://docs.docker.com/get-started/get-docker/)装；公司的电脑，先问能不能装，Docker Desktop 在大一点的公司里要付费。

用 Windows 的，在 Git Bash 里敲。命令里有 `/data` 这样斜线开头的路径，它会自作主张改成 `C:/…`，这时在命令最前面加上 `MSYS_NO_PATHCONV=1`。

Docker 这一组的文件都放进 `docker-signup`，每个主题一个小文件夹。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir docker-signup &&
cd docker-signup
```

终端说 `File exists`，是这里已经有一个 `docker-signup`，里面的文件没动。用 `ls docker-signup` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处都换掉。

这次的镜像叫 `courses-api`，容器叫 `api`。先敲 `docker images courses-api` 和 `docker ps -a --filter name=api`，看有没有人用过。有，就另起名字，后面跟着换，原来的不碰。

再开一张单子，记自己开的容器。`docker run -d` 会打出一长串字母数字，那就是它的编号，抄前十二位就够。停容器用编号，不用名字。没打出编号，先看它说什么，再拿 `docker ps -a` 和开头那次对一对，说不准是谁的就留着。

在里面新建文件夹 `image`，用 VS Code 打开它，放四个文件。

`main.py`：

```python
from fastapi import FastAPI

app = FastAPI(title="课程报名")

courses = [
    {"id": 1, "name": "英语", "left": 3},
    {"id": 2, "name": "数学", "left": 0},
    {"id": 3, "name": "编程", "left": 1},
]


@app.get("/courses")
def list_courses():
    return courses
```

`requirements.txt`，版本写死，每次装的都一样：

```text
fastapi[standard]==0.170.3
```

`.env`，密码是编的，专门用来看它会不会漏进去：

```text
DB_PASSWORD=fake-only-for-practice
```

`Dockerfile`，没有后缀。它能跑，可有三处不好，是故意的：

```dockerfile
FROM python:3.14-slim
WORKDIR /app
COPY . .
RUN pip install --no-cache-dir -r requirements.txt
CMD ["fastapi", "run", "main.py", "--port", "8000"]
```

自己电脑上不用装 Python，也不用装 FastAPI，都在镜像里装。做镜像时会下载 Python 的镜像和 FastAPI。

**写 JavaScript 的，换成这一套**：`main.py` 换成 `server.js`，`requirements.txt` 换成 `package.json`。在文件夹里先运行一次 `npm install`，它会生成 `package-lock.json` 和 `node_modules`：

```json
{
  "name": "courses-api",
  "private": true,
  "type": "module",
  "dependencies": { "express": "5.3.0" }
}
```

```js
import express from 'express';

const app = express();
const courses = [
  { id: 1, name: '英语', left: 3 },
  { id: 2, name: '数学', left: 0 },
  { id: 3, name: '编程', left: 1 },
];

app.get('/courses', (req, res) => res.json(courses));
app.listen(8000, '0.0.0.0');
```

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
CMD ["node", "server.js"]
```

### 跳过小题

1. （第 1 步）`RUN` 和 `CMD`，哪个在做镜像的时候跑？
2. （第 2 步）只改了一行代码，为什么依赖又装了一遍？
3. （第 3 步）做镜像的时候要下载一个私有的包，得用密钥。先 `COPY` 进去，装完再删，行不行？
4. （第 4 步）为什么不让程序用 root 身份跑？

### 学完能做到

- 写一个 Dockerfile，做出镜像，开起来能访问。
- 排好先后，改代码以后不重装依赖。
- 用 `.dockerignore` 挡住密码和用不着的文件，用普通用户运行。

### 不讲

分几段做镜像、同时做给两种芯片用的、把镜像推到仓库、数据放哪、和数据库一起开。

### 依据

[Docker：Dockerfile 的每一种写法](https://docs.docker.com/reference/dockerfile/)、[Docker：写得好一点](https://docs.docker.com/build/building/best-practices/)、[Docker：缓存怎么算](https://docs.docker.com/build/cache/)、[Docker：.dockerignore](https://docs.docker.com/build/concepts/context/#dockerignore-files)、[FastAPI：用 Docker 部署](https://fastapi.tiangolo.com/deployment/docker/)、[Node.js 镜像的建议](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 原样做一个 `courses-api:1`，开起来，在浏览器里打开 `http://127.0.0.1:8000/courses` | 看到三门课；五行里，指得出哪一行开容器时才跑 |
| 2 | 把数学的 `left` 改成 2，再做一次 `:2`，看哪几行重来了；改 Dockerfile 的顺序，改一个字再做 | 改之前装依赖那行又跑了；改之后那行写着 `CACHED`；记下两次各用几秒 |
| 3 | 到镜像里找 `.env`，读出那个假密码；写 `.dockerignore`，重做，再找 | 先读得到，后来说没有这个文件；说得出旧的 `:1` 和 `:2` 里还有没有 |
| 4 | 看程序是用什么身份跑的，改成普通用户；用新的镜像重开，再访问一次；最后收拾 | 从 `root` 变成别的名字；三门课还在；旧镜像都删了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：一行一件事，从上往下。请他每行说一句在做什么。
- 必讲：`docker build -t courses-api:1 .`，最后有一个点。开起来用 `docker run --rm -d --name api -p 127.0.0.1:8000:8000 courses-api:1`。`-p` 是把容器里的 8000 接到自己电脑的 8000，照写就行，下一个主题再讲。
- 提示：① 点漏了，会说要一个参数。 ② 打不开，先 `docker logs api`。 ③ 8000 被别的占着，把冒号前面、地址后面的那个 8000 换成 8001。
- 停下用 `docker stop 编号`，因为有 `--rm`，停了就自己没了。
- 过关前问：把 `CMD` 那行改成 `RUN fastapi run …`，会怎样？
- 参考答案：做镜像的时候服务器就开了，一直不结束，镜像永远做不完。

**第 2 步**
- 先请他猜，改了 `main.py`，五行里哪几行会重来。
- 必讲：一行变了，它下面的都重来。`COPY . .` 抄的文件变了，所以装依赖跟着重来。依赖的清单不常变，先单独抄、先装；代码最后抄。
- 提示：① 装依赖只需要哪个文件？ ② `COPY requirements.txt .`，`RUN pip install …`，再 `COPY main.py .`。写 JavaScript 的，先抄 `package.json package-lock.json`。 ③ 换了顺序的第一次，都要重来，第二次才看得出来。
- 过关前问：那什么时候会重装依赖？
- 参考答案：`requirements.txt` 改了，或者它上面的哪一行改了，比如换了 Python 的版本。这时候就该重装。

**第 3 步**
- 第 2 步要是已经改成只抄 `main.py`，`:1` 里还是有的，就到 `:1` 里找：`docker run --rm courses-api:1 cat .env`。
- 必讲：以后文件多了，多半又会写回 `COPY . .`，所以 `.dockerignore` 是第二道锁。这一步请他把最后那行改回 `COPY . .`，靠 `.dockerignore` 来挡，做成 `:3`。
- 提示：① 文件名前面有一个点，和 Dockerfile 放一起。 ② 写上 `.env`、`.git`、`.venv`、`node_modules`、`__pycache__`。 ③ 再用同一句去 `:3` 里找。
- 过关前问：真的密码抄进去了，镜像又推给了别人，怎么办？
- 参考答案：当它已经泄露，马上换掉密码。删镜像没有用，别人那里已经有一份。

**第 4 步**
- 先看：`docker run --rm courses-api:3 whoami`。
- 必讲：装依赖要用 root，跑程序不用。Python 的镜像里没有现成的用户，加一个：`RUN useradd --create-home app`，再写 `USER app`，放在 `CMD` 上面。Node.js 的镜像里有一个叫 `node` 的，直接 `USER node`。
- 提示：① 做成 `:4`，再 `whoami`。 ② 开起来，访问一次 `/courses`。 ③ `useradd` 那行放在 `COPY . .` 前面，就不会每次重来。
- 过关前问：程序要写一个文件进 `/app`，会怎样？
- 参考答案：会说没有权限，那里的文件是 root 的。要写的东西，另外给它一个能写的地方，下一个主题讲。
- 收拾：照单子上的编号，停掉自己开的容器；`docker image rm courses-api:1 courses-api:2 courses-api:3`，都是这次做的，`:4` 留不留随他。重做镜像会攒下缓存，`docker system df` 的 `Build Cache` 那行看得到有多少。这份缓存是整台电脑共用的，`docker builder prune` 分不出哪些是这次的，别的项目下次做镜像也会变慢。硬盘不紧，就不清。

### 跳过小题的答案（只给 AI 看）

1. `RUN`。`CMD` 是开容器的时候跑。
2. 代码抄在装依赖的前面，那一行变了，下面的都重来。
3. 不行，抄进去的那一层还留着。用 `RUN --mount=type=secret`，只在那一步看得见。
4. 程序被人钻了空子，对方就有容器里最大的权限。换成普通用户，能动的少很多。

### 常见错误（只给 AI 看）

- 改了代码，只重启旧容器，看到的还是旧的。要重新做镜像，再开新的。
- `.dockerignore` 写成了 `dockerignore`，或者放错文件夹，没起作用，也不报错。
- 应用只听 `127.0.0.1`，容器里好好的，外面打不开。`fastapi run` 默认听所有地址，自己写的服务器要写 `0.0.0.0`。
- 为了省几十 MB 换成 `alpine`，有些 Python 的包要现场编译，反而更慢。先用 `slim`。

### 讲清楚

1. 同事说做一次镜像要六分钟，你打开他的 Dockerfile，先看哪里？
2. 英文试一句：Why copy the dependency file before the source code?

答案要点（只给 AI 看）：

1. 看代码是不是抄在装依赖的前面，再看有没有 `.dockerignore`，是不是把 `node_modules`、`.git` 也递过去了。
2. Docker reuses a step if nothing it depends on has changed. Dependencies rarely change, so installing them first means a code change doesn't reinstall everything.

### 下一个主题

端口、数据卷和环境变量。
