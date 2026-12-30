---
name: 流式返回
line: 菜齐了才上桌，第一道早凉了。
need: 写过收 POST 的 FastAPI 接口；看过“def 和 async def 怎么选”更好
time: 约 50 分钟
out: 一条边写边送的接口，说得清是说完了，断了，还是人走了
where: fastapi-signup
checked: 2026-12-29
---
## 讲解

一家人去吃饭，点了三道菜。凉拌黄瓜五分钟就好了，搁在厨房窗口。红烧肉好了，也搁在那儿。等鱼蒸熟，三道一起端上来，黄瓜出了水，肉结了一层白油。

服务员没有错，他听到的吩咐是“齐了再上”。

平常的接口都是齐了再上。`return` 一次，寄一次，函数里头再忙，外面看到的是一张空桌子。查一条记录，等不出什么来；换成模型写一段话，要写十秒，空桌子就摆十秒。

### 好一道，上一道

Python 的函数里，`return` 是交了就下班，`yield` 是先交一样，人还在，接着做下一样。接口里写 `yield`，FastAPI 就一样一样往外送：

```python
import asyncio

from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()


async def kitchen():
    for dish in ["凉拌黄瓜", "红烧肉", "清蒸鱼"]:
        await asyncio.sleep(1)
        yield dish


@app.get("/together")
async def together():
    return [dish async for dish in kitchen()]


@app.get("/one-by-one", response_class=StreamingResponse)
async def one_by_one():
    async for dish in kitchen():
        yield dish + "\n"
```

厨房一秒出一道。`/together` 等了三秒，一次给齐；`/one-by-one` 第一秒就看到黄瓜，也是三秒上完。做菜没有变快，是客人早早动了筷子。

`async for` 是一边等一边接：下一道没好，就先让开，不挡着别的客人。

想亲眼看，用 `curl -N http://127.0.0.1:8000/one-by-one`，`-N` 是叫它收到就印，自己别攒。

`response_class=StreamingResponse` 说的是“原样送”。漏了它，也能一样一样送，不过 FastAPI 会把每一样都变成 JSON，一行一个，模型写的字外面就多了一层引号。

### 菜齐了，得有人说一声

第三道上完，厨房没动静了。是齐了，还是鱼没买到？桌上的人互相看看，谁也不敢先动那最后一块肉。

原样送的字，只有内容，没有话外之音。要能说“这是一道菜”“菜齐了”“鱼没有了”，就得给每次送的东西贴个名字。网页上早有一种说好的样子，叫 SSE（Server-Sent Events），FastAPI 自带。接在上面那段后面：

```python
from fastapi.sse import EventSourceResponse, ServerSentEvent


@app.get("/announced", response_class=EventSourceResponse)
async def announced():
    async for dish in kitchen():
        yield ServerSentEvent(event="dish", raw_data=dish)
    yield ServerSentEvent(event="done", raw_data="菜齐了")
```

对方收到的是这样，一件事两行，中间空一行：

```text
event: dish
data: 凉拌黄瓜

event: dish
data: 红烧肉

event: dish
data: 清蒸鱼

event: done
data: 菜齐了
```

没等到 `done` 就没了下文，那就是没上齐。

`raw_data` 是原样放进去。真的回答里常有换行，原样放就成了好几行 `data:`，读的那头得会拼回去。用 `data=` 省心，它先变成 JSON，一件事永远只有一行。代价是用 `curl` 看，中文成了 `\u51c9` 这样的编号，前端 `JSON.parse` 一下就回来了。

它还顺手做了两件琐事：告诉路上的代理别存、别攒；十五秒没有新菜，就悄悄打个招呼，免得有人以为线断了，把电话挂掉。

### 那声“好嘞”，收不回来

客人点菜，服务员喊一声“好嘞”，这一声就是状态码 200。平常的接口，菜做好了才喊，做砸了还来得及改口说 500。流式是先喊，再做。

所以开始送以后再 `raise HTTPException(status_code=404)`，晚了。对方收到的还是 200，后面跟着一条断掉的线。能提前拒绝的，都要在进函数以前问完：问题太长、格式不对，让 Pydantic 在门口退；没登录、没有这门课，交给下一个主题的“依赖”。

做到一半才出的错，只能当成一件事送出去。`except` 接住，`yield` 一条说明，已经上桌的菜别收回来，再补一句“鱼没有了”。

### 客人走了，厨房还在炒

等不及的人会关掉网页。齐了再上的那种，厨房不知道桌子空了，照样把三道做完；要是模型在写，剩下的字照样算钱。

边写边送的这种，线一断，FastAPI 就知道人走了，叫正在等的函数停下。收拾东西的话写在 `finally` 里：说完了、断了、人走了，三种结尾都会经过它。记这次用了多少，写在这里就不会漏。

这一条要写成 `async def` 才靠得住。普通的 `def` 加 `yield` 也能送，可是 2026 年 12 月 29 日我们试的时候，人走了以后，等了几秒，它的 `finally` 也没有跑。

### 换成真的模型

函数的样子不用变，换掉厨房就行。这一段要密钥，要花钱，这里没有运行，只看形状：

```python
from anthropic import AsyncAnthropic

client = AsyncAnthropic()


async def kitchen():
    async with client.messages.stream(
        model="从官方模型页抄来的名字",
        max_tokens=800,
        messages=[{"role": "user", "content": "周末吃什么"}],
    ) as stream:
        async for text in stream.text_stream:
            yield text
        final = await stream.get_final_message()
    if final.stop_reason != "end_turn":
        raise RuntimeError(f"没说完：{final.stop_reason}")
```

拿的是 `AsyncAnthropic`，等的时候会让开的那种。`async with` 管的是走的时候把线挂好。

最后三行是问它一句为什么停。写满 `max_tokens` 也会停，不报错，字就断在半句。不问这一句，外面那声“菜齐了”照样喊出去，可鱼还在锅里。

### 端到桌上，还是一整盘

| 看到的 | 多半是 |
|---|---|
| 字还是一起出来 | 先看是不是后端攒着：用 `curl -N` 试。后端是一点一点的，那就是页面在用 `response.text()`，它的意思正是“齐了再给我”。 |
| 自己电脑上好好的，放到网上又成了一整段 | 中间的代理在攒。SSE 会告诉 Nginx 这一类别攒，别的代理要查它自己的设置。 |
| 说没有 `fastapi.sse` | FastAPI 太旧。它是 0.135.0 才有的。 |
| 用浏览器自带的 `EventSource` 接，回答说完又从头来了一遍 | 它看见线断了会自己再连，等于又问一次。问模型的时候，用 `fetch` 自己读；要用它，收到 `done` 就关掉。 |

短的回答别费这个事，一句“还有三个位子”，喊“好嘞”的工夫就到了。要整份检查过才能用的，也别流，比如一段 JSON，送到一半什么也不是。

## 主题 · 流式返回

### 开始前问

1. 做过“流式输出”那个主题，或者自己用 `fetch` 一块一块读过回答吗？没有也行，网页是现成的。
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

用 VS Code 打开这个文件夹，新建三个文件，不动 `main.py`。`slow_model.py` 是假的模型，不联网，不花钱：

```python
import asyncio

ANSWER = "周六有英语和编程。英语还有 3 个位子，编程还有 1 个。想报名的话，写下名字和人数就行。"


async def write_answer(question: str):
    """假的模型：每 0.3 秒写出 4 个字。问题里有“断”，写到一半就出错。"""
    print("模型：开始写")
    try:
        for start in range(0, len(ANSWER), 4):
            await asyncio.sleep(0.3)
            if "断" in question and start == 20:
                raise ConnectionError("模型那边断了")
            yield ANSWER[start : start + 4]
        print("模型：写完了")
    finally:
        print("模型：停笔")
```

`live.py`：

```python
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI
from fastapi.responses import FileResponse, PlainTextResponse
from pydantic import BaseModel, StringConstraints

from slow_model import write_answer

app = FastAPI(title="报名助手：边写边送")
here = Path(__file__).parent


class Question(BaseModel):
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=300)]


@app.get("/")
def page():
    return FileResponse(here / "live.html")


@app.post("/ask", response_class=PlainTextResponse)
async def ask(question: Question):
    answer = ""
    async for piece in write_answer(question.text):
        answer += piece
    return answer
```

`live.html` 是现成的网页，不用改，也不用看懂。它两种回答都会读：原样的字，和一件一件的事：

```html
<!doctype html>
<html lang="zh-CN">
  <meta charset="utf-8" />
  <title>报名助手</title>
  <label for="question">想问什么？</label><br />
  <textarea id="question" rows="3" cols="40">周六有什么课？</textarea><br />
  <button id="send">问一问</button>
  <button id="stop">停</button>
  <p id="reply"></p>
  <p id="state" role="status"></p>
  <script>
    const find = (id) => document.querySelector('#' + id);
    let leaving;

    // 一件事以空行结尾；网络可能把它切成两半，剩下的留到下一块。
    function readEvents(text, handle) {
      const parts = text.split('\n\n');
      const rest = parts.pop();
      for (const part of parts) {
        const lines = part.split('\n');
        const event = lines.find((line) => line.startsWith('event: '))?.slice(7);
        const data = lines.find((line) => line.startsWith('data: '))?.slice(6);
        if (event) handle(event, data ? JSON.parse(data) : '');
      }
      return rest;
    }

    find('stop').addEventListener('click', () => leaving?.abort());

    find('send').addEventListener('click', async () => {
      const began = performance.now();
      const seconds = () => ((performance.now() - began) / 1000).toFixed(1) + ' 秒';
      let first = '';
      let ending = '';
      const show = (piece) => {
        first ||= `第一个字：${seconds()}。`;
        find('reply').textContent += piece;
      };

      leaving = new AbortController();
      find('send').disabled = true;
      find('reply').textContent = '';
      find('state').textContent = '等着……';
      try {
        const response = await fetch('/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: find('question').value }),
          signal: leaving.signal,
        });
        if (!response.ok) throw new Error('状态码 ' + response.status);
        const events = response.headers.get('content-type')?.startsWith('text/event-stream');
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let rest = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (!events) show(value);
          else {
            rest = readEvents(rest + value, (event, data) => {
              if (event === 'piece') show(data);
              if (event === 'done') ending = '说完了。';
              if (event === 'problem') ending = data;
            });
          }
        }
        ending ||= '没有了。是说完了还是断了，后端没说。';
      } catch (error) {
        ending = leaving.signal.aborted ? '你按了停。' : `出了问题：${error.message}。`;
      }
      find('state').textContent = `${first}${ending}一共 ${seconds()}。`;
      find('send').disabled = false;
    });
  </script>
</html>
```

别的服务还开着，先按 Ctrl + C 停掉。再运行 `uv run fastapi dev live.py`，让它开着，用浏览器打开 `http://127.0.0.1:8000`。

### 跳过小题

1. （第 2 步）改成边写边送，总共花的时间会变短吗？
2. （第 3 步）为什么要专门送一条 `done`，线断开了不就是说完了吗？
3. （第 4 步）已经送出去几个字，后面才出错，还能把状态码改成 500 吗？

### 学完能做到

- 把一条攒齐了再回的接口，改成边写边送。
- 用 SSE 送出三种不同的消息：又一段字、说完了、出错了。
- 说得出用户走了以后，后端发生了什么，并且在三种结尾都记下一笔。

### 不讲

换成真的模型（要花钱，看“流式输出”和“把模型接到自己的接口后面”）、网页那一头怎么读、断了以后从中间接上、WebSocket。

### 依据

[FastAPI：流式数据](https://fastapi.tiangolo.com/advanced/stream-data/)、[FastAPI：Server-Sent Events](https://fastapi.tiangolo.com/tutorial/server-sent-events/)、[MDN：使用服务器发送事件](https://developer.mozilla.org/zh-CN/docs/Web/API/Server-sent_events/Using_server-sent_events)、[Python：异步生成器](https://docs.python.org/zh-cn/3/reference/expressions.html#asynchronous-generator-functions)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 问一次“周六有什么课？”，读网页最下面那行时间；再问一次，等 1 秒按“停”，看终端 | 第一个字和一共都是 3.6 秒左右；按停的那次，终端里照样出现“模型：写完了”；指得出这 3.6 秒里字攒在哪个变量里 |
| 2 | 只改 `/ask`，让它写一段送一段，字原样送 | 第一个字 0.3 秒左右，一共还是 3.6 秒左右；网页最后说“是说完了还是断了，后端没说” |
| 3 | 换成 SSE：每段字是一条 `piece`，写完了送一条 `done` | 网页最后写着“说完了”；用下面那句 `curl` 看得到一条一条的 `event:`，最后一条是 `done` |
| 4 | 问“会断吗”，看网页说什么；再接住这个错，送一条 `problem`，里面是一句给人看的话 | 改之前是 `network error` 一类的话；改之后字还留着，下面是自己写的那句；终端里有真正的原因 |
| 5 | 数一数送出去几个字，不管怎么结束都打印一行。三种结尾各试一次：说完、断了、按停 | 终端里依次是 45 个字、20 个字、一个比 45 小的数；按停的那次没有“模型：写完了” |

第 3 步的 `curl`，先把 `{"text": "周六有什么课？"}` 存成 `question.json`：

`curl -N -H 'Content-Type: application/json' -d @question.json http://127.0.0.1:8000/ask`

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先别看代码，问一次，读时间。再去代码里找是谁攒着。
- 必讲：`return` 只能寄一次，所以要等全部写完。用户走了，这种接口不知道，模型照样写到底；真的模型，那些字照样收钱。
- 提示：① 时间写在最下面一行。 ② 找 `+=`。 ③ 按停以后，盯着终端多看三秒。
- 过关前问：如果只嫌慢，把模型换快一点行不行？
- 参考答案：当然好，可再快也要写。早点看到第一个字，和写得快，是两件事，可以都做。

**第 2 步**
- 先讲：`yield` 是交出一样，接着做下一样。没见过的，先给他看另一个例子：

  ```python
  from fastapi.responses import StreamingResponse


  @app.get("/countdown", response_class=StreamingResponse)
  async def countdown():
      for number in [3, 2, 1]:
          yield str(number)
  ```

- 必讲：装饰器里的 `PlainTextResponse` 要换成 `StreamingResponse`，意思是原样送，一段一段送。
- 提示：① `answer` 不用了，攒的那句和 `return` 都不用了。 ② 循环里直接 `yield piece`。 ③ 改了还是一起出来，看看 `import` 和装饰器换了没有。
- 过关前问：为什么写 `async for`，不写 `for`？
- 参考答案：`write_answer` 每写一段都要等，是 `async` 的那种。`async for` 在等的时候让开，别人的请求照样有人理。

**第 3 步**
- 先讲：原样送的只有字，说不出“这是最后一段”。SSE 给每一条起个名字。
- 必讲：从 `fastapi.sse` 拿 `EventSourceResponse` 和 `ServerSentEvent`。前一个放进装饰器，后一个用来 `yield`。名字要和网页说好，这张网页认得 `piece`、`done`、`problem` 三个。
- 提示：① `yield ServerSentEvent(event="piece", data=piece)`。 ② `done` 那条写在循环外面，`data=""`。 ③ 用 `data`，不用 `raw_data`，这张网页按 JSON 读。
- `curl` 里中文变成 `\u5468` 这样，是 JSON 的写法，没有坏。Windows 的 PowerShell 里用 `curl.exe`。
- 过关前问：能不能不送 `done`，让网页看见结束了，就当说完了？
- 参考答案：不稳妥。后端自己提前收了工，或者模型写到上限停住了，看起来也是结束。明说一声，才分得清。

**第 4 步**
- 先讲：先问“会断吗”，看改之前的样子。状态码在 Network 里还是 200。
- 必讲：第一段一送，200 就跟着走了，后面改不了，抛 `HTTPException` 也没用。只能把坏消息也当成一条送出去。只接认识的 `ConnectionError`，不要接所有的错。
- 提示：① `try` 包住整个循环。 ② `except ConnectionError as error:` 里先 `print`，再 `yield` 一条 `problem`。 ③ `done` 要放在 `try` 里面、循环后面，不然断了也会说“说完了”。
- 过关前问：问题是空的，也走 `problem` 这条路吗？
- 参考答案：不用。空的问题在 `Question` 那里就退了，函数还没跑，对方拿到的是 422。能在开始以前拒绝的，都要在开始以前拒绝。

**第 5 步**
- 只说要求，不给写法。
- 必讲：用户一走，FastAPI 会让正在等的函数停下，后面的行不再跑，只有 `finally` 会跑。所以记账写在 `finally` 里。
- 提示：① `sent = 0` 写在 `try` 前面。 ② `yield` 之前加上 `len(piece)`。 ③ `finally` 和 `try`、`except` 对齐，里面只打印，不要再 `yield`，人都走了。
- 按停那次，数字看按得多快，是 4 的倍数，比 45 小就对。
- 过关前问：把打印写在循环后面，不写 `finally`，哪一种结尾会漏？
- 参考答案：按停的那种一定漏。断了的那种，放在 `try` 里面也会漏。

### 跳过小题的答案（只给 AI 看）

1. 不会，只是第一个字来得早。
2. 断了、提前停了，看起来也是没有下文。说一声“说完了”，对方才敢当成完整的。
3. 不能。200 已经跟着第一段走了，只能再送一条，说明出了错。

### 常见错误（只给 AI 看）

- 写了 `yield`，又留着 `return answer`。Python 不让在这种函数里 `return` 一个值，一存盘就是 `SyntaxError`。
- 只写 `yield`，没写 `response_class`。字会一段一段来，可每段外面都有引号，那是 JSON。
- 报 `No module named 'fastapi.sse'`：FastAPI 比 0.135.0 旧。运行 `uv sync --upgrade-package fastapi`，再启动。
- 在函数开头 `raise HTTPException(…)`，以为对方会收到 404。这种函数一跑起来，200 就已经出去了。
- 换成真的模型以后，循环一完就送 `done`，没看它为什么停。写到上限被切断的，也被说成“说完了”。
- 接口里用了站着等的写法，比如 `time.sleep` 或不带 `await` 的包。它一段一段地送，也一段一段地挡住别人。
- 把每个字都打印进终端，看着热闹，真的用户的问题和回答不该这样留在日志里。

### 讲清楚

1. 产品说“回答太慢，改成流式吧”。你会先告诉对方什么？
2. 英文试一句：How do you handle an error in the middle of a streamed response?

答案要点（只给 AI 看）：

1. 总时间不变，变的是多久看到第一个字。还要多想三种结尾：说完、断了、用户走了。很短的，或者要整份检查的，不适合。
2. The 200 has already been sent, so I can't change the status code. I send an error event, keep the text already shown, and send a done event only when it really finished.

### 下一个主题

依赖注入 Depends。
