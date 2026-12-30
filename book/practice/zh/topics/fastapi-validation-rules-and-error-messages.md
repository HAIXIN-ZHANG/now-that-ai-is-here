---
name: 校验规则和错误信息
line: 有人报了负三个人，名字是三个空格，系统说成功。
need: 用 Pydantic 写过一个请求体的模型
time: 约 45 分钟
out: 一张守规矩的单子，和几句别人看得懂的提醒
where: fastapi-signup
checked: 2026-12-29
---
## 讲解

过山车的入口，立着一块画了横线的牌子。小朋友贴着牌子站好，头顶离那条线还差一指头。

看门的人要是只说一声“不行”，小朋友会在原地愣住，后面的队也跟着愣住。换一句“还差一公分，明年再来”，他摸摸头顶，走了，走之前还踮了一下脚。

拦人是一件事，说清楚为什么拦，是另一件。写接口，这两件都得做。

### 是整数，不等于像话

单子上写着身高要整数，那 `-5` 也是整数，`99999` 也是。昵称要文字，三个空格也是文字。类型都对，没有一个像话。

规矩要另外写：

```python
from typing import Annotated

from fastapi import FastAPI
from pydantic import BaseModel, Field, StringConstraints, field_validator

app = FastAPI()


class Rider(BaseModel):
    nickname: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=12)]
    height_cm: Annotated[int, Field(ge=120, le=200)]
    bag: str | None = None

    @field_validator("bag")
    @classmethod
    def no_umbrella(cls, value: str | None) -> str | None:
        if value and "伞" in value:
            raise ValueError("长伞不能上车，请寄存在入口")
        return value


@app.post("/riders")
def board(rider: Rider):
    return {"welcome": rider.nickname}
```

`Annotated[int, Field(ge=120, le=200)]`，前面是类型，后面的 `Field` 是规矩。`ge` 是大于等于，`le` 是小于等于，也就是 120 到 200，两头都算。不带等号的是 `gt` 和 `lt`。文字常用 `min_length` 和 `max_length`，量的是几个字。

昵称那行用了 `StringConstraints`，因为它多会一样：`strip_whitespace=True`，先把两头的空格去掉，再去数有几个字。三个空格一收拾，就剩零个，过不了 `min_length=1`。顺便，函数里拿到的也已经是收拾过的。

老代码会写成 `height_cm: int = Field(ge=120, le=200)`，也能用。放进 `Annotated` 里，好处是等号还留给默认值，一眼分得清谁是规矩，谁是不填时算什么。地址里的参数也一样能加规矩，只是把 `Field` 换成 FastAPI 的 `Path` 或 `Query`。

### 量不出来的规矩，自己写

“不能带长伞”，用大小和长短说不出来，就写一个小函数。`@field_validator("bag")` 贴在它头上，意思是查 `bag` 这一格的时候叫它。

函数收到格子里的值。合适，就把值交回去；不合适，就 `raise ValueError(…)`，括号里写给人看的话。两件事最容易忘：一是忘了把值交回去，这一格就成了 `None`；二是值可能本来就是 `None`，人家没带包，先问一句有没有，再去翻。

`@classmethod` 和 `cls` 照样子写上就行，说的是这个函数归单子管，不归某一张填好的单子管。

### 它默认说的话，是给程序员听的

身高填了 119，对方收到的是 422，里面大致是这几栏：

| 那一栏 | 写着 | 有什么用 |
|---|---|---|
| `type` | `greater_than_equal` | 错的是哪一种。给代码认的，不容易变。 |
| `loc` | `["body", "height_cm"]` | 错在哪一格。 |
| `msg` | `Input should be greater than or equal to 120` | 一句英文说明。 |
| `input` | `119` | 收到的是什么。 |
| `ctx` | `{"ge": 120}` | 规矩里的那个数。 |

一次有几处不对，就列几条，不用改一处才知道下一处。自己写的那种，`type` 是 `value_error`，`msg` 前面会带着 `Value error, `。

这些原样递到页面上，小朋友看不懂。常见的办法有两个：前端拿着 `type` 和 `loc`，自己换成合适的话；或者服务器统一换好了再寄。后一种，要告诉 FastAPI“以后遇到这种错，交给我来答”，用的是 `@app.exception_handler(RequestValidationError)`，贴在一个函数头上。换的时候认 `type`，别去认 `msg`，那句英文哪天改一个词，你就对不上了。

还有，`input` 会把人家填的东西再寄回去一遍。身高没什么，密码就不太好了。自己写回答，就能只挑该说的说。

两边都查，才算查过。网页上可以先拦一道，填的人少跑一趟；服务器这一道不能省，因为谁都可以绕过网页，直接把东西交过来。

### 哪些规矩不该写在单子上

身高够不够，看单子就知道。这趟车还有没有空位，单子上看不出来，得抬头看车。

凡是要查别处才知道的，还剩几个位子、这个人报过没有，不要塞进模型里。单子只管这一张填得像不像样。像样了，再由后面的代码去问，不行就回另一种状态码。混在一起，以后模型一查，还得先去翻数据库。

规矩也别定得太得意。名字最少两个字，听着合理，直到有人就叫“一”。拿不准的，宁可宽一点，把人拦在外面，他不会回来告诉你。

那条线倒是一直画在一米二。踮脚不算。

## 主题 · 校验规则和错误信息

### 开始前问

1. 填表的时候，见过最气人的一句错误提示是什么？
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

用 VS Code 打开这个文件夹。做过上一个主题的，`main.py` 里应该已经有下面这些，对一对，名单要一样，多出来的路由留着不碍事。没做过的，把这段存成 `main.py`；已经有同名的，又对不上，先把旧的改名叫 `main-old.py`：

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="课程报名")

courses = [
    {"id": 1, "name": "英语", "day": "sat", "left": 3},
    {"id": 2, "name": "数学", "day": "sun", "left": 0},
    {"id": 3, "name": "编程", "day": "sat", "left": 1},
]


@app.get("/courses")
def list_courses(day: str | None = None, open_only: bool = False):
    """列出所有的课，可以按星期挑，也可以只看还有位子的。"""
    found = courses
    if day is not None:
        found = [course for course in found if course["day"] == day]
    if open_only:
        found = [course for course in found if course["left"] > 0]
    return found


@app.get("/courses/count")
def count_courses():
    return {"count": len(courses)}


@app.get("/courses/{course_id}")
def get_course(course_id: int):
    for course in courses:
        if course["id"] == course_id:
            return course


class SignupIn(BaseModel):
    name: str
    course_id: int
    people: int = 1
    note: str | None = None


signups = []


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups")
def create_signup(signup: SignupIn):
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
    return saved
```

运行 `uv run fastapi dev`，让它开着。交东西都在 `http://127.0.0.1:8000/docs` 里做：点开 `POST /signups`，按 `Try it out`，换掉框里的内容，按 `Execute`。存一次盘，名单就回到空的。

准备好这一份坏的，后面反复用：

```json
{ "name": "   ", "course_id": 1, "people": -3 }
```

### 跳过小题

1. （第 2 步）`Field(ge=1, le=4)` 说的是哪几个数？
2. （第 3 步）自己写的检查函数，合适的时候最后要做什么？
3. （第 4 步）要把错误换成自己的话，该认 `type` 还是 `msg`？

### 学完能做到

- 给每一格写上最少、最多和长短，去掉两头的空格。
- 写一条自己的规矩，和一句说得明白的话。
- 看懂 422 里的每一栏，把它换成给用户看的样子。

### 不讲

位子够不够（“状态码和 HTTPException”讲）、两格之间互相牵连的规矩、中英文两种提示。

### 依据

[FastAPI：模型里的规矩](https://fastapi.tiangolo.com/tutorial/body-fields/)、[Pydantic：文字和数字的限制](https://pydantic.dev/docs/validation/latest/api/pydantic/standard_library_types/)、[Pydantic：自己写检查](https://pydantic.dev/docs/validation/latest/concepts/validators/)、[Pydantic：各种错误](https://pydantic.dev/docs/validation/latest/errors/validation_errors/)、[FastAPI：处理错误](https://fastapi.tiangolo.com/tutorial/handling-errors/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 交那一份坏的，再看 `/signups` | 是 200，名单里真的多了一条；指得出两处不像话，说得出类型为什么没拦住 |
| 2 | 名字去掉两头空格后是 1 到 30 个字，人数是 1 到 4，备注最多 100 个字；再交坏的，也交一份名字两头带空格的好的 | 坏的是 422，一次列出 `name` 和 `people` 两条；好的那份存下来，名字两头没有空格 |
| 3 | 加一条自己的规矩：备注里不许放网址 | 备注写着 `http://example.com` 的是 422，看得到自己写的那句中文；不写备注的照样收 |
| 4 | 统一换成 `{"errors": [{"field": …, "message": …}]}`，用中文 | 坏的那份变成两条短句：名字“不能是空的”，人数“至少是 1”；状态码还是 422；`/courses/abc` 也变成了同样的样子 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：谁都可以不经过网页，像现在这样直接交。
- 必讲：类型只说“是整数”“是文字”，-3 和三个空格都合格。
- 提示：① 先看状态码。 ② `/signups` 里那一条的名字，数一数引号中间有什么。 ③ 这个人数要是拿去减名额，会怎样？
- 过关前问：位子还剩 3 个，减去 -3，变成几个？
- 参考答案：6 个。没报错，名额反倒多了，这比报错更糟。

**第 2 步**
- 先讲：规矩写在 `Annotated[类型, 规矩]` 的后半截，等号留给默认值。
- 没见过的，先给另一个例子：`pages: Annotated[int, Field(ge=1)] = 1`。
- 必讲：`ge` 大于等于，`le` 小于等于。去空格要用 `StringConstraints(strip_whitespace=True, …)`，它先去空格，再数长短。
- 提示：① 开头加 `from typing import Annotated`，从 `pydantic` 多拿 `Field` 和 `StringConstraints`。 ② 人数：`Field(ge=1, le=4)`。 ③ 备注的类型是 `str | None`，规矩照样写在后面。
- 过关前问：两处都错，它一次说完，还是一处一处说？这对填表的人有什么好处？
- 参考答案：一次说完。不用改一处交一次，才知道还有下一处。

**第 3 步**
- 先讲：量不出来的规矩，写成函数。给他另一个例子看样子：

  ```python
  @field_validator("title")
  @classmethod
  def no_shouting(cls, value: str) -> str:
      if value.isupper():
          raise ValueError("书名不要全用大写")
      return value
  ```

- 必讲：合适就 `return value`，忘了，这一格就变成 `None`。不合适就 `raise ValueError`。
- 提示：① 函数写在模型里面，和那几格对齐，从 `pydantic` 多拿 `field_validator`。 ② 备注可能是 `None`，先问有没有。 ③ 看文字里有没有另一段文字，用 `in`。
- 过关前问：交 `"note": null`，你的函数会被叫到吗？
- 参考答案：会，交来的是 `null`，也算交了。完全不写这一项才不会叫。所以里面要先看是不是 `None`。

**第 4 步**
- 先讲：查不过的时候，FastAPI 抛出一个 `RequestValidationError`。我们登记一个函数，说这种错由它来答。
- 给他这个架子，中间那几行自己写：

  ```python
  from fastapi import FastAPI, Request
  from fastapi.exceptions import RequestValidationError
  from fastapi.responses import JSONResponse


  @app.exception_handler(RequestValidationError)
  async def show_errors(request: Request, exc: RequestValidationError):
      errors = []
      for error in exc.errors():
          ...
      return JSONResponse(status_code=422, content={"errors": errors})
  ```

- `async def` 是照官方例子写的，先照抄，后面有一个主题专门讲。
- 必讲：认 `type`，不认 `msg`。`loc` 的最后一个是哪一格。没列出来的种类，要有一句兜底的话。
- 提示：① 先建一个字典，左边是 `type`，右边是中文，用 `.get(…, "这一项填得不对")`。 ② 坏的那份会用到 `string_too_short` 和 `greater_than_equal`，漏交的是 `missing`。 ③ `type` 是 `value_error` 的，自己写的那句话在 `str(error["ctx"]["error"])`。
- “至少是 1”里的 1，写死也算过。想从规矩里拿，它在 `error["ctx"]["ge"]`。
- 过关前问：为什么不把 `input` 也寄回去？
- 参考答案：那是人家刚填的，页面上本来就有。要是哪天那一格是密码，就等于把它又寄了一遍，还可能被记进日志。

### 跳过小题的答案（只给 AI 看）

1. 1、2、3、4，两头都算。
2. 把值 `return` 回去。
3. 认 `type`，它是给程序认的；`msg` 的说法可能会变。

### 常见错误（只给 AI 看）

- 教程里写 `@validator` 和 `regex=`，那是 Pydantic 老版本的。现在用 `@field_validator` 和 `pattern=`。
- 自己的函数没先看是不是 `None`，交 `"note": null` 就是 500，终端里是 `TypeError`。
- 写成 `people: Annotated[int, Field(ge=1, le=4)]`，漏了 `= 1`，人数又变成非填不可。
- 把“这门课存不存在”也写进模型。那要去查名单，不归单子管。
- `/docs` 里写着的 422 还是原来的样子。它不知道你换了回答，这个主题先不管。

### 讲清楚

1. 前端已经查过一遍了，服务器这一遍能不能省？
2. 英文试一句：What makes a good validation error message?

答案要点（只给 AI 看）：

1. 不能。谁都可以绕过网页直接交，而且两边不一定同时更新。前端查是为了让人少跑一趟，服务器查才算数。
2. It says which field is wrong and what would be right, and lists every problem at once. It doesn't blame the user or expose internal details.

### 下一个主题

响应模型：别把密码返回去。
