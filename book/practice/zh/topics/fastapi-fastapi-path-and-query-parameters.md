---
name: FastAPI：路径参数和查询参数
line: 明明有第 1 门课，去问它，回来的是一个 null。
need: 用 FastAPI 写过一条接口，会写循环和 `if`
time: 约 35 分钟
out: 一份能按编号查、能挑星期、能只看有位子的课程接口
where: fastapi-signup
checked: 2026-12-29
---
## 讲解

游泳馆的前台，墙上挂着一排钥匙。你把写着“7”的纸条递过去，新来的服务员接了，把纸条举到钥匙旁边，一把一把地比。比完抬起头：没有跟这张纸一样的。

七号钥匙就在他手边晃着。他没偷懒，只是拿一张纸去比一把钥匙，永远比不上。

### 网址里只有纸条

`/lockers/7`，里面的 7 看着是数字，其实是一个字。网址从头到尾都是文字，服务器收到的就是一张纸条。而代码里的名单，编号写的是 `7`，没有引号，是数。文字和数字放在一起问“一样吗”，Python 说不一样，也不报错。

Express 里的办法，是自己记着写一句 `Number(…)`。FastAPI 换了个地方写：在函数的参数上说明白，我要的是整数。

```python
from fastapi import FastAPI

app = FastAPI()

lockers = [
    {"number": 7, "size": "big", "free": True},
    {"number": 8, "size": "small", "free": False},
    {"number": 9, "size": "small", "free": True},
]


@app.get("/lockers")
def list_lockers(size: str | None = None, free_only: bool = False):
    found = lockers
    if size is not None:
        found = [locker for locker in found if locker["size"] == size]
    if free_only:
        found = [locker for locker in found if locker["free"]]
    return found


@app.get("/lockers/{number}")
def get_locker(number: int):
    for locker in lockers:
        if locker["number"] == number:
            return locker
```

地址里花括号框出来的 `{number}` 是空位，函数的参数也叫 `number`，两边靠名字对上。后面跟着 `: int`，FastAPI 就先把纸条换成数，再叫你的函数。函数里拿到的已经是整数 7，直接去比。

这两个字还顺便管了门。有人来问 `/lockers/abc`，它换不成数，根本不叫你的函数，自己退回去一个 422，说清楚是哪里、哪一项、要什么、收到的又是什么：

```text
{"detail":[{"type":"int_parsing","loc":["path","number"],"msg":"Input should be a valid integer, unable to parse string as an integer","input":"abc"}]}
```

`loc` 最好用，先说在地址里还是别处，再说是哪个名字。

Python 自己不检查标注，是 FastAPI 读了它，真的去做。

### 问号后面，是怎么挑

另一条 `/lockers`，函数也有两个参数，地址里却没有花括号。凡是地址里没留空位的，FastAPI 就去问号后面找。

来问 `/lockers?size=small&free_only=true`，就只剩九号，又小又空着。

一个地址该把东西放在哪边，看少了它还问不问得成。`/lockers/7`，去掉 7 就不知道你要哪一个，放路径里。大的小的、空不空，不说也能答，无非多给几个，放问号后面。

能不能不说，也写在参数上。有等号的，可以不说，不说就用等号后面的；没有等号的，非说不可，漏了就是 422，写着 `Field required`。`size: str | None = None` 读出来就是：可以给一段文字，不给就当没有。

### 那个假的 false

`free_only: bool` 又省了一件事。在 Express 里，`?free_only=false` 拿到的是 `'false'` 这几个字，有内容，放进 `if` 里算真，刚好反过来。这里标了 `bool`，`true`、`1`、`yes`、`on` 都换成 `True`，`false`、`0`、`no`、`off` 都换成 `False`。写了个 `maybe`，它不猜，退回去。

有一种它不管：名字写错了。`?szie=small`，没有人叫 `szie`，它就当没看见，把所有的柜子都给你。挑了半天条件，回来的还是全部，先查查名字，大小写也算。

### 空位什么都接

再加一条 `/lockers/count`，告诉别人一共几个柜子。写在 `/lockers/{number}` 的下面，一问，422：要整数，收到的是 `count`。

FastAPI 从上往下找，先对上的先答。`{number}` 这个空位什么字都收，`count` 走到它跟前，就被它接走了，再一看，换不成整数。把写死的地址挪到带空位的上面，就好了。Express 也是这个顺序。

不过 Express 那边会把它当成一个查不到的编号，你得猜一阵。这里报错里就写着 `"input":"count"`，谁截的胡，一眼看见。

### 那么，没有的呢

问 `/lockers/99`，是个好好的整数，过了门，进了函数，找了一圈没找到，函数走到头，交回 `None`。于是对方收到 `null`，状态码 200，像是一切正常。

类型只管得了“像不像一个编号”，管不了“有没有这个柜子”。后一句得你自己说，要用到 404，那是后面“状态码和 HTTPException”的事。先记得它现在是在说假话。

## 主题 · FastAPI：路径参数和查询参数

### 开始前问

1. `/courses/1` 和 `/courses?day=sat`，你觉得各在问什么？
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
def list_courses():
    """列出所有的课，和各剩几个位子。"""
    return courses
```

然后在最下面添上这一条，它有毛病，是故意的：

```python
@app.get("/courses/{course_id}")
def get_course(course_id):
    for course in courses:
        if course["id"] == course_id:
            return course
```

运行 `uv run fastapi dev`，让它开着，存一次盘就重开一次。下面的地址都接在 `http://127.0.0.1:8000` 后面，用浏览器看就行。要看状态码，去 `/docs` 里试，或者看终端里那一行最后的数字。

### 跳过小题

1. （第 1 步）参数后面不写类型，从地址里拿到的是数字还是文字？
2. （第 2 步）怎么让一个查询参数可以不写？
3. （第 4 步）`/courses/count` 写在 `/courses/{course_id}` 下面，会怎样？

### 学完能做到

- 从地址里拿出编号和条件，让 FastAPI 替你换成数字、真假。
- 说得出什么放路径里，什么放问号后面，哪些可以不写。
- 看懂 422 说的是哪一项不对。

### 不讲

最大最小这样的规则（“校验规则和错误信息”讲）、回 404（“状态码和 HTTPException”讲）、分页和排序。

### 依据

[FastAPI：路径参数](https://fastapi.tiangolo.com/tutorial/path-params/)、[FastAPI：查询参数](https://fastapi.tiangolo.com/tutorial/query-params/)、[Pydantic：各种错误](https://pydantic.dev/docs/validation/latest/errors/validation_errors/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看 `/courses/1`，在函数里打印 `course_id` 和 `type(course_id)`，找出原因改好；再看 `/courses/abc` | 改之前是 `null`；改之后是英语课；`abc` 是 422，指得出报错里哪一栏说了位置，哪一栏是收到的东西 |
| 2 | 让 `/courses` 收两个条件：`day` 可以不写，`open_only` 不写就是假 | `?day=sat` 是英语和编程；`?open_only=true` 是英语和编程；两个都不写是三门课；`?day=sun&open_only=true` 是空的 `[]` |
| 3 | 试三个怪的：`?open_only=maybe`、`?Day=sun`、`/courses/9`，各记一句发生了什么 | 依次是 422、三门课都在、`null`；说得出为什么第二个没报错，第三个为什么不该是 200 |
| 4 | 加一条 `/courses/count`，回 `{"count": 3}`。先写在最下面，看会怎样，再改好 | 见过那个 `input` 是 `count` 的 422；改好以后是 3；`/courses/1` 没变 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：花括号是空位，来的人填什么，就到同名的参数里。
- 必讲：网址里拿来的都是文字。参数标上 `int`，FastAPI 先换成整数再叫函数；换不了就自己回 422，函数根本没被叫到。
- 提示：① 终端里打印出来的类型是什么？ ② 名单里的 `id` 有没有引号？ ③ 参数写成 `course_id: int`。
- 过关前问：看 `/courses/abc` 的时候，你写的那句打印出现了吗？为什么？
- 参考答案：没有。在门口就退回去了，没走到函数里。

**第 2 步**
- 先讲：参数的名字不在地址的花括号里，就去问号后面找。
- 必讲：有默认值的可以不写。`day: str | None = None` 是可以不给，`open_only: bool = False` 是不给就算假。
- 没见过列表推导式的，写循环也行。看不懂时先给另一个例子：`[n for n in numbers if n > 3]`。
- 提示：① 参数写在 `list_courses` 的括号里。 ② 先 `found = courses`，再一个条件一个条件地筛。 ③ 判断给没给，用 `if day is not None`。
- 过关前问：把 `day` 后面的 `= None` 去掉，再看 `/courses`，会怎样？先猜，再试，试完改回来。
- 参考答案：422，`Field required`，它变成非写不可了。

**第 3 步**
- 先讲：先猜三个各会怎样，写下来再试。
- 必讲：标了 `bool`，认得的词换成真假，不认得的退回去。没人认领的名字，它不管，也不提醒，`Day` 和 `day` 是两个名字。
- 提示：① 第一个看报错里的 `loc`。 ② 第二个，函数里有叫 `Day` 的吗？ ③ 第三个，函数最后走到哪一行？
- 过关前问：`?day=sta`，手滑打错了，现在回来的是什么？有没有办法让它直说？
- 参考答案：空的 `[]`，像是那天没有课。把类型写成 `Literal["sat", "sun"] | None`，就会回 422，还列出能选的。

**第 4 步**
- 先讲：先写在最下面，看是谁答的。
- 必讲：从上往下找，先对上的先答。写死的地址放在带空位的上面。
- 提示：① 报错里的 `input` 是什么？ ② 它被当成了谁的 `course_id`？ ③ 两条换个位置。
- 过关前问：课的编号是文字，比如 `eng-01`，`course_id` 就不能标 `int`。那时候忘了换位置，会看到什么？
- 参考答案：不报错了，它会拿 `count` 去找课，找不到，给个 `null`。更难发现，所以顺序要养成习惯。

### 跳过小题的答案（只给 AI 看）

1. 文字。
2. 给它一个默认值，常用 `= None`。
3. 被上面那条接走，`count` 换不成整数，回 422。

### 常见错误（只给 AI 看）

- 地址里写 `{course_id}`，函数的参数叫 `id`，两边没对上。FastAPI 会把 `id` 当成问号后面的，然后说它没给。
- 照 Express 写成 `/courses/:course_id`。那样冒号也成了地址的一部分，要用花括号。
- 用 `curl` 试带 `&` 的地址，没用引号包住，后半截被终端当成了别的命令。
- 把密码、邮箱放进地址里。地址会留在浏览器记录和服务器日志里。

### 讲清楚

1. “查周六、还有位子的课”，和“看第 3 门课”，地址各怎么写？为什么不一样？
2. 英文试一句：What happens when someone calls /courses/abc?

答案要点（只给 AI 看）：

1. `/courses?day=sat&open_only=true` 和 `/courses/3`。前一个是挑一批，条件少了也能答；后一个是指定一个，少了编号就不知道在问谁。
2. The parameter is typed as an int, so FastAPI can't convert it and returns a 422 before my function runs. The error says which parameter was wrong.

### 下一个主题

用 Pydantic 定义请求体。
