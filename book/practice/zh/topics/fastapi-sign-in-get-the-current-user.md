---
name: 登录：拿到当前用户
line: 门口查一次证件，后面都只看手环。
need: 写过带 Depends 的接口，知道密码要存成哈希
time: 约 50 分钟
out: 一套能登录、改不动、会过期的凭证，和一条只有老师能看的接口
where: fastapi-signup
checked: 2026-12-30
---
## 讲解

音乐节的门口排着长队，查票，查证件，翻包。查完了，在你手腕上扣一条手环。

进了场，去草地，去买水，没有人再翻你的包。看一眼手环就过了。要是每买一瓶水都从查证件开始，音乐会散场了你还渴着。

网站的登录就是门口。后面的每一次点击，都是在场里走。

### 不能你说是谁就是谁

服务器不记得你。上一个请求刚走，下一个来了，在它眼里又是一位生人。所以每次来都得带点什么，说明自己是谁。

带一个名字行不行？`/me?name=小满`，写起来最快。可是谁都会打这两个字。

手环就不一样。它是门口发的，别人看得出真假。网站里的手环叫 token，常见的一种格式叫 JWT。

```python
import os
from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
import pwdlib
from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm

app = FastAPI()
KEY = os.environ["SECRET_KEY"]
checker = pwdlib.PasswordHash.recommended()
guests = {"xiaoman": {"name": "小满", "password_hash": checker.hash("rain-on-tent"), "crew": False}}


@app.post("/gate")
def gate(form: Annotated[OAuth2PasswordRequestForm, Depends()]):
    guest = guests.get(form.username)
    if guest is None or not checker.verify(form.password, guest["password_hash"]):
        raise HTTPException(status_code=401, detail="名字或密码不对")
    band = {"sub": form.username, "exp": datetime.now(UTC) + timedelta(hours=8)}
    return {"access_token": jwt.encode(band, KEY, algorithm="HS256"), "token_type": "bearer"}


def look_at_band(token: Annotated[str, Depends(OAuth2PasswordBearer(tokenUrl="gate"))]):
    try:
        band = jwt.decode(token, KEY, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="请回门口换一条手环")
    return guests[band["sub"]]


Guest = Annotated[dict, Depends(look_at_band)]


@app.get("/lawn")
def lawn(guest: Guest):
    return f"{guest['name']}，草地在左边"


@app.get("/backstage")
def backstage(guest: Guest):
    if not guest["crew"]:
        raise HTTPException(status_code=403, detail="后台只让工作人员进")
    return "请进"
```

存成 `festival.py`，跑之前要在环境变量里放一个 `SECRET_KEY`，下面会说它是什么。

### 门口：只查一次密码

`/gate` 收下名字和密码，对上了就发手环。

`OAuth2PasswordRequestForm` 是一张现成的单子，里面有 `username` 和 `password` 两格。它收的是表单，不是 JSON，这是一份老标准定下来的。照着它写，`/docs` 右上角会多出一个 Authorize 按钮，登录一次，后面的试验都自动带上手环。

密码存的是哈希，对的时候用 `checker.verify`。同一个密码算两次，两次的样子都不同，拿 `==` 比，永远比不上。它还故意算得慢，慢到猜密码的人没有耐心。

不对的时候，只说“名字或密码不对”。说“没有这个人”，等于帮别人一个一个试出来，谁在你这里有账号。

### 手环上的字，谁都看得见

一条 JWT 长这样，两个点，分成三段：

```text
eyJhbGciOi….eyJzdWIiOi….n1SU6eRdH2…
```

看着像密文，其实前两段只是换了一种写法，几行代码就能读回来：是谁（`sub`），到几点（`exp`）。所以手环上别写手机号，更别写密码。

改不动它，靠的是第三段。那是拿 `SECRET_KEY` 和前两段一起算出来的，叫签名。有人把名字改成了别人，签名就对不上了，而他没有那把钥匙，算不出新的。

验的时候，`algorithms=["HS256"]` 要由你写死。手环上也写着自己用的是哪种算法，可是请一条手环来说明该怎么验它，就好比请考生自己出卷子。

所以钥匙要用随机的长串，放在代码外面。钥匙漏了，外面的人就能自己印手环，想当谁当谁。

### 场里：看一眼手环

`look_at_band` 是一个依赖。哪条接口要登录，参数里写上 `guest: Guest`，看手环的事就跟着来了，屋里直接拿到这位客人。

没带、改过、过了时间，都是 401：我不知道你是谁，请回门口。

还有一种 403：我知道你是谁，可是这里你不能进。小满的手环是真的，他也确实不是工作人员。

这两个数字弄混了，前端会很为难。401 该带人去登录，403 再登录一百次也没用。

### 剪不掉的手环

这种手环有个好处：场里的人不用打电话问门口，看签名就行。服务器重启了，也照样认得。

代价也在这儿。手环发出去，就收不回来。用户点了“退出”，浏览器把它扔了，可要是有人早抄走一份，那一份到时间之前都还能用。

所以 `exp` 要写得短，半小时，一小时。想做到说停就停，就得在服务器上记一本账，每次都去翻，那是另一种做法，叫会话（session）。

权限也别印在手环上。小满下午被开除了，手环上还写着“工作人员”，那可热闹了。手环只说他是谁，能干什么，当场去查。

顺带一提，真的产品常常把门口整个包给别人，用现成的登录服务。看手环这一半，还是你自己的。

散场以后，手环常常有人舍不得剪，戴到下个礼拜。没有关系，门口早就不认了。

## 主题 · 登录：拿到当前用户

### 开始前问

1. 你写过的接口里，有没有哪条是“谁都能看，其实不该谁都能看”的？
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

用 VS Code 打开这个文件夹，再装两个：

```bash
uv add pyjwt "pwdlib[argon2]"
```

另开一个文件，`main.py` 不动。把这段存成 `signin.py`：

```python
from fastapi import FastAPI, HTTPException
from pwdlib import PasswordHash

app = FastAPI(title="课程报名：登录")

hasher = PasswordHash.recommended()

# 练习用的假账号。真的项目里，密码不会出现在代码里，存的只有哈希。
accounts = [
    {"id": 1, "email": "lin@example.com", "password_hash": hasher.hash("three-red-umbrellas"), "teacher": False},
    {"id": 2, "email": "he@example.com", "password_hash": hasher.hash("tea-before-class"), "teacher": True},
]
signups = [
    {"id": 1, "account_id": 1, "course": "英语"},
    {"id": 2, "account_id": 2, "course": "编程"},
]


@app.get("/me")
def me(email: str):
    for account in accounts:
        if account["email"] == email:
            return {"id": account["id"], "email": account["email"], "teacher": account["teacher"]}
    raise HTTPException(status_code=404, detail="没有这个账号")


@app.get("/signups")
def list_signups():
    return signups
```

运行 `uv run fastapi dev signin.py`，在 `http://127.0.0.1:8000/docs` 里试。

第 3 步要用这个，先存成 `peek.py`：

```python
import base64
import json

token = input("把练习用的 token 贴进来：").strip()
head, claims, signature = token.split(".")
claims = json.loads(base64.urlsafe_b64decode(claims + "=" * (-len(claims) % 4)))
print("里面写着：", claims)
claims["sub"] = "2"
forged = base64.urlsafe_b64encode(json.dumps(claims).encode()).decode().rstrip("=")
print("改成 2 号：", f"{head}.{forged}.{signature}")
```

### 跳过小题

1. （第 1 步）邮箱不存在和密码打错，为什么要回一样的话？
2. （第 3 步）别人拿到一条 JWT，不知道密钥，读得出里面写了什么吗？改得了吗？
3. （第 4 步）没登录是几？登录了但是不让看是几？

### 学完能做到

- 用密码换 token，密钥不写进代码。
- 写一个“现在是谁”的依赖，哪条接口要就挂在哪条上。
- 分得清 401 和 403，说得出 JWT 管不了什么。

### 不讲

注册和找回密码、用 Google 之类的账号登录、token 在浏览器里存哪儿、refresh token、一直连着的会话。

### 依据

[FastAPI：JWT 登录](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/)、[PyJWT：用法](https://pyjwt.readthedocs.io/en/stable/usage.html)、[JWT 的标准](https://datatracker.ietf.org/doc/html/rfc7519)、[OWASP：登录](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)、[uv：从文件里读环境变量](https://docs.astral.sh/uv/concepts/configuration-files/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把密钥放进 `.env`；写 `POST /token`，密码对了，发一条 30 分钟的 JWT | 对的拿到一条三段的 token；邮箱不存在和密码打错，都是 401，话一模一样 |
| 2 | 写 `current_account` 依赖，`/me` 改用它，不再问邮箱 | `/docs` 里有了 Authorize；登录后 `/me` 是自己，没登录是 401；重开服务器，不用再登录 |
| 3 | 用 `peek.py` 看一看自己的 token，拿改过的那条去问 `/me`；再把有效时间改成 0.1 分钟 | 不用密钥就读出了 `sub`；改过的是 401；过了 6 秒，好的那条也是 401 |
| 4 | `/me/signups` 只给自己的报名；`/signups` 只有老师能看 | 林同学看 `/signups` 是 403，看自己的只有英语一条；何老师两条都看得见；没登录是 401 |

### 每步怎么带（只给 AI 看）

只用代码里的两个假账号。真的密码、真的 token、`.env` 里的内容，都不要请他贴过来。

**第 1 步**
- 先讲：先请他打开 `/me?email=he@example.com`。他没有密码，却当上了老师。
- 先放密钥。顺序不要换：先让 Git 不看 `.env`，再往里放。请他在 `fastapi-signup` 里敲：

  ```bash
  printf '\n.env\n' >> .gitignore
  git check-ignore .env
  ```

- 打出 `.env`，就是挡住了。说 `not a git repository`，是这里还不是 Git 仓库，看到 `.gitignore` 里有单独一行 `.env` 就可以。什么都没打出来，就先停，照“常见错误”第一条弄好再往下。
- 挡住了，再放。先敲这两句。头一句数有几行写着它，后一句只数等号后面有东西的：

  ```bash
  grep -c '^SECRET_KEY=' .env
  grep -cE '^SECRET_KEY=.+' .env
  ```

  两个都是 1，就是已经有一把，用那一把。头一个是 1、后一个是 0，那一行是空的，先删掉。头一个是 0，或者说没有这个文件，才跑下面这句。这把密钥只有他的电脑知道，不要念出来：

  ```bash
  (KEY="$(openssl rand -hex 32)" && printf '\nSECRET_KEY=%s\n' "$KEY" >> .env)
  ```

  密钥没做出来，它什么也不写。再敲一次上面那两句 `grep`，两个都是 1 才算放好了。

- 从现在起，用 `uv run --env-file .env fastapi dev signin.py` 开。代码里写 `SECRET_KEY = os.environ["SECRET_KEY"]`，没有就当场停下，比用一把空密钥开门强。
- 必讲：参数写成 `form: Annotated[OAuth2PasswordRequestForm, Depends()]`，邮箱在 `form.username` 里，标准只有这个名字。
- 提示：① 对密码用 `hasher.verify(打来的, 存着的)`。 ② `jwt.encode({"sub": …, "exp": …}, SECRET_KEY, algorithm="HS256")`。`exp` 是 `datetime.now(UTC) + timedelta(minutes=MINUTES)`。 ③ `sub` 要是文字，写成 `str(account["id"])`。交回去的两格是 `access_token` 和 `token_type`，后一格写 `"bearer"`。
- 做完再补一处：邮箱不存在的时候，也对着一个假的哈希算一次，不然答得特别快，一掐表就知道没有这个人。
- 过关前问：为什么不能把密码直接放进 token？
- 参考答案：谁拿到都读得出来。它只是签了名，没有加密。

**第 2 步**
- 只说要求。没写过依赖的，先给他看讲解里的 `look_at_band`，换个名字自己写。
- 必讲：`OAuth2PasswordBearer(tokenUrl="token")` 做两件小事：从请求头 `Authorization: Bearer …` 里取出 token；告诉 `/docs` 去哪儿登录。它不管 token 是真是假，那是 `jwt.decode` 的事。
- 提示：① `jwt.decode(token, SECRET_KEY, algorithms=["HS256"])`，`algorithms` 一定要写死，不能听 token 自己说的。 ② 接住 `jwt.InvalidTokenError`，过期的也归它管。 ③ 拿 `sub` 回 `accounts` 里找人，找不到也是 401。
- 401 带上 `headers={"WWW-Authenticate": "Bearer"}`，标准要求的。
- `accounts` 里有 `password_hash`，`/me` 要写响应模型，不能整条交出去。
- `/docs` 刷新以后要重新点 Authorize，那是页面自己忘了。要看“重开也认得”，就点完 Authorize 不刷新，存一次盘，再试 `/me`。
- 过关前问：服务器重开了，什么也没存，它怎么还认得你？
- 参考答案：是谁、到几点，都写在 token 里，它拿密钥验一下签名就行。换一把密钥，所有人就都得重新登录。

**第 3 步**
- 先讲：先请他猜，`peek.py` 里没有密钥，读不读得出来。
- token 在 `/docs` 里 `/token` 的回答中，复制引号里的那段。只用练习的。
- 试改过的那条：

  ```bash
  curl -i -H "Authorization: Bearer 改过的那条" http://127.0.0.1:8000/me
  ```

- 必讲：读得出，改不了。签名是前两段加上密钥算的，动一个字就对不上。
- 时间改成 `MINUTES = 0.1`，登录，马上问一次，等 7 秒再问一次。试完改回 30。
- 过关前问：用户点了“退出”，前端把 token 扔了。先前被人抄走的那份还能用吗？
- 参考答案：能，到 `exp` 为止。所以时间要短；要做到马上作废，服务器得自己记一份名单。

**第 4 步**
- 只说要求，不给写法。
- 提示：① `/me/signups` 用 `me["id"]` 去挑，不要让对方交编号。 ② 写一个 `teacher_only` 依赖，它自己也要当前账号，不是老师就抛 403。 ③ 只查不拿东西的，挂在装饰器的 `dependencies` 上。
- 必讲：是不是老师，每次从 `accounts` 里看，不写进 token。写进去的，改了也要等到过期才算。
- 过关前问：有人把地址写成 `/accounts/2/signups`，编号自己填。只查“登录了没有”够不够？
- 参考答案：不够。登录了的人也能把 2 改成 3，去看别人的。还得查这个编号是不是他自己。这是接口里最常见的漏洞之一。

### 跳过小题的答案（只给 AI 看）

1. 说得太清楚，别人就能试出来谁有账号。
2. 读得出，改不了。
3. 401；403。

### 常见错误（只给 AI 看）

- 敲 `git check-ignore .env` 什么都没打出来：先别往 `.env` 里放东西。敲 `git ls-files .env`，什么也没有，是 `.gitignore` 里那一行写错了，或者写在了别的文件夹里，改好再查。打出了名字，是它早就提交过，光写 `.gitignore` 挡不住：里面有过真的密钥，先去作废、换新；再敲 `git rm --cached .env`，提交一次，文件还在，只是不再跟踪，然后重新查。
- 一启动就是 `KeyError: 'SECRET_KEY'`：没带 `--env-file .env`，或者不在这个文件夹里。
- 登录回 422，说少了 `username`：交的是 JSON。这一条收的是表单。
- 每条 token 都不认，报错里是 `Subject must be a string`：`sub` 放了数字。
- 拿 `==` 比两个哈希。要用 `verify`。
- 把 `exp` 写成当地时间，差了几个小时。用 `datetime.now(UTC)`。
- 只在页面上把按钮藏起来。接口还开着，谁都能直接来问。

### 讲清楚

1. 同事说：“JWT 是加密的，放点手机号没关系。”你怎么回？
2. 英文试一句：What's the difference between 401 and 403?

答案要点（只给 AI 看）：

1. 常用的这种只签了名，没有加密。谁拿到都读得出来，只是改不了。里面放一个编号和到期时间就够，别的拿编号去查。
2. 401 means I don't know who you are, so sign in. 403 means I know who you are, but you're not allowed to do this. Signing in again won't fix a 403.

### 下一个主题

CORS 和中间件：前端搬到另一个地址，浏览器不肯把结果给它了。
