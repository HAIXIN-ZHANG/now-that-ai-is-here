---
name: 把文件放进 Postgres：跑两遍，也只有一份
line: 不知道刚才跑没跑成。于是又跑了一遍。
need: 做过“乱糟糟的文件：先原样读进来”，会写 `CREATE TABLE`，知道事务是什么
time: 约 60 分钟
out: 一个断在哪儿都不怕、随时能再跑一遍的导入脚本
where: python-practice
checked: 2026-12-30
---
## 讲解

车开出去两条街，她问，煤气关了没有。

他想了想，说关了。又开过一条街，他说，好像关了。

车掉了头。他跑上楼，开门，煤气是关着的。他还是伸手又拧了一下，往关的那边。

拧两下，和拧一下，一样。这件事好就好在这里。

### 再来一遍，会怎样

每天把收到的文件放进数据库，是最普通的一件活，早晚会断一次：网断了，电脑合上了，第三个文件里有一行坏的。断了以后，没有人说得清放进去多少。最自然的做法，是再跑一遍。

那就看这件事经不经得起再来一遍。拧煤气经得起。按电灯的开关就不行，按两下，又亮了。

往表里添行，像按开关。每跑一次，就多一份。前面那几个已经放好的，这下有了两份，钱也多了一倍。没有报错，每一行都是真的，只是有两个。

经得起再来的，英文叫 idempotent，中文写作幂等，面试里常听见。意思很家常：做一次和做五次，最后一个样。

### 换掉，不要添

让它经得起，最省心的办法，是每次都把同一份整个换掉：先把这份文件上次放的删掉，再放进去。

要做到，每一行得记着自己是从哪个文件来的。不记，就不知道该删谁。

用一本食谱试试。Python 自带的 `sqlite3` 是一个很小的数据库，拿来看这件事正好，不用连 Postgres：

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE dishes (book text, dish text)")
page = [("外婆的本子", "红烧肉"), ("外婆的本子", "蛋饺")]


def add():
    with db:
        db.executemany("INSERT INTO dishes VALUES (?, ?)", page)


def replace(break_halfway=False):
    with db:
        db.execute("DELETE FROM dishes WHERE book = ?", ["外婆的本子"])
        if break_halfway:
            raise RuntimeError("断电了")
        db.executemany("INSERT INTO dishes VALUES (?, ?)", page)


def count():
    return db.execute("SELECT count(*) FROM dishes").fetchone()[0]


add()
add()
print("添了两遍：", count())
replace()
replace()
print("换了两遍：", count())
try:
    replace(break_halfway=True)
except RuntimeError as error:
    print(error, "，还有", count())
```

打印出来：

```text
添了两遍： 4
换了两遍： 2
断电了 ，还有 2
```

最后一行要多看一眼。断的地方很不巧，旧的已经删了，新的还没放。要不是 `with db`，这本食谱就空了。

`with db` 是把里面的几句包成一件事，这叫事务：都成了才算数，中间出了岔子，就当没有开始过。删和放，一定要在同一个里面。

### 按什么换

一次换多大一份，要挑个正好的。按文件换，最好懂：重发了一月的文件，就换掉一月那份。每天的数从接口里拿，没有文件，就按天换。整张表清空了重来，也经得起，表小的时候很好用；大了，就慢，而且清空的那一会儿，正在看报表的人看见的是空的。

另有一种，是一行一行对号，有这个号就改，没有就添，Postgres 里写 `ON CONFLICT`。它也经得起再来，不过管不了一件事：文件里删掉了一行，它不知道，旧的那行还在。

### 先原样放，再收拾

放进来的第一张表，一个字也不改，全当文字存。收拾是下一步的事，在库里收拾，另外放一张表。

多存一份，看着浪费。哪天发现规矩定错了，八百元算成了八十，要回头重来，原样的那份就在手边，不用再去找人要一遍文件。

顺便再记两样：哪个文件的第几行，什么时候放进来的。有人问这个数从哪儿来，能一直指到文件里的那一行。

### 放完，数一遍

文件里几行，表里就该是几行。一句 `count(*)` 的事。对不上，就让它停下来，别往后走。

他下了楼，坐回车里。她问，关了吧。他说，关了。开出两条街，她说，那门呢。

## 主题 · 把文件放进 Postgres：跑两遍，也只有一份

### 开始前问

1. 事务是什么，说得出来吗？说不准的，先去看“事务：要么全做，要么全不做”。
2. 写过一个每天要跑的脚本吗？断过吗，当时怎么补的？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **一月的报名多了一倍**
> `load.py` 每天早上把 `inbox` 里的文件放进库里。昨天放到三月那份，断了，有人又跑了一遍。现在一月、二月的都有两份。
> 验收：跑几遍都一样；断在中间，库里还是断之前的样子；每一行说得出来自哪个文件、第几行。

人名和钱都是编的。

### 起始代码

要用两样东西：Python 的练习文件夹，和 SQL 那一组装好的 Postgres。还没装过的，先去做“装 Postgres，连上去”。

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

里面还没有 `pyproject.toml` 的，敲一次 `uv init --bare`。

再看有没有撞名的：`ls inbox load.py load_again.py test_load.py`，都说 `No such file` 才好。已经有的，把新的换个名字，后面跟着换。

装包，要连网，装过的再敲一次也没关系：

```bash
uv add pandas
```

```bash
uv add --dev pytest
```

再装连 Postgres 的包，叫 psycopg：

```bash
uv add "psycopg[binary]"
```

在 `python-practice` 里运行下面这句，`signup-db` 要是不在旁边，就把路径换成你放的地方：

```bash
source ../signup-db/pg.sh
```

敲 `psql -Atc 'SELECT current_database()'`，看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，不能建到别人的库里去。psycopg 会自己去读 `PGHOST`、`PGDATABASE` 这几个环境变量，所以代码里不写地址，更不写密码。新开的终端要再 `source` 一次。

走 Docker 那条路的，`pg.sh` 只管容器里的 `psql`，Python 在外面，要另外告诉它。先敲 `docker port signup-pg`，箭头右边的端口不是 5432，就把下面的换成它：

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf '数据库的密码（打字时不显示）：'
read -rs PGPASSWORD
export PGPASSWORD
```

今天的表放进自己的一格，叫 `lesson_load`：

```bash
psql -c 'CREATE SCHEMA lesson_load'
```

说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就换个名字，后面代码里的也跟着换。

用 VS Code 打开 `python-practice`，新建文件夹 `inbox`，里面三个文件，**照抄，先别告诉对方哪里有毛病**。`inbox/2026-01.csv`：

```text
报名号,名字,科目,交费
00101,小林,英语,480
00102,阿雅,数学,520
```

`inbox/2026-02.csv`：

```text
报名号,名字,科目,交费
00201,小周,编程,1200
```

`inbox/2026-03.csv`：

```text
报名号,名字,科目,交费
00301,小北,英语,480
00302,阿青,数学,520,现金
```

同事写的 `load.py`，先别改：

```python
import csv
from pathlib import Path

import psycopg

with psycopg.connect(autocommit=True) as db:
    db.execute("CREATE TABLE IF NOT EXISTS lesson_load.signups (id text, student text, subject text, fee text)")
    for path in sorted(Path("inbox").glob("*.csv")):
        with path.open(encoding="utf-8-sig", newline="") as file:
            rows = list(csv.reader(file))[1:]
        for row in rows:
            db.execute("INSERT INTO lesson_load.signups VALUES (%s, %s, %s, %s)", row)
        print(path.name, "放好了")
```

运行：`uv run python load.py`。

### 跳过小题

1. （第 1 步）放了一半断了，再从头跑一遍，前面放好的会怎样？
2. （第 2 步）删和放都写了，各在各的事务里。删完正好断了，原来那份还在吗？
3. （第 3 步）用 `ON CONFLICT` 按号更新。重发的文件里，有一行的号从 07 改成了 08。库里会有几行？

### 学完能做到

- 说得出一个脚本经不经得起再跑一遍，毛病在哪一句。
- 按文件整份换掉，删和放在同一个事务里。
- 每一行记着来处，放完对一遍行数。

### 不讲

几百万行怎么放得快、每天定时跑、几个人同时跑、文件从哪儿下载、密码怎么保管。

### 依据

[psycopg：事务](https://www.psycopg.org/psycopg3/docs/basic/transactions.html)、[psycopg：COPY](https://www.psycopg.org/psycopg3/docs/basic/copy.html)、[psycopg：传参数](https://www.psycopg.org/psycopg3/docs/basic/params.html)、[Postgres：COPY](https://www.postgresql.org/docs/current/sql-copy.html)、[Postgres：ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html)、[Python：csv](https://docs.python.org/3/library/csv.html)、[Python：sqlite3](https://docs.python.org/3/library/sqlite3.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `load.py` 两遍，看它断在哪；用一句 SQL 数每个报名号有几行 | 两遍都停在三月；一月、二月、三月第一行，各有两份 |
| 2 | 新建 `load_again.py`：每行记着文件和行号，一份文件一个事务，先删再放 | 一月、二月跑三遍还是 3 行；三月那份停下来，一行也没有放进去 |
| 3 | 改好三月的文件再跑；然后重发一月，少一行，再跑 | 三月 2 行；一月变成 1 行，不是 2 行；行数和文件对得上 |
| 4 | 写两个测试，再写修改说明，答一条审查意见 | 两个都过；说明里写着已经多出来的那几行怎么清 |

### 每步怎么带（只给 AI 看）

psycopg 没见过的写法，直接给那一句，讲清楚。连不上的，先回去看 `pg.sh`，不要让他把密码写进代码。

**第 1 步**
- 报错是 `ProgrammingError: the query has 4 placeholders but 5 parameters were passed`。请他翻成中文：四个空位，来了五样。
- 数一数的那句：`psql -c 'SELECT id, count(*) FROM lesson_load.signups GROUP BY id ORDER BY id'`。
- 必讲：`autocommit=True` 是每一句单独算数。断在三月第二行，前面的都已经留下了。再跑一遍，又从头添起。
- 提示：① 脚本知道哪几份已经放过了吗？ ② 从表里看，两行一样的，哪一行是第二遍放的？
- 过关前问：记一张“放过的文件”的单子，跑的时候跳过，行不行？
- 参考答案：能管住再跑一遍。可是断在半份的那个，算放过还是没放过？重发的一月呢，也跳过？所以还是要整份换。

**第 2 步**
- 只说要求：新表 `lesson_load.signups_raw`，多三列：`file`、`line`、`loaded_at`。写一个 `load(db, path)`，一份文件一个事务。
- 提示：① 连的时候留着 `autocommit=True`，每份文件用 `with db.transaction():` 包起来。不留它，外面第一句 SQL 就悄悄开了一个大事务，三份文件又绑在一起了。 ② 行号从 2 开始，第 1 行是表头。 ③ 先查每行是不是四格，不是就 `raise ValueError`，写上文件和行号。 ④ 放完数一遍，和文件的行数对不上，也停。
- 过关前问：把 `DELETE` 放在 `with db.transaction()` 外面，会怎样？
- 参考答案：平时看不出来。放三月那种坏文件的时候，旧的已经删了，新的没放成，这个月就空了。

**第 3 步**
- 三月第二行多出来的“现金”，假装问过了，是备注，对方重发了一份没有它的。请他改 `inbox/2026-03.csv`，再跑。
- 然后把 `inbox/2026-01.csv` 里阿雅那行删掉，当作对方更正过，再跑。
- 必讲：这就是按文件换的好处，删掉的也跟得上。
- 过关前问：一月的文件要是整个没了，库里那份会没吗？
- 参考答案：不会，脚本只看见还在的文件。这是对的，不该因为文件夹里少了一个，就把库里的删掉。真要删，单独做，要有人点头。

**第 4 步**
- 两个测试：同一份放两遍，行数不变；坏文件放不进去，原来的那份还在。测试用另一格 schema `lesson_load_test`，建和删都在测试里。看“做完的样子”，可以给他。
- 运行：`uv run pytest test_load.py`。然后把 `DELETE` 挪到事务外面，再跑，第二个该变红。改回来。
- 修改说明，三五句：为什么会多一倍，现在怎么换，断了会怎样；旧表里多出来的不去一行一行挑，从文件重新放一遍，对过数，再换过去用新的。
- 审查意见：“不如给报名号加个唯一约束，重复的它自己就拒绝了。”请他回。
- 提示：① 重复的那行被拒绝，后面的还放不放？ ② 更正过的金额，放得进去吗？
- 过关前问：他的意见，哪一半该收下？
- 参考答案：约束是好的，用在收拾过的那张表上，能挡住意外。原样的这张不加，因为原来的文件里就可能有重复，要先原样留下，才查得出来。

### 跳过小题的答案（只给 AI 看）

1. 又放一份，变成两份，不报错。
2. 不在了，删已经算数了。两句要在同一个事务里。
3. 两行。08 是新添的，旧的 07 还在。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`load_again.py`：

```python
import csv
from pathlib import Path

import psycopg

SCHEMA = "lesson_load"


def prepare(db, schema=SCHEMA):
    db.execute(f"""
        CREATE TABLE IF NOT EXISTS {schema}.signups_raw (
          file text NOT NULL, line integer NOT NULL,
          id text, student text, subject text, fee text,
          loaded_at timestamptz NOT NULL DEFAULT now(),
          PRIMARY KEY (file, line)
        )""")


def load(db, path, schema=SCHEMA):
    with path.open(encoding="utf-8-sig", newline="") as file:
        rows = list(csv.reader(file))[1:]
    with db.transaction():
        db.execute(f"DELETE FROM {schema}.signups_raw WHERE file = %s", [path.name])
        for line, row in enumerate(rows, start=2):
            if len(row) != 4:
                raise ValueError(f"{path.name} 第 {line} 行有 {len(row)} 格，该是 4 格")
            db.execute(
                f"INSERT INTO {schema}.signups_raw (file, line, id, student, subject, fee)"
                " VALUES (%s, %s, %s, %s, %s, %s)",
                [path.name, line, *row],
            )
        found = db.execute(f"SELECT count(*) FROM {schema}.signups_raw WHERE file = %s", [path.name]).fetchone()[0]
        if found != len(rows):
            raise ValueError(f"{path.name} 有 {len(rows)} 行，放进去 {found} 行")
    return len(rows)


if __name__ == "__main__":
    with psycopg.connect(autocommit=True) as db:
        prepare(db)
        for path in sorted(Path("inbox").glob("*.csv")):
            print(path.name, "放好了", load(db, path), "行")
```

`{schema}` 是自己写死的名字，才可以这样拼进去。从外面来的字，一律用 `%s`。

`test_load.py`：

```python
import psycopg
import pytest

from load_again import load, prepare

TEST = "lesson_load_test"


@pytest.fixture
def db():
    with psycopg.connect(autocommit=True) as db:
        db.execute(f"CREATE SCHEMA {TEST}")
        try:
            prepare(db, TEST)
            yield db
        finally:
            db.execute(f"DROP SCHEMA {TEST} CASCADE")


def count(db):
    return db.execute(f"SELECT count(*) FROM {TEST}.signups_raw").fetchone()[0]


def test_loading_twice_changes_nothing(db, tmp_path):
    path = tmp_path / "2026-01.csv"
    path.write_text("报名号,名字,科目,交费\n00101,小林,英语,480\n00102,阿雅,数学,520\n", encoding="utf-8")
    load(db, path, TEST)
    load(db, path, TEST)
    assert count(db) == 2


def test_a_broken_file_leaves_the_old_rows(db, tmp_path):
    path = tmp_path / "2026-01.csv"
    path.write_text("报名号,名字,科目,交费\n00101,小林,英语,480\n", encoding="utf-8")
    load(db, path, TEST)
    path.write_text("报名号,名字,科目,交费\n00101,小林,英语,480\n00102,阿雅,数学,520,现金\n", encoding="utf-8")
    with pytest.raises(ValueError):
        load(db, path, TEST)
    assert count(db) == 1
```

行数多了，一行一行 `INSERT` 会慢，可以换成 psycopg 的 `copy`，其余不变。做完不想留了，敲 `psql -c 'DROP SCHEMA lesson_load CASCADE'`。

### 常见错误（只给 AI 看）

- 断了以后，去库里用手删“多出来的”，删错了一份。
- 三份文件包在一个大事务里。三月坏了，一月、二月也跟着没放。看要不要一起，这里不用。
- 一读进来就把交费换成数字，`待交` 那一行让整份都进不去。先存文字。
- 同一份文件换了个名字又发来一次，`2026-01 (1).csv`。按文件名换，它就成了另一份。收文件的时候要管住名字。

### 讲清楚

1. 早上脚本断了，老师九点要数。你敢不敢直接再跑一遍？为什么？
2. 英文试一句：What does it mean that a job is safe to run again?

答案要点（只给 AI 看）：

1. 敢。每份文件都是整份换掉的，删和放是一件事，放好了的再放一遍还是那些，断掉的那份等于没有开始。跑完再对一次行数。
2. Running it once or five times leaves the same result. It replaces each file's rows in one transaction, so there are no duplicates, and a failure leaves the old rows in place.

### 下一个主题

库里有了一年的报名。先问一句：这张表，一行说的是什么。
