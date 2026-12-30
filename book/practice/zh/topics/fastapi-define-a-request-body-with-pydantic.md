---
name: 用 Pydantic 定义请求体
line: 少交了一项，服务器先倒下了。
need: 写过 FastAPI 的 GET 接口，见过类型标注
time: 约 40 分钟
out: 一条收报名的接口，少了什么会自己说
where: fastapi-signup
checked: 2026-12-29
---
## 讲解

花店的电话响了。老板夹着听筒，随手扯过一张白纸：郁金香，十一枝，要贺卡，周五。挂了电话，对着纸看了半天，没问送到哪儿。

第二天他印了一本单子。花、枝数、地址、贺卡，一格一格的，哪格空着，当着电话那头的人就看得见。

往服务器交东西，也有白纸和单子两种收法。

### 白纸收得下一切

用 POST 交过来的那一包内容，叫请求体（request body），多半是一段 JSON。最省事的收法是说“给我一个字典”，来什么收什么。

麻烦在后头。函数里写着 `order["stems"]`，人家没交这一项，走到这一行才 `KeyError`，对方收到一个 500，内容是 `Internal Server Error`。500 的意思是“我这边坏了”，可明明是他漏了。他不知道漏了什么，你得去翻终端。

更糟的是走到一半才坏。前几行要是已经记了账，后几行倒了，账上就留下半笔。

### 印一本单子

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class Order(BaseModel):
    flower: str
    stems: int
    wrap: bool = True
    card: str | None = None


@app.post("/orders")
def take_order(order: Order):
    price = order.stems * 4
    if order.wrap:
        price += 5
    return {"flower": order.flower, "price": price, "card": order.card}
```

`class Order(BaseModel)` 这一段就是单子。没写过类也不要紧，先这么读：单子叫 `Order`，它有四格，每格写着名字、要什么，和不填的时候算什么。`BaseModel` 来自一个叫 Pydantic 的库，装 FastAPI 的时候已经一起来了。

函数的参数标成 `order: Order`，FastAPI 就明白了三件事：这一包要从请求体里拿，要按这张单子查，查过了再叫函数。

查得过，函数里拿到的 `order` 就是填好的单子，用点来取：`order.stems`。它一定在，一定是整数，下面的代码不用再问一遍。

查不过，函数根本不会被叫到。只交 `{"flower": "郁金香"}`，对方收到 422，报错里的 `loc` 写着 `body` 和 `stems`，`msg` 写着 `Field required`。谁漏了，漏了哪一格，一句说完，电话那头的人自己补上。

### 可以不填的那几格

和函数的参数一个规矩：有等号的可以不填。

`wrap: bool = True`，不说就当要包起来。`card: str | None = None`，不要贺卡就空着。

`str | None` 和 `= None` 常常一起出现，管的却是两件事。前一半说这格里允许放“没有”，后一半说这格可以不写。只写 `card: str | None`，不写等号，那就是非填不可，但可以填个“没有”。单子上真有这种格子：过敏源，没有请写“无”。

### 它会替你转，转到哪儿为止

交来 `"stems": "11"`，带着引号，是文字。Pydantic 看它转得成整数，就转了，函数里拿到的是 11。`"十一枝"` 转不成，退回去。`11.5` 也退，它不替你决定那半枝怎么办。

用过 Zod 的人要留意，Zod 默认不转，这里默认转。多数时候是好意，网页表单里拿出来的本来就全是文字。想要一点不通融，它也有严格的一档，用到再查。

单子上没有的格子，比如有人自己添了一句 `"paid": true`，默认是悄悄扔掉，不报错，也不会混进你的数据里。所以后面存东西，要从 `order` 里拿，别绕回去找原来那一包。要把整张单子变回字典，用 `order.model_dump()`。

### 和 TypeScript 的那种类型，差在哪

单子的样子，很像 TypeScript 里写的 `type Order = { … }`。区别在运行的时候：那边的类型到这时已经不在了，外面交来什么，它都没见着；想真的查，还得另写一份 schema。这里一份就够，编辑器读它，运行时查的也是它，连 `/docs` 上那张可以填的表，也是照它画的。

单子只有一本，改了一格，三处一起变。

### 电话那头说已经交了

| 看到的 | 多半是 |
|---|---|
| 422，`loc` 里有 `body` 和一个名字 | 那一格漏了，或者填的东西不对，看 `msg`。 |
| 422，`JSON decode error` | 这一包根本不是合格的 JSON。少个引号，多个逗号，都算。 |
| 422，说要一个 `dictionary` | 内容是对的，可是没说明它是 JSON。用 `curl` 或自己写 `fetch`，要带上 `Content-Type: application/json`。 |
| 500，终端里是 `KeyError` | 还在用字典收，或者函数里绕过单子去拿了。 |

以后让模型替你读一段话，要它交回整整齐齐的几项，用的也是这种单子。它填单子的时候，一样会漏格子。

花店老板那本单子，最后一格是“送花人的话”。有人在电话里想了四分钟，说：空着吧，她知道。

## 主题 · 用 Pydantic 定义请求体

### 开始前问

1. 用 Express 收过 POST 吗？对方少交一项，你的代码在哪一行才发现？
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
```

然后在最下面添上这一段，它有毛病，是故意的：

```python
signups = []


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups")
def create_signup(signup: dict):
    saved = {
        "id": len(signups) + 1,
        "name": signup["name"],
        "course_id": signup["course_id"],
        "people": signup["people"],
    }
    signups.append(saved)
    return saved
```

运行 `uv run fastapi dev`，让它开着。交东西都在 `http://127.0.0.1:8000/docs` 里做：点开 `POST /signups`，按 `Try it out`，把框里的内容换掉，按 `Execute`。名单放在变量里，存一次盘就回到空的。

`/docs` 打不开的，先建一个 `body.json`，再用这一句交：

`curl -i -H 'Content-Type: application/json' -d @body.json http://127.0.0.1:8000/signups`

### 跳过小题

1. （第 1 步）用字典收，对方少交一项，他看到的状态码是几？该是几？
2. （第 3 步）`note: str | None = None`，`= None` 那一半管什么？
3. （第 4 步）模型里没写的项，交过来会怎样？

### 学完能做到

- 把一份报名写成 Pydantic 模型，让 FastAPI 在函数运行之前就查好。
- 分得清哪些必须交，哪些可以不交，不交的时候算什么。
- 说得出它会转什么、退什么、扔掉什么。

### 不讲

最少最多这样的规则（下一个主题讲）、单子里套单子、上传文件、存进数据库。

### 依据

[FastAPI：请求体](https://fastapi.tiangolo.com/tutorial/body/)、[Pydantic：模型](https://pydantic.dev/docs/validation/latest/concepts/models/)、[Pydantic：会转换什么](https://pydantic.dev/docs/validation/latest/concepts/conversion_table/)、[FastAPI：检查 Content-Type](https://fastapi.tiangolo.com/advanced/strict-content-type/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 只交 `{"name": "小林"}`，看对方收到什么，再去终端读报错的最后一行 | 对方是 500 和 `Internal Server Error`；终端里是 `KeyError: 'course_id'`；说得出这两边为什么说的不一样 |
| 2 | 写一个 `SignupIn`，三格都必须填：名字、课程编号、人数；把参数的 `dict` 换成它，再交一次同样的 | 是 422，指得出 `course_id` 和 `people` 两条；三样都交，是 200，编号是 1；`/docs` 里的框自己变成了要填的样子 |
| 3 | 人数不写就算 1；加一格备注，可以不写。只交名字和课程试一次 | 收到的那条里 `people` 是 1，`note` 是 `null` |
| 4 | 人数依次交 `"2"`、`"两个"`、`2.5`，最后多交一个 `"paid": true`，每样记一句 | 依次是：变成数字 2、退回、退回、`paid` 不见了；`/signups` 里找不到 `paid` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：用 POST 交来的那一包叫请求体。参数标成 `dict`，就是来什么收什么。
- 必讲：500 是“服务器自己坏了”，可这次是对方少交了。状态码说错了话，对方就会来找你，而不去看自己交的东西。
- 提示：① 先看 `/docs` 里收到的状态码。 ② 再看终端，从最后一行往上读。 ③ 是哪一行代码去拿 `course_id` 的？
- 过关前问：在代码里先写三句 `if`，一项一项查，行不行？
- 参考答案：行，可每加一项就要多写一段，回什么话也得自己定，文档里还是看不出要交什么。写成模型，这几件一起有了。

**第 2 步**
- 先讲：模型是一张单子，一行一格。没写过类的，先照样子写，不展开讲类。
- 没写过的，先给他看另一个例子：

  ```python
  from pydantic import BaseModel


  class Book(BaseModel):
      title: str
      pages: int
  ```

- 必讲：参数的类型是模型，FastAPI 就去请求体里拿，查过才叫函数。函数里用点来取：`signup.name`。
- 提示：① `SignupIn` 写在 `signups = []` 的上面。 ② 参数改成 `signup: SignupIn`。 ③ 函数里的方括号都换成点；也可以用 `{"id": len(signups) + 1, **signup.model_dump()}`，`**` 是把字典里的都摊进来，像 JavaScript 的 `...`。
- 忘了换方括号，会报 `'SignupIn' object is not subscriptable`。请他读完这句再改。
- 过关前问：这次少交了，你的函数运行了吗？
- 参考答案：没有，在它前面就退回了，所以名单里也不会留下半条。

**第 3 步**
- 先讲：有默认值的就可以不交。
- 必讲：`str | None` 说的是可以是“没有”，`= None` 说的是可以不写。两样常一起用，管的是两件事。
- 提示：① 和函数的参数一样，用等号。 ② 人数那格：`people: int = 1`。 ③ 必须交的，按习惯写在前面，读起来清楚。
- 函数里还是一项一项写的，要把 `note` 也加上，不然存不进去。
- 过关前问：`name` 要不要也给个默认值，比如空的文字？
- 参考答案：不要。那样漏交了也没人知道，名单里就多出一个没名字的人。

**第 4 步**
- 先讲：先猜四样各会怎样，再试。
- 必讲：Pydantic 默认能转就转，转不成才退。没写进模型的项，默认悄悄扔掉。
- 提示：① 看收到的 `people` 有没有引号。 ② 退回的那两次，`msg` 说的话不一样。 ③ 最后去 `/signups` 看存下的是什么。
- 两次退回的 `type`：`"两个"` 是 `int_parsing`，`2.5` 是 `int_from_float`。
- 过关前问：现在交 `"people": -3`，会怎样？
- 参考答案：收下了。它确实是个整数，单子上没说不能是负的。下一个主题就加这种规矩。

### 跳过小题的答案（只给 AI 看）

1. 500。是他少交了，该是 4 开头的，FastAPI 用 422。
2. 管“可以不写”。
3. 默认扔掉，不报错。

### 常见错误（只给 AI 看）

- 忘了写 `(BaseModel)`，只写 `class SignupIn:`，一存盘就报错，`Invalid args for response field!` 后面跟着这个类的名字。加上再存。
- `from pydantic import BaseModel` 没写，报 `NameError`。
- 教程里写 `.dict()`，那是 Pydantic 老版本的名字，现在叫 `.model_dump()`。
- 用真名、真电话试。练习的都用编的。

### 讲清楚

1. TypeScript 里也能写一个 `Signup` 类型，为什么还说它拦不住外面交来的东西？
2. 英文试一句：Why use a Pydantic model instead of a plain dict for the request body?

答案要点（只给 AI 看）：

1. TypeScript 的类型运行时就没有了，只查代码里写着的。Pydantic 的模型运行时还在，每一次请求都拿它来查。
2. It checks the data before my code runs, tells the client exactly what is missing, and shows up in the docs. With a dict, I only find out when something breaks.

### 下一个主题

校验规则和错误信息。
