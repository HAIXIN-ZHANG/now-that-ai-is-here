---
name: 把模型接到自己的接口后面
line: 模型在想，网页在转圈，用户已经走了。
need: 写过收 POST 的 FastAPI 接口，会回 `HTTPException`
time: 约 55 分钟
out: 一个能问话的小网页，后面站着模型，密钥只在服务器上
where: fastapi-signup
paid: ai
checked: 2026-12-29
---
## 讲解

山脚的客栈，墙上贴着一张纸：路况请问前台。

前台自己不懂山。她有一个电话号码，打过去是山上的护林员，什么都知道，就是说话慢，还按分钟收钱。住客来问，她拨过去，听完，转告。号码写在抽屉里，谁也没见过。

有人问过她，怎么不把号码贴在墙上，大家自己打。她说，贴过一天，月底看了账单，就撕了。

把模型接到自己的接口后面，就是做这个前台。

### 前台不只是传话

网页不直接去问模型，它问你的接口；你的接口拿着密钥去问，再把话带回来。密钥写在服务器的 `.env` 里，浏览器从头到尾没见过。

光传话，三行就写完了。值钱的是另外几样：什么话不往上带，等多久算等够了，带不回来怎么说。

```python
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, StringConstraints

app = FastAPI()


def phone_the_mountain(text: str) -> str:
    """假装打电话。真的换进来的时候，只改这一个函数。"""
    if "雾" in text:
        raise TimeoutError
    if "雷" in text:
        raise ConnectionError
    return "北坡能走，带件厚的。"


class Asked(BaseModel):
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=80)]


@app.post("/trail")
def ask_about_trail(asked: Asked):
    try:
        answer = phone_the_mountain(asked.text)
    except TimeoutError:
        raise HTTPException(status_code=504, detail="山上一直没说完，请十分钟后再问。")
    except ConnectionError:
        raise HTTPException(status_code=503, detail="电话打不通，请先看墙上的地图。")
    return {"answer": answer}
```

`phone_the_mountain` 是假的，不联网，也不要钱。问“明早北坡能走吗”，收到 `{"answer":"北坡能走，带件厚的。"}`。问题里有“雾”，是 504；有“雷”，是 503；只写一个字，是 422，电话都没拨。

### 问题有多长，钱就有多少

模型读进去的字也收钱。一个输入框不限长度，就等于请人把一整本书贴进来，读书钱你出。

所以 `max_length` 在这里不是为了整齐，是为了账单。放在 Pydantic 模型上最省事，太长的在门口就退了，函数没跑，电话没打，一分钱没花。

出去的那头也要拦：告诉模型最多写多长。Claude 的包里这一项叫 `max_tokens`。它也别设得太小，有的模型回答之前先想一想，想的那部分也算在里面，全用来想了，一个字的回答都没剩下，钱照收。

### 等多久，得有人喊停

护林员有时候说着说着去赶羊了，听筒搁在桌上。前台要是一直举着，后面的人就一直排着。

官方的包默认肯等很久。2026 年 12 月 29 日查到，Claude 的 Python 包是等 10 分钟，没成再试两次。写个脚本半夜慢慢跑，这样挺好；有人在网页前面等，就太长了，他早关掉了。

真的换进来，大约是这个样子。这一段要密钥，要花钱，这里没有运行，只看形状：

```python
import anthropic

client = anthropic.Anthropic(timeout=15.0, max_retries=1)


def phone_the_mountain(text: str) -> str:
    try:
        message = client.messages.create(
            model="从官方模型页抄来的名字",
            max_tokens=800,
            messages=[{"role": "user", "content": text}],
        )
    except anthropic.APITimeoutError as error:
        raise TimeoutError from error
    except anthropic.APIError as error:
        raise ConnectionError from error
    return "".join(block.text for block in message.content if block.type == "text")
```

要是那头一直没动静，一次等 15 秒，再试一次又是 15 秒，中间还歇一下，加起来大约半分钟出头。两个数要一起看。

这是估出来的，不是保证。15 秒管的是“多久没有新动静”，不是“一共多久”。护林员每隔十四秒嗯一声，前台就一直举着听筒。真要说死“三十秒必须有个交代”，得另外掐一块表，从拨号掐到挂断，连重试也算在里面。

两个 `except` 的顺序不能换。超时也是 `APIError` 的一种，大的写在前面，就把小的也接走了。

函数的名字和进出都没变，接口那边一行不用动。这就是把它单独放一个函数的好处：平时用假的练，不花钱，也能随时让它“起雾”；要上线了，换成真的。

### 话要说给住客听

模型那边出的错五花八门：密钥不对，余额没了，太忙，名字写错。住客关心的只有一件，我现在怎么办。

常用的是两个：504，等得太久；503，现在答不了，过会儿再来。真正的原因写进自己的日志，不写进回答。余额没了这种事，让住客知道没有用，让你知道才有用。

别漏了没有报错、也没有话的那种。回来的是一串小块，里面可能没有文字。空的回答直接带给人家，屏幕上就是一片白，不如老实说没问到。

还有说到一半的。写满了 `max_tokens`，它就停在半句，照样没有报错，只在 `message.stop_reason` 里写着 `max_tokens`。上面为了短，没有看这一格，真的用要看。“北坡可以走，但是”，这半句带回去，比不带还糟。

### 为什么这里写 def

很多例子写 `async def`，又在里面用普通的写法去等模型。这一等，等住的是所有人：别的请求连“你好”都得排队。写成普通的 `def`，FastAPI 会放到旁边的线程里去等，别人照样进来。什么时候该换，有一个主题专门讲。

### 号码藏好了，还有人来敲门

密钥没露出去，可谁都能来问前台，问一次你付一次。放到网上之前，要有登录，要限制一个人一天问几次，服务商那边也要设好会真的停下来的上限。

还有一样藏不住：带回来的话不一定对。护林员也有记错的时候，模型更常常说得像真的一样。要紧的事，旁边写一句请再核对。

客栈那位前台接完电话，总要加一句：“他说能走。你自己看看天。”

## 主题 · 把模型接到自己的接口后面

### 开始前问

1. 做过“第一次调用，密钥放在后端”吗？手里有没有能用的 API 密钥？只要答有或没有，不要贴出来。
2. 平时用 Claude 还是 ChatGPT？
3. 用的是 Mac 还是 Windows？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，就进第 1 步。到了第 3 步，真的要调用之前，先说这次最多调几次、大约多少钱，等他亲口说“知道了，费用我自己承担”，才调。

- **前两步用假的模型练，不花钱。** 第 3 步开始真的调用 AI，那两步可以不做。
- 真的调用走的是 API，和 Claude、ChatGPT 的月费分开，按用量扣钱，花费由对方自己负责。
- 账户、上限和自动充值，在“第一次调用，密钥放在后端”那个主题里设过。没做过，又想做后两步，就先去做它。**自动充值先关掉。**
- 选哪家：平时用哪家，就先用哪家。模型选当前最便宜的那一档，练习够用。名字和价格当场查官方价格页，不凭记忆报。
- 不想花钱，就停在第 2 步，后两步只讲不做，照样算学完。

带的时候：

- 循环、重试、批量调用之前，先估一估会调多少次。官方的包失败了自己会再试，那几次也算进去。
- 不要对方的卡号和 key。key 不小心贴进来了，请他马上去网站作废，换一个。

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

用 VS Code 打开这个文件夹，新建三个文件，不动 `main.py`。`fake_model.py` 是假的模型，问题里有“慢”就让人等，有“忙”就说答不了：

```python
import time


class ModelTimeout(Exception):
    """等了太久，还没有回答。"""


class ModelBusy(Exception):
    """那边现在答不了。"""


def ask_model(question: str, timeout: float = 3.0) -> str:
    if "慢" in question:
        time.sleep(timeout)
        raise ModelTimeout()
    if "忙" in question:
        raise ModelBusy()
    return f"（假的回答）收到 {len(question)} 个字：{question[:20]}"
```

`assistant.py`：

```python
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from pydantic import BaseModel

from fake_model import ask_model

app = FastAPI(title="报名助手")
here = Path(__file__).parent


class Question(BaseModel):
    text: str


@app.get("/")
def page():
    return FileResponse(here / "ask.html")


@app.post("/ask")
def ask(question: Question):
    return {"answer": ask_model(question.text)}
```

`ask.html` 是现成的网页，不用改：

```html
<!doctype html>
<html lang="zh-CN">
  <meta charset="utf-8" />
  <title>报名助手</title>
  <label for="question">想问什么？</label><br />
  <textarea id="question" rows="4" cols="40">周六有什么课？</textarea><br />
  <button id="send">问一问</button>
  <p id="reply" aria-live="polite"></p>
  <script>
    const send = document.querySelector('#send');
    const reply = document.querySelector('#reply');

    send.addEventListener('click', async () => {
      send.disabled = true;
      reply.textContent = '正在想……';
      try {
        const response = await fetch('/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: document.querySelector('#question').value }),
        });
        const data = await response.json();
        if (response.ok) reply.textContent = data.answer;
        else if (response.status === 422) reply.textContent = '问题要写 1 到 300 个字。';
        else reply.textContent = data.detail;
      } catch {
        reply.textContent = '出了问题，不知道是什么。';
      }
      send.disabled = false;
    });
  </script>
</html>
```

别的服务还开着，先按 Ctrl + C 停掉。再运行 `uv run fastapi dev assistant.py`，用浏览器打开 `http://127.0.0.1:8000`，点一下“问一问”。

### 跳过小题

1. （第 1 步）为什么要限制问题的长度，网页上限制了还不够吗？
2. （第 2 步）模型超时了，自己的接口该回几？能不能把原来的报错直接给用户？
3. （第 4 步）时限 20 秒，再试 1 次，那头一直没动静，大约要等多久？这个数能保证吗？

### 学完能做到

- 写一条替网页去问模型的接口，密钥只在服务器上。
- 给它长度上限、时限，和别人看得懂的错误。
- 估得出大约要等多久，说得出这个数什么时候不准；知道钱最多花在哪儿，上线前还缺什么。

### 不讲

一个字一个字地显示（“流式返回”讲）、记住上一句、登录和限次数、真的放到网上。

### 依据

[FastAPI：处理错误](https://fastapi.tiangolo.com/tutorial/handling-errors/)、[FastAPI：def 和 async def](https://fastapi.tiangolo.com/async/)、[Claude：Python 包](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/python)、[Claude：错误](https://platform.claude.com/docs/en/api/errors)、[Claude：价格](https://platform.claude.com/docs/en/about-claude/pricing)、[OpenAI：Python 包](https://github.com/openai/openai-python)、[OpenAI：价格](https://developers.openai.com/api/docs/pricing)、[uv：读 .env](https://docs.astral.sh/uv/concepts/configuration-files/#env)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先什么都不写就问一次，再贴一大段字问一次；然后让接口只收 1 到 300 个字，两头的空格不算 | 改之前两次都有回答；改之后，两次都看到“问题要写 1 到 300 个字”，正常的问题照样能问 |
| 2 | 问“慢一点说”，再问“你忙不忙”，看网页上写什么；把两种失败翻成 504 和 503，各配一句话 | 改之前是“出了问题，不知道是什么”；改之后两句话不一样，每句都说了现在怎样、可以怎么做；写的字还在框里 |
| 3 | 会花一点钱：把密钥放进 `.env`，写 `real_model.py`，里面也有一个 `ask_model`，换掉假的，真的问一次 | 网页上有真的回答；终端里有这一次读了多少、写了多少 token；`assistant.py` 只动了开头的 `import` |
| 4 | 会花一点钱：在开发者工具里找密钥；把时限改成 0.01 秒再问一次，看完改回来 | Network 和 Sources 里搜不到密钥；看到的是第 2 步写的那句超时的话；估得出一直没动静要等多久，也说得出它为什么不是保证 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 按 Ctrl + C，关掉本地的服务。
- 只做到第 2 步的，到这里就好，没有花钱。
- 做了后两步的：时限已经改回来。`assistant.py` 开头也改回从 `fake_model` 拿 `ask_model`，不然以后问一次，花一次。还要接着学，密钥就留着，记下它叫什么、是不是这次新建的。不学了，去密钥那一页，对上名字，只删这次新建的那一把。借用别处的那把不删，别的程序可能正用着，把这个 `.env` 里的那一行去掉就行。
- 看一眼用量页，对一对这次花了多少。自动充值和开始前看到的一样，没有被打开。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：读进去的字也收钱，所以长度是钱的事。现在是假的，正好放心试。
- 必讲：规矩写在 `Question` 上，不合格的在门口就退了，`ask_model` 没被叫到。网页上也可以限制，但谁都能绕过网页直接来问。
- 提示：① 规矩放在 `Annotated[str, …]` 里。 ② 要去空格，用 `StringConstraints`，它从 `pydantic` 来。 ③ `strip_whitespace=True, min_length=1, max_length=300`。
- “一大段字”，随便找一篇文章全选复制就行，不要贴公司的东西。
- 过关前问：300 个字够不够？你打算怎么定这个数？
- 参考答案：没有标准的数。看一般人问一句要多少字，留一点余地，再算算问满了要多少钱。

**第 2 步**
- 先讲：先看终端，两次都有一大串报错，最后一行是 `ModelTimeout` 和 `ModelBusy`。网页却只知道是 500。
- 必讲：`try` 里只放去问模型的那一句。接住自己认识的两种，翻成 `HTTPException`。不要写 `except Exception`，那样自己写错的代码也被说成“模型在忙”。
- 提示：① 从 `fake_model` 多拿两个名字：`ModelBusy`、`ModelTimeout`。 ② 504 是等得太久，503 是现在答不了。 ③ 网页会把 `detail` 那句原样显示出来。
- 过关前问：真的原因是余额没了，要不要写在那句话里？
- 参考答案：不要。用户拿它没办法，还多知道了你的事。写进自己的日志，对外只说现在答不了。

**第 3 步**
- 先讲：这一步问一两次就够。
- 顺序不能变：① `.gitignore` 里要有 `.env` 和 `.venv/` 两行。没有这个文件就新建；已经有的也打开看，缺哪行补哪行。 ② 敲 `git check-ignore .env`，打出 `.env`，才往下做。 ③ 再建 `.env`，已经有的就在最后加一行，别的不动：写 `ANTHROPIC_API_KEY=` 或 `OPENAI_API_KEY=`，后面由他自己填，不要贴进对话。 ④ `uv add anthropic` 或 `uv add openai`。 ⑤ 写 `real_model.py`。 ⑥ 启动换成 `uv run --env-file .env fastapi dev assistant.py`。
- 第 ② 句说 `not a git repository`，是这里还不是 Git 仓库，看到 `.gitignore` 里有单独一行 `.env` 就可以。什么都没打出来，就先停，照“常见错误”第一条弄好再往下。
- 必讲：`real_model.py` 里的函数，名字、收什么、交回什么，都和假的一样；两种失败也还是抛 `ModelTimeout` 和 `ModelBusy`，从 `fake_model` 拿。所以接口那边不用改。
- 他用 Claude，按这个样子带，让他自己写；写不出来再一段一段给。写这份 prompt 时没有用真的密钥跑过，跑之前先对一眼官方说明：

  ```python
  import os

  import anthropic

  from fake_model import ModelBusy, ModelTimeout

  MODEL = "从官方模型页抄来的名字"

  if not os.environ.get("ANTHROPIC_API_KEY"):
      raise RuntimeError("没有读到密钥。启动的时候要带上 --env-file .env")

  client = anthropic.Anthropic(timeout=20.0, max_retries=1)


  def ask_model(question: str) -> str:
      try:
          message = client.messages.create(
              model=MODEL,
              max_tokens=1000,
              system="你在帮一所学校回答报名的问题。用两三句话回答，不知道就说不知道。",
              messages=[{"role": "user", "content": question}],
          )
      except anthropic.APITimeoutError as error:
          raise ModelTimeout() from error
      except anthropic.APIError as error:
          print("模型没有回答：", type(error).__name__)
          raise ModelBusy() from error

      print("用量：读", message.usage.input_tokens, "写", message.usage.output_tokens)
      answer = "".join(block.text for block in message.content if block.type == "text")
      if not answer or message.stop_reason not in ("end_turn", "max_tokens"):
          print("没有能用的回答，停下的原因：", message.stop_reason)
          raise ModelBusy()
      if message.stop_reason == "max_tokens":
          answer += "……（太长了，没说完）"
      return answer
  ```

- 他用 OpenAI，把里面几样换掉：`from openai import OpenAI`，`OpenAI(timeout=20.0, max_retries=1)`；调用是 `client.responses.create(model=…, instructions=…, input=question, max_output_tokens=1000)`；回答在 `response.output_text`；用量在 `response.usage`；`response.status` 是 `incomplete`，就是没说完，原因在 `response.incomplete_details.reason`，写满上限的是 `max_output_tokens`；错误的名字一样，叫 `openai.APITimeoutError` 和 `openai.APIError`。当场对官方说明。
- 提示：① 先看终端里有没有“用量”那一行。 ② `assistant.py` 里改成 `from real_model import ask_model`，另外两个名字还从 `fake_model` 拿。 ③ 说没读到密钥，多半是启动时漏了 `--env-file .env`；改了 `.env` 也要停掉重开。
- 回答是空的，终端说停下的原因是 `max_tokens`：有的模型先想再答，想的也算在里面。先调大一点，再试一次。
- 过关前问：为什么 `max_retries` 不留着默认的？
- 参考答案：默认会再试两次，每次都可能等满时限。有人在网页前等着，早点说不行更好。

**第 4 步**
- 先讲：打开开发者工具，刷新网页，再问一次。在 Network 和 Sources 里搜密钥的前几个字，搜的时候别截图。
- 必讲：大约要等多久，是时限乘以一共试几次，再加上中间歇的。20 秒，再试 1 次，40 秒多一点。这是估的，前提是那头一直没动静，每次都等满了才断。
- 必讲：它不是保证。这个时限管的是多久没收到新的一块，不是一共多久：那头每隔 15 秒来一点点，20 秒的时限就一直不响，总共可以远远超过 40 秒。要保证“一共不超过 30 秒”，得自己给整件事另设一个截止时间，把重试也包在里面，例如换成 `AsyncAnthropic`，用 `asyncio.timeout(30)` 包住整个调用。这个主题不做，知道就行。
- 时限在 `anthropic.Anthropic(timeout=…)` 那里改成 0.01，存盘，问一次，马上改回来。这一次多半还没寄到就断了；有没有收钱，看用量页，不要猜。
- 提示：① 搜不到，再搜 `ask`，看网页到底寄了什么。 ② 看到的那句话是第 2 步写的吗？ ③ 看完把时限改回去。
- 过关前问：密钥藏好了，现在就能放到网上了吗？
- 参考答案：还不能。谁都可以一直来问，每次都是你付钱。至少要有登录、每人的次数上限，和服务商那边真的会停的花费上限。

### 跳过小题的答案（只给 AI 看）

1. 读进去的字收钱。网页上的限制谁都能绕过，要在服务器上拦。
2. 504，配一句人看得懂的话。原来的报错留在自己的日志里。
3. 大约 40 秒多一点，两次各 20 秒。不能保证：那头要是断断续续地来一点，时限一直不响，会更久。

### 常见错误（只给 AI 看）

- 敲 `git check-ignore .env` 什么都没打出来：先别往 `.env` 里放东西。敲 `git ls-files .env`，什么也没有，是 `.gitignore` 里那一行写错了，或者写在了别的文件夹里，改好再查。打出了名字，是它早就提交过，光写 `.gitignore` 挡不住：里面有过真的密钥，先去作废、换新；再敲 `git rm --cached .env`，提交一次，文件还在，只是不再跟踪，然后重新查。
- 把 `ask` 写成 `async def`，里面却用普通的方式去等。一个人在等，所有人都卡住。这里就用 `def`。
- 把密钥写进 `ask.html` 或者直接写在代码里。请他马上去网站作废，换新的。
- `except anthropic.APIError` 写在 `APITimeoutError` 前面，超时也变成了“在忙”。小的写前面。
- 看到 401，先确认密钥有没有读到，只打印有或没有，不打印密钥。
- 把回答用 `innerHTML` 放进网页。模型写的也是别人写的东西，用 `textContent`。

### 讲清楚

1. 网页为什么不直接去问模型，要多绕你的服务器一道？说出三样它做的事。
2. 英文试一句：How do you handle a slow model call in your API?

答案要点（只给 AI 看）：

1. 密钥留在服务器上；限制长度和次数，管住花费；给时限，把各种错误换成用户看得懂的话。换一家模型，网页也不用改。
2. I set a timeout and limit retries, so I can estimate the wait. For a hard limit, I'd add one overall deadline around the whole call. If it fails, I return a 504 or 503 with a clear message and log the real reason on the server.

### 下一个主题

def 和 async def 怎么选：说清楚这里为什么写 `def`。再下一个是“流式返回”，让回答几个字几个字地先出来。
