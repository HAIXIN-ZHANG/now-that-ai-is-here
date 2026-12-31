---
name: 用 Alembic 改表
line: 图纸上只改了三个字，储物间没了。
need: 做过“用 SQLModel 接数据库”，装好了 Postgres
time: 约 60 分钟
out: 一套谁跑都一样的改表记录，和一次号码没有丢的改名
where: fastapi-signup
checked: 2026-12-30
---
## 讲解

客栈老板拿着图纸，把“储物间”三个字划掉，写上“茶水间”。他的意思是，换块门牌。

木匠老程拿了新图纸，到店里对了一遍。图上没有储物间了，店里有，拆。图上有一间茶水间，店里没有，盖。

他手艺很好，傍晚就做完了。新的茶水间又干净又亮堂，里面什么也没有。

### 它对着两样东西看

在 `Room` 这个类里加一栏，数据库里的表不会跟着变。`create_all` 只管一件事：没有这张表，就建一张。表已经在了，它看都不看里面。

Alembic 就是那位木匠。类是图纸，数据库是店。它把两边对一遍，差了什么，写成一个 Python 文件，叫迁移（migration）。你点了头，它才动手。

```bash
alembic revision --autogenerate -m "rename note"
alembic upgrade head
```

前一句只写单子，不动表。后一句才照着做，`head` 是最新的那一张。

做到哪一张了，它记在数据库里，一张叫 `alembic_version` 的小表，平常只有一行。换一台电脑，换一个库，还是这句 `upgrade head`，缺几张，补几张。

### 单子要自己读一遍

把 `Room` 里的 `note` 改叫 `remark`，请它写单子，写出来是这样：

```python
def upgrade() -> None:
    op.add_column('room', sa.Column('remark', sqlmodel.sql.sqltypes.AutoString(), nullable=True))
    op.drop_column('room', 'note')
```

先盖一间新的，再把旧的拆掉，连里面的东西一起。

它没有偷懒。图纸上只看得见“没有了一个”和“多了一个”，看不出那是同一个。这句话得由你来说：

```python
def upgrade() -> None:
    op.alter_column('room', 'note', new_column_name='remark')
```

所以这个文件叫草稿更合适。文件里它自己也写着一句 `please adjust`，请你改。

### 它说没有要改的

还有几样，它看不见。

你在类里写上“房价不能小于 0”，那是 Python 在管，数据库不知道。就算老老实实写成数据库的约束 `CHECK`，照默认的样子，Alembic 也不去比。默认值也一样。

这时敲 `alembic check`，它说 `No new upgrade operations detected`，没有要改的。它说的是它看得见的那些。要加约束，就自己在迁移里写一句。

它还有一回会看走眼，看走眼的时候很吓人。忘了把模型交给它，它手里就是一张白纸。对着白纸看，店里每一间都是多出来的。它写的那张单子，会把所有的表都拆掉。

### 店早就开着了

很多项目是先有表，后来才想起 Alembic 的。头一张单子写着“盖三间房”，可是房子早就在那里，有人住着。照着做，当场就撞墙。

这种时候用 `stamp`。它不动工，只在小本子上写一笔：到这一张为止，算做过了。

写之前要看清楚，是不是真的一样。它不替你看，你说做过了，它就信。

### 空房子里，什么都好改

加一栏“哪天入住”，不许空着。在自己电脑上试，一下就过了。到了店里，不行。已经住着七位客人，他们那一格填什么？

空的库里没有人，当然谁也不反对。所以迁移要拿有数据的库试，最好是一份差不多的副本。

不行的那一次，Postgres 会全部退回去，像没有来过。改好了再跑。

### 退得回来吗

每张单子有两半，`upgrade` 往前，`downgrade` 往回。听着很放心。

把扔掉的那一栏退回来，栏是回来了，里面空空的。单子上记着怎么盖房间，没有记着房间里放过什么。那得靠备份。

### 两个人，各画了一张

你加一栏，同事也加一栏，两张单子都接在同一张后面。合到一起，再跑 `upgrade head`，它停下了：`Multiple head revisions are present`。它不知道听谁的。

`alembic merge heads` 会添一张，把两头接上。接之前看一眼，两张有没有动同一个地方。

客栈的储物间后来又盖了回来，门上挂着“茶水间”。老程现在接活，先问一句：是拆，还是换牌子？

## 主题 · 用 Alembic 改表

### 开始前问

1. 做过“用 SQLModel 接数据库”吗？那时候在类里加了一栏，表没有跟着变，你是怎么办的？
2. Postgres 是怎么装的，Postgres.app、Windows 上自己装的，还是 Docker？

### 起始代码

FastAPI 这一组共用一个文件夹 `fastapi-signup`。进到里面，运行这句，装过的再敲一次也没关系：

```bash
uv add sqlmodel "psycopg[binary]" alembic
```

没有 `fastapi-signup` 的，先做“用 SQLModel 接数据库”。

再把数据库接进来。在这个终端里 `source` 一次 SQL 那一组的 `pg.sh`，它放在 `signup-db` 里，路径换成你放的地方。用 Docker 的，Python 在容器外面，还要告诉它去哪儿找：先敲 `docker port signup-pg`，箭头右边不是 5432，就把下面的 5432 换成它。

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGUSER=postgres
printf '数据库的密码（打字时不显示）：'
read -rs PGPASSWORD
export PGPASSWORD
```

密码不发给 AI，也不写进文件。它只留在这个终端里，做完敲 `unset PGPASSWORD`，或者把终端关掉。新开的终端，这几步要再来一次。

今天建三个练习用的库，名字记下来，收尾时只删它们。先建两个：

```bash
createdb alembic_old
createdb alembic_new
```

哪一个说 `already exists`，那个名字就不用了，也不要删它。换一个新的，下面 `db.py` 里也跟着换。

在 `fastapi-signup` 里建一个文件夹 `tables`，已经有同名的，就换个名字。`cd tables`，今天的文件和命令都在这里面。

`models.py`，图纸：

```python
from sqlmodel import Field, SQLModel


class Course(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    seats_left: int


class Signup(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    course_id: int = Field(foreign_key="course.id")
```

`db.py`，只认得今天这三个库：

```python
from sqlalchemy import create_engine

BOOKS = ("alembic_old", "alembic_new", "alembic_copy")


def open_book(name):
    if name not in BOOKS:
        raise SystemExit(f"只认得 {'、'.join(BOOKS)}，不碰 {name}")
    # 地址里只写库名。在哪台机器、什么用户、什么密码，都从 PG 开头的环境变量里来。
    return create_engine(f"postgresql+psycopg:///{name}")
```

`old_way.py`，装作一个用了半年、一直靠 `create_all` 的项目：

```python
from sqlmodel import Session, SQLModel, select

from db import open_book
from models import Course, Signup

engine = open_book("alembic_old")
SQLModel.metadata.create_all(engine)

with Session(engine) as session:
    if session.exec(select(Course)).first() is None:
        session.add_all([Course(name="英语", seats_left=3), Course(name="数学", seats_left=0)])
        session.flush()
        session.add_all([Signup(name="小林", course_id=1), Signup(name="阿雅", course_id=2)])
        session.commit()
    for signup in session.exec(select(Signup).order_by(Signup.id)):
        print(signup.model_dump())
```

`look.py`，看一眼某个库里有什么：

```python
import sys

from sqlalchemy import inspect, text

from db import open_book

name = sys.argv[1]
with open_book(name).connect() as conn:
    tables = inspect(conn).get_table_names()
    print(name, "里有", "、".join(tables) or "什么也没有")
    if "alembic_version" in tables:
        print("记到了", conn.execute(text("SELECT version_num FROM alembic_version")).scalars().all())
    if "signup" in tables:
        for row in conn.execute(text("SELECT * FROM signup ORDER BY id")).mappings():
            print(dict(row))
```

运行 `uv run python old_way.py`，看得到小林和阿雅。再运行 `uv run python look.py alembic_new`，它说什么也没有。这就对了：一个有人在用，一个是空的，像新来的同事刚建好的那个。

说连不上，或者要密码，是上面那几个 `PG` 开头的没有设好。

### 跳过小题

1. （第 2 步）表早就建好了，第一张迁移写的又是建表。怎么办？
2. （第 4 步）给有数据的表加一栏，不许空，直接加会怎样？
3. （第 5 步）在类里把 `phone` 改成 `mobile`，自动写出来的迁移会做什么？

### 学完能做到

- 把一个靠 `create_all` 的项目接到 Alembic 上，已经有的数据不动。
- 改了类，写出一张迁移，读懂它，改对它，再跑。
- 说得出自动写的迁移会漏掉什么，哪里会丢数据。

### 不讲

不停机改名要分几次发布（在“用迁移脚本改表”里）、几百万行的大表、发布时在哪一步跑、SQLite 上怎么改表。

### 依据

[Alembic：教程](https://alembic.sqlalchemy.org/en/latest/tutorial.html)、[Alembic：自动写迁移，看得见什么、看不见什么](https://alembic.sqlalchemy.org/en/latest/autogenerate.html)、[Alembic：给已经有的库记一笔](https://alembic.sqlalchemy.org/en/latest/cookbook.html)、[Alembic：两个头](https://alembic.sqlalchemy.org/en/latest/branches.html)、[FastAPI：SQL 数据库](https://fastapi.tiangolo.com/tutorial/sql-databases/)、[Postgres：ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 `Signup` 里加一栏 `phone`，可以空着，再跑 `old_way.py`；看完报错，把这一栏先拿掉 | 看到 `column signup.phone does not exist`；说得出 `create_all` 为什么没有帮忙 |
| 2 | 装上 Alembic，对着空的 `alembic_new` 写第一张迁移，在它上面跑；`alembic_old` 只记一笔，不跑 | 两个库的 `alembic check` 都说 `No new upgrade operations detected`；小林和阿雅还在 |
| 3 | 把 `phone` 加回来，写第二张，读一遍，两个库都跑；再给两个人填上号码 | `look.py` 里两个库记到了同一张；`alembic_old` 里两个人都有号码 |
| 4 | 加一栏 `signed_on`，是日期，不许空。先照草稿跑两个库，再改对 | 空的那个过了，有人的那个报 `contains null values`，什么也没留下；改好以后两个都过，两个人都有日期 |
| 5 | 把 `phone` 改名叫 `mobile`。草稿先在一份副本上跑，看号码去了哪里；改对以后，再跑那两个 | 副本里号码没了，退回去也没有回来；`alembic_old` 里 `mobile` 那一栏，两个号码都在 |

### 每步怎么带（只给 AI 看）

他的库名要是换过，下面的命令也跟着换。`-x book=` 后面写的，就是这次动哪个库。命令前面都有 `uv run`。

**第 1 步**
- 只要加一行：`phone: str | None = None`。
- 最后一行报错最有用，上面一大段可以不看。`create_all` 看见 `signup` 这张表在，就走了，不比里面有几栏。
- 过关前问：练习的时候，删掉整个库重建就行。这一回为什么不行？
- 参考答案：里面有人了。删掉重建，小林和阿雅就没了。
- 看完一定把 `phone` 那行拿掉，不然第一张迁移会和旧的库对不上。

**第 2 步**
- `uv run alembic init migrations`，它建一个 `migrations` 文件夹和一个 `alembic.ini`。
- 把 `migrations/env.py` 整个换成这份：

```python
from logging.config import fileConfig

from alembic import context
from sqlmodel import SQLModel

import models  # noqa: F401  少了这一行，它以为图纸是空的
from db import open_book

fileConfig(context.config.config_file_name)

# 动哪个库，每次都写在命令里：alembic -x book=alembic_new upgrade head
book = context.get_x_argument(as_dictionary=True).get("book")
if book is None:
    raise SystemExit("少了 -x book=库名，不猜")

with open_book(book).connect() as connection:
    context.configure(connection=connection, target_metadata=SQLModel.metadata)
    with context.begin_transaction():
        context.run_migrations()
```

- 再改 `migrations/script.py.mako`，每张迁移都照它的样子写。在 `import sqlalchemy as sa` 下面加一行 `import sqlmodel`。漏了这行，跑的时候会说 `name 'sqlmodel' is not defined`。
- 写第一张，再跑：

```bash
uv run alembic -x book=alembic_new revision --autogenerate -m "first tables"
uv run alembic -x book=alembic_new upgrade head
```

- 前面一串 `INFO` 是它在自言自语。看 `Detected`、`Running upgrade` 和最后一行。
- 请他打开 `migrations/versions` 里那个文件，说出 `upgrade` 建了哪两张表，`downgrade` 会做什么。
- 旧的那个：先看清 `look.py alembic_old` 里的表和栏，跟第一张写的一样，再 `uv run alembic -x book=alembic_old stamp head`，然后 `check`。
- 想看不记这一笔会怎样，可以先对它跑一次 `upgrade head`，会说表已经有了，什么也没动。
- 必讲：`stamp` 不建表，也不检查，只记一笔。所以要紧接着 `check`。
- 必讲：接上以后，真的项目里要把开门时那句 `create_all` 拿掉，表只由迁移来管。
- 过关前问：第一张为什么对着空的库写？对着 `alembic_old` 写，会得到什么？
- 参考答案：对着旧的，图纸和店一样，写出来是空的一张。新来的同事拿它去跑，一张表也没有。

**第 3 步**
- 自己先 `check` 一次，它会说有东西要改，后面列着是哪一样。
- `revision --autogenerate -m "add phone"`，对着哪个库写都行，两边现在一样。写完先读，再两个都 `upgrade head`。
- 填号码：

```bash
psql -d alembic_old -c "UPDATE signup SET phone = '0400 000 00' || id"
```

- 必讲：类和迁移放在同一次提交里。少一个，同事那边就对不上。
- 过关前问：对 `alembic_old` 再跑一次 `upgrade head`，会不会多加一栏？
- 参考答案：不会。它看 `alembic_version`，已经到最新一张了，什么也不做。

**第 4 步**
- 类里加 `signed_on: date`，最上面 `from datetime import date`。
- 先跑 `alembic_new`，过了，问他现在敢不敢发出去。再跑 `alembic_old`。
- 失败以后先 `look.py alembic_old`：没有那一栏，记的还是上一张。
- 改之前，先把空的那个退一步：`uv run alembic -x book=alembic_new downgrade -1`。它跑过的是旧的写法。
- `upgrade` 里改成三句：

```python
    op.add_column('signup', sa.Column('signed_on', sa.Date(), nullable=True))
    op.execute("UPDATE signup SET signed_on = '2026-12-01' WHERE signed_on IS NULL")
    op.alter_column('signup', 'signed_on', nullable=False)
```

- 必讲：这个文件只在自己电脑上跑过，所以能改。同事跑过的，就不改了，再写一张新的。
- 必讲：`2026-12-01` 是练习里随手写的。真的要去问，老的那些人是哪天报的。
- 过关前问：漏写第三句，两个库都跑得过。怎么发现？
- 参考答案：`alembic check`。类里说不许空，表里许，它会说还有要改的。

**第 5 步**
- 类里把 `phone` 改成 `mobile`，写一张 `rename phone to mobile`。先请他读，说出那两句会做什么，再往下。
- 建副本：`createdb -T alembic_old alembic_copy`。说有别人连着，就关掉还开着的 `psql`，再来一次。
- 草稿只在 `alembic_copy` 上跑：`upgrade head`，`look.py`；再 `downgrade -1`，`look.py`。
- 他说得出号码为什么没有回来，再改草稿。两半都要改：

```python
def upgrade() -> None:
    op.alter_column('signup', 'phone', new_column_name='mobile')


def downgrade() -> None:
    op.alter_column('signup', 'mobile', new_column_name='phone')
```

- 改好了，先跑 `alembic_new`，再跑 `alembic_old`，两个都 `check`。副本不用管它了。
- 过关前问：练习里一句就改好了名。网站正开着，也能这样做吗？
- 参考答案：改名的那一刻，还在跑的旧程序在找 `phone`，会报错。能停几分钟的就停一下；不能停的，先加新的，两栏都写，搬完了再拆旧的。
- 收尾：删的是开头记下的那三个名字，对一遍再删，用 `dropdb` 一个一个来。说不准是不是今天建的，就留着。`tables` 文件夹可以留着看。

### 跳过小题的答案（只给 AI 看）

1. 先看清楚表和第一张写的一样，再用 `stamp` 记一笔，不真的跑。
2. 老的那些行没有值可以填，Postgres 不答应。先许它空着，填上，再改成不许空。
3. 加一栏空的 `mobile`，再把 `phone` 连号码一起扔掉。要自己改成换名字。

### 常见错误（只给 AI 看）

- 写出来的迁移要把所有的表都删掉：`env.py` 里少了 `import models`。不要跑，删掉这个文件，补上再写。
- 写出来是空的：类没有存盘，或者改的是另一个文件夹里的 `models.py`。
- `Target database is not up to date`：上一张还没跑，先 `upgrade head`，再写新的。
- 说 `少了 -x book=库名`：命令里没有写要动哪个库。说 `unrecognized arguments: -x`：写了，可是写在后面了，要放在 `upgrade`、`revision` 这些词的前面。
- `check` 说没有要改的，就以为什么都一样。约束 `CHECK` 和默认值，照现在的设置它不比。
- 两个人的迁移合到一起，报 `Multiple head revisions are present`：读过两张以后，用 `alembic merge heads` 接起来。
- 在 `psql` 里顺手改了表。下一次 `check` 会对不上，也没有人知道是谁改的。

### 讲清楚

1. 同事说：“迁移是自动写的，不用看了，直接合吧。”你怎么回？
2. 英文试一句：How do you add a required column to a table that already has data?

答案要点（只给 AI 看）：

1. 请他看改名的那一张：自动写的是加一栏、扔一栏，号码会没有。它也看不见约束和默认值。读一遍只要一分钟，再拿一份有数据的副本跑一次。
2. I add it as nullable first, fill in the old rows, and then set it to NOT NULL, all in one migration. I test it on a copy with real-looking data, because an empty database will accept almost anything. If the table is huge, I'd split those steps up.

### 下一个主题

表会改了，电脑上那一套还是一样一样自己开的。下一个，把接口和 Postgres 装进 Docker，一句命令一起开。
