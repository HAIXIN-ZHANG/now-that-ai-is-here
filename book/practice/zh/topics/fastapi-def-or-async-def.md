---
name: def 和 async def 怎么选
line: 一个人在等，后面的人连“你好”都没人回。
need: 写过几条 FastAPI 的接口；用过 JavaScript 的 `await` 更好
time: 约 45 分钟
out: 一把量得出谁在等谁的小尺子，和一条不会让整家店停下的接口
where: fastapi-signup
checked: 2026-12-29
---
## 讲解

楼下的洗衣店只有一个店员。你抱着被子进去，她正站在一台洗衣机前面，看着它转。你说您好，她没回头。后面又进来两个人，也说了您好。

机器要转四十分钟，她就看四十分钟。不能说她偷懒，她连眼睛都没眨。

### 店里只有一个店员

FastAPI 开起来，在门口接待的也是这么一个，叫事件循环（event loop）。

一个人听着少，平时够用。一条接口的大半时间不是在干活，是在等：等数据库，等别人的接口，等模型想好。机器自己会转，她本来可以去招呼下一位。

所以要紧的只有一件：等的时候，她走不走得开。

```python
import asyncio
import time

from fastapi import FastAPI

app = FastAPI()


@app.get("/hello")
async def hello():
    return "您好"


@app.get("/stare")
async def stare():
    time.sleep(3)
    return "洗好了"


@app.get("/helper")
def helper():
    time.sleep(3)
    return "洗好了"


@app.get("/ring")
async def ring():
    await asyncio.sleep(3)
    return "洗好了"
```

下面三条都是洗三秒，单独去问，谁也看不出差别。差别在店里有别人的时候。先问其中一条，马上再问一声 `/hello`；然后换成三个人一起来洗同一条。量出来是这样：

| 正在洗的 | 那声“您好”多久才回 | 三个人一起洗，最后一个等多久 |
|---|---|---|
| `/stare` | 约 3 秒 | 约 9 秒 |
| `/helper` | 马上 | 约 3 秒 |
| `/ring` | 马上 | 约 3 秒 |

### 盯着，叫伙计，等铃响

`/stare` 就是楼下那位。`async def` 的意思是“这件事店员自己来”，而 `time.sleep` 是一种站着不动的等。两样碰到一起，整家店停三秒。

`/helper` 去掉了 `async`。FastAPI 看见普通的 `def`，就想到里面也许要站着等，不让店员碰，交给后面的伙计。伙计就是线程（thread）。他照样站着，不过站在后面，不挡门。伙计也不是无限多，默认是四十个，处理上传的文件、发文件也要用他们，第四十一件得排队。这个数是 2026 年 12 月 29 日在 Starlette 的说明里查到的。

`/ring` 用的是另一种机器，洗好了会响铃。`await` 是店员说的那句“你先转着，好了叫我”，说完就去招呼别人。没有人站着，也不占伙计。

铃得是机器自己带的。在站着等的东西前面硬写一个 `await`，比如 `await time.sleep(3)`，它不会变成会响的那种：先站满三秒，然后报错，`'NoneType' object can't be awaited`。

### 先看你用的那个包

该写哪一个，不看心情，看里面要叫的那个包，说明书上是怎么写的：

| 里面做的事 | 写哪个 |
|---|---|
| 说明书上写着 `await client.get(…)` | `async def` |
| 会联网、会读写文件、会查数据库，前面没有 `await` | `def` |
| 不等谁，算一下就回 | `async def`，写成 `def` 也不会错 |
| 说不准 | `def` |

最后一行是官方给的建议。它稳妥在哪儿，看代价就知道：`def` 选错了，多半只是多用了一个伙计；`async def` 选错了，全店一起等。

写惯 JavaScript 的人在这里容易大意。那边的 `fetch` 天生带铃，没有站着等的版本，所以从来不用挑。Python 两种都有，同一家的包常常各备一个，名字只差几个字母，得翻一眼说明书。

还有一种，两个都救不了。手洗一条地毯，不是在等，是真的在搓。算几百万行数，处理一张大图，都是这种。写成 `def`，店员还能抽空应一声，写成 `async def` 就谁也不理了；可搓得不会更快。那种活要搬到别的程序里去做，以后再说。

### 单子开了，机器没按

在 JavaScript 里叫一声 `async` 函数，它当场就跑起来了，`await` 只是等结果。Python 不一样，叫一声只是开了张单子，写上 `await`，机器才开始转。

忘了写，`return` 出去的就是那张单子。FastAPI 不知道怎么把它变成 JSON，对方收到 500，终端里写着 `'coroutine' object is not iterable`，有时还跟着一句 `was never awaited`。coroutine 就是那张没用上的单子。看到这个词，回去找漏掉的 `await`。

### 一个人，两件衣服

会响铃的机器还有个好处：同一个客人的两件东西，可以一起转。

```python
import asyncio
import time


async def wash(what: str, seconds: int):
    await asyncio.sleep(seconds)
    return what + "好了"


async def main():
    began = time.perf_counter()
    await wash("被子", 2)
    await wash("外套", 1)
    print(f"一件接一件，{time.perf_counter() - began:.0f} 秒")

    began = time.perf_counter()
    print(await asyncio.gather(wash("被子", 2), wash("外套", 1)))
    print(f"一起转，{time.perf_counter() - began:.0f} 秒")


asyncio.run(main())
```

打印出来：

```text
一件接一件，3 秒
['被子好了', '外套好了']
一起转，2 秒
```

写了 `async`，不等于就一起转了。上半段每件都等完再放下一件，还是三秒。`asyncio.gather` 把几张单子一起递进去，等最慢的那件，交回来的顺序和你递的一样。它就是 JavaScript 里的 `Promise.all`。

两件事互不相干才行。要先查到课，才知道去问哪位老师，那就老老实实一件一件来。

### 一个人试，永远试不出来

| 看到的 | 多半是 |
|---|---|
| 自己试都好，人一多，什么都不会回了 | `async def` 里有东西站着等。`time.sleep`、`requests`、不带 `await` 的数据库包，都算。 |
| 等的那句明明在另一个普通的小函数里 | 一样挡门。FastAPI 只替接口，和后面要讲的“依赖”安排伙计；你自己在 `async def` 里叫的函数，就在店员手上跑。 |
| 一条接口里，两种包都要用 | 写 `async def`，把站着等的那个交出去：`await run_in_threadpool(函数, 参数)`，从 `fastapi.concurrency` 拿。 |

第一种最会骗人。它不报错，状态码全是 200，你一个人在 `/docs` 里点，次次都正常。要两个人同时来，它才露馅。

前面把模型接到接口后面，写的是 `def`，就是因为那个包是站着等的那种。换成会响铃的，才轮到 `async def`；让回答一个字一个字地先出来，用的也是这种。

## 主题 · def 和 async def 怎么选

### 开始前问

1. 在 JavaScript 里用过 `await` 吗？`Promise.all` 呢？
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

用 VS Code 打开这个文件夹，新建两个文件，不动 `main.py`。`waiting.py`，里面有个毛病，是故意的：

```python
import time

from fastapi import FastAPI

app = FastAPI(title="报名：查位子")


def ask_school(course_id: int):
    """假装去问学校的旧系统，每次要等 2 秒。"""
    time.sleep(2)
    return {"course_id": course_id, "left": 3}


@app.get("/health")
async def health():
    return {"ok": True}


@app.get("/seats/{course_id}")
async def seats(course_id: int):
    return ask_school(course_id)
```

`race.py` 是量时间的尺子，不用看懂，也不用改：

```python
"""隔 0.1 秒敲一个地址，看每个各等了多久。"""
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import httpx


def knock(path):
    began = time.perf_counter()
    answer = httpx.get("http://127.0.0.1:8000/" + path, timeout=60, trust_env=False)
    return f"{path}  {answer.status_code}  等了 {time.perf_counter() - began:.1f} 秒"


with ThreadPoolExecutor(20) as people:
    waiting = []
    for path in sys.argv[1:]:
        waiting.append(people.submit(knock, path))
        time.sleep(0.1)
    for one in waiting:
        print(one.result())
```

别的服务还开着，先按 Ctrl + C 停掉。再运行 `uv run fastapi dev waiting.py`，让它开着。另开一个终端，也进到这个文件夹，运行 `uv run python race.py health`，应该看到 `health  200  等了 0.0 秒`。

`race.py` 后面可以写好几个地址，它们前后只差 0.1 秒出发，好像几个人差不多同时来。地址前面不要加斜杠。

### 跳过小题

1. （第 1 步）`async def` 里写了 `time.sleep(2)`，这时候别人来问 `/health`，要等多久？
2. （第 3 步）叫一个 `async` 函数，忘了写 `await`，对方收到什么？
3. （第 5 步）要用的包前面没有 `await`，接口该写 `def` 还是 `async def`？

### 学完能做到

- 看一眼要用的包怎么写，就说得出接口该用 `def` 还是 `async def`，还有为什么。
- 用两个同时来的请求，查出谁挡了谁。
- 两件互不相干、都能 `await` 的事，让它们一起等。

### 不讲

线程和进程的细节、把伙计的数目调大、很重的计算搬到哪里去、把回答一点一点送出去（“流式返回”讲）。

### 依据

[FastAPI：async 和 await](https://fastapi.tiangolo.com/async/)、[FastAPI：赶时间看这里](https://fastapi.tiangolo.com/async/#in-a-hurry)、[Starlette：线程池](https://www.starlette.io/threadpool/)、[Python：协程与任务](https://docs.python.org/zh-cn/3/library/asyncio-task.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 量两次：`uv run python race.py seats/1 health`，再 `uv run python race.py seats/1 seats/2 seats/3` | 第一次 `health` 等了约 1.9 秒；第二次三个越等越久，约 2、4、6 秒；说得出 `health` 自己什么也没等，为什么也慢 |
| 2 | 只改一处，让 `/seats` 不挡别人，把刚才两次再量一遍 | `health` 是 0.0 秒；三个都是 2 秒左右；`ask_school` 一个字没动 |
| 3 | 学校换了新系统，它的函数能 `await`。写 `ask_new_school` 和 `/new-seats/{course_id}`，量一次；再故意删掉 `await`，看完改回来 | 改对的时候三个都是 2 秒左右，`health` 是 0.0 秒；删掉以后是 500，在终端里指得出 `coroutine` 那一行 |
| 4 | 写一条 `/pair`，一次问新系统两门课，英语和编程。先一门一门问，量一次；再一起问，再量一次 | 先是 4 秒左右，后是 2 秒左右；两次回来的顺序都是英语在前 |
| 5 | 写一条 `/both`，先问旧系统，再问新系统，各拿一个 `left`。用最直接的写法，和 `health` 一起量：`uv run python race.py both health`；再改到不挡别人 | 改之前 `both` 是 4 秒左右，`health` 也被挡了将近 2 秒；改之后 `both` 还是 4 秒，`health` 是 0.0 秒；说得出这里为什么不能只写 `def` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他猜，`/health` 只有一行，要多久。猜完再量。
- 必讲：接待大家的只有一个，叫事件循环。`async def` 的函数由它亲自跑；`time.sleep` 是站着不动的等，它走不开，后面的全排着。
- 提示：① 找到那个 2 秒是哪一句等的。 ② 那一句在 `ask_school` 里，是谁叫它的？ ③ `health` 比 `seats` 晚 0.1 秒出发，所以量到的是 1.9 左右。
- 数字差零点几秒都正常，看的是“马上”还是“两秒”。
- 过关前问：你一个人在 `/docs` 里点，会发现这个毛病吗？
- 参考答案：不会。一个人的时候，两种写法都是等 2 秒，状态码也都是 200。

**第 2 步**
- 先讲：只要求改 `seats` 那一处，不给写法。
- 必讲：接口写成普通的 `def`，FastAPI 会放到旁边的线程里去跑，事件循环不用陪着等。
- 提示：① 看看 `seats` 前面那个词。 ② 去掉 `async`。 ③ 存盘，等终端重开完，再量。
- 过关前问：现在有一百个人同时来问 `/seats`，都是 2 秒吗？
- 参考答案：不是。线程默认是 40 个，后来的要等前面的空出来，所以有的是 4 秒，有的是 6 秒。

**第 3 步**
- 先讲：真的新系统会是一个包，说明书上写着 `await`。这里用 `asyncio.sleep` 假装，它等的时候会让开。
- 没写过的，先给他看另一个例子：

  ```python
  async def read_board():
      await asyncio.sleep(1)
      return "今天不上课"


  @app.get("/board")
  async def board():
      return await read_board()
  ```

- 必讲：`await` 只能写在 `async def` 里。Python 里叫一声 `async` 函数，它还没有开始跑，`await` 了才跑，这和 JavaScript 不一样。
- 提示：① 开头加 `import asyncio`。 ② `ask_new_school` 照着 `ask_school` 写，换掉等的那一句。 ③ 量的时候：`uv run python race.py new-seats/1 new-seats/2 new-seats/3 health`。
- 删掉 `return` 后面的 `await`，终端最后那行是 `ValueError`，里面写着 `'coroutine' object is not iterable`；有时还多一句 `was never awaited`，没有也正常。
- 过关前问：把 `ask_school` 里的 `time.sleep(2)` 前面加个 `await`，再把函数改成 `async def`，不就行了吗？
- 参考答案：不行。`time.sleep` 不是能 `await` 的东西，它先站满 2 秒，再报错。要换成本来就能 `await` 的那种。

**第 4 步**
- 先讲：先请他写最直接的，两个 `await`，一行一个，量出 4 秒。
- 必讲：`await` 是“等到有结果再往下走”。要一起等，用 `asyncio.gather(…)`，它和 `Promise.all` 一样，结果照递进去的顺序排。
- 提示：① 英语是 1，编程是 3。 ② `gather` 的括号里放两次函数调用，中间用逗号，里面不写 `await`。 ③ 整个 `gather(…)` 前面写一个 `await`。
- 过关前问：什么时候不能这么写？
- 参考答案：后一件要用前一件的结果。还有对方限制了次数的时候，一下子递几十件过去，会被挡回来。

**第 5 步**
- 只说要求，不给写法。先请他用最直接的写法，量完看见挡住了，再改。
- 必讲：`async def` 里自己叫普通函数，FastAPI 不会替你换到线程里，它就在事件循环上跑。要亲手交出去：`await run_in_threadpool(ask_school, 1)`，从 `fastapi.concurrency` 拿。
- 次序要照说的来。先问新系统的话，挡人的是后 2 秒，`race.py` 那时早就敲完了，量不出毛病，毛病还在。
- 提示：① 旧的直接叫，新的前面写 `await`。 ② 挡住别人的是哪一句？ ③ `run_in_threadpool` 收的是函数名和参数，`ask_school` 后面不加括号。
- 过关前问：整条写成 `def`，再在里面问新系统，为什么不行？
- 参考答案：新系统的函数要 `await`，`await` 只能写在 `async def` 里。

### 跳过小题的答案（只给 AI 看）

1. 约 2 秒，等前面那个睡完。
2. 500。交出去的是没跑过的 `coroutine`，变不成 JSON。
3. `def`。说不准的时候也用 `def`。

### 常见错误（只给 AI 看）

- 觉得 `async def` 比较新、比较快，全都改成它。没有 `await` 的慢事放进去，反而挡住所有人。
- 把 `/health` 的数字当成网络慢。先只敲一个 `health`，是 0.0，就不是网络。
- 存了盘马上就量，服务器还没重开好，`race.py` 报连不上。等终端安静下来再量。
- 在 `gather` 里写了 `await`：`gather(await a(), await b())`。那样先一个一个等完了，还会报错。
- 端口不是 8000 的，`race.py` 里那个地址也要跟着改。

### 讲清楚

1. 同事把所有接口都改成了 `async def`，说这样快。你先去查什么？
2. 英文试一句：When do you use def instead of async def in FastAPI?

答案要点（只给 AI 看）：

1. 看里面叫的东西有没有 `await`。有联网、读文件、查数据库而没有 `await` 的，会挡住所有人。再让两个请求同时来，量一次。
2. If the library I call can't be awaited, I use def, and FastAPI runs it in a thread so it doesn't block the event loop. I use async def when I can await the slow part.

### 下一个主题

流式返回：回答还在写，就先送出去。
