---
name: 测试接口
line: 改了一行，然后在网页上把十一个按钮重新点了一遍。
need: 写过带依赖的 FastAPI 接口，会回 404 和 409
time: 约 50 分钟
out: 一条命令，几秒钟，替你把报名系统从头点一遍
where: fastapi-signup
checked: 2026-12-29
---
## 讲解

出门走到楼下，忽然想不起来煤气关了没有。上楼看，关了。再下楼，窗呢？

改代码的人，天天都在上下楼。只动了一行，心里却不踏实，于是打开 `/docs`，租一条船试试，租光了再试试，点到第十一下，有人喊吃饭。回来接着点，忘了刚才点到哪儿。明天再改一行，又是十一下。

不踏实是对的，靠腿去跑就太累了。

### 把上楼看一眼，写成代码

写一次，以后叫电脑去看，这就是测试。先来一个公园里租船的小码头，一共两条船，存成 `boats.py`：

```python
from datetime import date
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.exceptions import HTTPException

app = FastAPI()
dock = {"left": 2}


def today():
    return date.today()


@app.post("/boats", status_code=201)
def rent(day: Annotated[date, Depends(today)]):
    if day.weekday() == 0:
        raise HTTPException(status_code=409, detail="周一修船，不开")
    if dock["left"] == 0:
        raise HTTPException(status_code=409, detail="船都出去了")
    dock["left"] -= 1
    return dock
```

FastAPI 备了一个 `TestClient`，它像一个坐在电脑里的客人，会发请求，会看回答。不用开服务器，也不占端口，直接把请求递到 `app` 手里。再配上 pytest，它负责把名字以 `test_` 开头的函数都找出来，一个一个跑。

`test_boats.py` 放在同一个文件夹：

```python
from datetime import date

import pytest
from fastapi.testclient import TestClient

import boats


@pytest.fixture
def client():
    boats.dock["left"] = 2
    boats.app.dependency_overrides[boats.today] = lambda: date(2027, 3, 2)
    yield TestClient(boats.app)
    boats.app.dependency_overrides.clear()


def test_rent_one(client):
    answer = client.post("/boats")
    assert answer.status_code == 201
    assert answer.json() == {"left": 1}


def test_none_left(client):
    client.post("/boats")
    client.post("/boats")
    answer = client.post("/boats")
    assert answer.status_code == 409
    assert answer.json()["detail"] == "船都出去了"


def test_closed_on_monday(client):
    boats.app.dependency_overrides[boats.today] = lambda: date(2027, 3, 1)
    assert client.post("/boats").status_code == 409
    assert boats.dock["left"] == 2
```

在装了 FastAPI 的项目里，先装一次 `uv add --dev pytest`，再敲 `uv run pytest test_boats.py`。最后一行写着 `3 passed`，花了不到一秒。

`assert` 就是“我说这应该是真的”。是真的，不吭声；不是，停下来，把两边各是什么摆给你看。

### 看好消息，也看坏消息

三个测试里，只有一个在看租得到，另外两个都在看租不到。

办得成的那条路，你自己天天在走，坏了马上知道。船全出去了、偏偏周一来，这种你自己想不起来去试，坏了也没人说，才最值得有人替你看着。

`test_closed_on_monday` 还多看了一眼：被拒绝以后，船还是两条。光看状态码不够，嘴上说不开，缆绳已经解了，这种毛病从 409 上看不出来。

挑着看就行。看你答应过别人的事：状态码、内容、少了几条。函数里面叫什么名字、怎么循环，别去管，不然改一次写法，测试就红一片，其实什么也没坏。

### 每个人来的时候，船都在

`client` 上面那个 `@pytest.fixture`，管的是开门前的准备。测试的参数里写上 `client`，pytest 就先跑它，`yield` 出来的交给测试，测试完了，再回来收拾。和依赖里的 `yield` 是一个用法。

这里准备了两样，第一样是把船数放回 2。

不放会怎样？前一个测试租走一条，后一个来的时候只剩一条，它数出来就不对。更烦人的是，单独跑它是绿的，一起跑才红，换个次序又绿了。测试之间不能互相留东西，谁先谁后都一样，才算数。

真的东西也别碰。测试一天跑几十遍，要是每次都往真的名单里添一行，或者真的发一封邮件，很快就有人来找你了。

### 周一，不用等到周一

“周一不开”怎么试？坐着等到周一，或者把电脑的钟拨一拨，都不像话。

`today` 当初写成一个依赖，好处就在这里。`dependency_overrides` 是一张替班表：谁来问 `today`，不要叫原来那位，叫这一位，他永远说今天是 2027 年 3 月 1 日，一个周一。`rent` 完全不知道换了人。

左边写的是原来那个函数本身，不带括号，和 `Depends` 里的是同一个。这张表挂在 `app` 上，不会自己撤，所以准备的那一头写上，收拾的那一头要 `clear()`。

数据库、模型、发邮件的，凡是慢的、要钱的、每次回答都不一样的，都可以这样换成替班的。

### 绿的，不一定在看

写完一看，全绿。先别高兴，去把代码弄坏：把 `dock["left"] -= 1` 那一行删掉，再跑一次。这一回是 `2 failed, 1 passed`，它指着那一行说：

```text
>       assert answer.json() == {"left": 1}
E       AssertionError: assert {'left': 2} == {'left': 1}
```

该红的时候红了，这个测试才是醒着的。改回来，又绿了。

要是弄坏了还全绿，也别气，你刚找到一个没人看着的地方。让 AI 替你写测试的时候，这一招尤其有用。它写得又快又多，一排绿，里面有几个可能什么都没看。

### 它看不见的那些

| 看到的 | 多半是 |
|---|---|
| 说没有 `boats` 这个模块 | 测试文件和它不在一个文件夹。 |
| `collected 0 items` | 文件名或者函数名，没有以 `test_` 开头。 |
| 本来等着一个 500，测试自己先炸了，报的是 `KeyError` | `TestClient` 平常把代码里的错原样抛给你，好让你看见在哪一行。 |
| 替了班，还是原来那位在回答 | 左边写错了人，或者写成了 `today()`。 |

也有它够不着的。它一次只来一个客人，两个人抢最后一条船，看不出来；它在电脑里面，真的网络、真的数据库、真的模型有没有毛病，也看不出来。那些另外找办法试，少而真就好。

以后你改完代码，敲一句，三秒，下楼。煤气的事它管不了，还是得上去看。

## 主题 · 测试接口

### 开始前问

1. 平时改完一条接口，你怎么知道别的没坏？
2. 用过 Vitest 或别的测试工具吗？
3. `fastapi-signup` 文件夹还在吗？用的是 Mac 还是 Windows？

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

用 VS Code 打开这个文件夹。跟着做过来的，`main.py` 里应该已经有下面这些，对一对，多出来的路由留着不碍事，名字和名单要一样。没做过的，把这段存成 `main.py`；已经有同名的，又对不上，先把旧的改名叫 `main-old.py`：

```python
from datetime import date
from typing import Annotated, TextIO

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field, StringConstraints

app = FastAPI(title="课程报名")

LAST_DAY = date(2030, 1, 31)

courses = [
    {"id": 1, "name": "英语", "day": "sat", "left": 3},
    {"id": 2, "name": "数学", "day": "sun", "left": 0},
    {"id": 3, "name": "编程", "day": "sat", "left": 1},
]


def find_course(course_id: int):
    for course in courses:
        if course["id"] == course_id:
            return course
    raise HTTPException(status_code=404, detail="没有这门课")


def today():
    print("看了一眼日历")
    return date.today()


Course = Annotated[dict, Depends(find_course)]
Today = Annotated[date, Depends(today)]


def check_open(day: Today):
    if day > LAST_DAY:
        raise HTTPException(status_code=409, detail=f"报名在 {LAST_DAY} 截止了")


def notebook():
    print("打开本子")
    book = open("signups.txt", "a", encoding="utf-8")
    try:
        yield book
    finally:
        book.close()
        print("合上本子")


@app.get("/courses/{course_id}")
def get_course(course: Course):
    return course


@app.get("/courses/{course_id}/signups")
def list_course_signups(course: Course):
    return [signup for signup in signups if signup["course_id"] == course["id"]]


class SignupIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1
    note: Annotated[str | None, Field(max_length=100)] = None


signups = []


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups", status_code=201, dependencies=[Depends(check_open)])
def create_signup(signup: SignupIn, day: Today, book: Annotated[TextIO, Depends(notebook)]):
    course = find_course(signup.course_id)
    if signup.people > course["left"]:
        raise HTTPException(status_code=409, detail=f"位子不够，还剩 {course['left']} 个")
    course["left"] -= signup.people
    saved = {"id": len(signups) + 1, "on": day, **signup.model_dump()}
    signups.append(saved)
    book.write(f"{day} {signup.name} 报了{course['name']} {signup.people} 人\n")
    return saved


@app.delete("/signups/{signup_id}", status_code=204, dependencies=[Depends(check_open)])
def cancel_signup(signup_id: int):
    for signup in signups:
        if signup["id"] == signup_id:
            signups.remove(signup)
            find_course(signup["course_id"])["left"] += signup["people"]
            return
    raise HTTPException(status_code=404, detail="没有这条报名")
```

`today` 说今天是哪天，`notebook` 管着 `signups.txt` 那个本子，报成一个，就往里添一行。这两个都是依赖，后面要用替身换掉。

再装一次 pytest：`uv add --dev pytest`。`--dev` 是说只有写代码的人用，放到网上的时候不带它。这个主题不用开服务器。

### 跳过小题

1. （第 2 步）课满了，除了看状态码是 409，还该看什么？
2. （第 3 步）两个测试，单独跑都是绿的，一起跑就红了一个，多半是为什么？
3. （第 5 步）怎么知道一个绿的测试真的在看东西？

### 学完能做到

- 用 `TestClient` 和 pytest，把办得成和办不成的各写几条测试。
- 让每个测试都从同一个样子开始，不碰真的文件。
- 用 `dependency_overrides` 换掉日期，把“过了截止日”今天就试出来。

### 不讲

网页的测试、连着真数据库的测试、在 GitHub 上自动跑、要覆盖百分之几。

### 依据

[FastAPI：测试](https://fastapi.tiangolo.com/tutorial/testing/)、[FastAPI：测试时换掉依赖](https://fastapi.tiangolo.com/advanced/testing-dependencies/)、[pytest：fixture](https://docs.pytest.org/en/stable/how-to/fixtures.html)、[uv：开发时才用的包](https://docs.astral.sh/uv/concepts/projects/dependencies/#development-dependencies)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建 `test_main.py`，写第一个测试：问 `/courses/1`，是 200，名字是“英语”。跑一次；把 `main.py` 里的“英语”改成“英文”，再跑，看完改回来 | 先是 `1 passed`；改了以后是 `1 failed`，在报告里指得出两边各是什么 |
| 2 | 再写三个：没有第 9 门课；给编程报 1 人，位子变成 0；给编程报 2 人，是 409，位子还是 1 个。照这个次序写，一起跑 | 最后一个红了，单独跑它却是绿的；打开 `signups.txt`，看到测试写进去的“小林”；说得出这两件是怎么来的 |
| 3 | 写一个 `client` 的 fixture：每个测试开始前，课和名单都回到原样，本子换成假的 | 四个全绿；把几个测试换个次序，还是全绿；再跑两次，`signups.txt` 一行没多 |
| 4 | 不改 `main.py`，也不动电脑的钟，试两个日子：2030 年 1 月 31 日还能报，2 月 1 日就是 409 | 六个全绿；说得出为什么要试截止日当天，不只试过了的那天 |
| 5 | 请 AI 说三处改动，一处一处弄坏 `main.py`，每次先猜哪个会红，再跑，再改回来。有一处弄坏了还是全绿，给它补一个测试 | 前两处都有测试变红；第三处补上以后，弄坏是红，改回来是绿；最后 `7 passed` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`TestClient(main.app)` 是一个不用网络的客人，用起来像 `fetch`，不过是普通的函数，不写 `await`。文件名和函数名都要以 `test_` 开头。
- 没写过的，先给他看另一个例子：

  ```python
  from fastapi.testclient import TestClient

  import shop

  client = TestClient(shop.app)


  def test_opening_hours():
      answer = client.get("/hours")
      assert answer.status_code == 200
      assert answer.json()["open"] == "09:00"
  ```

- 必讲：故意弄坏一次，看它会不会红。没红过的测试，不知道它有没有在看。
- 提示：① `uv run pytest`，在 `main.py` 那个文件夹里跑。 ② 报告里 `>` 是停下的那一行，`E` 是两边的样子。 ③ 只写了 `==` 忘了 `assert`，永远是绿的。
- 过关前问：为什么不直接比整份回答，要只比名字？
- 参考答案：都可以。整份都比，以后多加一格它就红，有时候这正是你要的。先想清楚答应了别人什么，再决定比什么。

**第 2 步**
- 先讲：三个都照次序写，先不要解决变红的那个。
- 必讲：测试共用同一个 `main`，前一个报走了最后一位，后一个来的时候就不是 1 了。单独跑：`uv run pytest -k full`，`-k` 后面是名字里的一段字。
- 名字请他这样起，后面好说：`test_no_such_course`、`test_signup_takes_a_seat`、`test_full_course_changes_nothing`。
- 提示：① 报名要用 `client.post("/signups", json={…})`，写成一个小函数 `signup(course_id, people=1)`，三处都用。 ② 409 以后，再问一次 `/courses/3`。 ③ 红的那行说的是哪两个数？
- 状态码还是 409，没有毛病，红在后面那句：位子是 0，不是 1。
- 过关前问：把两个测试的次序对调，不就全绿了吗？
- 参考答案：看着绿了，毛病还在。以后有人在中间加一个，又红，而且很难找。

**第 3 步**
- 先讲：fixture 是开门前的准备，测试把它的名字写进参数，就拿到了。
- 必讲：`yield` 前面是准备，后面是收拾。替班表 `app.dependency_overrides` 左边是原来的函数，右边是替它的函数。
- 提示：① 文件开头先留一份原样：`SEATS = copy.deepcopy(main.courses)`；准备的时候 `main.courses[:] = copy.deepcopy(SEATS)`，名单用 `main.signups.clear()`。 ② 假的本子：`main.app.dependency_overrides[main.notebook] = lambda: io.StringIO()`，它像文件，其实只在内存里。 ③ 收拾：`main.app.dependency_overrides.clear()`。原来写在外面的 `client` 要删掉，每个测试的参数里写上 `client`，小函数 `signup` 也要多收一个。
- 写成 `main.courses = …` 也不行吗？可以试。`find_course` 找的就是 `main` 里的那个名字，这里行得通；别的文件要是已经把老的那份拿走了，就换不到。`[:]` 是把里面的换掉，稳妥一些。
- 过关前问：只复制 `list(main.courses)`，行不行？
- 参考答案：不行。外面的列表是新的，里面的字典还是原来那几个，位子照样被改掉。所以要 `deepcopy`。

**第 4 步**
- 只说要求，不给写法。
- 必讲：`today` 是依赖，换掉它，`check_open` 和 `create_signup` 拿到的都是假的日子。最容易写错的地方是边上那一天，`>` 和 `>=` 只差在那天。
- 提示：① 准备的时候先把今天定成一个平常的日子，比如 2030 年 1 月 15 日，测试就不靠真的钟。 ② 在单个测试里再换一次，盖掉前面的。 ③ `lambda: date(2030, 2, 1)`，左边是 `main.today`，不加括号。
- 过关前问：不把日子定死，用真的今天，现在也是绿的，有什么不好？
- 参考答案：到了 2030 年 2 月，代码没动，测试自己就红了。

**第 5 步**
- 一处一处给，不要三处一起，也不要先说哪一处没人看着：
  1. `check_open` 里的 `>` 改成 `>=`。应该是截止日当天的那个红。
  2. `create_signup` 里，把扣位子那一行挪到 `if` 的上面。应该是 `test_full_course_changes_nothing` 红，别的也可能跟着红。
  3. `cancel_signup` 里，把 `+= signup["people"]` 改成 `+= 1`。这时候应该全绿，因为还没有人测过取消。
- 必讲：弄坏了还全绿，说明这里没有测试看着。补的那个，要先在坏的代码上红，再在好的代码上绿。
- 提示：① 取消要先报一个，拿到它的 `id`。 ② 报 1 人看不出毛病，为什么？ ③ 报 2 人再取消，位子该回到几？
- 已经自己写过取消测试的，第三处照样做，看报的是 1 人还是 2 人。
- 过关前问：是不是每一行都要有一个测试看着？
- 参考答案：不用。先看答应了别人的事，和坏了没人会发现的地方。

### 跳过小题的答案（只给 AI 看）

1. 位子和名单都没有变。
2. 前一个测试改了东西，没有放回去。
3. 把它看的那一处故意弄坏，看它红不红。

### 常见错误（只给 AI 看）

- 直接敲 `pytest`，说找不到命令或者找不到 `fastapi`。前面加 `uv run`。
- 测试写成了 `async def`，又去 `await client.get(…)`。`TestClient` 用普通的 `def`。
- 说缺 `httpx2` 或 `httpx`：`TestClient` 靠它。装的是 `fastapi[standard]` 就会一起来；只装了 `fastapi` 的，运行 `uv add --dev httpx2`。
- `dependency_overrides[main.today()]`，多了括号，换不到人。
- 为了让测试变绿，去改测试里的数。先想清楚，是代码错了，还是当初答应的变了。
- 弄坏以后忘了改回来。每一处看完，马上撤销，再跑一次，看到绿的才往下。

### 讲清楚

1. AI 给你写了二十个测试，全绿。合并之前你会做哪两件事？
2. 英文试一句：How do you test an endpoint that depends on today's date?

答案要点（只给 AI 看）：

1. 看有没有测办不成的那些路，以及失败以后东西变没变；再故意弄坏几处代码，看测试红不红。
2. I put the date in a dependency, and in the test I override it with dependency_overrides to return a fixed day. Then I can check the last day and the day after without touching the clock.

### 下一个主题

用 SQLModel 接数据库。
