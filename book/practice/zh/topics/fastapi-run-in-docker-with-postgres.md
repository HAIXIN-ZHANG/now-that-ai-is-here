---
name: 装进 Docker：先改表，再开门
line: 在旱雪毯上，他一次也没有摔过。
need: 做过“用 Compose 同时跑应用和数据库”和“用 Alembic 改表”
time: 约 60 分钟
out: 一份会自己先改表、再开门的 `compose.yaml`，和一句在真 Postgres 上跑完的测试
where: fastapi-signup
checked: 2026-12-30
---
## 讲解

早上九点，雪场的缆车还没有动。山脚下排了一队人，抱着雪板，看着山上一辆压雪车慢慢往下开。

有人问，缆车又没坏，怎么不先开？

看缆车的大爷说：“道还没压呢。你先上去也行，上去了自己看着办。”

### 先压道，再开缆车

接口装进容器，数据库也开了，两边都好好的，一点开就是 500。日志里说，没有这张表。

表是要有人去建的。这一件事，得在开门以前做完，只做一次，做完就走。Compose 里可以专门给它写一个服务：

```yaml
services:
  groomer:
    build: .
    command: ["alembic", "upgrade", "head"]
    depends_on:
      snow:
        condition: service_healthy

  lift:
    build: .
    depends_on:
      groomer:
        condition: service_completed_successfully
```

`snow` 是数据库，等到它说自己能用了，压雪车才上山。压雪车和缆车用的是同一份镜像，只是进去以后干的活不一样。

最后那一行，等的不是“开着”，是“干完了，而且没出错”。它停在 `Exited (0)`，看着像坏了，其实是下班了。

### 为什么不让缆车自己压

很容易想到另一个办法：每个接口开门的时候，顺手跑一次 `alembic upgrade head`，跑完再接客。

只开一份的时候，天天都没事。哪天忙了，开了两份，两份一起醒来，都看见道没压，都开着车往上走。在同一条道上碰了头，有一辆要翻。

最气人的是，它不是每次都翻。差个半秒，就错开了。

所以压道的只派一辆。

### 压坏了，今天就先别换

改表也会失败。上一个主题里，那句“不许空”，空的库过了，有人的库没过。

麻烦的是，一句 `docker compose up --build` 是边走边换的。它可能已经把旧的那份接口收走了，才发现表没有改成。旧的没了，新的不敢开，雪场就关着。

稳一点，分成两句。先单独去改表，成了，再换接口。没成，就停在这里，旧的那份还在接客，慢慢修。

这也要求表改得温和一点，改完以后，旧的那份还认得。一边改表，一边把旧的要用的那一栏扔掉，就不行。

### 旱雪毯上练的

有个小伙子，在城里的旱雪毯上练了一个冬天，一次也没摔过。上了真雪，第一个弯就出去了。

用 SQLite 跑测试，就是旱雪毯。快，不用装，全是绿的。可是它有自己的脾气。同一句查询，没有写按什么排，它照编号给你。Postgres 里，刚改过的那一行，常常就跑到最后面去了。

上线用哪个，测试也用哪个。有了 Compose，多开一个 Postgres 只是多写几行。

测试用的这一个，不用留。把它的文件放在内存里，写成 `tmpfs`，容器一收就没了，下次又是新的。它的名字要跟正式的不一样，测试一上来先看名字，不是 `_test` 结尾的，就不动手。测试是要清空表的，这一眼省不得。

### 测试的东西，不带上山

`pytest` 只有写代码的人要用。一个 Dockerfile 可以分成两段：前一段是接口，后一段接着前一段，再装上测试用的。要哪个，就做到哪一段。

十点差五分，压雪车下来了，停在边上，熄了火。大爷把缆车的闸往上一推，回头对那一队人说，走吧。

## 主题 · 装进 Docker：先改表，再开门

### 开始前问

1. 做过“用 Compose 同时跑应用和数据库”吗？还记得 `service_healthy` 是等什么吗？
2. 做过“用 Alembic 改表”吗？`alembic upgrade head` 跑第二次，会怎样？

### 起始代码

先敲 `docker version`，看到 `Client` 和 `Server` 两段，就能用。只有上面一段，是 Docker Desktop 没打开。

今天的文件都放在 `fastapi-signup` 里新建的 `boxed` 文件夹。没有 `fastapi-signup` 的，在平时放练习的地方建一个。已经有 `boxed` 的，换个名字。今天的 Python 都在容器里跑，电脑上不用装什么。

这一套起名叫 `signup-boxed`，写在 `compose.yaml` 第一行。先看电脑上有没有别的也叫这个：

```bash
docker compose ls -a --filter name=signup-boxed
docker volume ls --filter name=signup-boxed
docker info --format '{{.ID}}'
```

两张表都是空的，才往下做。有东西，就把后面的 `signup-boxed` 都换成别的名字，不接着用，更不删。最后那一串是这个 Docker 的编号，记进笔记，收掉以前要对。

要下载 Python 和 Postgres 的镜像，还有几个包，都不花钱。做过 Compose 那个主题的，多半已经有了。

`requirements.txt`，接口要用的：

```text
fastapi==0.170.3
uvicorn==0.58.0
sqlmodel==0.0.57
alembic==1.20.1
psycopg[binary]==3.3.11
```

`requirements-test.txt`，只有测试要用的：

```text
pytest==9.2.0
httpx2==2.18.4
```

`Dockerfile`，分两段。第二段接着第一段往下做：

```dockerfile
FROM python:3.14-slim AS app
WORKDIR /app
RUN useradd --create-home app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER app
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

FROM app AS test
USER root
RUN pip install --no-cache-dir -r requirements-test.txt
USER app
CMD ["pytest", "-q", "-p", "no:cacheprovider"]
```

`.dockerignore` 写三行：`.env`、`__pycache__`、`.venv`。

`main.py`：

```python
import os
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from sqlmodel import Field, Session, SQLModel, create_engine, select, update

# 地址里什么都没写，主机、用户、密码和库名都从 PG 开头的环境变量里来。
engine = create_engine(os.environ.get("DATABASE_URL", "postgresql+psycopg://"))
app = FastAPI(title="课程报名")


class Course(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    seats_left: int


def get_session():
    with Session(engine) as session:
        yield session


Db = Annotated[Session, Depends(get_session)]


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/courses")
def list_courses(session: Db):
    return session.exec(select(Course)).all()


@app.post("/courses/{course_id}/signups", status_code=201)
def sign_up(course_id: int, session: Db):
    take = update(Course).where(Course.id == course_id, Course.seats_left >= 1).values(seats_left=Course.seats_left - 1)
    if session.exec(take).rowcount == 0:
        raise HTTPException(status_code=409, detail="满了，或者没有这门课")
    session.commit()
    return session.get(Course, course_id)
```

`alembic.ini`：

```text
[alembic]
script_location = migrations
prepend_sys_path = .
```

建一个 `migrations` 文件夹，里面放 `env.py`。今天的迁移都自己写，不用它起草，所以比上一个主题的短：

```python
from alembic import context

from main import engine

with engine.connect() as connection:
    context.configure(connection=connection)
    with context.begin_transaction():
        context.run_migrations()
```

`migrations` 里再建一个 `versions`，放 `001_courses.py`：

```python
"""courses"""
import sqlalchemy as sa
from alembic import op

revision = "001"
down_revision = None


def upgrade():
    courses = op.create_table(
        "course",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("seats_left", sa.Integer(), nullable=False),
    )
    op.bulk_insert(courses, [
        {"name": "英语", "seats_left": 3},
        {"name": "数学", "seats_left": 0},
        {"name": "编程", "seats_left": 1},
    ])
    print("001 建好了", flush=True)


def downgrade():
    op.drop_table("course")
```

`test_api.py`：

```python
import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, delete

from main import Course, app, engine


@pytest.fixture
def client():
    # 每次都会清空，所以只碰 SQLite 的练习文件，或者名字以 _test 结尾的库。
    if engine.dialect.name == "sqlite":
        SQLModel.metadata.create_all(engine)
    else:
        with engine.connect() as connection:
            name = connection.exec_driver_sql("SELECT current_database()").scalar_one()
        if not name.endswith("_test"):
            pytest.exit(f"{name} 不是测试用的库，不碰")
    with Session(engine) as session:
        session.exec(delete(Course))
        session.add_all([
            Course(id=1, name="英语", seats_left=3),
            Course(id=2, name="数学", seats_left=0),
            Course(id=3, name="编程", seats_left=1),
        ])
        session.commit()
    with TestClient(app) as client:
        yield client


def test_last_seat(client):
    assert client.post("/courses/3/signups").status_code == 201
    assert client.post("/courses/3/signups").status_code == 409


def test_order_stays(client):
    client.post("/courses/1/signups")
    assert [course["name"] for course in client.get("/courses").json()] == ["英语", "数学", "编程"]
```

`compose.yaml`，少了一个人，是故意的：

```yaml
name: signup-boxed

services:
  api:
    build:
      context: .
      target: app
    environment: &where
      PGHOST: db
      PGUSER: postgres
      PGDATABASE: signup
      PGPASSWORD: ${POSTGRES_PASSWORD:?write it in .env first}
    ports:
      - "127.0.0.1:8000:8000"
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:18
    environment:
      POSTGRES_DB: signup
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?write it in .env first}
    volumes:
      - db-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres -d signup"]
      interval: 3s
      retries: 20

volumes:
  db-data:
```

`.gitignore` 里先写一行 `.env`，再建 `.env`。密码自己编一个新的，只用字母和数字，不发给 AI：

```text
POSTGRES_PASSWORD=
```

终端里要是留着同名的变量，会盖过文件里写的。敲 `env | cut -d= -f1 | grep -E '^(POSTGRES_PASSWORD|COMPOSE_)'`，它只打名字，不打值。打出来的，一个一个 `unset`。每开一个新终端，这一句和看编号的那一句都再敲一遍，没有名字，编号也一样，才接着做。

### 跳过小题

1. （第 2 步）让每一份接口开门时自己跑 `alembic upgrade head`，开两份会怎样？
2. （第 3 步）改表的那个服务停在 `Exited (0)`，是坏了吗？
3. （第 5 步）测试在 SQLite 上全绿，能不能放心用在 Postgres 上？

### 学完能做到

- 让改表自己先跑一次，成了，才开接口。
- 改表失败的时候，旧的那一份还在接客。
- 用一句命令，在一个用完就扔的 Postgres 上跑测试。

### 不讲

Compose 本身怎么写、把镜像推到仓库、几台机器上怎么发布、迁移怎么自动起草、覆盖率。

### 依据

[Docker：先后和健康检查](https://docs.docker.com/compose/how-tos/startup-order/)、[Docker：分段的 Dockerfile](https://docs.docker.com/build/building/multi-stage/)、[Docker：用 profiles 挑着开](https://docs.docker.com/compose/how-tos/profiles/)、[Docker：tmpfs](https://docs.docker.com/engine/storage/tmpfs/)、[FastAPI：在容器里跑](https://fastapi.tiangolo.com/deployment/docker/)、[Alembic：教程](https://alembic.sqlalchemy.org/en/latest/tutorial.html)、[Postgres：没写 ORDER BY 的时候](https://www.postgresql.org/docs/current/queries-order.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | `docker compose up -d --build`，试 `/health` 和 `/courses`，去日志里找原因 | `/health` 是好的，`/courses` 是 500；指得出日志里那句 `relation "course" does not exist` |
| 2 | 两句命令同时去改表，看它们撞上 | 一个说 `001 建好了`，另一个报错；说得出为什么改表只派一个 |
| 3 | 收掉重来，加一个 `migrate` 服务，让 `api` 等它做完 | 从头开一次，`migrate` 停在 `Exited (0)`，`/courses` 有三门课；再 `up` 一次，它没有重新建表 |
| 4 | 写一张会失败的 `002`，先单独改表，再换接口；看清楚旧的还在，再改对 | 改表失败的那会儿，`/courses` 照样是 200；改对以后，`alembic current` 是 `002 (head)` |
| 5 | 加 `test` 服务，先在 SQLite 上跑，再换成一个用完就扔的 Postgres，把红的那条修好 | SQLite 两条全绿；Postgres 一红一绿；改一处以后两条全绿，`api` 的镜像里没有 `pytest` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 试的两句：`curl http://127.0.0.1:8000/health`、`curl http://127.0.0.1:8000/courses`。
- 日志用 `docker compose logs api`。请他从下往上找，第一句说得出是什么事的。
- 8000 已经有人用了，就把 `compose.yaml` 里冒号左边的数改一个，后面的网址也跟着改。
- 过关前问：`/health` 是好的，能说网站是好的吗？
- 参考答案：只能说程序醒着。它没有去碰数据库，所以不知道少了表。

**第 2 步**
- 在 `001_courses.py` 的 `upgrade` 里，最前面加一句 `op.execute("SELECT pg_sleep(2)")`，让它慢两秒。不加也会撞，只是要碰运气。
- 先 `docker compose build`，再把这几行一起贴进去，两个同时跑：

```bash
docker compose run --rm api alembic upgrade head &
docker compose run --rm api alembic upgrade head &
wait
```

- 报的错里有 `duplicate key value violates unique constraint "pg_type_typname_nsp_index"`。先请他猜是什么意思：两个都在建同一样东西，慢的那个发现已经有了。
- 必讲：开两份接口，每一份开门时都先改表，就是这个样子。平常差个半秒，看不出来。
- 过关前问：撞翻的那个，会不会把表弄坏一半？
- 参考答案：不会。Postgres 里这些都在一个事务里，它整个退了回去。可是那份接口也跟着没有开起来。
- 做完把 `pg_sleep` 那一句拿掉。

**第 3 步**
- 要收掉重来，先看一眼会删掉什么：

```bash
docker info --format '{{.ID}}'
docker compose ls -a --filter name=signup-boxed
docker compose --dry-run -f compose.yaml -p signup-boxed down -v
```

- 编号和开头记的一样，路径是自己这个文件夹，第三句列的全是 `signup-boxed` 开头的，才把 `--dry-run` 去掉再敲一次。带着它的时候写着 `Removed`，其实什么也没动。有一样不对，或者报了错，就停。`-v` 会删掉这一套的数据，现在还没有要留的。
- 参考写法，`migrate` 加在 `api` 和 `db` 中间，`api` 的 `depends_on` 换掉：

```yaml
  # api 的最后几行换成
    depends_on:
      migrate:
        condition: service_completed_successfully

  migrate:
    build:
      context: .
      target: app
    command: ["alembic", "upgrade", "head"]
    environment: *where
    depends_on:
      db:
        condition: service_healthy
```

- `*where` 是把 `api` 那里标了 `&where` 的四行再用一遍，不用抄。
- 提示：① `docker compose ps -a`，`-a` 才看得见已经停了的。 ② `docker compose logs migrate`，里面有 `001 建好了`。 ③ 再 `up` 一次，这句没有多出来。
- 顺手报一次英语，再看 `/courses`。名单的顺序变了，先记着，第 5 步要用。
- 过关前问：`api` 没有写要等 `db`，会不会开早了？
- 参考答案：不会。它等 `migrate`，`migrate` 等 `db`，一个接一个。

**第 4 步**
- 新的一张 `002_teacher.py`，照 `001` 的样子写，`down_revision = "001"`，`upgrade` 里一句：`op.add_column("course", sa.Column("teacher", sa.String(), nullable=False))`，`downgrade` 里 `op.drop_column("course", "teacher")`。
- 先请他猜会怎样。三门课已经在里面了，所以报 `contains null values`。
- 分两句走。第一句不成，第二句就不敲：

```bash
docker compose build && docker compose run --rm migrate
```

```bash
docker compose up -d
```

- 失败以后马上试 `/courses`，三门课还在，因为旧的那份没有被动过。
- 再请他想，要是当时敲的是 `docker compose up -d --build`。想看的可以真的试一次：旧的接口已经收走了，新的停在 `Created`，网址打不开。改对以后再 `up` 一次就回来。
- 改对：`nullable=True`，或者像上一个主题那样先加、再填、再不许空。`002` 没有成功过，所以可以直接改这个文件。
- 看到哪一张了：`docker compose run --rm migrate alembic current`。
- 过关前问：改表成了，接口还没换的那几秒，旧的那份会不会坏？
- 参考答案：这次不会，多了一栏它不认识的，它不去管。要是扔了一栏它正在用的，就会坏，所以扔东西要晚一点，放到下一次。

**第 5 步**
- 先加这个服务，`profiles` 的意思是平常 `up` 的时候不带它：

```yaml
  test:
    build:
      context: .
      target: test
    profiles: ["test"]
    environment:
      DATABASE_URL: sqlite:////tmp/test.db
```

- 跑：`docker compose run --rm --build test`。两条全绿，问他敢不敢发。
- 再换成 Postgres，`test` 改成这样，下面再添一个 `test-db`：

```yaml
  test:
    build:
      context: .
      target: test
    profiles: ["test"]
    command: ["sh", "-c", "alembic upgrade head && pytest -q -p no:cacheprovider"]
    environment:
      PGHOST: test-db
      PGUSER: postgres
      PGDATABASE: signup_test
      PGPASSWORD: only-for-tests
    depends_on:
      test-db:
        condition: service_healthy

  test-db:
    image: postgres:18
    profiles: ["test"]
    environment:
      POSTGRES_DB: signup_test
      POSTGRES_PASSWORD: only-for-tests
    tmpfs:
      - /var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres -d signup_test"]
      interval: 3s
      retries: 20
```

- 这个密码能写在文件里，因为这个库没有对外开端口，里面也没有真的东西，一收就没了。正式的那个不行。
- 红的是 `test_order_stays`：`['数学', '编程', '英语']`。请他想起第 3 步看见的那一次，再去 `main.py` 里找是哪一句没有说清楚。
- 提示：① 改的不是测试。 ② 查询里有没有说按什么排？ ③ `select(Course).order_by(Course.id)`。
- 顺带的好处：迁移也在一个空的库上从头跑了一遍，写错了，测试之前就会停。
- 看镜像里有没有：`docker compose up -d --build`，再 `docker compose exec api pip list`，没有 `pytest`。
- 过关前问：测试一上来先看库的名字。去掉这一眼，最坏会怎样？
- 参考答案：哪天环境变量写错了，它连上正式的库，第一件事就是把课程全删掉。
- 收尾：照第 3 步那样先看再删，第三句换成 `docker compose --dry-run -f compose.yaml -p signup-boxed --profile test down -v --rmi local`。不加 `--profile test`，`test-db` 会留在那里。Postgres 和 Python 的镜像别的主题还用，留着。

### 跳过小题的答案（只给 AI 看）

1. 两份同时去建同一张表，有一份会失败，那一份就开不起来。差半秒的时候又没事，所以很难查。
2. 不是。它干完了，0 是没有出错。1 才是。
3. 不能。没写顺序的时候怎么排、外键、同时改同一行，两边都不一样。

### 常见错误（只给 AI 看）

- `No module named 'main'`：`alembic.ini` 里少了 `prepend_sys_path = .`。
- 改了迁移，跑出来还是旧的：镜像没有重做。先 `docker compose build`，或者 `run` 的时候加 `--build`。
- `service "migrate" didn't complete successfully: exit 1`：看 `docker compose logs migrate`，那里才有原因。
- 把 `condition` 写成了 `service_started`：改表的刚起步，接口就开门了。
- 一直说密码不对：密码是数据库第一次开的时候定的，改 `.env` 没有用。练习的，照第 3 步那样先看，再收掉重来；正式的要在数据库里改。
- 为了让测试变绿，把 `test_order_stays` 改成不看顺序。先问一句，家长看到的顺序要不要紧。

### 讲清楚

1. 同事说：“让应用启动的时候自己改表，多省事。”你怎么回？
2. 英文试一句：How do you run database migrations when you deploy?

答案要点（只给 AI 看）：

1. 开一份没问题，开两份就会抢。改失败了，应用也跟着起不来。单独一个，跑一次，成了再换应用，失败了旧的还在。
2. As a separate step that runs once, before the new version starts. If it fails, we stop there and the old version keeps running. That also means each migration has to work with the old code, so we drop columns in a later release.

### 下一个主题

一套都装好了。下一个，像上班那样接一张票：从一栏新的，一路改到接口、测试和说明。
