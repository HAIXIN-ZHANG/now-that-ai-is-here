---
name: CORS 和中间件
line: 信寄到了，收发室不肯给你。
need: 写过 FastAPI 接口，见过网页里的 fetch
time: 约 45 分钟
out: 一个别的网页也问得到的接口，每个请求都有单号
where: fastapi-signup
checked: 2026-12-30
---
## 讲解

住校的时候，信都先送到楼下。管收发的阿姨戴上眼镜，看一眼信封，念出名字，你再下楼去拿。

有一天，一封信到了，阿姨不给。信封上少写了一行字，她说，规定。信就在她手里，你看得见邮票。

网页去问另一个地址上的接口，碰到的就是她。

### 信已经到了

前端开在 `http://localhost:5173`，接口开在 `http://127.0.0.1:8000`。协议、主机、端口，有一样不同，在浏览器看来就是两家。

网页上的代码可以写信去问。接口收到了，查了，也回了 200。回信走到浏览器这儿，浏览器看信封：没有写“可以交给 5173 那一家”。它就把信扣下，告诉你的代码：没拿到。

所以会有这种怪事：接口的终端里明明是 200，页面上却是一片红。用 `curl` 去问，好好的。`curl` 没有这位阿姨。

那行字叫 `Access-Control-Allow-Origin`，要由接口这边写。前端再怎么改，也是改不出来的。这一套规矩叫 CORS。

### 寄信之前，先打个电话

读一读，信直接就寄了。要是往外交 JSON，或者带着登录的 token，浏览器会谨慎一点，先派一个 `OPTIONS` 请求去问：我这边是 5173，想用 POST，行吗？

那边说行，才寄正式的那封。这一趟叫预检（preflight）。

于是又有一种怪事：看课程好好的，一报名就坏。终端里没有 `POST`，只有一条 `OPTIONS`，后面跟着 400 或者 405。电话没打通，信根本没寄。

### 每封信都要过收发室

这行字总不能每条接口里都写一遍。寄信的那一头，也有个收发室。所有进来的、出去的，都从它手里过。

它叫中间件（middleware）。

```python
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()


@app.middleware("http")
async def mail_room(request: Request, call_next):
    begin = time.perf_counter()
    response = await call_next(request)
    took = (time.perf_counter() - begin) * 1000
    print(request.method, request.url.path, response.status_code, f"{took:.0f} ms")
    return response


app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"])


@app.get("/letters/{number}")
def letter(number: int):
    return f"第 {number} 封：天冷了，多穿点"
```

`call_next` 是把请求往里递，等里面办完，拿着回信出来。它前面的，是进门时做的；后面的，是出门时做的。这里记了一笔：谁来过，办得怎么样，用了多久。

写 CORS 的那个是现成的，挂上就行。`allow_origins` 里一家一家写清楚，写到端口，后面不带斜杠。它默认只准读，要让人交东西，再加 `allow_methods=["GET", "POST"]`。

图省事的写法是一颗星号 `["*"]`，谁都可以。一份公开的课表，这样没什么。可要是接口靠 Cookie 认人，又把 `allow_credentials=True` 打开，就别用星号。这个中间件眼下的做法，是把来的人是谁原样抄到信封上，等于哪家网站都能拿着你用户的 Cookie 进来看信。

### 后加的，在最外面

收发室可以有好几道。像穿衣服，后穿的在外面：最后加的那一个，最先碰到请求，最后碰到回答。

次序平常看不出来，出错的时候才看得出来。

接口里有一行写坏了，没有人接住。错误一路往外冒，中间每一道收发室都是被它撞开的，后面那几句全没跑。最后由最外头一位兜底的，回一句 500。这封信没有过 CORS 那道手，信封上什么字也没有。

浏览器一看，扣下，报的是 CORS 错误。

你查了一下午 CORS，其实是有个编号写错了。

所以看见 CORS 报错，先去看接口的终端。那里要是有一长串红的，先修那个。

### 别往收发室里塞太多

中间件碰的是每一个请求。在里面睡一秒，所有人都多等一秒；它又是 `async def`，用了会停住的写法，整个程序一起停。

分得清这个就够用：每封信都一样的，记时间、发单号、写信封，放中间件。要看是谁、查哪门课的，用 Depends，哪条要就挂哪条。

还有一样别指望它。CORS 是浏览器替用户守着的，防的是别家网页拿着用户的身份乱看。它不替你挡人，写个脚本就绕过去了。谁能看，还得靠登录。

## 主题 · CORS 和中间件

### 开始前问

1. 你在浏览器的 Console 里见过 `blocked by CORS policy` 吗？当时怎么弄好的？
2. `fastapi-signup` 文件夹还在吗？8000 和 5500 这两个端口，有没有别的程序在用？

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

用 VS Code 打开这个文件夹。`main.py` 不动，把这段存成 `web.py`。最后那条是故意写坏的：

```python
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="课程报名")

courses = [
    {"id": 1, "name": "英语", "left": 3},
    {"id": 2, "name": "数学", "left": 0},
    {"id": 3, "name": "编程", "left": 1},
]


class SignupIn(BaseModel):
    name: str
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1


@app.get("/courses")
def list_courses():
    return courses


@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn):
    for course in courses:
        if course["id"] == signup.course_id:
            if signup.people > course["left"]:
                raise HTTPException(status_code=409, detail=f"位子不够，还剩 {course['left']} 个")
            course["left"] -= signup.people
            return signup
    raise HTTPException(status_code=404, detail="没有这门课")


@app.get("/broken")
def broken():
    return courses[99]
```

再新建一个文件夹 `page`，里面放 `index.html`：

```html
<!doctype html>
<html lang="zh">
<meta charset="utf-8">
<title>课程报名</title>
<button data-path="/courses">看课程</button>
<button data-path="/signups" data-body='{"name":"小林","course_id":3}'>报编程</button>
<button data-path="/broken">点它会出错</button>
<p id="said">还没点</p>
<script>
  const said = document.querySelector('#said');

  document.addEventListener('click', async (event) => {
    const { path, body } = event.target.dataset;
    if (!path) return;
    const options = body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }
      : {};
    try {
      const response = await fetch('http://127.0.0.1:8000' + path, options);
      const number = response.headers.get('X-Request-ID');
      said.textContent = `${response.status}，单号 ${number}：${await response.text()}`;
    } catch (error) {
      said.textContent = '没拿到：' + error.message;
    }
  });
</script>
</html>
```

开两个终端，都在 `fastapi-signup` 里。一个跑接口：

```bash
uv run fastapi dev web.py
```

一个跑网页，只对这台电脑开：

```bash
uv run python -m http.server 5500 --bind 127.0.0.1 --directory page
```

用浏览器打开 `http://localhost:5500`，按 F12 打开 Console。

### 跳过小题

1. （第 1 步）浏览器说被 CORS 拦下了，接口那边跑了没有？
2. （第 2 步）看课程可以，一报名就被拦，先查什么？
3. （第 4 步）接口里有一行写坏了，为什么浏览器报的是 CORS？

### 学完能做到

- 看着报错和终端，说得出是没寄、扣下了，还是接口自己坏了。
- 用 `CORSMiddleware` 只放行自己的前端。
- 写一个中间件，给每个请求发单号、记时间，出了错也有单号。

### 不讲

同源是怎么判断的（“同源和 CORS”那个主题讲）、带 Cookie 的跨域请求、线上怎么收日志、不靠 `BaseHTTPMiddleware` 的写法。

### 依据

[FastAPI：CORS](https://fastapi.tiangolo.com/tutorial/cors/)、[FastAPI：中间件](https://fastapi.tiangolo.com/tutorial/middleware/)、[Starlette：CORSMiddleware](https://starlette.dev/middleware/#corsmiddleware)、[MDN：CORS](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/CORS)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 三个按钮各点一次，对着 Console 和接口的终端看；再挂上 `CORSMiddleware`，只放行 `http://localhost:5500` | 说得出看课程那次，接口其实回了 200；挂上以后，“看课程”看得到三门课 |
| 2 | 让“报编程”也能用；再把网页的地址改成 `http://127.0.0.1:5500` 打开，点一次 | 报编程第一次 201，第二次 409；换了地址又被拦，说得出为什么 |
| 3 | 写自己的中间件：每个请求发一个短单号，算用了多久，打印一行，再放进响应头 `X-Request-ID` | 页面上看到的单号，在终端里找得到同一个；改 `expose_headers` 之前，页面上的单号是 `null` |
| 4 | 让“点它会出错”也看得见 500 和单号 | 改之前页面上是“没拿到”，终端里是 `IndexError`；改之后页面上是 500，有单号 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他猜，接口的终端里会不会有东西，再点。
- 三次的样子：看课程，终端是 200；报编程，终端是 `OPTIONS /signups`，405；点它会出错，终端是一长串红的和 `IndexError`。页面上三次一模一样。
- 必讲：拦人的是浏览器，写那行字的是接口。前端里加 `mode: 'no-cors'` 不是办法，那样连回信也读不到。
- 提示：① `from fastapi.middleware.cors import CORSMiddleware`。 ② `app.add_middleware(CORSMiddleware, allow_origins=[…])`，写在 `app = …` 下面。 ③ 来源写到端口，最后没有斜杠；多一个斜杠，就是另一家了。
- 过关前问：这一步做完，用 `curl` 去问，和之前有什么不同？
- 参考答案：没有不同，照样拿得到。它从来没拦过 `curl`。

**第 2 步**
- 先请他点“报编程”，去终端找那条 `OPTIONS`，后面是 400。
- 必讲：交 JSON 之前有一次预检。默认只准 GET，要自己加 `allow_methods=["GET", "POST"]`。
- 提示：① 浏览器的 Network 里点开那条 `OPTIONS`，回答里写着 `Disallowed CORS method`。 ② 用不到的不要写，`["*"]` 也先别写。 ③ 以后带 `Authorization` 去问，会变成 `Disallowed CORS headers`，那时再加 `allow_headers=["Authorization"]`。
- `localhost` 和 `127.0.0.1` 指的是同一台电脑，写法不同，来源就不同。试完换回 `localhost`。
- 过关前问：409 是接口故意回的，页面上为什么读得到，没被拦？
- 参考答案：它是正常走出来的回答，过了中间件，信封上有那行字。状态码是几不要紧，要紧的是有没有那行字。

**第 3 步**
- 只说要求。没写过的，先给他看讲解里的 `mail_room`。
- 提示：① 单号用 `uuid.uuid4().hex[:8]`。 ② `response.headers["X-Request-ID"] = number`，写在 `call_next` 后面。 ③ 页面上是 `null`，是浏览器默认不让代码读自己加的响应头，在 CORS 那里加 `expose_headers=["X-Request-ID"]`。
- 必讲：中间件里要 `return response`。忘了，里面白忙一场。
- 过关前问：有同事说“刚才报名报错了”，有单号和没单号，你查起来差在哪儿？
- 参考答案：有单号，拿它在日志里一搜就是那一次。没有，就得问他几点几分，再从一堆里猜。

**第 4 步**
- 先请他点一次，看终端：红的一长串有，自己打印的那一行却没有。请他说说为什么。
- 必讲：错误从 `call_next` 里冒出来，后面几句就都没跑。
- 提示：① 用 `try` 包住 `call_next`，在 `except Exception` 里自己造一个回答：`JSONResponse({"detail": "我们这边出错了"}, status_code=500)`。 ② `traceback.print_exc()` 留着，不然连你自己也看不到错在哪儿。 ③ 还是“没拿到”，看次序：`CORSMiddleware` 要加在自己这个的后面，它才在外面。
- 不要把错误的原话交给页面，里面可能有文件的位置，甚至别人的资料。
- 过关前问：把两个中间件的先后换过来，看课程还好好的。什么时候才会发现换错了？
- 参考答案：第一次出 500 的时候。平常看不出来，所以改完要专门点一次会出错的。

做完的两段，给卡住的人对一对，不要一开始就给：

```python
@app.middleware("http")
async def write_down(request: Request, call_next):
    number = uuid.uuid4().hex[:8]
    begin = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        traceback.print_exc()
        response = JSONResponse({"detail": "我们这边出错了"}, status_code=500)
    took = (time.perf_counter() - begin) * 1000
    print(number, request.method, request.url.path, response.status_code, f"{took:.0f} ms")
    response.headers["X-Request-ID"] = number
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5500"],
    allow_methods=["GET", "POST"],
    expose_headers=["X-Request-ID"],
)
```

### 跳过小题的答案（只给 AI 看）

1. 读的那种，跑了，也回了，是浏览器没把结果给网页。交 JSON 的那种，正式的那次没寄出去。
2. 找终端里的 `OPTIONS`，看预检为什么没过，多半是 `allow_methods` 里没有 POST。
3. 没接住的错误，回答没经过 CORS 那道手，少了那行字，浏览器就先抱怨这个。

### 常见错误（只给 AI 看）

- 直接双击打开 `index.html`，地址是 `file://`，来源是 `null`，放行名单里没有它。要从 5500 打开。
- 来源末尾多了斜杠，或者漏了端口。
- 在每条接口里手写 `Access-Control-Allow-Origin`，预检还是过不了。
- 在中间件里用 `time.sleep` 或 `requests`，所有请求一起停。
- 把 CORS 当成门锁。它挡不住脚本。
- 上线以后忘了把真的前端地址加进名单。

### 讲清楚

1. 前端说：“你的接口有 CORS 问题。”你头一件事看哪里？为什么？
2. 英文试一句：What is middleware for?

答案要点（只给 AI 看）：

1. 先看接口的终端。有报错堆栈，就是接口自己坏了，CORS 只是表面。只有 `OPTIONS` 和 400，是预检没过，查来源和方法。是 200，就是少了那行放行的字。
2. Middleware wraps every request and response. I use it for things every request needs, like CORS headers, a request ID and timing. Anything that depends on the user or the route goes into a dependency instead.

### 下一个主题

拆成多个文件：`main.py` 越来越长了。
