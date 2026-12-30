---
name: 接一张票：从表一路改到测试
line: 只加了一栏，有两个地方没碰，也跟着变了。
need: 做过“响应模型”“测试接口”和“用 Alembic 改表”
time: 约 60 分钟
out: 一个从表通到测试的小改动，和一段别人看得懂的 PR 说明
where: fastapi-signup
checked: 2026-12-30
---
## 讲解

蛋糕店的单子上多了一行：备注。

是林先生提的。他来订一个六寸的，说能不能写一句话给师傅。老板说这有什么难，当天就加上了。

林先生写的是：“给我太太的惊喜，别让她知道。”

第二天，店门口的屏幕照常滚着今天要取的单子。林先生，六寸，备注：给我太太的惊喜，别让她知道。林太太是出来买面包的。

### 一栏，要走多少地方

老板没有动过那块屏幕。那块屏幕一直是“单子上有什么，就显示什么”，单子多了一行，它也跟着多一行。

程序里加一栏，要走的路差不多是这样：

| 到了哪里 | 要问什么 |
|---|---|
| 表 | 老的那些单子，这一格是什么？ |
| 收进来 | 可以不填吗，最长多少？ |
| 存 | 收下的，真的写进去了吗？ |
| 交出去 | 谁看得到，谁不该看到？ |
| 日志 | 它会不会自己说出来？ |
| 测试 | 上面每一句，拿什么看着？ |

前三行，动手的时候自然会想到。后两行容易漏，因为那里的代码一个字也没有改。

所以接到票，先别写。挑一张单子，从柜台跟到取货，看它经过哪几双手。每一双手，都问一句：多了这一行，你会怎样？

### 有什么就显示什么

写成“有什么，就显示什么”，当时是省事的。以后每加一栏，都要赌一次那一栏能不能给人看。

反过来写，给外面看的，一样一样点名：

```python
class OnTheScreen(BaseModel):
    number: int
    size: str
```

FastAPI 照着它往外交，没点到名的就留在里面。明天再加十栏，屏幕上还是这两样。

日志也一样。图方便，把整张单子印一行，那一行会留很久，看的人也比想的多。记一个单号就够查了，要细看，再凭单号去找。

### 空着，和没问过

备注那一格空着，有两种意思。昨天的单子，那时候还没有这一格，没人问过他。今天的单子，问了，他说没有。

写蛋糕，这两种差不多。要是那一格写的是“吃什么会出事”，就差得远了。没问过的，得打个电话去问；说没有的，可以放心做。

Python 里，前一种是 `None`，后一种是空的字 `""`。把两种都存成空的，以后谁也分不出来。

### 旧的单子还在外面

店里换了新单子，隔壁代收点还有半本旧的，上面没有备注那一行。明天照样会有人拿旧的来。

接口也是。手机上的旧版本，不知道你加了一栏，它不会带来。新的一栏要是非填不可，它们从明天早上起，就一张也订不成了。所以先许它不带。

### 绿的，不等于没事

原来的测试，加完这一栏以后，一条也没有红。它们看的是订得成、取得到，没有哪一条说过“门口的屏幕上只能有这两样”。

所以票上的每一句话，都值得有一条测试守着，连那句顺口说的也算。先让它红一次，再改到绿。没红过的，不知道它看不看得见。

门口的屏幕，后来只剩下单号和尺寸了。林先生那天还是把蛋糕取走了，上面的字是临时改的：你都知道了，生日快乐。

## 主题 · 接一张票：从表一路改到测试

### 开始前问

1. 平常接到一个小需求，你先开哪个文件？
2. 响应模型、测试、Alembic，这三样哪一样最不熟？

### 起始代码

票是何老师开的，学校和人都是编的：

```text
SCHOOL-41　报名能不能填过敏？
下礼拜有做点心的活动。老师上课前要看得到。
不用给别的家长看见，这是人家的事。
```

今天的文件放在 `fastapi-signup` 里新建的 `ticket` 文件夹，已经有同名的，就换个名字。没有 `fastapi-signup` 的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir fastapi-signup &&
cd fastapi-signup &&
uv init --bare --python ">=3.12"
```

进到 `fastapi-signup`，装这几样，装过的再敲一次也没关系：

```bash
uv add "fastapi[standard]" sqlmodel alembic
uv add --dev pytest
```

这是一个已经在用的小项目，照着建好。`ticket` 里面有三个文件夹：`app`、`tests`、`migrations`，`migrations` 里还有一个 `versions`。`app` 里再放一个空的 `__init__.py`。

`app/db.py`：

```python
import os
from typing import Annotated

from fastapi import Depends
from sqlmodel import Session, create_engine

engine = create_engine(os.environ.get("DATABASE_URL", "sqlite:///school.db"))


def get_session():
    with Session(engine) as session:
        yield session


Db = Annotated[Session, Depends(get_session)]
```

`app/models.py`，表：

```python
from sqlmodel import Field, SQLModel


class Signup(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    course: str
    name: str
```

`app/schemas.py`，收进来的样子：

```python
from typing import Annotated

from pydantic import BaseModel, StringConstraints

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]


class SignupIn(BaseModel):
    course: Name
    name: Name
```

`app/main.py`，接口：

```python
import logging
import os
import secrets
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException
from sqlmodel import select

from app.db import Db
from app.models import Signup
from app.schemas import SignupIn

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("school")
app = FastAPI(title="课程报名")


def teacher_only(x_teacher_key: Annotated[str, Header()] = ""):
    if not secrets.compare_digest(x_teacher_key.encode(), os.environ["TEACHER_KEY"].encode()):
        raise HTTPException(status_code=403, detail="只有老师能看")


@app.post("/signups", status_code=201)
def sign_up(body: SignupIn, session: Db) -> Signup:
    signup = Signup(course=body.course, name=body.name)
    session.add(signup)
    session.commit()
    session.refresh(signup)
    log.info("新报名 %r", body)
    return signup


@app.get("/courses/{course}/names")
def names_on_the_door(course: str, session: Db) -> list[Signup]:
    """贴在教室门口的名单，谁都能看。"""
    return session.exec(select(Signup).where(Signup.course == course).order_by(Signup.id)).all()


@app.get("/teacher/courses/{course}", dependencies=[Depends(teacher_only)])
def for_the_teacher(course: str, session: Db) -> list[Signup]:
    """老师上课前看的。"""
    return session.exec(select(Signup).where(Signup.course == course).order_by(Signup.id)).all()
```

`alembic.ini`：

```text
[alembic]
script_location = migrations
prepend_sys_path = .
path_separator = os
```

`migrations/env.py`：

```python
from alembic import context
from sqlmodel import SQLModel

import app.models  # noqa: F401
from app.db import engine

with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=SQLModel.metadata)
    with context.begin_transaction():
        context.run_migrations()
```

`migrations/script.py.mako`，新迁移照它的样子写：

```text
"""${message}"""
import sqlalchemy as sa
import sqlmodel
from alembic import op

revision = ${repr(up_revision)}
down_revision = ${repr(down_revision)}


def upgrade():
    ${upgrades if upgrades else "pass"}


def downgrade():
    ${downgrades if downgrades else "pass"}
```

`migrations/versions/001_signups.py`：

```python
"""signups"""
import sqlalchemy as sa
from alembic import op

revision = "001"
down_revision = None


def upgrade():
    signup = op.create_table(
        "signup",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("course", sa.String(), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
    )
    # 练习用的老数据：这张票之前就报了名的两个人。
    op.bulk_insert(signup, [{"course": "英语", "name": "小林"}, {"course": "英语", "name": "阿雅"}])


def downgrade():
    op.drop_table("signup")
```

`tests/conftest.py`：

```python
import os
import tempfile

# 测试用自己的库和自己的钥匙，写在最前面，后面导入的程序才看得到。
os.environ["DATABASE_URL"] = "sqlite:///" + tempfile.mkdtemp() + "/test.db"
os.environ["TEACHER_KEY"] = "test-key"

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    # 每次都从空的库开始，把迁移从头跑一遍。
    config = Config("alembic.ini")
    command.downgrade(config, "base")
    command.upgrade(config, "head")
    with TestClient(app) as client:
        yield client
```

`tests/test_signups.py`：

```python
TEACHER = {"X-Teacher-Key": "test-key"}


def test_sign_up_and_see_it(client):
    assert client.post("/signups", json={"course": "英语", "name": "小周"}).status_code == 201
    names = [row["name"] for row in client.get("/courses/英语/names").json()]
    assert names == ["小林", "阿雅", "小周"]


def test_only_the_teacher_gets_in(client):
    assert client.get("/teacher/courses/英语").status_code == 403
    assert client.get("/teacher/courses/英语", headers=TEACHER).status_code == 200
```

在 `ticket` 里敲这两句，后面的命令也都在这里敲：

```bash
uv run python -m pytest -q
uv run alembic upgrade head
```

第一句说 `2 passed`。第二句建好 `school.db`，里面有两个人，是这张票之前就报了名的。

### 跳过小题

1. （第 2 步）老的报名里没有“过敏”这一栏，应该存成什么？
2. （第 3 步）表里加了一栏，返回 `list[Signup]` 的接口会怎样？
3. （第 4 步）怎么知道日志里没有不该有的东西？

### 学完能做到

- 接到一张票，先跟着一条数据走一遍，说得出要动哪几处。
- 加一栏，老的数据、旧的手机都照样能用。
- 找出没有改、却跟着变了的地方，用测试守住。

### 不讲

登录怎么做、网页上的表单、在 Postgres 上跑测试（上一个主题里有）、健康信息在各地的法律怎么管。

### 依据

[FastAPI：响应模型](https://fastapi.tiangolo.com/tutorial/response-model/)、[FastAPI：请求体](https://fastapi.tiangolo.com/tutorial/body/)、[FastAPI：测试](https://fastapi.tiangolo.com/tutorial/testing/)、[Alembic：自动写迁移](https://alembic.sqlalchemy.org/en/latest/autogenerate.html)、[pytest：看日志](https://docs.pytest.org/en/stable/how-to/logging.html)、[OWASP：日志里别放什么](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 不写代码。先问何老师三个问题，再跟着“小周报名”走一遍，写一张 `walk.md`：经过哪些文件，每一处要不要改 | 单子上至少六处，包括门口的名单和日志；每一处写了“改”或“不改，因为” |
| 2 | 加上这一栏：表、迁移、收进来、存 | 带着过敏报得上，老师那里看得到；不带也报得上；老的两个人是 `null` |
| 3 | 原来的测试跑一遍，全绿；再去看门口的名单。写一条会红的测试，然后改对 | 先看到过敏出现在谁都能看的地方；改完以后，那里只有 `id` 和 `name` |
| 4 | 去看服务器的日志，找到另一处；同样先红后绿 | 日志里还有“新报名”，没有写是什么过敏 |
| 5 | 补齐剩下的测试，写一段 PR 说明，发给 AI 扮的何老师和同事各看一遍 | 测试全绿，至少七条；说明里有老数据怎么办、谁看得到、怎么退回 |

### 每步怎么带（只给 AI 看）

第 3 步和第 4 步的两处，先不要告诉他，也不要提醒“小心名单”。他自己在第 1 步写到了，就夸一句，照样写测试。

**第 1 步**
- 你来扮何老师，会教书，不懂代码。等他问，不问就不说。他问到下面这些，这样答：
  - 一定要填吗？不一定，有的家长在电话里说过了。
  - 以前报名的人怎么办？我会一个一个打电话去问，所以得看得出哪些还没问过。
  - 谁能看？上课的老师。别的家长不行，名单贴在门口的。
  - 要写多长？一两句话。
- 没问到“以前的人怎么办”，走完一遍以后提醒他：表里已经有两个人了。
- `walk.md` 对照：`schemas.py` 收、`main.py` 存、`models.py` 表、一张新迁移、老师那一页、门口的名单、日志、测试。旧的手机也算一处，它不在这个文件夹里。
- 过关前问：哪一处，代码可能一个字都不用改，结果却会变？
- 参考答案：直接把 `Signup` 交出去的那两个接口，还有打印整个 `body` 的那行日志。他答不出，先放着，第 3 步会撞上。

**第 2 步**
- 只说要求，不给写法。卡住了再给：
  - 表：`allergy: str | None = None`。
  - 收：`allergy: Annotated[str, StringConstraints(strip_whitespace=True, max_length=100)] | None = None`。
  - 存：`Signup(course=body.course, name=body.name, allergy=body.allergy)`。
- 迁移：`uv run alembic revision --autogenerate -m "add allergy"`，读一遍，只有加一栏，许它空着，再 `uv run alembic upgrade head`。
- 开服务器：

```bash
TEACHER_KEY=practice uv run fastapi dev app/main.py
```

- 在 `http://127.0.0.1:8000/docs` 里试。老师那一页的 `x-teacher-key` 填 `practice`。这个词只是练习用的，真的钥匙不写在命令里，也不发给 AI。
- 只改了收的那一处，忘了存，接口照样回 201，老师那里却是 `null`。这个不报错，要他自己看见。
- 必讲：`None` 是没问过，`""` 是问了，说没有。何老师要靠这个打电话。
- 过关前问：为什么不写成必填？
- 参考答案：家长手机上还是旧的网页，不会带这一栏。写成必填，它们马上就报不上名了。

**第 3 步**
- 先跑原来的两条测试，全绿。问他：可以合进去了吗？
- 再请他用没有钥匙的样子，去看 `/courses/英语/names`。让他自己说出看见了什么。
- 必讲：那个接口写着 `-> list[Signup]`，表里有什么就交什么。它不是这次写错的，是这次才看得出来。
- 提示：① 给门口单独写一个模型，只点两样的名。 ② 写在 `response_model` 里。 ③ 测试看的是有哪几栏，不是有没有“花生”，这样以后再加一栏也守得住。
- 先写测试，看它红，再改。
- 老师那一页还是交整张表，也想换成点名的，很好，时间不够就写进 PR 说明里，留给下一张票。
- 过关前问：为什么不在交出去之前把 `allergy` 删掉？
- 参考答案：下次加了别的，又会漏。点名要给什么，比记住不给什么可靠。

**第 4 步**
- 请他回终端，找刚才报名的那一行：`新报名 SignupIn(course='英语', name='小周', allergy='花生')`。
- 测试用 pytest 的 `caplog`，它把日志接住，放在 `caplog.text` 里：

```python
def test_the_log_does_not_say_it(client, caplog):
    with caplog.at_level("INFO"):
        client.post("/signups", json={"course": "英语", "name": "小周", "allergy": "花生"})
    assert "新报名" in caplog.text
    assert "花生" not in caplog.text
```

- 前一句断言不能少。少了它，把整行日志删掉，测试也是绿的。
- 改法：记编号，`log.info("新报名 %s 号", signup.id)`。
- 过关前问：老师打电话来说有一条不对，日志里只有编号，够查吗？
- 参考答案：够。拿编号去库里看，那里有谁能看的规矩，日志没有。

**第 5 步**
- 还差的几条：不带也报得上、空的和没问过分得开、超过 100 个字是 422。
- PR 说明，四小段就够：为什么改；改了哪几处；老的数据和旧的手机怎么办；怎么退回。
- 必讲退回：先换回旧的程序，那一栏留着，没关系。急着 `downgrade`，已经填进来的过敏就没了。
- 你先扮何老师，只问看得到什么、看不到什么。再扮同事，问一句“为什么动了门口的名单，票上没说要改它”。
- 过关前问：同事那句，怎么答？
- 参考答案：票上说了，不给别的家长看见。名单原来是整张表交出去的，不改它，过敏就贴在门口了。

### 跳过小题的答案（只给 AI 看）

1. `NULL`，意思是没问过。别替人家填“没有”。
2. 自动多交一栏出去，代码不用改，测试也不一定会红。
3. 写一条测试，把日志接住，看里面该有的有，不该有的没有。

### 做完的样子（只给 AI 看）

`app/schemas.py` 最后多出来的：

```python
class NameOnTheDoor(BaseModel):
    id: int
    name: str
```

`app/main.py` 里门口的那一个：

```python
@app.get("/courses/{course}/names", response_model=list[NameOnTheDoor])
def names_on_the_door(course: str, session: Db):
    """贴在教室门口的名单，谁都能看。"""
    return session.exec(select(Signup).where(Signup.course == course).order_by(Signup.id)).all()
```

守着门口的那条测试：

```python
def test_the_door_shows_names_only(client):
    client.post("/signups", json={"course": "英语", "name": "小周", "allergy": "花生"})
    rows = client.get("/courses/英语/names").json()
    assert [sorted(row) for row in rows] == [["id", "name"]] * 3
```

### 常见错误（只给 AI 看）

- `ModuleNotFoundError: No module named 'app'`：不在 `ticket` 里，或者敲的是 `pytest`。写成 `python -m pytest`，它会把现在的文件夹也算进去。
- `no such column: signup.allergy`：改了类，迁移还没跑。
- 测试绿，自己打开却报错：测试用的是另一个库，每次从头跑迁移；自己的 `school.db` 要自己 `upgrade`。
- 打开老师那一页是 500，日志里有 `KeyError: 'TEACHER_KEY'`：开服务器的时候没有给钥匙。
- 把老的两个人都填成“无”。没有问过，不能替他们说。
- 顺手把别的地方也改漂亮了。放到另一个 PR 里，不然看的人找不到这张票在哪儿。

### 讲清楚

1. 接到“加一栏”这种小票，你怎么估要多久？先看哪几处？
2. 英文试一句：You add a column to a table. What else might change without you touching it?

答案要点（只给 AI 看）：

1. 先跟着一条数据走一遍，数一数经过几处：表、收、存、交、日志、测试，再加上还在外面的旧版本。写那一栏只要几分钟，时间多半花在谁能看、老数据怎么办上。
2. Any endpoint that returns the whole row will start returning the new column too. Logs that print the whole object will leak it as well. That's why I list the fields I return, and write a test that checks exactly which fields come back.

### 下一个主题

这一组到这里就写完了。想再接几张票的，去“像上班一样做”；想把它放到网上的，去“AWS”。
