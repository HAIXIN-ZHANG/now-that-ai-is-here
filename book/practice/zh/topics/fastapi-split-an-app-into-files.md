---
name: 拆成多个文件
line: 找一卷胶带，翻出三份合同。
need: 写过几条 FastAPI 接口，用过 Depends
time: 约 45 分钟
out: 一个拆开了、对外一个字没变的报名接口
where: fastapi-signup
checked: 2026-12-30
---
## 讲解

很多人家里都有这么一个抽屉。胶带、电池、说明书、房子的合同、两把不知道开哪儿的钥匙，全在里面。

东西少的时候，它是全家最好用的抽屉。后来你想找胶带，先翻出来的是合同。

`main.py` 也是这样长大的。一百行的时候一眼看到底，挺好。到了八百行，改一处报名，手一滑，滚过了头，改的是课程。

### 一间屋，一个抽屉

拆开，不是按行数切成几段，是按“一起改的放一起”。工具归工具，证件归证件。

FastAPI 给每个抽屉准备了一样东西，叫 `APIRouter`。它长得和 `app` 差不多，`get`、`post` 都有，只是自己开不了门，要装到 `app` 上才算数。

一个叫 `home` 的文件夹，里面先放东西本身，`home/drawers.py`：

```python
tools = {"tape": "胶带，剩半卷", "scissors": "剪刀，尖的那头断了"}
```

管工具的那几条接口，`home/tools.py`：

```python
from fastapi import APIRouter, HTTPException

from home.drawers import tools

router = APIRouter(prefix="/tools", tags=["工具"])


@router.get("")
def list_tools():
    return tools


@router.get("/{name}")
def find_tool(name: str):
    if name not in tools:
        raise HTTPException(status_code=404, detail="抽屉里没有")
    return tools[name]
```

最后是 `home/main.py`，它短得有点不好意思：

```python
from fastapi import FastAPI

from home import tools

app = FastAPI()
app.include_router(tools.router)
```

`prefix="/tools"` 是这个抽屉上贴的标签，里面的地址都接在它后面。所以里面写的是 `""` 和 `"/{name}"`，不用再写一遍 `/tools`。

`tags` 是给 `/docs` 看的，同一个抽屉的会排在一起。

`include_router` 是把抽屉装进柜子。忘了这句，代码好好地写在那儿，地址却是 404。不报错，也没人提醒你。

有的抽屉整个要上锁。管证件的那几条，都得先登录，那就写在抽屉上：`APIRouter(prefix="/papers", dependencies=[Depends(who)])`，里面每一条都跟着要查，新加的也逃不掉。只有一两条要查的，还是写在那一条上，不然整个抽屉都打不开。

### 从哪儿找起

`from home.drawers import tools`，读作：从 `home` 文件夹里的 `drawers.py`，拿 `tools`。

这个 `home` 是从哪儿找起的？从你敲命令的地方。站在 `home` 的外面跑，它看得见 `home`。钻到里面去跑 `python home/main.py`，它就从 `home` 里面找起，里面哪还有一个 `home`，于是说 `No module named 'home'`。

文件夹里再放一个空的 `__init__.py`，意思是：这一整个文件夹是一个包。FastAPI 的命令靠它认出包从哪一层开始。

### 你等我，我等你

拆到一半，最容易碰上这个：

`cannot import name 'app' from partially initialized module`

`main.py` 第一行说，我要 `tools.py`。程序就去读 `tools.py`。`tools.py` 第一行说，我要 `main.py` 里的 `app`。可是 `main.py` 才读了一行，`app` 还没有呢。

两个人在门口互相让，谁也进不去。

办法不是调换次序，是看看两边都要的是什么，把它拿出来，单独放一个文件。大家都去那儿拿，它谁也不找。上面的 `drawers.py` 就是。

箭头只往一个方向走：`main` 找各个抽屉，抽屉找公共的东西，公共的东西不回头。

### 东西只能有一份

还有一种错不报错。两个文件里各写了一个 `signups = []`，看着一样，其实是两个本子。这边记下了，那边翻开，永远是空的。

`import` 拿来的，才是同一个。拿来以后，往里加、从里删，都行；写成 `signups = [...]` 就不行了，那是把手里的名字贴到一个新本子上，别人手里的还是旧的。

### 什么时候拆

不必一开头就摆好七八个文件夹。只有三条接口，拆开了，读的人要多开四个文件，才看得懂一件事。

常见的信号是：找东西要靠搜索；两个人老是改到同一个文件；同一个文件里，有几段从来不一起改。

拆的那一次，什么新功能都别加。拆完，外面看到的应该一模一样。又搬家又装修，丢了东西，都不知道是哪一步丢的。

那两把不知道开哪儿的钥匙，最后还是留着。单独放一个抽屉，写上：不知道。

## 主题 · 拆成多个文件

### 开始前问

1. 你写过最长的一个文件，大概多少行？在里面找东西，靠滚动还是靠搜索？
2. `fastapi-signup` 文件夹还在吗？里面现在有哪些文件？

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

用 VS Code 打开这个文件夹。把下面这段存成 `whole.py`，它是拆之前的样子，留着做对照，从头到尾不改：

```python
from datetime import date
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="课程报名")

LAST_DAY = date(2030, 1, 31)

courses = [
    {"id": 1, "name": "英语", "left": 3},
    {"id": 2, "name": "数学", "left": 0},
    {"id": 3, "name": "编程", "left": 1},
]
signups = []


class SignupIn(BaseModel):
    name: str
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1


def find_course(course_id: int):
    for course in courses:
        if course["id"] == course_id:
            return course
    raise HTTPException(status_code=404, detail="没有这门课")


def check_open():
    if date.today() > LAST_DAY:
        raise HTTPException(status_code=409, detail=f"报名在 {LAST_DAY} 截止了")


Course = Annotated[dict, Depends(find_course)]


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/courses")
def list_courses():
    return courses


@app.get("/courses/{course_id}")
def get_course(course: Course):
    return course


@app.get("/courses/{course_id}/signups")
def list_course_signups(course: Course):
    return [signup for signup in signups if signup["course_id"] == course["id"]]


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups", status_code=201, dependencies=[Depends(check_open)])
def create_signup(signup: SignupIn):
    course = find_course(signup.course_id)
    if signup.people > course["left"]:
        raise HTTPException(status_code=409, detail=f"位子不够，还剩 {course['left']} 个")
    course["left"] -= signup.people
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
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

再存一个 `compare.py`。它把新旧两边的地址一条一条对，少了多了都说出来：

```python
from app.main import app as new
from whole import app as old


def routes(app):
    return {
        f"{method.upper()} {path} → {', '.join(work['responses'])}"
        for path, methods in app.openapi()["paths"].items()
        for method, work in methods.items()
    }


before, after = routes(old), routes(new)
for route in sorted(before - after):
    print("少了", route)
for route in sorted(after - before):
    print("多了", route)
print(f"原来 {len(before)} 条，对上了 {len(before & after)} 条")
```

要拆成这样，新建的都放在 `app` 文件夹里，两个 `__init__.py` 是空的：

```text
fastapi-signup/
├── whole.py
├── compare.py
└── app/
    ├── __init__.py
    ├── main.py
    ├── data.py
    ├── dependencies.py
    └── routers/
        ├── __init__.py
        ├── courses.py
        └── signups.py
```

### 跳过小题

1. （第 1 步）`APIRouter(prefix="/courses")` 里的“看所有课程”，路径该写什么？
2. （第 2 步）`main.py` 要 `courses.py`，`courses.py` 又要 `main.py`，会怎么样？
3. （第 3 步）`from app.data import signups` 以后，写 `signups = []` 清空它，别的文件看得到吗？

### 学完能做到

- 用 `APIRouter` 按主题拆文件，再装回 `app`。
- 看懂 `No module named` 和循环导入，知道该挪什么。
- 拆完能证明，外面看到的没变。

### 不讲

给整个应用分层（service、repository 那些叫法）、把包发布出去、接口的版本号。

### 依据

[FastAPI：大一点的应用](https://fastapi.tiangolo.com/tutorial/bigger-applications/)、[FastAPI：命令行](https://fastapi.tiangolo.com/fastapi-cli/)、[Python：模块和包](https://docs.python.org/zh-cn/3/tutorial/modules.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建好文件夹，先拆课程：三门课放进 `data.py`，找课放进 `dependencies.py`，三条 `/courses` 开头的放进 `routers/courses.py`，`main.py` 里装上它和 `/health` | `uv run python compare.py` 说“对上了 4 条”，少的三条都是 `/signups` 的 |
| 2 | 故意在 `courses.py` 顶上加一句 `from app.main import app`，读懂报错，再去掉；然后把报名也拆出去 | 说得出谁在等谁；`compare.py` 说“对上了 7 条”，一条不多一条不少 |
| 3 | 让 `uv run fastapi dev` 不写文件名也能找对，再真的报一次名 | 终端里写着 `app.main:app`；给编程报上以后，`/courses/3/signups` 里有这个人，`/courses/3` 剩 0 个 |

### 每步怎么带（只给 AI 看）

全程只搬，不改。想顺手改好的，记在一边，拆完再说。

**第 1 步**
- 先讲：先请他不看代码，把 `whole.py` 里的东西分成几堆，说说为什么这么分。
- 必讲：`@app.get` 换成 `@router.get`；地址里去掉前缀那一段。命令都站在 `fastapi-signup` 里敲。
- 提示：① `router = APIRouter(prefix="/courses", tags=["课程"])`。 ② “看所有课程”的路径写 `""`，写成 `"/"`，地址就成了 `/courses/`，`compare.py` 会说少一条、多一条。 ③ `main.py` 里 `from app.routers import courses`，再 `app.include_router(courses.router)`。
- `data.py` 里先把 `signups = []` 和 `LAST_DAY` 也放好，课程那边看名单要用。
- 过关前问：`find_course` 为什么不放在 `courses.py` 里？
- 参考答案：报名也要用它。放在课程那边，报名就得去找课程要。放在公共的地方，两边都不用找对方。

**第 2 步**
- 先请他猜会不会报错，再加那一句。
- 必讲：从报错的最下面往上读，路上经过的文件排成一圈，那一圈就是答案。
- 提示：① 报名要用的有四样：`signups`、`find_course`、`check_open`、`SignupIn`。 ② 前三样去公共的地方拿，`SignupIn` 只有报名用，跟着它走。 ③ `main.py` 里两个 `import` 的是文件，用的时候写 `courses.router`、`signups.router`。写成两句 `from … import router`，后一个会把前一个盖掉。
- `routers/signups.py` 里从 `app.data` 拿来的列表也叫 `signups`，不碍事，文件是文件，列表是列表。看着乱，可以给列表改名，两边一起改。
- 过关前问：每一条报名和取消都要先看截止没有。能不能把 `check_open` 挂在整个 `router` 上？
- 参考答案：能写，`APIRouter(dependencies=[…])`，可是看名单那条也会跟着被挡。`compare.py` 查不出这个，它只对地址和状态码。

**第 3 步**
- 先请他直接敲 `uv run fastapi dev`，看终端里 `Using import string` 后面是什么。以前几个主题的 `main.py` 还在的，开起来的是它。
- 必讲：没写文件名的时候，它先找眼前的 `main.py`，后面才轮到 `app/main.py`。写进 `pyproject.toml` 就不用猜了：

  ```toml
  [tool.fastapi]
  entrypoint = "app.main:app"
  ```

- 提示：① 冒号前面是哪个文件，写法和 `import` 一样，用点不用斜杠；后面是里面哪个名字。 ② 报名用 `{ "name": "小林", "course_id": 3 }`。 ③ 名单是空的，查一查是不是有两个文件都写了 `signups = []`。
- 改了 `pyproject.toml`，以后要跑别的文件，把文件名写上就行，像 `uv run fastapi dev whole.py`。
- 过关前问：`compare.py` 说七条都对上了，为什么还要真的报一次名？
- 参考答案：它只看有哪些地址，不看里面做得对不对。两个文件各用各的名单，它照样说全对。有测试的话，跑一遍测试最省事。

### 跳过小题的答案（只给 AI 看）

1. 空的，`""`。
2. 启动就报错，说是从一个还没读完的模块里拿东西，也就是循环导入。
3. 看不到。它们手里还是原来那个。要清空，用 `signups.clear()`。

### 常见错误（只给 AI 看）

- `No module named 'app'`：在 `app` 文件夹里面跑的，或者写成了 `python app/main.py`。回到 `fastapi-signup`，要单独跑里面的文件，用 `uv run python -m app.main`。
- `A path prefix must not end with '/'`：前缀末尾多了斜杠。
- `Prefix and path cannot be both empty`：路径写了 `""`，却忘了前缀。
- 地址 404，代码明明在：忘了 `include_router`。
- 前缀写了，里面又写一遍，地址成了 `/courses/courses`。
- 以前写的测试里是 `import main`，还在测旧的那个。改成从 `app` 里拿。

### 讲清楚

1. 同事把项目拆成十二个文件，每个二十行。你觉得好不好？拿什么来判断？
2. 英文试一句：How do you fix a circular import?

答案要点（只给 AI 看）：

1. 看一起改的是不是在一起。改一件小事要同时开五个文件，就是拆碎了；老在同一个文件里撞上别人，就是还没拆够。行数不说明问题。
2. I look at what both files need and move that into a third file that imports neither of them. Then the imports only go one way: main imports the routers, and the routers import the shared code.

### 下一个主题

后台任务和它的限制：先回话，再慢慢发通知。
