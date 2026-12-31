---
name: 响应模型：别把密码返回去
line: 页面上没写出来的，浏览器里都看得见。
need: 用 Pydantic 写过请求体的模型
time: 约 35 分钟
out: 两条只说该说的话的接口
where: fastapi-signup
checked: 2026-12-29
---
## 讲解

你跟同事要一个客户的电话。同事手快，把整张资料转了过来：电话、住址、生日，最下面还有一行备注：难缠，爱拖款，别先发货。

客户也在群里。

同事什么也没做错，那张资料本来就长这样，他只是忘了挑一挑再递。接口泄露东西，多半也是这么来的：没有黑客，没有深夜，就是把存着的那一条，整个 `return` 了出去。

### 没画出来，不等于没寄

一家宠物寄养店，大屏幕上要显示谁住几号房。程序员去问接口，拿到一份名单，只挑了名字和房号画上去。看着挺好。

可你按 F12，打开 Network，点开那一条，主人的电话、寄养间的门锁密码、“会开门”，全躺在里面。页面是最后一站，东西早就寄到人家电脑上了。想不让人看见，得在寄出去之前拿掉。

### 出门也要填单子

收东西的时候写过一张单子，寄东西再写一张，说清楚哪几格可以出门：

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

stays = [
    {"pet": "年糕", "room": 3, "owner_phone": "0400 000 000", "door_code": "4471", "note": "怕吸尘器"},
    {"pet": "阿福", "room": 5, "owner_phone": "0400 000 001", "door_code": "9026", "note": "会开门"},
]


class StayOut(BaseModel):
    pet: str
    room: int


@app.get("/stays", response_model=list[StayOut])
def list_stays():
    return stays
```

`response_model=list[StayOut]` 写在装饰器的括号里，意思是：不管函数交出来什么，寄出去的只有这几格。函数里 `return` 的还是整份，对方收到的是：

```text
[{"pet":"年糕","room":3},{"pet":"阿福","room":5}]
```

存着的那一份没有动，电话和门锁密码还在店里，只是没有出门。

`/docs` 上也跟着变了。原来那条接口的回答是一片含糊，现在写明了有两格，各是什么。前端照着它写，不用先问一次看看长什么样。

### 写能说的，别写不能说的

另一种想法是：寄之前把 `door_code` 删掉就行。今天行。下个月有人给每条记录加了一格“主人的银行卡后四位”，加的人不知道有这么一处要删，于是它就跟着出门了。

写“能说的”名单，新加的东西默认留在店里，想让它出去，得有人特意写一笔。写“不能说的”名单，正好反过来，忘一次，漏一次。

收的单子和寄的单子，也别图省事共用一张。注册的时候要收密码，要是收和寄用同一个模型，密码就原样转一圈，回到了屏幕上。常见的做法是分成两个，名字也看得出来：`AccountIn` 管进来，`AccountOut` 管出去。

### 写在箭头后面，还是括号里

教程里还有另一种写法，写成函数的返回类型：`def list_stays() -> list[StayOut]:`。FastAPI 一样会照着它挑。

怎么选，看函数里真的交出去的是什么。交的本来就是 `StayOut`，写在箭头后面最自然，编辑器还能帮你对一遍。交的是字典，或者是另一种单子，指望 FastAPI 来挑，就写 `response_model`，不然编辑器会说你讲的和做的对不上，它说得也没错。两个都写了，听 `response_model` 的。

### 少了一格，是谁的错

出门的单子上有 `room`，可函数交出来的那条里没有，会怎样？对方收到 500，终端里是 `ResponseValidationError`，后面写着缺了哪一格。

为什么不是 422？422 说的是“你交来的不对”。这次对方什么也没做错，是店里自己的东西和说好的不一样。它宁可倒下，也不寄一份缺胳膊少腿的出去，让前端在别处摔跤。真有可能没有的格子，就老实写成 `str | None = None`。

### 密码要多说两句

存的时候就不能存原文。常见的做法是存一串算出来的东西，叫哈希（hash）：从密码算得出它，从它很难倒回去。登录时把人家刚打的再算一次，比一比。要用专门为密码做的算法，算得故意慢，让人没法一秒试几亿个。

存的是哈希，也一样不能寄出去。有了它，别人就能回家关起门来慢慢猜，用不着敲你的门。

还有一个小口子。FastAPI 默认的 422，会把收到的东西放在 `input` 里寄回去。注册时漏填了邮箱，那一条里可能就带着刚打的密码。寄回的是他自己，可它也会路过日志、截图和报错的记录。带密码的接口，422 的样子最好自己定。

### 往后每写一条接口

先问自己一句：把这份回答打印出来，贴在店门口，行不行？

从数据库里拿东西，更要问。一条记录十几格，写代码的时候只想着其中两格，剩下的不会自己举手。

那位同事后来学乖了，转资料之前先截图，只截那一行电话。截图的上沿，还是露出了半行“难缠”。

## 主题 · 响应模型：别把密码返回去

### 开始前问

1. 在浏览器的开发者工具里看过一条请求收到了什么吗？有没有见过页面上没显示的东西？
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

这个主题写的是报名系统的另一块：账号。单独放一个文件，不动 `main.py`，后面讲“拆成多个文件”时再接到一起。用 VS Code 打开这个文件夹，新建 `accounts.py`：

```python
import hashlib
import secrets

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="课程报名：账号")


class AccountIn(BaseModel):
    email: str
    password: str


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    key = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return salt.hex() + ":" + key.hex()


accounts = []


@app.post("/accounts")
def create_account(account: AccountIn):
    saved = {
        "id": len(accounts) + 1,
        "email": account.email,
        "password_hash": hash_password(account.password),
        "staff_note": "第一次来，记得回访",
    }
    accounts.append(saved)
    return saved
```

`hash_password` 不用看懂，它把密码算成一串倒不回去的东西，练习够用。真的项目用专门的库，讲登录的那个主题再换。

`main.py` 那个要是还开着，先按 Ctrl + C 停掉。再运行 `uv run fastapi dev accounts.py`，让它开着，在 `http://127.0.0.1:8000/docs` 里试。邮箱和密码都用编的，存一次盘名单就回到空的：

```json
{ "email": "lin@example.com", "password": "only-for-practice" }
```

### 跳过小题

1. （第 1 步）页面上没显示的那几格，用户看得到吗？
2. （第 2 步）写了 `response_model`，函数还能不能 `return` 整条记录？
3. （第 4 步）回答里少了一格，状态码是 422 还是 500？为什么？

### 学完能做到

- 给接口写一张“能寄出去的单子”，别的都留在服务器上。
- 说得出为什么收和寄要分成两个模型，为什么写能说的，不写不能说的。
- 看到 `ResponseValidationError`，知道是自己这边不对。

### 不讲

登录和怎么验证密码（“登录：拿到当前用户”讲）、挑专门存密码的库、按不同的人给不同的内容。

### 依据

[FastAPI：响应模型](https://fastapi.tiangolo.com/tutorial/response-model/)、[FastAPI：多几个模型](https://fastapi.tiangolo.com/tutorial/extra-models/)、[OWASP：存密码](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)、[Python：hashlib.scrypt](https://docs.python.org/zh-cn/3/library/hashlib.html#hashlib.scrypt)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建一个账号，看收到的回答，把不该给对方的圈出来 | 四格里圈了 `password_hash` 和 `staff_note`，各说得出一句为什么 |
| 2 | 写一个 `AccountOut`，只有 `id` 和 `email`，用在这条接口上；再建一个账号 | 回答只剩两格；在函数里打印 `saved`，四格都还在；`/docs` 里这条的回答也写明了两格 |
| 3 | 自己加一条 `GET /accounts`，回所有账号。先不写响应模型看一眼，再写上 | 见过它又漏了一次；写上以后，每条只有两格 |
| 4 | 在 `saved` 里加一格 `"ip": "203.0.113.7"`，看回答变没变；再把 `saved` 里的 `"email"` 改名叫 `"mail"`，看会怎样，最后都改回来 | 加的那格没有出去；改名以后对方收到 500，终端里指得出 `ResponseValidationError` 和少了的那一格 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：函数交回什么，对方就收到什么，一格不少。
- 必讲：页面上不显示，东西也已经寄到对方的浏览器里了，在 Network 里看得见。
- 提示：① 数一数回答里有几格。 ② 哪一句是写给店员看的？ ③ 那一长串是从什么算出来的？
- 过关前问：存的不是密码原文，是哈希，寄出去也不行吗？
- 参考答案：不行。拿到它，就能在自己的电脑上一个一个地试，没有人拦，也没有人知道。

**第 2 步**
- 先讲：出去的东西也写成一个模型，放在 `@app.post(…)` 的括号里。
- 没见过的，先给另一个例子：`@app.get("/books", response_model=BookOut)`。
- 必讲：函数照样交回整条，FastAPI 照着单子挑，单子上没有的就不寄。存着的那份不受影响。
- 提示：① `AccountOut` 也继承 `BaseModel`，写在 `AccountIn` 下面。 ② `response_model=AccountOut` 写在地址后面，隔一个逗号。 ③ 它是装饰器的，不是函数的参数。
- 过关前问：为什么不直接在 `return` 之前把那两格删掉？
- 参考答案：以后加了新的一格，删的地方没人记得改，就漏了。写能说的，新加的默认不出去。

**第 3 步**
- 只说要求，不给写法。先请他不写响应模型跑一次。
- 必讲：每条接口各管各的，那边写过，这边不算。
- 提示：① 先建一两个账号，不然是空的。 ② 回的是一列，类型怎么写？ ③ `list[AccountOut]`。
- 过关前问：现在谁都能打开 `/accounts`，看到所有人的邮箱。响应模型解决这个问题了吗？
- 参考答案：没有。它管“给哪几格”，不管“给谁看”。谁能看，要等登录那个主题。没有登录之前，这条不能放到网上。

**第 4 步**
- 先讲：先猜，加一格会不会出去，少一格会怎样。
- 必讲：多了的，挑掉；少了的，是服务器说话不算数，所以是 500，不是 422。
- 提示：① 加完存盘，重新建一个账号。 ② 改名以后，对方那边只有一句 `Internal Server Error`，细节在终端。 ③ 找 `loc` 那一栏，写着 `response` 和名字。
- 过关前问：为什么不让它把剩下的寄出去算了？
- 参考答案：前端是照着说好的样子写的，少一格，会在别的地方莫名其妙地坏。早一点、在自己这边坏，容易找。

### 跳过小题的答案（只给 AI 看）

1. 看得到，在开发者工具的 Network 里。
2. 能，寄出去的只有单子上的那几格。
3. 500。对方交的没有错，是服务器自己的东西不合说好的样子。

### 常见错误（只给 AI 看）

- 把 `response_model` 写进了函数的括号里。那里写的是要收什么，挑哪几格出去，要写在装饰器的括号里。
- 收和寄共用 `AccountIn`，里面有 `password`，于是要么寄出去，要么说少了一格。
- 只交密码、漏了邮箱，默认的 422 会把收到的整包放在 `input` 里寄回来，密码也在里面。他试到了，就告诉他这种回答要自己定，写法在“校验规则和错误信息”。
- 第 4 步的报错，会把整条记录打印在终端里，`password_hash` 也在。对方看不到，可日志里就留下了。所以这种错要在自己电脑上先试出来，别等上线。
- 用自己真的邮箱和密码来试。请他换成编的。

### 讲清楚

1. 同事说“前端没用到那几个字段，不用管”，你怎么回他？
2. 英文试一句：Why have separate input and output models?

答案要点（只给 AI 看）：

1. 前端没用，也已经寄到每个人的浏览器里了，打开 Network 就看得见。该在服务器上挑好再寄。
2. The input includes things like the password, which must never go back. The output model lists exactly what may leave, so a new internal field doesn't leak by default.

### 下一个主题

状态码和 HTTPException。
