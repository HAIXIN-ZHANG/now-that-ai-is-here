---
name: 用 SQLModel 接数据库
line: 存一次盘，报名的人全没了。
need: 写过 POST 接口，用过带 `yield` 的 Depends
time: 约 50 分钟
out: 重启也还在的课程和报名，和一个抢不超的最后一个位子
where: fastapi-signup
checked: 2026-12-30
---
## 讲解

街角修表的师傅记性很好。谁的表，哪里坏，哪天来取，都在他脑子里，三十年没记过一个字。

上礼拜他感冒，睡了两天。再开门，柜子里躺着二十几块表，他看看表，表也看看他。

程序里的列表就是这种记性。跑着的时候什么都记得，一重启，从头做人。

### 从脑子搬到本子上

本子就是数据库。最省事的一种叫 SQLite，整个库是电脑上的一个文件，不用装，也不用谁一直开着。

往数据库里写东西，说的是 SQL。Python 里可以不亲手写，交给 SQLModel：你写一个类，它去翻译。它和 FastAPI 出自同一位作者，写法你会觉得面熟。

先 `uv add sqlmodel`，再把这段存成 `watches.py`：

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from sqlmodel import Field, Session, SQLModel, create_engine, select

engine = create_engine("sqlite:///shop.db")


class Watch(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    owner: str
    problem: str


def open_shop():
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session


Db = Annotated[Session, Depends(get_session)]

app = FastAPI(dependencies=[Depends(open_shop, scope="lifespan")])


@app.post("/watches", status_code=201)
def take_in(owner: str, problem: str, session: Db):
    watch = Watch(owner=owner, problem=problem)
    session.add(watch)
    session.commit()
    session.refresh(watch)
    return watch


@app.get("/watches")
def find_watches(owner: str, session: Db):
    return session.exec(select(Watch).where(Watch.owner == owner)).all()
```

`table=True` 说的是：这个类对应本子里的一张表。`Watch` 的一个对象，就是表里的一行。`id` 不用填，存进去的时候数据库来编号，所以它可以是 `None`。

`engine` 知道本子放在哪儿。它一个程序只要一个。`open_shop` 在开门的时候跑一次，看看表建了没有，没有就建。

找表用 `select(Watch)`，`.where(…)` 是挑哪几行。`Watch.owner == owner` 看着像在比两个值，其实是在造一句 SQL，比的事留给数据库做。

收一块表，关掉程序，再打开。它还在。师傅可以放心感冒了。

### 铅笔和钢笔

`Session` 是翻开本子办一件事。每个请求翻开一次，办完合上，所以它是一个带 `yield` 的依赖。

中间那三句，次序不能乱：

- `add`：用铅笔写上。
- `commit`：描成钢笔。到这一步才算数。
- `refresh`：回头再读一遍，编号是几号，这时候才看得见。

漏掉 `commit` 最气人。接口照样回 201，本子里什么也没有，`id` 是 `null`。漏掉 `refresh` 也怪，存是存好了，交回去的却是一对空的花括号。`commit` 以后，手里这个对象就当自己过期了，等着重读。

铅笔也有铅笔的好处。一件事要改两个地方，改完第一处出了错，没有 `commit`，合上本子，两处都当没写过。

### 柜台和本子，各有一张单子

`Watch` 也是一个模型，能不能直接拿它收客人交来的东西？能跑，可是不好。

带了 `table=True` 的类，不检查你给的值。人数写成 99，它照收。再说客人交来的单子里要是写了 `id`，你也不会想听他的。

所以还是两个类：一个收单子，管规矩；一个对着表，管存。看着有点重复，它们答应的本来就不是同一件事。

### 最后一颗电池

店里请了个徒弟，两个人各守一个柜台。抽屉里剩一颗电池。

师傅看了一眼：有。徒弟也看了一眼：有。两个人都点了头，两位客人都交了钱。

谁也没撒谎。错在“看”和“拿”中间，隔着一小会儿。

接口也是这样。先读出还剩 1 个，觉得够，再写回 0。两个请求挨得够近，就都读到了 1。平常自己一个人点，永远点不出来。热门的课一开放，头一秒就出来了。

办法是别分成两步。把“够才扣”写成一句话，交给数据库去办：

```sql
UPDATE battery SET left_over = left_over - 1
WHERE id = 1 AND left_over >= 1;
```

数据库改同一行的时候，一次只让一个人动手。第二个人轮到的时候，条件已经不成立了，改到 0 行。改到 0 行，就是没拿到。

### 什么时候换大本子

SQLite 一次只让一个人写。自己用，做个小工具，都够。人多起来，或者程序要放到好几台机器上，就换成 Postgres 这样的，它单独开着，谁都能连。

代码几乎不用动，换的是 `create_engine` 里的地址。只是两本本子脾气不同。有一条报名指着不存在的课，SQLite 平常不吭声，Postgres 当场就不肯。所以真要用哪个，测试也用哪个。

还有一件事 SQLModel 不管：表已经建好了，你在类里又加一栏，它不会去改旧表。练习的时候删掉重建就行。里面有真东西的，要用专门改表的工具，常见的是 Alembic。

师傅后来买了本子。第一页写着：先记，再修。

## 主题 · 用 SQLModel 接数据库

### 开始前问

1. 你以前用过数据库吗？写过 SQL，还是只在界面里点过？
2. `fastapi-signup` 文件夹还在吗？电脑上有没有装过 Postgres？没有也能做，前三步用不到。

### 起始代码

FastAPI 这一组共用一个文件夹 `fastapi-signup`，里面的 `main.py` 一步步长大。先敲 `uv --version`；没有 uv 的，照[官方安装页](https://docs.astral.sh/uv/getting-started/installation/)装，装好关掉终端，重新打开。

已经有 `fastapi-signup` 的，进到里面，运行 `uv add "fastapi[standard]"`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir fastapi-signup &&
cd fastapi-signup &&
uv init --bare --python ">=3.12" &&
uv add "fastapi[standard]"
```

电脑上没有 3.12 以上的 Python，uv 会自己下载一个。终端说 `File exists`，是这里已经有一个 `fastapi-signup`。后面的命令都没跑，里面的文件没动。用 `ls fastapi-signup` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `fastapi-signup` 都换掉。

用 VS Code 打开这个文件夹，再装一个：

```bash
uv add sqlmodel
```

这次另开一个文件，`main.py` 不动。把下面这段存成 `school.py`：

```python
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, StringConstraints

app = FastAPI(title="课程报名")

courses = [
    {"id": 1, "name": "英语", "seats_left": 3},
    {"id": 2, "name": "数学", "seats_left": 0},
    {"id": 3, "name": "编程", "seats_left": 1},
]
signups = []


class SignupIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1


@app.get("/courses")
def list_courses():
    return courses


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn):
    for course in courses:
        if course["id"] == signup.course_id:
            break
    else:
        raise HTTPException(status_code=404, detail="没有这门课")
    if signup.people > course["seats_left"]:
        raise HTTPException(status_code=409, detail=f"位子不够，还剩 {course['seats_left']} 个")
    course["seats_left"] -= signup.people
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
    return saved
```

运行 `uv run fastapi dev school.py`，让它开着，在 `http://127.0.0.1:8000/docs` 里试。

第 3 步要用这个，先存成 `rush.py`。它让两个人在同一刻抢编程的最后一个位子：

```python
import json
from threading import Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen

URL = "http://127.0.0.1:8000/signups"


def sign_up(name):
    body = json.dumps({"name": name, "course_id": 3, "people": 1}).encode()
    try:
        with urlopen(Request(URL, body, {"Content-Type": "application/json"})) as answer:
            print(name, answer.status)
    except HTTPError as error:
        print(name, error.code, json.load(error).get("detail"))


for name in ["小林", "阿梅"]:
    Thread(target=sign_up, args=[name]).start()
```

### 跳过小题

1. （第 1 步）`session.add(…)` 以后没有 `commit`，数据库里有没有？
2. （第 2 步）为什么不拿 `table=True` 的类直接收对方交来的报名？
3. （第 3 步）先查还剩几个，够了再扣。两个人同时来，会出什么事？

### 学完能做到

- 用一个类说清楚一张表，读、写、按条件找。
- 每个请求用一个 `Session`，说得出 `add`、`commit`、`refresh` 各管什么。
- 让“够才扣”和“记下名字”一起成、一起不成。

### 不讲

SQL 本身（另有一组主题）、`Relationship` 和连表、改已经有数据的表（Alembic）、async 的数据库连接、连接池怎么调。

### 依据

[FastAPI：SQL 数据库](https://fastapi.tiangolo.com/tutorial/sql-databases/)、[SQLModel：建表](https://sqlmodel.tiangolo.com/tutorial/create-db-and-table/)、[SQLModel：和 FastAPI 一起用多个模型](https://sqlmodel.tiangolo.com/tutorial/fastapi/multiple-models/)、[SQLite：外键](https://www.sqlite.org/foreignkeys.html)、[Postgres：同时改一行会怎样](https://www.postgresql.org/docs/current/transaction-iso.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把课程搬进数据库：写 `Course` 表、`engine`、开门时建表并放进三门课、`get_session`。`/courses` 和报名都改用它，名单先留在列表里 | 文件夹里多了 `signups.db`，终端里看得见 `CREATE TABLE course`；给编程报 1 人，存一次盘让它重开：编程还是 0 个，`/signups` 却空了 |
| 2 | 再写一张 `Signup` 表，把名单也搬进去；收单子的 `SignupIn` 留着不动 | 重开以后，名单还在；交来的单子里写上 `"id": 77`，存下来的编号不是 77；报 `9` 号课是 404 |
| 3 | 在“查完够不够”和“扣位子”中间睡 0.5 秒，运行 `uv run rush.py`；看清楚出了什么事，再改成一句话扣 | 改之前两个都是 201，编程剩 0 个，名单里却有两个人；改之后一个 201、一个 409，名单里一个人 |
| 4 | 可选，有 Postgres 的做：不改代码，只换地址，再抢一次 | 数据进了 Postgres；还是一个 201、一个 409 |

### 每步怎么带（只给 AI 看）

第 1 步到第 3 步，要从头来过，就停掉服务器，删掉 `signups.db`，再开。里面只有练习的数据；删之前请他看一眼，确实是这个文件夹里的这一个。

**第 1 步**
- 先讲：先请他给编程报 1 人，随便加个空行存盘，再看 `/courses`。位子回来了，人没了。
- 必讲：一个类对一张表，一个对象对一行。`engine` 一个程序一个，`Session` 一个请求一个。`add` 是打算，`commit` 才算数。
- 没写过的，先给他看讲解里修表的那段，不要直接给课程的。
- 提示：① `engine = create_engine("sqlite:///signups.db", echo=True)`，`echo=True` 会把翻译好的 SQL 打印出来，请他找到 `CREATE TABLE`。 ② `prepare` 里先 `SQLModel.metadata.create_all(engine)`，再看 `session.exec(select(Course)).first()` 是不是 `None`，是才放三门课，不然每重开一次就多三门。挂在 `FastAPI(dependencies=[Depends(prepare, scope="lifespan")])` 上，开门时跑一次。 ③ 找一行用 `session.get(Course, 编号)`，没有就是 `None`；要全部用 `session.exec(select(Course).order_by(Course.id)).all()`。
- `SQLModel` 的 `Field` 从 `sqlmodel` 拿，不是 `pydantic` 那个。`SignupIn` 里的 `Field(ge=1, le=4)`，两边的都能用。
- `course.seats_left -= signup.people` 可以照旧写，后面加 `session.commit()`。
- 过关前问：编程还是 0 个，名单却空了。要是真的网站停在这一刻，会接到什么样的电话？
- 参考答案：有人说自己报上了，这边查无此人；位子又确实少了一个。一半在本子上，一半在脑子里，比全丢还难收拾。

**第 2 步**
- 只说要求，不给写法。
- 必讲：`course_id: int = Field(foreign_key="course.id")`，说的是这个号必须是课程表里有的。`course` 是表名，SQLModel 把类名变成小写。
- 提示：① `saved = Signup(**signup.model_dump())`。 ② 扣位子和 `session.add(saved)` 用同一个 `session`，最后只 `commit` 一次，两件事就一起成。 ③ `commit` 以后 `session.refresh(saved)`，再交回去。
- 做完请他把 `refresh` 那行注释掉报一次，看到 `{}`；再把 `commit` 也注释掉，看到 201 和 `"id": null`，名单里没有。然后都改回来。
- 要是他想在类里加一栏，会看到 `no such column`：旧表不会自己变。练习里删掉 `signups.db` 重开就行。
- 过关前问：扣完位子，存名单的时候出了错，位子还回来吗？
- 参考答案：还。没有 `commit`，`Session` 合上的时候，两样都当没写过。

**第 3 步**
- 先讲：先请他猜两个人各收到什么，再跑。
- 必讲：毛病在“看”和“拿”是两步。睡 0.5 秒只是让它每次都出现，拿掉这句，毛病还在，只是难得碰上。在 Python 里加锁不行：以后开两个程序，各有各的锁。
- 提示：① `update` 从 `sqlmodel` 拿：`update(Course).where(条件一, 条件二).values(seats_left=Course.seats_left - signup.people)`。 ② 两个条件：是这门课，而且 `Course.seats_left >= signup.people`。 ③ `session.exec(那一句).rowcount` 是改到了几行，0 就是没抢到，抛 409。
- 要说准还剩几个，抛之前 `session.refresh(course)` 再读一次，手里那份是旧的。
- 改完以后，睡的那句先留着再抢一次，才算数。通过了再删。
- 过关前问：为什么不能写成先 `UPDATE`，扣成负数了再加回去？
- 参考答案：别人会在中间看见 -1，照着它做事；加回去之前程序断了，就一直是 -1。

**第 4 步**
- 电脑上没有 Postgres 的，这一步跳过，写进进度卡，不要现在去装。以后做 SQL 那一组的第一个主题，会带着装。
- 装的是 Postgres.app 的，或者 Windows 上自己装好的：开着它，在 `fastapi-signup` 里新开一个终端，像 SQL 那一组那样先 `source` 一次 `pg.sh`。建库以前，先看会建到哪里：敲 `env | cut -d= -f1 | grep -E '^PG(HOSTADDR|SERVICE)'`，打出来的先 `unset`；再敲 `psql -c '\conninfo'`，地址该是 `localhost`，端口是自己那个 Postgres 的，平常是 `5432`。不对，或者连不上，就停，先不建。对了，再运行下面这段。名字用新的，别碰已经有的库：

  ```bash
  uv add "psycopg[binary]" &&
  createdb fastapi_signup &&
  export PGDATABASE=fastapi_signup
  ```

- 说 `already exists`，这个名字就不用了，是不是自己的都一样。换一个新的，上面两处一起换，把整段重新跑一遍。
- 用 Docker 的，容器先开着，也先 `source` 那份 `pg.sh`。它建在容器里，所以看的是 `docker port signup-pg`，箭头右边该是 `127.0.0.1:5432`，对了再跑上面那段；是别的端口，下面多敲一句 `export PGPORT=那个数`。然后在这个终端里敲 `export PGHOST=localhost PGUSER=postgres`，密码用 `read -rs PGPASSWORD` 现打，再 `export PGPASSWORD`。密码不发给 AI，也不写进代码。
- 两条路都一样，开服务器之前，先用 Python 去看一眼连到了哪里：

  ```bash
  uv run python -c 'import psycopg; c = psycopg.connect(); print(c.info.host, c.info.port, c.info.dbname, "里面有几张表：", len(c.execute("SELECT 1 FROM pg_tables WHERE schemaname = current_schema()").fetchall()))'
  ```

- 地址和端口跟刚才看的一样，库名是刚建的那个，里面 0 张表，才往下走。连不上、有一样不对，或者已经有表，就先停：电脑上可能不止一个 Postgres，`createdb` 进的是一个，Python 连的是另一个。都对了，在同一个终端里开：

  ```bash
  SIGNUPS_DB=postgresql+psycopg:// uv run fastapi dev school.py
  ```

- 必讲：地址里什么都没写，`psycopg` 就去看 `PGHOST`、`PGDATABASE`、`PGPASSWORD` 这几个环境变量。代码里要改的只有一句：`create_engine(os.environ.get("SIGNUPS_DB", "sqlite:///signups.db"), echo=True)`。
- 必讲：查名单的地方要有 `order_by`。Postgres 里不写，改过的那一行常常跑到后面去，SQLite 里看不出来。
- 抢之前先停掉原来那个服务器，两个都要 8000。
- 过关前问：在 SQLite 上测试全过了，能不能直接放心上 Postgres？
- 参考答案：不能。外键、没写顺序的时候怎么排、同时写的规矩，两边都不一样。上线用哪个，测试也用哪个。

做完的 `create_signup`，给卡住的人对一对，不要一开始就给：

```python
@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn, session: Db):
    course = session.get(Course, signup.course_id)
    if course is None:
        raise HTTPException(status_code=404, detail="没有这门课")
    time.sleep(0.5)
    take = (
        update(Course)
        .where(Course.id == signup.course_id, Course.seats_left >= signup.people)
        .values(seats_left=Course.seats_left - signup.people)
    )
    if session.exec(take).rowcount == 0:
        session.refresh(course)
        raise HTTPException(status_code=409, detail=f"位子不够，还剩 {course.seats_left} 个")
    saved = Signup(**signup.model_dump())
    session.add(saved)
    session.commit()
    session.refresh(saved)
    return saved
```

### 跳过小题的答案（只给 AI 看）

1. 没有。请求一结束，铅笔写的就擦掉了，接口却可能照样回 201。
2. 它不检查值，而且对方能把 `id` 这种不归他管的也写进来。
3. 两个人都读到还有 1 个，都报上了，一个位子卖了两次。

### 常见错误（只给 AI 看）

- 201 了，再查却没有：少了 `commit`。交回来是 `{}`：少了 `refresh`。
- `no such column`：改了类，旧表没变。练习里删掉 `signups.db` 重开。
- 三门课变成六门：每次开门都放一遍，忘了先看有没有。
- 忘了写 `table=True`，`create_all` 不建这张表，查的时候才报错。
- `Address already in use`：另一个服务器还开着。
- 把 `signups.db` 提交进 Git。加进 `.gitignore`，里面是别人的名字。

### 讲清楚

1. 最后一个位子被两个人同时报上了，你怎么跟同事解释？怎么改？
2. 英文试一句：Why do you use one session per request?

答案要点（只给 AI 看）：

1. 先查再扣是两步，两个请求都在扣之前查到了还有 1 个。改成一条带条件的 `UPDATE`，够才扣；改到 0 行就回 409。记名字和扣位子放在一次 `commit` 里。
2. A session is one unit of work. One per request means the changes in that request are saved together or not at all, and one user's half-finished work never leaks into another's. A dependency with yield opens it and always closes it.

### 下一个主题

登录和当前用户：名单有了，得知道来的人是谁。
