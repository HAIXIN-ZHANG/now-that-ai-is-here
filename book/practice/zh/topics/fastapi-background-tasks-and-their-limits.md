---
name: 后台任务和它的限制
line: “收下了”和“寄到了”，是两句话。
need: 写过 POST 接口，用过 Depends
time: 约 45 分钟
out: 一个马上回话、断了电也不忘寄信的报名接口
where: fastapi-signup
checked: 2026-12-30
---
## 讲解

去寄快递，柜台的人扫一下，撕张单子给你：“好了。”

你就走了。你不会站在那儿，等它上车，过桥，送到人家手里，再回去上班。

“好了”说的是收下了。寄到没有，是后来的事。接口也可以这样回话。

### 先回话，再干活

有人报了名，要发一封确认信。发信慢，五秒。照着从上往下写，对方就得看着一个转圈的按钮，等五秒，才知道自己报上了。其实名早就记好了。

```python
import time

from fastapi import BackgroundTasks, FastAPI

app = FastAPI()


def send_parcel(name: str):
    time.sleep(4)
    print("寄出去了：", name)


@app.post("/parcels", status_code=202)
def take_parcel(name: str, after: BackgroundTasks):
    after.add_task(send_parcel, name)
    return f"{name}，收下了"
```

参数里写上 `after: BackgroundTasks`，FastAPI 就递给你一张单子。`add_task` 是往单子上添一件：做什么，用什么做。后面不加括号，和 `Depends` 一样，给的是名字。

`return` 以后，回答先寄出去，单子上的才一件一件开始做。四秒的活，对方只等了几毫秒。

这里回的是 202，意思是：收下了，还没办完。名字已经记好、只剩一封信没发的，回 201 也对，它说的是名字。话别说过头就行。

### 没有人在柜台了

好处和麻烦是同一件事：人已经走了。

信没寄成，怎么告诉他？告诉不了。201 早就到了他手里，状态码改不回来。错误只出现在你自己的终端里，红红的一长串，对着没有人的屋子。

而且单子上排在后面的，也不做了。第一件抛了错，第二件连开始都没有。

所以放进后台的，自己要把错误接住，记到一个你会去看的地方。前台的错有人投诉。后台的错，要等到有人问“我怎么没收到信”，那时候已经过去两个星期了。

### 单子只在口袋里

更要紧的是，这张单子哪儿也没存。它就在程序的口袋里，程序没了，单子也没了。

平常停掉它，按一次 Ctrl + C，或者存盘让它重开，它会把手上这件做完再走，挺讲信用。可是断电的时候、内存用完被赶走的时候、发新版本等得太久被硬关掉的时候，没有人跟它商量。

丢掉的那封信，不报错，也不留名字。

丢了没关系的，就这样用，很好。丢了有关系的，得先记下来：报名的时候，在本子上写一行“等着寄”；寄到了，划掉；每次开门，先翻翻本子，有没有没划掉的。

### 有时候会寄两封

本子也不是万能的。信寄出去了，正要去划，断电了。再开门一看，还没划，那就再寄一封。

要么可能丢，要么可能重。想两头都不沾，光靠本子做不到，要收信的那头肯帮忙：同一个编号的，只认一次。发确认信，重一封没什么。扣钱，就得想清楚了。

### 后台也是这间屋子

还有个误会：放进后台，就不占地方了。

它还是在同一个程序里跑。普通的 `def`，会去占一条线程；写成 `async def`，里面又用了 `time.sleep` 这种会停住的，所有人跟着一起停，和写在前台没有两样。要算半小时的报表，放在这里，接口也会跟着变慢。

| 什么活 | 放哪儿 |
|---|---|
| 几秒钟，丢了也没关系：记一笔谁看过 | `BackgroundTasks` |
| 几秒钟，不能丢：确认信 | 先记在数据库里，再放后台做；开门时补上 |
| 几分钟，或者很多，或者要重试好几回 | 单独的队列，另开一个程序去做 |
| 到点才做：每天早上发课表 | 定时任务 |

从上往下，一档比一档麻烦。够用就停在那一档。

下次寄快递，柜台说“好了”，你大概会多看一眼那张单子。上面有个号码，那是给以后用的。

## 主题 · 后台任务和它的限制

### 开始前问

1. 你用过的网站里，有没有点了以后要等很久、其实可以先让你走的？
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

用 VS Code 打开这个文件夹。`main.py` 不动，把这段存成 `notify.py`。信是假的，寄到就是在 `sent.txt` 里添一行；最后那条是用来装作断电的：

```python
import os
import time

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="课程报名")

signups = []


class SignupIn(BaseModel):
    name: str
    course: str


def send_letter(name, course):
    print("开始寄给", name)
    time.sleep(5)
    if name == "写坏了":
        raise ValueError("这个地址寄不到")
    with open("sent.txt", "a", encoding="utf-8") as sent:
        sent.write(f"{name}，{course}报上了\n")
    print("寄到了", name)


def tell_teacher(course):
    print("告诉老师：", course, "多了一个人")


@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn):
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
    send_letter(signup.name, signup.course)
    tell_teacher(signup.course)
    return saved


@app.post("/power-cut")
def power_cut():
    os._exit(1)
```

第 3 步要一个本子，先存成 `outbox.py`。它用的是 Python 自带的 SQLite，不用装，也不用看懂，会用下面三个就行：`put` 记一封等着寄的，回一个编号；`mark` 改它的状态；`waiting` 看还有哪些没寄：

```python
import sqlite3
from contextlib import closing


def ask(sql, *values):
    with closing(sqlite3.connect("outbox.db")) as db, db:
        db.execute("CREATE TABLE IF NOT EXISTS letters (id INTEGER PRIMARY KEY, name TEXT, course TEXT, state TEXT)")
        return db.execute(sql, values).fetchall()


def put(name, course):
    return ask("INSERT INTO letters (name, course, state) VALUES (?, ?, '等着寄') RETURNING id", name, course)[0][0]


def mark(letter_id, state):
    ask("UPDATE letters SET state = ? WHERE id = ?", state, letter_id)


def everything():
    return ask("SELECT id, name, course, state FROM letters ORDER BY id")


def waiting():
    return [letter for letter in everything() if letter[3] == "等着寄"]
```

运行 `uv run fastapi dev notify.py`。再开一个终端报名，最后一行是用了几秒：

```bash
curl -m 20 -w '\n%{http_code} %{time_total}\n' \
  -H 'Content-Type: application/json' \
  -d '{"name":"xiao lin","course":"coding"}' \
  http://127.0.0.1:8000/signups
```

要用中文名字的，在 `/docs` 里试。

### 跳过小题

1. （第 1 步）放进 `BackgroundTasks` 的，是在回话之前做还是之后做？
2. （第 2 步）后台里寄信抛了错，对方收到的是几？排在后面的那件还做吗？
3. （第 3 步）信寄到一半断电了，再开机，它会接着寄吗？

### 学完能做到

- 把慢的事放到回话以后。
- 后台出了错，自己接住，留得下记录。
- 说得出什么时候 `BackgroundTasks` 够用，什么时候要换队列。

### 不讲

真的发邮件、Celery 这类队列怎么搭（自己写一个小队列，在“慢的事放后台”那个主题）、定时任务、把进度推给网页。

### 依据

[FastAPI：后台任务](https://fastapi.tiangolo.com/tutorial/background-tasks/)、[Starlette：后台任务](https://starlette.dev/background/)、[MDN：202](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Status/202)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 量一次报名要几秒；再把寄信和告诉老师都放进后台 | 改之前 5 秒多，改之后不到半秒；终端里先“寄到了”，再“告诉老师” |
| 2 | 给名字叫 `写坏了` 的报名，看两边各发生了什么；再让寄信的错误不连累后面 | 改之前：201，终端里 `ValueError`，没有“告诉老师”。改之后：老师收到了，错误照样看得见 |
| 3 | 报名以后 5 秒之内去点 `/power-cut`，再开起来，看信在哪儿；然后用 `outbox.py` 把它补上 | 改之前：`sent.txt` 里没有，哪儿也查不到。改之后：重新开起来，信自己寄到了，`GET /letters` 里看得到每封的状态 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他说，对方真正在等的是哪一句，信还是“报上了”。
- 必讲：参数写 `after: BackgroundTasks`，从 `fastapi` 拿，FastAPI 自己会递进来，不会出现在 `/docs` 要填的里面。
- 提示：① `after.add_task(send_letter, signup.name, signup.course)`。 ② 写成 `add_task(send_letter(…))`，是当场就把信寄了，还是等 5 秒。 ③ 两件事加两次，按加的次序做。
- 过关前问：名字存进 `signups` 那句，能不能也放到后台？
- 参考答案：不能。201 说的就是“报上了”，说之前得先真的记下。放到后台，回了话再存不进去，就成了骗人。

**第 2 步**
- 先请他猜对方收到几，再试。
- 必讲：回答已经寄出去了，后台的错改不了它。后面的任务也跟着不做。
- 提示：① 另写一个 `deliver`，里面用 `try` 包住 `send_letter`。 ② `except Exception` 里用 `traceback.print_exc()` 打出来，不要空着。 ③ `add_task` 改成加 `deliver`。
- 过关前问：把 `tell_teacher` 挪到前面先做，是不是就不用 `try` 了？
- 参考答案：只是换了个人倒霉。哪天告诉老师那件抛了错，信就不寄了。每件各管各的错，才不用排先后。

**第 3 步**
- 先请他按一次 Ctrl + C 试试：刚报名就停，它会等信寄完才退。再试 `/power-cut`。
- `/power-cut` 在 `/docs` 里点，或者用 `curl -m 3 -X POST http://127.0.0.1:8000/power-cut`，没有回答是对的。用 `fastapi dev` 开的，这时候再去问它会一直等，不是坏了：回到那个终端按 Ctrl + C，再开一次。
- 必讲：次序是先记“等着寄”，再回话，寄完再改成“寄到了”。先回话再记，中间断电就丢了。
- 提示：① 接口里先 `letter_id = outbox.put(signup.name, signup.course)`，再把 `letter_id` 一起交给 `deliver`。 ② `deliver` 里，寄成了 `outbox.mark(letter_id, "寄到了")`，没寄成记“没寄成”。 ③ 开门时补寄：写一个 `catch_up`，挂在 `FastAPI(dependencies=[Depends(catch_up, scope="lifespan")])`。里面给每封信开一条线程，不然信没寄完，门一直不开。
- 再加一条 `GET /letters`，回 `outbox.everything()`。
- `signups` 还是放在列表里，重开会空，这一步不管它，接数据库的那个主题讲过。
- 过关前问：信刚寄出去，还没来得及改成“寄到了”，断电了。再开起来会怎样？
- 参考答案：会再寄一封。这种做法保证不丢，不保证不重。要是同时开着两个程序，两边都来补寄，更会重，那就该用真的队列了。

做完的样子，给卡住的人对一对，不要一开始就给：

```python
def catch_up():
    for letter_id, name, course, _ in outbox.waiting():
        Thread(target=deliver, args=(letter_id, name, course)).start()


def deliver(letter_id, name, course):
    try:
        send_letter(name, course)
        outbox.mark(letter_id, "寄到了")
    except Exception:
        traceback.print_exc()
        outbox.mark(letter_id, "没寄成")


@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn, after: BackgroundTasks):
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
    letter_id = outbox.put(signup.name, signup.course)
    after.add_task(deliver, letter_id, signup.name, signup.course)
    after.add_task(tell_teacher, signup.course)
    return saved
```

### 跳过小题的答案（只给 AI 看）

1. 之后。
2. 照样是 201；不做了。
3. 不会。单子只在内存里，程序没了就没了，除非先记在别处。

### 常见错误（只给 AI 看）

- 还是要等 5 秒：多写了括号，任务当场就跑了。
- 后台里用了 `async def`，里面是 `time.sleep`：别的请求全停住。改成 `def`。
- 把请求里借来的数据库连接带进后台用。后台自己开一个。
- `except` 里什么也不写，错误从此没人知道。
- 用 `asyncio.create_task` 随手扔出去。没有人等它，也没有人看它出没出错。
- `outbox.db` 和 `sent.txt` 不要提交进 Git。

### 讲清楚

1. 主管说：“报表要跑十分钟，放 `BackgroundTasks` 里就行了吧？”你怎么回？
2. 英文试一句：What happens to a background task if the server crashes?

答案要点（只给 AI 看）：

1. 不合适。发新版本或者重启，跑到一半就没了，没有人知道；它还和接口抢同一台机器。放进队列，另开一个程序做，页面上给一个编号，让人回来查。
2. It's lost. The task only lives in the server's memory, so nothing retries it. If it matters, I save it to the database before I answer, and pick up unfinished ones when the server starts. That can send something twice, so the receiver should ignore duplicates.

### 下一个主题

这一组到这里就写完了。想接着练的，去“AWS”那一组，把这个接口放到网上；或者回头挑一个跳过的。
