---
name: 依赖注入 Depends
line: 每间屋子门口都查一遍卡，总有一间忘了查。
need: 写过会回 404 和 409 的 FastAPI 接口，用过 `Annotated`
time: 约 45 分钟
out: 几件只写一次、哪条接口要用就叫来的公共小事
where: fastapi-signup
checked: 2026-12-29
---
## 讲解

有家健身房刚开的时候没有前台。泳池门口的人查一遍卡，瑜伽室门口的人再查一遍，桑拿房门口还有一遍。三个人查得都很认真，三个人的查法都不太一样。

后来加开了一间乒乓球室。没人跟管球台的说要查卡，那间屋子就热闹了一个月。

### 设一个前台

接口多起来，也是这样。每条的头几行都差不多：看看是谁，找找有没有这个东西，不行就退回去。抄一遍不费事，抄十遍以后要改，或者新加的那条忘了抄，就费事了。

FastAPI 的办法是设一个前台：公共的事写成一个函数，哪间屋子要用，就在参数里说一声。

```python
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

cards = {"A17": {"name": "阿远", "visits": 3}, "B02": {"name": "小满", "visits": 0}}


def current_member(card: Annotated[str | None, Header()] = None):
    print("前台：看卡")
    if card not in cards:
        raise HTTPException(status_code=401, detail="请先到前台办卡")
    return cards[card]


Member = Annotated[dict, Depends(current_member)]


@app.get("/pool")
def pool(member: Member):
    return f"{member['name']}，水温 27 度"


@app.get("/yoga")
def yoga(member: Member):
    return f"{member['name']}，这个月来过 {member['visits']} 次"
```

`current_member` 就是前台。`Depends(current_member)` 说的是：进这间屋子之前，先叫它跑一遍，它交回什么，就放进 `member`。

它像接口一样，会自己去请求里拿东西。这里的 `Header()` 是从请求头里拿，名字叫 `card`：

`curl -H 'card: A17' http://127.0.0.1:8000/pool`

收到“阿远，水温 27 度”。不带卡，收到的是 401 和“请先到前台办卡”，`pool` 一行也没有跑。前台说不行，人就进不了屋。

`Member` 是给一长串起的小名，写一次，到处用。新开一间屋子，参数里写上 `member: Member`，查卡就跟着来了。

这种做法有个挺唬人的名字，叫依赖注入（dependency injection）。拆开看不过是：我要用的东西，我不自己去弄，写明白要什么，有人递到我手上。

### 你给名字，它来叫

`Depends` 后面跟的是函数的名字，不加括号。

写成 `Depends(current_member())`，是你在开门之前自己先叫了一遍，把那一次的结果塞给它。店还没开，哪来的卡。运气好，当场就报错，说这不是一个可以叫的东西。

写过 React 的人会觉得眼熟：`onClick={save}` 和 `onClick={save()}`，差的也是这一对括号。

另一头也有个容易漏的：参数只写了 `member: dict`，忘了 `Depends` 那一半，FastAPI 就当它是对方该交来的请求体，回一个 422，说没收到。去看一眼泳池，哪来的请求体。前台从头到尾没被叫到，也没有人告诉你。

### 借出去的，要收回来

有的事分两半：进门递一条毛巾，走的时候收回来。中间屋里发生什么，前台管不着，可毛巾得回来。

接在上面那段后面：

```python
def lend_towel(member: Member):
    print("前台：递毛巾给" + member["name"])
    try:
        yield "白毛巾"
    finally:
        print("前台：收毛巾")


@app.get("/sauna")
def sauna(member: Member, towel: Annotated[str, Depends(lend_towel)]):
    print("桑拿房：开门")
    return f"{member['name']}，拿好你的{towel}"
```

带着 A17 的卡去一次，终端里打印出来：

```text
前台：看卡
前台：递毛巾给阿远
桑拿房：开门
前台：收毛巾
```

`yield` 把毛巾递出去，函数停在那里等。屋里的事完了，它再从停下的地方接着跑。写在 `finally` 里，屋里就算出了错，毛巾也照样收。

真的项目里，这条毛巾是一个文件，一条数据库的连接。借了不还，头几天看不出来，等借光的那天，所有人一起进不了门。

平常是把回答寄出去以后才收。非得在寄出去以前收好的，写 `Depends(lend_towel, scope="function")`。

### 一位客人，只看一次卡

回去数一数刚才打印的。`sauna` 要 `member`，`lend_towel` 也要 `member`，“看卡”却只有一行。

依赖可以再依赖别的，一层一层叫下去。同一个请求里，同一个函数叫过一次，结果就留着，后面谁再要，拿的是同一份。下一位客人进来，从头再看。

所以别怕拆得细。十处都要知道“是谁”，也只查一次。

### 只要查，不要东西

有的检查过了就好，没有东西要拿。比如停水的日子，水边的屋子都不开。这种不必占一个参数，写在装饰器里：`@app.get("/pool", dependencies=[Depends(water_is_on)])`。它交回什么都没人要，抛出来的错照样算数。

哪一种都别往里塞太多。前台要是连“泳池今天放什么音乐”都管，屋子里的人就得跑出来问了。只有一条接口用的事，留在那条接口里写着，最好找。

### 前台的几种糊涂

| 看到的 | 多半是 |
|---|---|
| 一启动就报 `is not a callable object` | `Depends` 里多写了一对括号。 |
| 422，说少了一个你从没想让人交的东西 | 忘了 `Depends`，只写了类型。 |
| 明明没跑接口里的代码，文件却打开过一次 | 对的。对方交的东西不合格，依赖也已经跑过了，收尾也会跑。 |
| 自己直接叫 `pool()`，说少了参数 | 递东西的是 FastAPI。绕过它，就得自己递。 |

以后接数据库，每个请求借一条连接，用的是 `yield` 这一种；登录以后要知道“现在是谁”，用的就是前台查卡这一种。写测试的时候它还有个意外的好处：前台可以临时换一个人，屋里的人不知道。

## 主题 · 依赖注入 Depends

### 开始前问

1. 你写过的接口里，有没有哪几行是每条都抄一遍的？
2. `fastapi-signup` 文件夹还在吗？用的是 Mac 还是 Windows？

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

用 VS Code 打开这个文件夹。跟着做过来的，`main.py` 里应该已经有下面这些，对一对，名单要一样，多出来的规矩和路由留着不碍事。没做过的，把这段存成 `main.py`；已经有同名的，又对不上，先把旧的改名叫 `main-old.py`：

```python
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, StringConstraints

app = FastAPI(title="课程报名")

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


@app.get("/courses/{course_id}")
def get_course(course_id: int):
    return find_course(course_id)


class SignupIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1
    note: Annotated[str | None, Field(max_length=100)] = None


signups = []


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn):
    course = find_course(signup.course_id)
    if signup.people > course["left"]:
        raise HTTPException(status_code=409, detail=f"位子不够，还剩 {course['left']} 个")
    course["left"] -= signup.people
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
    return saved


@app.delete("/signups/{signup_id}", status_code=204)
def cancel_signup(signup_id: int):
    for signup in signups:
        if signup["id"] == signup_id:
            signups.remove(signup)
            find_course(signup["course_id"])["left"] += signup["people"]
            return
    raise HTTPException(status_code=404, detail="没有这条报名")
```

运行 `uv run fastapi dev`，让它开着，在 `http://127.0.0.1:8000/docs` 里试。存一次盘，位子和名单都回到开头，所以一步里的几次要连着试，中间别改代码。报名用这一份，课程编号照步骤换：

```json
{ "name": "小林", "course_id": 3, "people": 1 }
```

### 跳过小题

1. （第 1 步）`Depends(find_course)` 为什么不写成 `Depends(find_course())`？
2. （第 3 步）一次报名里，有两处都要用 `today`，它跑几次？
3. （第 4 步）依赖里用了 `yield`，接口报了 409，`yield` 后面的还跑吗？

### 学完能做到

- 把几条接口都要做的事，写成一个依赖，用 `Annotated` 起个小名到处用。
- 只检查、不拿东西的，挂在装饰器上。
- 借来要还的东西，用 `yield` 保证收得回来。

### 不讲

登录和当前用户、数据库的连接（后面各有一个主题）、用类写依赖、给整个应用挂上同一个依赖。

### 依据

[FastAPI：依赖](https://fastapi.tiangolo.com/tutorial/dependencies/)、[FastAPI：子依赖](https://fastapi.tiangolo.com/tutorial/dependencies/sub-dependencies/)、[FastAPI：装饰器里的依赖](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/)、[FastAPI：带 yield 的依赖](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 加一条 `/courses/{course_id}/signups`，回报了这门课的名单。先照老办法写，再把“按编号找课”变成依赖，两条接口都用它 | `/courses/9` 和 `/courses/9/signups` 都是 404；两个函数的括号里都没有 `course_id` 了，`/docs` 里两条却都还要填它 |
| 2 | 定一个截止的日子 `LAST_DAY`，2030 年 1 月 31 日；写 `today` 和 `check_open`，过了日子，报名和取消都是 409。把日子改到 2020 年试一次，再改回来 | 过了日子：报名、取消都是 409，说得出哪天截止；看名单照样是 200；`create_signup` 和 `cancel_signup` 的函数里面一行没加 |
| 3 | 每条报名记下是哪天报的，也用 `today`；在 `today` 里打印一句“看了一眼日历”，报一次名 | 收到的那条里多了 `on`，是今天；终端里“看了一眼日历”只有一行；说得出是哪两处要了它 |
| 4 | 每报成一个，往 `signups.txt` 里添一行。本子由一个带 `yield` 的依赖来开、来合，开和合各打印一句。给编程报 1 人，再报 1 人 | 先是 201，再是 409；两次终端里都有打开和合上；`signups.txt` 里只有一行，中文认得出来 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他照老办法写完新的那条，看看有哪一句是抄来的。
- 必讲：依赖就是一个普通函数，FastAPI 替你叫，把交回来的放进参数。它要的 `course_id`，FastAPI 也会自己去地址里拿。
- 没写过的，先给他看另一个例子：

  ```python
  from typing import Annotated

  from fastapi import Depends


  def page_size(size: int = 20):
      return min(size, 100)


  @app.get("/books")
  def list_books(size: Annotated[int, Depends(page_size)]):
      return {"size": size}
  ```

- 提示：① `find_course` 一个字都不用改。 ② 起个小名：`Course = Annotated[dict, Depends(find_course)]`，写在它下面。 ③ 参数写成 `course: Course`，里面直接用。
- `create_signup` 里那句 `find_course(signup.course_id)` 留着，编号在请求体里，不在地址里。同一个函数，自己叫、让 FastAPI 叫，都行。
- 过关前问：新的那条要是忘了找课，直接去名单里挑，问 `/courses/9/signups` 会得到什么？
- 参考答案：200 和一个空的列表。看着像“还没人报”，其实根本没有这门课。

**第 2 步**
- 先讲：`today` 只有一句，交回 `date.today()`。单独写成函数，现在看着多余，做到“测试接口”就用上了。
- 必讲：`check_open` 自己也有依赖，它要 `today`。检查过了就好，不用拿东西的，写进装饰器：`dependencies=[Depends(check_open)]`。
- 提示：① `from datetime import date`，`LAST_DAY = date(2030, 1, 31)`。 ② `Today = Annotated[date, Depends(today)]`，`check_open` 的参数写 `day: Today`。 ③ 两个日子能直接比大小；不行就抛 409。
- 过关前问：过了截止日，有人交来一份空的 `{}`，收到的是 422 还是 409？
- 参考答案：409。依赖先跑，它一抛，就轮不到说单子哪里不对了。

**第 3 步**
- 只说要求，不给写法。
- 必讲：同一个请求里，同一个依赖只跑一次，后面的拿同一份。下一个请求再重新跑。
- 提示：① 给 `create_signup` 多加一个参数 `day: Today`。 ② 存进 `saved`，名字叫 `on`。 ③ 数终端里那句话有几行。
- `day` 是服务器自己看的，不是对方交的。请他看一眼 `/docs`，要填的里面没有它。
- 过关前问：为什么不让前端把日期交过来？
- 参考答案：对方的钟可能不准，也可以随便写。该由服务器说了算的，就不要问别人。

**第 4 步**
- 先讲：打开的文件要合上。写在接口最后一行合，中间一抛错，就走不到那一行了。
- 必讲：`yield` 前面是开，`yield` 出去的是本子，`finally` 里是合。每个请求开一次、合一次。
- 提示：① `open("signups.txt", "a", encoding="utf-8")`，`"a"` 是接着往后写。 ② 参数写 `book: Annotated[TextIO, Depends(notebook)]`，`TextIO` 从 `typing` 拿。 ③ `book.write(…)` 放在扣完位子、记完名单以后，末尾要有 `\n`。
- 写 `signups.txt` 不会让服务器重开，它只盯 `.py`。里面只写编的名字。
- 过关前问：把 `try` 和 `finally` 去掉，`yield` 后面直接写合上，平常也合得上。那差在哪儿？
- 参考答案：接口抛错的时候，错误会从 `yield` 那里冒出来，后面的就不跑了。`finally` 是不管怎样都跑。

### 跳过小题的答案（只给 AI 看）

1. 不加括号，是把函数交给 FastAPI，每次请求来了再叫。加了括号，是启动的时候自己先叫了。
2. 一次。
3. 写在 `finally` 里的照样跑。

### 常见错误（只给 AI 看）

- 启动就报 `is not a callable object`，是 `Depends` 里多了括号。
- 装饰器里写成 `dependencies=[check_open]`，也会在启动时报错，要写 `Depends(check_open)`。
- 参数只写了 `day: date`，FastAPI 以为要对方交，收到 422，`loc` 里是 `query` 和 `day`。
- 把 `Course = …` 写在 `find_course` 上面，报 `NameError`。小名要写在函数后面。
- 为了用依赖，把只有一处用的两三行也拆出去。读的人要跳来跳去找，不值。

### 讲清楚

1. 十条接口都要先找到课程，你会怎么写？哪天“找课”的规矩改了，要改几处？
2. 英文试一句：What does Depends do in FastAPI?

答案要点（只给 AI 看）：

1. 写成一个依赖，十条接口的参数里各用一次。规矩改了只改那一个函数；新加的接口写上参数就有，不用抄。
2. It tells FastAPI to run a function before my endpoint and pass in the result. I use it for things many endpoints share, like loading a record or opening a file, and with yield it also cleans up afterwards.

### 下一个主题

测试接口：前台可以临时换一个人。
