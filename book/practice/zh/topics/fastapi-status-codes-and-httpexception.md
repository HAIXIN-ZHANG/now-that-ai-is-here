---
name: 状态码和 HTTPException
line: 嘴上说着“好的”，其实什么也没办成。
need: 写过收 POST 的 FastAPI 接口，会用 Pydantic 模型
time: 约 40 分钟
out: 一套会说实话的报名接口：满了、没有、取消了，各有各的回答
where: fastapi-signup
checked: 2026-12-29
---
## 讲解

给图书馆打电话借书。那头声音又甜又亮：“您好，好的呢，没问题！”你刚要挂，她接着说：“您这本书我们馆没有。”

话是说清楚了，可前半句已经把你骗高兴了。

接口的回答也分两截。状态码是语气，200 是“好的”，404 是“没有”；后面那段 JSON 才是话。写后端很容易犯的一种不诚实，就是语气永远是 200，坏消息藏在话里。

### 语气是说给程序听的

人会把话听完，程序往往只听第一个字。

前端用 `fetch` 问一句，多半先看 `res.ok`，它只认 200 到 299。你回 200，里面写着 `{"error": "没有这本书"}`，它就高高兴兴拿去画页面，画出一个空框。监控也常常只数状态码，一整天全是 200，看着太平无事。

常用的就这几个：

| 状态码 | 意思 | 什么时候 |
|---|---|---|
| 200 | 好的 | 查到了，给你 |
| 201 | 办好了，新添了一条 | 借书、报名、注册 |
| 204 | 办好了，没什么可说的 | 删掉、取消 |
| 404 | 没有这个东西 | 编号对不上 |
| 409 | 你说得没错，可眼下办不了 | 借完了、满了、重名 |
| 422 | 你交来的东西不像样 | FastAPI 替你回 |
| 500 | 我这边坏了 | 出了没料到的错，也不用你写 |

4 开头的，是请对方换个问法或者换个时候；5 开头的，对方什么也不用改，该你去修。

### 坏消息要用 raise

```python
from fastapi import FastAPI, HTTPException

app = FastAPI()

books = [
    {"code": "sky", "title": "看云识天气", "copies": 1},
    {"code": "soup", "title": "汤的一百种熬法", "copies": 0},
]


def find_book(code: str):
    for book in books:
        if book["code"] == code:
            return book
    raise HTTPException(status_code=404, detail="馆里没有这本书")


@app.post("/loans/{code}", status_code=201)
def borrow(code: str):
    book = find_book(code)
    if book["copies"] == 0:
        raise HTTPException(status_code=409, detail="都借出去了，过几天再来")
    book["copies"] -= 1
    return {"title": book["title"], "days": 14}
```

平常办成了用哪个，写在装饰器里：`status_code=201`。

办不成，就 `raise HTTPException(…)`，里面写状态码和一句话。对方收到的是那个状态码，加上 `{"detail":"馆里没有这本书"}`。

`raise` 是抛，不是交。一抛出去，后面的都不再执行，FastAPI 在外面接住，替你寄出去。所以 `find_book` 虽然是个小帮手，不是接口，它在里面抛，外面的 `borrow` 也跟着停了，不会拿着一本不存在的书往下走。

写过 Express 的人，在那边得 `res.status(404).json(…)`，再补一个 `return`，漏了 `return` 就接着往下跑。这里一句话两件事都做了。

还有人照着别的框架写 `return {"error": "没有"}, 404`。FastAPI 不认这个写法，它以为你要交两样东西，于是寄出去一个列表，里面一个字典，一个 404，状态码还是办成了的那个。看着像，语气全错。

### 先问，再动手

`borrow` 里的顺序也有讲究：先找书，再看剩几本，都没问题了，才减一。

要是先减了一，再发现不行，抛出去的时候，那一本已经没了。没有人会替你加回来。所以凡是会改东西的，把所有“不行”放在前面问完，再动手。

409 和 404 别混。书号不对，是 404，再来几次也没有；书是有的，今天借完了，是 409，过几天再问，也许就行。对方看见哪一个，做的事是不一样的。

至于库存，只看这一眼够不够？两个人在同一刻都看见还剩一本，又都去减，那就要出事了。这种挤在门口的事，放进数据库以后再说。

### 那句话写给谁

`detail` 里可以放一句话，也可以放一个字典，比如 `{"code": "no_copies", "message": "都借出去了"}`。前端要按不同情况做不同的事，就认 `code`，别认那句中文。哪天你把“都借出去了”改得更客气一点，它还照样认得。

不该写的也有。数据库报了什么错、文件在哪个文件夹、代码第几行，都留在自己的日志里。门口贴一句“我们这边出了问题，请稍后再试”，就够了。

### 说了实话，又被捂住

| 看到的 | 多半是 |
|---|---|
| 该是 404，对方却收到 200 | 外面有个 `except Exception`，把你抛的也一起接走了。`HTTPException` 也是一种异常。只接你认识的那几种。 |
| 回来的是 `null` | 没找到的那条路上，忘了抛，函数走到了头。 |
| 删除成功，前端却报 JSON 的错 | 204 没有内容，别去 `res.json()`。 |
| 全是 500 | 用了 `raise Exception("没有")`。普通的异常，FastAPI 只当是自己坏了。 |

再往后，你的接口要去问别人的接口，比如问一个模型。人家忙，人家超时，人家不认你的钥匙，传到你这里，又得挑一个合适的语气说出去。

## 主题 · 状态码和 HTTPException

### 开始前问

1. 见过一个接口，明明失败了，状态码还是 200 吗？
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

from fastapi import FastAPI
from pydantic import BaseModel, Field, StringConstraints

app = FastAPI(title="课程报名")

courses = [
    {"id": 1, "name": "英语", "day": "sat", "left": 3},
    {"id": 2, "name": "数学", "day": "sun", "left": 0},
    {"id": 3, "name": "编程", "day": "sat", "left": 1},
]


@app.get("/courses/{course_id}")
def get_course(course_id: int):
    for course in courses:
        if course["id"] == course_id:
            return course


class SignupIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1
    note: Annotated[str | None, Field(max_length=100)] = None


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

运行 `uv run fastapi dev`，让它开着，在 `http://127.0.0.1:8000/docs` 里试，收到的状态码写在回答的左边。存一次盘，位子和名单都回到开头，所以一步里的几次要连着试，中间别改代码。

报名用这一份，课程编号和人数照步骤换：

```json
{ "name": "小林", "course_id": 1, "people": 1 }
```

### 跳过小题

1. （第 1 步）新添了一条，该回 200 还是 201？
2. （第 2 步）在接口叫的小函数里 `raise HTTPException`，接口后面的代码还跑吗？
3. （第 3 步）课满了，用 404 还是 409？为什么？

### 学完能做到

- 给办成的和办不成的，各挑一个对的状态码。
- 用 `raise HTTPException` 说清楚为什么不行，而且不留下改了一半的东西。
- 说得出 404、409、422 和 500 各是谁的问题。

### 不讲

两个人同时抢最后一位（接数据库的主题讲）、统一所有错误的样子、登录相关的 401 和 403。

### 依据

[FastAPI：响应状态码](https://fastapi.tiangolo.com/tutorial/response-status-code/)、[FastAPI：处理错误](https://fastapi.tiangolo.com/tutorial/handling-errors/)、[MDN：HTTP 状态码](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Status)、[MDN：Response.ok](https://developer.mozilla.org/zh-CN/docs/Web/API/Response/ok)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 报一次名，看状态码；改成新添一条该有的那个 | 改之前是 200，改之后是 201；`/docs` 里这条写的也是 201 |
| 2 | 看 `/courses/9`，再给第 9 门课报一次名；写一个 `find_course`，找不到就抛 404，两处都用它 | 改之前是 200 和一个 `null`，报名还成功了；改之后两处都是 404 和“没有这门课” |
| 3 | 报名要扣位子，不够就 409，说出还剩几个。给编程报 2 人，再报 1 人，再报 1 人 | 依次是 409（还剩 1 个）、201、409（还剩 0 个）；第一次失败后，`/courses/3` 还是剩 1 个 |
| 4 | 加一条取消报名：`DELETE /signups/{signup_id}`，把位子还回去。先给编程报 1 人，再取消同一条两次 | 第一次是 204，没有内容，编程又剩 1 个；第二次是 404 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：不写的话，办成了一律是 200。新添了一条，用 201。
- 必讲：成功的状态码写在装饰器的括号里，是固定的。
- 提示：① 地址后面隔一个逗号。 ② `status_code=201`。 ③ 存盘再报一次。
- 过关前问：前端用 `res.ok` 判断，200 改成 201，会不会坏？
- 参考答案：不会，200 到 299 都算 ok。要是人家写死了等于 200，就会坏，所以改之前先说一声。

**第 2 步**
- 先讲：先看现在的样子，没有第 9 门课，却什么都答应。
- 必讲：`raise` 是抛出去，后面的不再执行。在小函数里抛，叫它的接口也一起停，FastAPI 接住以后替你回答。
- 没写过的，先给另一个例子：`raise HTTPException(status_code=404, detail="没有这本书")`。
- 提示：① 从 `fastapi` 多拿一个 `HTTPException`。 ② 把 `get_course` 里那个循环搬进 `find_course`，循环走完还没找到，就抛。 ③ `create_signup` 的第一句：`course = find_course(signup.course_id)`。
- 过关前问：`/courses/abc` 现在是几？是谁答的？
- 参考答案：422，还没到你的函数，FastAPI 在门口答的。`9` 像个编号，只是没有，才轮到你说 404。

**第 3 步**
- 只说要求，不给写法。
- 必讲：先把所有“不行”都问完，再扣位子，再记名单。顺序反了，失败的那次也扣掉了。
- 提示：① 拿 `signup.people` 和 `course["left"]` 比。 ② 话里带数字，用 `f"…{ }…"`。 ③ 三次要连着试，中间不存盘。
- 文字外面用了双引号，里面取 `course['left']` 就用单引号，读着清楚。
- 过关前问：为什么不用 422？
- 参考答案：他交来的这张单子没有毛病，是课眼下满了。有人取消，同样的单子再交一次就行，这是 409。

**第 4 步**
- 只说要求，不给写法。
- 必讲：204 是办好了、没有内容，函数里直接 `return` 就行。找不到，照样抛 404。
- 提示：① 装饰器用 `@app.delete`。 ② 在名单里找到那一条，删掉，再照它写的课和人数把位子加回去。 ③ 从列表里删一条用 `.remove(…)`，删完马上 `return`，别接着循环。
- 过关前问：取消掉最后一条，再报一个新的，编号会是几？有什么不好？
- 参考答案：又是刚才那个号，因为编号是拿“现在有几条加一”算的。两个人先后用过同一个号，对账就乱了。以后由数据库发号，不重复用。

### 跳过小题的答案（只给 AI 看）

1. 201。
2. 不跑，一抛出去就停了。
3. 409。课是有的，只是现在满了，过一阵可能又行。404 是根本没有。

### 常见错误（只给 AI 看）

- 写成 `return HTTPException(…)`。是 `raise`，不是 `return`，不然语气还是“好的”。
- 写成 `return {"error": "满了"}, 409`，对方收到一个列表，状态码还是办成了的那个。
- 外面包了一层 `except Exception`，把 404 也接走了。
- 用 `raise Exception("满了")`，对方收到 500，看不到那句话。

### 讲清楚

1. 同事说“状态码都用 200，里面放一个 `success: false` 就好”，你怎么说？
2. 英文试一句：When would you return 409 instead of 404?

答案要点（只给 AI 看）：

1. 浏览器、监控和别人的代码先看状态码，都是 200，谁也不知道出了错。状态码说语气，里面的话说原因，两样都要对。
2. 404 means the thing doesn't exist. 409 means the request is fine but it conflicts with the current state, for example the course is full, so it might work later.

### 下一个主题

把模型接到自己的接口后面：模型在想，网页在转圈，用户已经走了。
