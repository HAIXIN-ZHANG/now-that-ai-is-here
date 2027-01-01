---
name: 用 Compose 同时跑应用和数据库
line: 数据库明明开着，应用却说没人接。
need: 会写 Dockerfile，知道端口、数据卷和环境变量
time: 约 60 分钟
out: 一份文件，一句命令，应用和数据库一起开；最后把硬盘还回来
where: docker-signup
checked: 2026-12-30
---
## 讲解

学校排话剧，开演前五分钟，灯光老师还在梯子上。

演员已经上台了，对着一片漆黑念了第一句。台下以为是设计好的，鼓了掌。灯亮的时候，第二句已经念完了，他站在台边，离椅子还有三步远。

场务手里要是有张单子，写着谁要到场、谁等谁，这事就不会发生。单子上还得写清楚一件事：灯光老师人到了，不等于灯能亮。

### 一句一句敲，敲到第三句就乱了

应用一个容器，数据库一个容器，每个都有名字、端口、环境变量和数据卷，还要让它们互相找得到。全写在命令里，一行能绕屏幕三圈，明天自己都敲不出第二遍。

Compose 把这些写进一份 `compose.yaml`。一个容器叫一个服务（service），一句 `docker compose up`，照单子全开起来：

```yaml
services:
  show:
    image: postgres:18
    command: psql -c "SELECT '开演了' AS 台上"
    environment:
      PGHOST: lights
      PGUSER: postgres
      PGPASSWORD: ${STAGE_PASSWORD:?write it in .env first}
    depends_on:
      lights:
        condition: service_healthy

  lights:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: ${STAGE_PASSWORD:?write it in .env first}
    volumes:
      - lights-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres"]
      interval: 3s
      retries: 20

volumes:
  lights-data:
```

这份单子上有两个人。`lights` 是数据库，`show` 上台去问它一句话，问完就下来。在旁边的 `.env` 里写一行 `STAGE_PASSWORD=` 和一个编的密码，再运行 `docker compose up`，就看得到它们说的话，每行前面写着是谁说的。

### 找人，喊名字就行

`show` 里写着 `PGHOST: lights`。Compose 给这一份单子里的服务拉了一个小网络，服务的名字就是地址，喊 `lights`，就找到那个容器。

最常见的错是写成 `localhost`。在你电脑上直接跑的时候，数据库确实就在 `localhost`。搬进容器以后，`localhost` 是容器自己，里面只有演员，没有灯。

端口也因此少写了：两个服务之间不需要 `ports`。`ports` 是给外面开窗用的，数据库没有客人要从窗口买东西，就别开。

### 人到了，和灯亮了

只写 `depends_on`，管的是先开谁。可容器开了，只说明进程起来了，数据库头一次启动要先把自己的文件夹布置好，得好几秒。演员这时候上去，还是黑的。

所以要两样合起来：

- `healthcheck`：隔几秒去问一次，灯能不能亮。Postgres 自己带了一个小工具，叫 `pg_isready`，就是干这个的。
- `condition: service_healthy`：等到它答“能”，再让 `show` 上台。

`pg_isready` 后面写了 `-h localhost`，有个缘故。第一次布置的时候，它会先开一个临时的数据库，只在容器里面用一条小路接待，不听网络。不写地址，问到的可能是那个临时的，它说“好了”，转头就关门重来。这里的 `localhost` 倒是对的，因为这句话就是在数据库自己的容器里问的。

开头等好了，不代表以后都在。跑到一半数据库重启一次，应用也要接得住，断了再连。

### 留得住的和留不住的

`docker compose down` 把这份单子上的容器和网络都撤掉。起了名字的数据卷留着，下次 `up`，数据还在。

加上 `-v`，`docker compose down -v`，连数据卷一起删。就多敲这么一下，它问也不问，敲之前停一秒。

从 Postgres 18 起，官方镜像要接的位置是 `/var/lib/postgresql`。更早的版本是 `/var/lib/postgresql/data`，网上多半还是老写法，照抄之前看一眼版本。

第一次开的时候，它会把 `/docker-entrypoint-initdb.d` 里的 `.sql` 跑一遍，用来建表正好。只有数据卷是空的那次才跑，后来改了那个文件，再 `up` 一百次，它也不看。

### 密码写在哪儿

`${STAGE_PASSWORD:?…}` 是从旁边的 `.env` 里取，没有就停下来，把问号后面的话说给你听。`compose.yaml` 可以提交，`.env` 不可以，写进 `.gitignore`。给别人留一份 `.env.example`，只写名字，不写值。

### 散场以后，谁来扫地

用 Docker 的电脑，硬盘常常是这样满的：没有哪一次用掉很多，只是从来没有扫过。

重做镜像，有的电脑上旧的那个还在，名字让给了新的，自己变成 `<none>`，较新的 Docker Desktop 会直接收走；做镜像的缓存一层层攒着；容器删了，它用过的数据卷要是没起名字，可能还留在那儿，像一只没人认领的箱子。

```bash
docker system df
```

它按镜像、容器、数据卷和缓存分四行，说各占多少，还能腾出多少。先看，再动手：

| 想清的 | 用什么 | 会丢什么 |
|---|---|---|
| 没名字的旧镜像 | `docker image prune` | 不心疼，再做就有 |
| 做镜像的缓存 | `docker builder prune` | 所有项目下次都做得慢一点，它不分是谁的 |
| 没人用的镜像，有名字的也算 | `docker image prune -a` | 要重新下载，或者重新做 |
| 数据卷 | 一个一个写名字，`docker volume rm` | 里面的数据，找不回来 |

前三样删了都能再来。只有最后一行，删的是你写进去的东西，所以别拿一句“全清掉”去对付它。

## 主题 · 用 Compose 同时跑应用和数据库

### 开始前问

1. 你现在的项目，新同事要跑起来，得敲几句命令？
2. 平时写 Python 多，还是写 JavaScript 多？电脑是 Mac 还是 Windows？硬盘还剩多少？

### 起始代码

先敲 `docker version`。看到 `Client` 和 `Server` 两段，就能用。只有上面一段，或者说连不上，是 Docker Desktop 没打开。没装过的，从 [Docker 官网](https://docs.docker.com/get-started/get-docker/)装；公司的电脑，先问能不能装，Docker Desktop 在大一点的公司里要付费。

用 Windows 的，在 Git Bash 里敲。命令里有 `/data` 这样斜线开头的路径，它会自作主张改成 `C:/…`，这时在命令最前面加上 `MSYS_NO_PATHCONV=1`。

Docker 这一组的文件都放进 `docker-signup`，每个主题一个小文件夹。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir docker-signup &&
cd docker-signup
```

终端说 `File exists`，是这里已经有一个 `docker-signup`，里面的文件没动。用 `ls docker-signup` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处都换掉。

先敲 `docker system df`，抄下来，最后对一对。

这一套起名叫 `signup-together`，写在 `compose.yaml` 第一行，容器、网络和数据卷都跟着它起名。电脑上别处要是也有一套叫这个的，两套会混在一起，收的时候一起没。先看有没有：

```bash
docker compose ls -a --filter name=signup-together
docker volume ls --filter name=signup-together
```

没有报错，也都是空的，才往下做。有东西，就停一下，把后面的 `signup-together` 都换成另一个名字，不接着用，更不删。

再开一张单子，记这次建出来的数据卷，最后只收单子上的。第一行先记 `docker info --format '{{.ID}}'` 打出来的那一串，是现在连的这个 Docker 的编号。电脑上开着两个 Docker 的，收的时候先再敲一遍，编号一样才收。这次会下载 Postgres 的镜像，压缩后约 170 MB，还有 Python 或 Node.js 的镜像和几个包。

在里面新建文件夹 `together`，放六个文件。`compose.yaml`，它缺了几样，是故意的：

```yaml
name: signup-together

services:
  api:
    build: .
    ports:
      - "127.0.0.1:8000:8000"
    environment:
      PGHOST: localhost
      PGUSER: postgres
      PGDATABASE: signup
      PGPASSWORD: ${POSTGRES_PASSWORD:?write it in .env first}

  db:
    image: postgres:18
    environment:
      POSTGRES_DB: signup
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?write it in .env first}
    volumes:
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql:ro
```

先在 `.gitignore` 里写一行 `.env`，再建 `.env`。密码自己编一个新的，只用字母和数字，不发给 AI：

```text
POSTGRES_PASSWORD=
```

终端里留着的变量，会盖过文件里写的，也不说。`POSTGRES_PASSWORD` 会盖过 `.env`，做过“装 Postgres”或“把向量存进 Postgres”、走 Docker 那条路的，很可能就有。`COMPOSE_PROJECT_NAME` 会把这一套改成别的名字。用这句看有没有，它只打名字，不打值：

```bash
env | cut -d= -f1 | grep -E '^(POSTGRES_PASSWORD|COMPOSE_)'
```

什么也没打出来，就好。打出来的，一个一个 `unset`，后面写它的名字，再看一次。新开的终端也要看。

`init.sql`，数据库第一次开的时候会跑它：

```sql
CREATE TABLE courses (
  id integer PRIMARY KEY,
  name text NOT NULL,
  remaining integer NOT NULL CHECK (remaining >= 0)
);

INSERT INTO courses VALUES (1, '英语', 3), (2, '数学', 0), (3, '编程', 1);
```

`main.py`，一启动就先去连一次数据库，连不上就停：

```python
import psycopg
from fastapi import FastAPI, HTTPException
from psycopg.rows import dict_row

# With no arguments, the address and password come from the PG... environment variables.
with psycopg.connect() as conn:
    print("database is ready", flush=True)

app = FastAPI(title="课程报名")


@app.get("/courses")
def list_courses():
    with psycopg.connect(row_factory=dict_row) as conn:
        return conn.execute("SELECT id, name, remaining FROM courses ORDER BY id").fetchall()


@app.post("/courses/{course_id}/signups", status_code=201)
def sign_up(course_id: int):
    with psycopg.connect(row_factory=dict_row) as conn:
        course = conn.execute(
            "UPDATE courses SET remaining = remaining - 1 "
            "WHERE id = %s AND remaining >= 1 RETURNING id, name, remaining",
            (course_id,),
        ).fetchone()
    if course is None:
        raise HTTPException(status_code=409, detail="满了，或者没有这门课")
    return course
```

`requirements.txt`：

```text
fastapi[standard]==0.170.3
psycopg[binary]==3.3.11
```

`Dockerfile`：

```dockerfile
FROM python:3.14-slim
WORKDIR /app
RUN useradd --create-home app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY main.py ./
USER app
CMD ["fastapi", "run", "main.py", "--port", "8000"]
```

**写 JavaScript 的**，后面三个文件换成这一套，先运行一次 `npm install`，生成 `package-lock.json`。`package.json`：

```json
{
  "name": "signup-compose",
  "private": true,
  "type": "module",
  "dependencies": { "express": "5.3.0", "pg": "8.23.1" }
}
```

`server.js`：

```js
import express from 'express';
import pg from 'pg';

// With no arguments, the address and password come from the PG... environment variables.
const pool = new pg.Pool();
await pool.query('SELECT 1');
console.log('database is ready');

const app = express();

app.get('/courses', async (req, res) => {
  const { rows } = await pool.query('SELECT id, name, remaining FROM courses ORDER BY id');
  res.json(rows);
});

app.post('/courses/:id/signups', async (req, res) => {
  const { rows } = await pool.query(
    'UPDATE courses SET remaining = remaining - 1 WHERE id = $1 AND remaining >= 1 RETURNING id, name, remaining',
    [req.params.id],
  );
  if (!rows.length) return res.status(409).json({ detail: '满了，或者没有这门课' });
  res.status(201).json(rows[0]);
});

app.listen(8000, '0.0.0.0');
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
USER node
CMD ["node", "server.js"]
```

再放一个 `.dockerignore`，写三行：`.env`、`.venv`、`node_modules`。连数据库的地址、用户和密码，两种语言的库都从 `PG` 开头的环境变量里读，代码里一个字都没有。

### 跳过小题

1. （第 1 步）应用直接在你电脑上跑，数据库在 Compose 里。应用喊 `db`，找得到吗？
2. （第 2 步）数据库写了 `healthcheck`，应用那边只写 `depends_on: [db]`。它会等到检查通过吗？
3. （第 3 步）改了 `init.sql`，想让它再跑一遍，又要留着数据。敲 `down -v` 行不行？
4. （第 4 步）硬盘满了，数据卷里有一个不认得的，占得最多。先删它吗？

### 学完能做到

- 写一份 `compose.yaml`，一句命令把应用和数据库都开起来。
- 让应用用名字找到数据库，等它真的能用了再启动。
- 数据留得住，密码不进代码。
- 看得出 Docker 占了多少硬盘，清掉该清的，不碰数据。

### 不讲

开几份应用、用在正式的服务器上、把镜像推到仓库、改代码自动刷新、数据库备份。

### 依据

[Docker：Compose 的服务怎么写](https://docs.docker.com/reference/compose-file/services/)、[Docker：先后和健康检查](https://docs.docker.com/compose/how-tos/startup-order/)、[Docker：Compose 的网络](https://docs.docker.com/compose/how-tos/networking/)、[Docker：.env 和替换](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)、[Docker：postgres 镜像](https://hub.docker.com/_/postgres)、[Docker：清理不用的东西](https://docs.docker.com/engine/manage-resources/pruning/)、[Docker：docker system df](https://docs.docker.com/reference/cli/docker/system/df/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `docker compose up --build`，看应用为什么停了；改对它找数据库的地址 | 指得出日志里是谁说的 `refused`，它去找了哪里；说得出为什么要写 `db` |
| 2 | 收掉重来，加上健康检查，让应用等数据库能用了再开 | 从头开一次，应用没有摔倒，日志里有 `database is ready`；浏览器里看得到三门课 |
| 3 | 给编程报一次名，剩 0 个；`down` 再 `up`，看数字；再加上起了名字的数据卷，重做一遍 | 没加之前回到了 1；加上以后还是 0；说得出改了 `init.sql` 为什么没反应 |
| 4 | 照单子收拾：这份的容器、数据卷、镜像，还有第 3 步留下的没名字的数据卷 | `docker compose ps -a` 是空的；一张四行的小表，写着清之前和清之后；单子上的数据卷都没了，单子外的一个没碰 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他读一遍 `compose.yaml`，说有几个服务、各开了什么。
- 必讲：每个容器的 `localhost` 是它自己。Compose 把这份单子里的服务放在一个网络里，服务的名字就是地址，所以 `PGHOST: db`。
- 提示：① 每行日志前面写着是谁说的。 ② `docker compose ps -a` 看谁停了。 ③ 它去连的地址和端口是什么？
- 用 Ctrl + C 停下，改完再 `docker compose up --build`。这时可能还会摔一次，正好进第 2 步。
- 说 `required variable POSTGRES_PASSWORD is missing`，是 `.env` 没写，或者放错了文件夹。
- 过关前问：为什么数据库没有写 `ports`？
- 参考答案：只有应用要找它，走里面的网络就行。不开，外面就没有路，也不会和电脑上别的 Postgres 抢 5432。

**第 2 步**
- 要收掉重来，先看这三张表，认不出来，或者哪一句报了错，就停：

  ```bash
  docker compose ls -a --filter name=signup-together
  docker compose -f compose.yaml -p signup-together ps -a
  docker volume ls --filter label=com.docker.compose.project=signup-together
  ```

  第一张表里的路径是自己这个文件夹，第二张只有 `api` 和 `db`，第三张是空的，或者只有这一套的。没起过名字的数据卷不会出现在这里，第 3 步会讲。
- 三张都认得，再敲 `docker compose -f compose.yaml -p signup-together down -v`。`-v` 会删掉这一套的数据，现在还没有要留的。
- 必讲：开了，不等于能用。`healthcheck` 隔一会儿问一次，`condition: service_healthy` 等到它说能，再开应用。
- 参考写法，加在 `db` 下面和 `api` 下面：

  ```yaml
  # db
      healthcheck:
        test: ["CMD-SHELL", "pg_isready -h localhost -U postgres -d signup"]
        interval: 3s
        retries: 20
  # api
      depends_on:
        db:
          condition: service_healthy
  ```

- 提示：① 缩进用空格，和 `environment` 对齐。 ② 写完先跑 `docker compose config`，它会说哪里不对，屏幕上会带出密码，别截图。 ③ `docker compose ps` 里有没有 `healthy`？
- `-h localhost` 不能省：第一次布置时，它会开一个临时的，不听网络，不写地址会问到它。
- 过关前问：开头等好了，跑到一半数据库重启，应用会怎样？
- 参考答案：正在做的那次会失败。这份 Python 每次请求都新连一次，下次就好；Node.js 的连接池会换一条新的，不过要接住它报的错，不然整个程序会退出。

**第 3 步**
- 报名用这句：`curl -X POST http://127.0.0.1:8000/courses/3/signups`。第二次再报，会是 409。
- 先请他猜，`docker compose -f compose.yaml -p signup-together down` 再 `up`，编程剩几个。
- 这一步每次 `down` 之前，先看这一套接着哪个数据卷，抄到单子上。收掉以后，就认不出它是谁的了：

  ```bash
  docker inspect -f '{{range .Mounts}}{{.Type}} {{.Name}}{{println}}{{end}}' $(docker compose -f compose.yaml -p signup-together ps -aq db)
  ```

  `volume` 后面那一串就是，没起过名字的是一长串字母数字。
- 必讲：没有给数据卷起名字，每次都是新的一份，`init.sql` 又从头跑。加上两处：`db` 的 `volumes` 里多一行 `- db-data:/var/lib/postgresql`，文件最下面、最左边写 `volumes:`，再缩进写 `db-data:`。
- 提示：① 两行 `volumes`，一个在 `db` 里面，一个在最外面。 ② 加上以后第一次还是从头来，再报一次名，再收、再开。 ③ `docker volume ls` 里多了一个 `signup-together_db-data`。
- 然后把 `init.sql` 里英语改成 30，`up` 一次，看没有反应：数据卷里已经有东西，它就不跑了。
- 过关前问：那正式的项目怎么改表？
- 参考答案：用迁移脚本，一步一步地改，留得住数据。`init.sql` 只管第一次。

**第 4 步**
- 先请他敲 `docker info --format '{{.ID}}'`，跟单子第一行不一样就停，那是另一个 Docker。再跑 `docker system df`，抄下四行，看一遍第 2 步那三张表，认不出来或者报错，就停。
- 三张都认得，再收自己这份：`docker compose -f compose.yaml -p signup-together down -v --rmi local`，容器、网络、起了名字的数据卷，还有自己做的镜像，都会没。
- 必讲：第 3 步没起名字的那几次，留下了没人认领的数据卷，名字是一长串字母数字，`down` 不会替你收。
- 提示：① 单子上抄了哪几个？ ② 一个一个 `docker volume rm`，后面写单子上的名字。 ③ 说没有这个数据卷，是 `down -v` 已经收走了，划掉就行。
- `docker volume ls` 里比开头多出来的，不一定是这次的，别的项目这会儿也可能在建。单子上没有的，不删。
- 缓存先只看不清。它是整台电脑共用的，`docker builder prune` 分不出哪些是这份的，清了，别的项目下次也要重做。硬盘真的紧，先问过他，再清。
- Postgres 的镜像以后不用了，再 `docker image rm postgres:18`。做过“装 Postgres”、走 Docker 那条路的，留着，`signup-pg` 还在用它。
- 不要替他运行 `docker system prune -a --volumes`。他想用，先讲清楚：停着的容器、没在用的镜像、没名字的数据卷都会没，别的项目的也算。
- 清完了，Mac 上硬盘的数字可能过一会儿才变，那是虚拟机的文件在慢慢缩。
- 过关前问：四行里，哪一行你会最小心？
- 参考答案：数据卷。镜像和缓存能重新做，数据卷里的东西只有一份。

### 跳过小题的答案（只给 AI 看）

1. 找不到。这个名字只在 Compose 的小网络里认得，应用不在里面。
2. 不会，数据库的容器一开，它就上去了。还要写 `condition: service_healthy`。
3. 不行，数据会一起没。直接在数据库里把改动补上。
4. 先别删，弄清是谁的。先看镜像和缓存，那些没了还能再来。

### 常见错误（只给 AI 看）

- 改了 `main.py`，`up` 出来还是旧的。加 `--build`。
- `docker compose restart` 以后应用没了：它不照着“等数据库能用”来，两个一起重开，应用可能又先上了台。再 `docker compose up -d` 一次。
- 说 `password authentication failed`，先别急着删数据卷。先查终端里是不是留着一个 `POSTGRES_PASSWORD`，它会盖过 `.env`，查法在起始代码里。没有，再想是不是改过 `.env`：密码是第一次开的时候定的，存在数据卷里。练习的，看过第 2 步那三张表，里面也没有要留的，可以 `down -v` 重来；正式的要在数据库里改。
- 把 Postgres 17 以前的位置 `/var/lib/postgresql/data` 抄给 18。照官方镜像的说明写。
- `ports` 写成 `"8000:8000"`，对整个网络都开了。
- `.env` 提交上去了。顺序不能乱：① 旧密码当成已经泄露，先去数据库里换掉它，新的先记在密码管理器里，不写进文件。 ② `git rm --cached .env`，只是不再跟踪，文件还在。 ③ `.gitignore` 里写上 `.env`，用 `git check-ignore .env` 看，打印出 `.env` 才算挡住了。 ④ 提交前用 `git status` 看，`.env` 只该有一个 `deleted`。 ⑤ 提交以后，才把新密码写进 `.env`。历史里那份旧的还在，所以第一步省不得。

### 讲清楚

1. 新同事第一天上班，怎么让他半小时内把项目跑起来？仓库里该有哪几样？
2. 英文试一句：Why isn't `depends_on` alone enough for a database?

答案要点（只给 AI 看）：

1. 一份 `compose.yaml`、一份不带值的 `.env.example`，和说明里的一句 `docker compose up --build`。密码他自己写进 `.env`，数据库第一次开会自己建好表。
2. It only controls the start order. The database needs a few more seconds before it accepts connections, so I add a health check and wait for that.

### 下一个主题

传达室里的 Nginx：两个容器都开着，外面的人先见到谁。
