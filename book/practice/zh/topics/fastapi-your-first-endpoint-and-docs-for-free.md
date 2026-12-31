---
name: 第一个接口和自动生成的文档
line: 接口改了，文档没改，这回它没有机会没改。
need: 会写 Python 函数，用过列表和字典
time: 约 35 分钟
out: 几条会答话的接口，和一页不用自己写的说明书
where: fastapi-signup
checked: 2026-12-29
---
## 讲解

巷口的小吃店，玻璃上贴着菜单。你点酸辣粉，老板头也不抬：早不卖了。点冰豆浆，涨了一块。整张菜单上最准的，是底下那行“以店内为准”。

没有人故意骗你。菜在锅里，字在墙上，改了锅里的，忘了墙上的。

给别的程序用的接口，也有这么一张菜单，叫接口文档。写的人改了代码，忘了改文档，用的人照着旧的调了一下午。FastAPI 想的办法是：墙上那张别手写了，从锅里直接长出来。

### 开一家只有一道门的店

一个完整的小服务，就这么长：

```python
from fastapi import FastAPI

app = FastAPI()

menu = [
    {"dish": "酸辣粉", "price": 12},
    {"dish": "冰豆浆", "price": 5},
]


@app.get("/menu")
def show_menu():
    """今天能点的都在这里。"""
    return menu
```

存成 `main.py`，在装好 FastAPI 的项目里敲 `uv run fastapi dev`，它就开门了。终端里会给一个地址，`http://127.0.0.1:8000`。用浏览器打开后面加 `/menu` 的那个，看到的就是那份菜单，写成了 JSON。

写过 Express 的人，拆开看会很眼熟：

- `app = FastAPI()` 是这家店，就是 `const app = express()`。
- `@app.get("/menu")` 说的是：有人用 GET 来问 `/menu`，就叫下面这个函数。它相当于 `app.get('/menu', …)`，只是函数没有塞进括号里，写在了下一行。
- 开头那个 `@`，叫装饰器（decorator）。先把它看成一张贴在函数头上的条子，写着“这位负责接待 `/menu`”。

`127.0.0.1` 是这台电脑自己，外面的人进不来。练习的时候正好。

### return 就是答话

Express 里要写 `res.json(menu)`，只写 `return menu` 的话，对方会一直等。这里反过来，`return` 就是答话。字典、列表交出去，FastAPI 替你变成 JSON，写好状态码 200，寄走。

所以这边的毛病也反过来：不是忘了寄，是忘了写 `return`。Python 的函数没有 `return`，交回的是 `None`，对方收到一个 `null`，状态码还是 200，看着一切正常。页面上冒出个 `null`，先回来找这一句。

没有的地址，它自己会答：404，内容是 `{"detail":"Not Found"}`。地址有，方法不对，比如拿 POST 去问 `/menu`，是 405。这两样都不用你写。

### 说明书在 /docs

店开着的时候，再打开 `http://127.0.0.1:8000/docs`。

一页像样的说明书已经在那儿了：有哪几个地址，各用什么方法，函数里三个引号中间的那句“今天能点的都在这里”，也印在上面。点开一条，按 `Try it out`，再按 `Execute`，它真的去问一次，把地址、状态码、收到的东西都摆给你看。

你没写过这一页。它是照着代码现做的，加一道菜，改一个地址，存盘，刷新，它就跟着变。

中间还有一样东西，在 `/openapi.json`。那是写给机器看的菜单，用的是一种很多工具都认得的格式，叫 OpenAPI。`/docs` 就是读了它，再画出来的。前端拿着它，还可以自动生成调用的代码，连抄都不用抄。

它也有不知道的事。地址、方法、要交什么，代码里有，它就写得准；这道菜辣不辣，什么时候卖完，代码里没有，还得你在那三个引号里说一句。

### dev 是练习用的

`fastapi dev` 会盯着你的文件，存一次盘，自动重开一次。方便，也有代价：放在变量里的东西，重开就回到开头。刚加进去的一条记录不见了，多半是你刚存了盘，不是闹鬼。要留得住，以后得放进数据库。

真放到网上，用的是另一句，`fastapi run`。它不盯文件，也不再只让这台电脑自己进来。所以没想好谁能来问之前，别顺手拿它练习。

### 没开成，长什么样

| 看到的 | 多半是 |
|---|---|
| `Could not find a default file to run` | 站错了文件夹，或者文件不叫 `main.py`。先敲 `ls` 看一眼。 |
| `Address already in use`，或者说端口被占用 | 上次那个还开着。去那个终端按 Ctrl + C，或者加 `--port 8001` 换一个门。 |
| 改了没变化 | 存盘了吗？再看终端，代码有错时它会停在那里，等你改好。 |
| `/docs` 一片空白，别的地址都好 | 那一页的样子要从外面的网站取，网不通就画不出来。接口没坏，可以先看 `/openapi.json`。 |
| 回来的不是名单 | 函数和列表起了同一个名字，后写的把先写的盖住了，多半只看到一个空的 `{}`。函数改叫 `show_menu` 这样的。 |

以后把模型接到自己的接口后面，也是这几行：一个地址，一个函数，一句 `return`。只不过函数里多问了一个人。

巷口那家后来也想通了，把墙上的菜单撕了，换成一个二维码。扫进去，还是去年的。

## 主题 · 第一个接口和自动生成的文档

### 开始前问

1. 用 Express 或别的写过接口吗？
2. 用的是 Mac 还是 Windows？敲 `uv --version`，打出什么？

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

用 VS Code 打开这个文件夹，新建 `main.py`。已经有同名的，先看是不是要留的，要留就把旧的改名叫 `main-old.py`：

```python
from fastapi import FastAPI

app = FastAPI()

courses = [
    {"id": 1, "name": "英语", "day": "sat", "left": 3},
    {"id": 2, "name": "数学", "day": "sun", "left": 0},
    {"id": 3, "name": "编程", "day": "sat", "left": 1},
]


@app.get("/health")
def health():
    return {"ok": True}
```

运行 `uv run fastapi dev`，让它开着。它会自己找到 `main.py`，存一次盘就重开一次。用浏览器看 `http://127.0.0.1:8000/health`。

### 跳过小题

1. （第 2 步）函数里忘了写 `return`，对方收到什么，状态码是几？
2. （第 3 步）`/docs` 那一页是谁写的？改了代码要不要改它？
3. （第 4 步）函数和列表都叫 `courses`，会怎样？

### 学完能做到

- 用 FastAPI 写一条接口，跑起来，说得出地址、方法和回答各在哪。
- 在 `/docs` 里试一条接口，看懂它从哪儿来。
- 分得清 404、405 和一个 200 的 `null`。

### 不讲

地址里带编号、读别人交来的东西、`async def` 怎么选、放到网上，后面的主题讲。

### 依据

[FastAPI：第一步](https://fastapi.tiangolo.com/tutorial/first-steps/)、[FastAPI：安装](https://fastapi.tiangolo.com/tutorial/#install-fastapi)、[FastAPI：命令行](https://fastapi.tiangolo.com/fastapi-cli/)、[FastAPI：接口的说明文字](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#description-from-docstring)、[uv：项目](https://docs.astral.sh/uv/guides/projects/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开起来，用浏览器看 `/health`，再看一个没写过的 `/abc` | 第一个是 `{"ok":true}`，第二个是 `{"detail":"Not Found"}`；在代码里指得出 `/health` 是哪一行答的，`/abc` 是谁答的 |
| 2 | 写一条 `/courses`，回整份名单；再把 `return` 删掉存盘，刷新看一次，然后改回来 | 先是三门课，中文认得出来；删掉以后是 `null`；没有手动重启过 |
| 3 | 打开 `/docs`，在里面试一次 `/courses`；给它加一句说明，再把这份文档的标题改成“课程报名” | 试出来的状态码是 200；刷新以后看得到自己写的那句话和新标题；说得出这一页的内容从哪儿来 |
| 4 | 自己写一条 `/summary`，回一共几门课、还剩几个位子 | 是 `{"courses":3,"left":4}`；把数学的 `left` 改成 2，它自己变成 6，再改回 0；`/docs` 里多了这一条 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：终端里找 `Server started at` 后面的地址。让它开着，要敲别的命令，另开一个终端。
- 必讲：`@app.get("/health")` 说谁来问 `/health` 就叫下面的函数。`@` 开头的叫装饰器，先认得它贴在函数上就行。
- 提示：① 地址后面加 `/health`。 ② `/abc` 你写过吗？ ③ 终端里每来一次就多一行，看看最后的数字。
- 过关前问：Python 里写的是 `True`，浏览器里怎么是 `true`？
- 参考答案：FastAPI 把字典变成了 JSON，JSON 里是小写。

**第 2 步**
- 先讲：这里 `return` 就是答话，和 Express 不一样，不用 `res.json`。
- 必讲：没有 `return`，函数交回 `None`，对方收到 `null`，状态码还是 200。不报错，所以更难发现。
- 提示：① 照着 `/health` 写一条新的，放在它下面。 ② 函数名别和名单一样，用 `list_courses`。 ③ 交回 `courses`。
- 过关前问：名单是列表，里面是字典，你做过什么把它变成 JSON 吗？
- 参考答案：没有，FastAPI 替你做的。

**第 3 步**
- 先讲：地址后面加 `/docs`。点开 `/courses`，按 `Try it out`，再按 `Execute`。
- 必讲：这一页不是谁写的，是 FastAPI 读了代码，先做成 `/openapi.json`，再画出来的。改了代码，刷新就跟着变。
- 提示：① 说明写在函数的第一行，前后各三个双引号。 ② 标题写在 `FastAPI(…)` 的括号里：`title="…"`。 ③ 存盘，再刷新。
- 页面一片空白，多半是网络取不到它的样式。请他改看 `/openapi.json`，在里面找自己写的那句话，也算过。
- 过关前问：有什么是它自己猜不到，非得你写的？
- 参考答案：为什么这样、什么时候用、数字是什么意思。它只看得见代码里有的。

**第 4 步**
- 只说要求，不给写法。
- 提示：① 几门课用 `len(…)`。 ② 位子要加起来，可以用循环，也可以用 `sum(…)`。 ③ 不要把 3 和 4 直接写进去，改了名单就不对了。
- 过关前问：同一个地址写了两条 `/summary`，谁来答？
- 参考答案：写在上面的那条。从上往下找，先对上的先答，和 Express 一样。

### 跳过小题的答案（只给 AI 看）

1. `null`，状态码 200。
2. FastAPI 照着代码做的，不用改，刷新就好。
3. 后写的函数把列表盖住了，`return courses` 交回去的是函数，不是名单，对方收到一个空的 `{}`，状态码还是 200。

### 常见错误（只给 AI 看）

- 敲 `fastapi dev` 说找不到命令。前面加 `uv run`，用这个项目自己的那一套。
- 把练习文件起名叫 `fastapi.py`。Python 会先找到它，真的 FastAPI 就进不来了，报的是 `Could not find FastAPI app in module`。换个名字。
- 照老教程敲 `uvicorn main:app --reload`。也能用，这一组统一用 `uv run fastapi dev`。
- `/courses/` 多了一条斜杠，浏览器也到得了，是 FastAPI 让它改道了一次。写的时候别混用。

### 讲清楚

1. 同事说“接口改了，文档忘了更新”，用 FastAPI 还会有这种事吗？
2. 英文试一句：How does FastAPI generate its docs?

答案要点（只给 AI 看）：

1. 地址、方法、要交什么，会跟着代码变，不会忘。自己写的说明文字还是会过时。
2. It reads my path operations, builds an OpenAPI schema, and the /docs page is drawn from that schema. So it changes when the code changes.

### 下一个主题

FastAPI：路径参数和查询参数。
