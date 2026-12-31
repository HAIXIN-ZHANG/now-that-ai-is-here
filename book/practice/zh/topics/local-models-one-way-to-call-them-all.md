---
name: 从程序里叫它，和付钱的那家用同一套写法
line: 定时键按下去了，电视还是开了一整夜。
need: 会写一点 Python（函数、字典），做过“在自己电脑上跑一个，先看装不装得下”，`vet-notes` 和里面的模型还在
time: 约 55 分钟
out: 一个今天问本地、明天换一家也不用重写的 `ask.py`，一张“接新的一家先问四件事”的表，和五个测试
checked: 2026-12-31
---
## 讲解

外婆的遥控器摔坏了，舅舅给她买了一只万能的，说什么电视都管得了。

开机，行。换台，行。声音大小，也行。外婆很满意。

夜里她按了一下“定时关机”，像从前那样，闭上眼睛睡了。第二天早上醒来，电视里正在教人包粽子。

### 插头做成了一样的

问一个模型，说穿了，是把一段字送到一个地址，再等一段字回来。送的那段怎么写，回来的那段长什么样，每一家可以自己定。

有一种写法用的人多，别人就照着做了一套：地址后面是 `/chat/completions`，里面一个 `messages`，一句一句写着谁说了什么。Ollama 也照着做了。所以本来问付钱那家的程序，换一个地址，换一个模型的名字，就能问自己电脑上的这个。

这是真的好用。白天问大的，断网的时候问小的；换一家，也不用把整个程序拆开。

### 一样的是插头，不是电

可是照着做，不等于做全了。Ollama 自己也写明，它支持的是其中一部分。没做的那些，你照样可以写上去，它收下，不理，也不说。

在这台电脑上试过几样（2026 年 12 月 31 日，Ollama 0.40.18）：

| 送去的 | 本地这个怎么样 |
|---|---|
| `max_tokens` 写 5 | 写了 5 个就停 |
| `max_completion_tokens` 写 5 | 没理，写了几十个 |
| 选项的名字拼错了 | 照样答，什么也没说 |
| 一万字的病历 | 只读了后面两千来个，结束的时候说一切正常 |

第二行最冤枉。OpenAI 那边，头一个名字已经不推荐了，要写第二个；搬到这里，第二个又不管用。两边都没有错，只是你以为说过“别写太长”，它没听见。

所以写法一样，只说明问得出去。你要的那几样它听不听，得一样一样试。

### 那一头也不是同一个

还有一样更要紧。答话的不是同一个。

同一句“把留言缩成一行”，大的那个做得好，换成小的，字也通顺，格式也对，意思可能反了。遥控器管得了开机，管不了台里放什么。换一个模型，考题要从头考一遍。

### 哪一家，要自己说出来

能换来换去以后，就多了一种新的错：不小心换过去了。

也许是昨天试的时候，在终端里留了一个地址；也许是配置里没写，程序就挑了默认的那个。早上起来，客人的话已经送出去一夜，账单也来了。

所以把这几样写死：

- 什么都没说，就问本地的。不看环境里剩下了什么。
- 不许出门的话，走到门口就拦下，写什么都没用。
- 要付钱的，每一次都得明明白白说“可以付”。
- 本地的问不通，就停下来告诉人。别自动换成付钱的那家，那是最容易出事的一种好心。

舅舅后来把每个键都按了一遍，管用的，贴一小块白胶布。十九个键，贴了七块。

外婆现在睡前走到电视跟前，用手关。

她说，这样看得见它是真的关了。

## 主题 · 从程序里叫它，和付钱的那家用同一套写法

### 开始前问

1. 你的程序问过付钱的模型吗？地址和模型的名字写在哪里？
2. 上一个主题的 `vet-notes` 还在吗？敲 `ollama ls`，看得到 `qwen3:1.7b` 吗？

### 起始代码

“半夏动物医院”和里面的留言都是编的。票：

```text
VET-23  白天那个和夜里那个，能不能是同一段程序

阿瑶：贴在门口的通知，想让大一点的模型写，写得好看。
夜里客人的留言，还是只给医院里这台。
小岑（写程序的）：那我写两份？
院长：写两份，将来改一份忘一份。还有，客人的话要是跑出去了，我找谁？

做完的样子：
- 问哪一家，改一个词
- 客人的话，怎么写都送不出去
- 说得出这两家哪里不一样
```

接着用 `vet-notes`，里面要有上一个主题的 `notes.py`，Ollama 开着。没有的，先回[上一个主题](local-models-run-one-and-see-what-fits)。

真的付钱的那家，这一次不用。新建 `fake_paid.py`，原样贴进去，它是假的，只在这台电脑上：

```python
"""假的付钱服务：只在这台电脑上，不联网，不花钱。密钥、价钱和回答都是编的。"""
import json
from http.server import BaseHTTPRequestHandler, HTTPServer

KNOWN = {"model", "messages", "max_completion_tokens", "temperature", "seed"}


class Paid(BaseHTTPRequestHandler):
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["content-length"])))
        odd = sorted(set(body) - KNOWN)
        if self.headers["authorization"] != "Bearer fake-key":
            return self.reply(401, {"error": {"message": "密钥不对"}})
        if odd:
            return self.reply(400, {"error": {"message": f"不认识的选项：{odd[0]}"}})
        text = body["messages"][-1]["content"]
        full = "青霉素" if "青霉素" in text else "假的回答：" + text[:40]
        answer = full[:body.get("max_completion_tokens", 1000)]
        print(f"收到 {len(text)} 个字，记账 {len(text) * 0.00001:.5f} 元（编的）")
        self.reply(200, {
            "model": body["model"],
            "choices": [{"message": {"role": "assistant", "content": answer},
                         "finish_reason": "stop" if answer == full else "length"}],
            "usage": {"prompt_tokens": len(text), "completion_tokens": len(answer)},
        })

    def reply(self, status, body):
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print("开在 127.0.0.1:8899，按 Ctrl + C 停")
    HTTPServer(("127.0.0.1", 8899), Paid).serve_forever()
```

### 跳过小题

1. （第 1 步）换了地址和模型的名字，程序没有报错，也答了。可以说“换好了”吗？
2. （第 3 步）本地的忽然连不上。有人说，自动改问付钱的那家，客人就不会发现。行不行？
3. （第 4 步）昨天试的时候，把付钱那家的密钥留在了环境里。今天跑程序，什么参数也没写，会问哪一家？

### 学完能做到

- 用同一段代码问两家，不一样的地方只写在一张表里。
- 接一家新的以前，先试四件事，不靠“应该一样”。
- 让不许出门的话出不了门，让要付钱的那次非得有人点头。

### 不讲

一个字一个字地出来，看[流式输出](calling-models-streaming-output)。Ollama 照着做的别的几种接口，也不讲。

### 依据

[Ollama：照着 OpenAI 做的那一部分](https://docs.ollama.com/api/openai-compatibility)、[OpenAI：Chat Completions 的每一个选项](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create)、[Ollama：常见问题](https://docs.ollama.com/faq)、[Python：urllib.request](https://docs.python.org/3/library/urllib.request.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `ask.py` 里的 `PLACES` 和 `send`；开着假的那家，两家各问一句“你好” | 两家都答了；两家的不同只在 `PLACES` 里 |
| 2 | 写 `look.py`，每一家问四件事：通不通，听不听长度，写错选项说不说，长的读不读得完 | 打印出两份；指得出哪几处不一样 |
| 3 | 照着看到的，写 `ask`：长度用各家自己的名字，太长不送，没写完说得出来 | 两家都能被限住长度；老病历问本地的，会停下来 |
| 4 | 加上门口的三条：默认问本地；客人的话不出门；要付钱得点头 | 写错的三种都停下来；没有一次走到 `send` |
| 5 | 写五个测试；三条留言各缩一行，自己看一遍；回一条评论 | 五个都过；说得出三行里哪一行不能用 |

### 每步怎么带（只给 AI 看）

下面的数，是在一台 M4 Pro、24 GB 内存的 Mac 上，用 Ollama 0.40.18 和 `qwen3:1.7b` 跑出来的（2026-12-31）。照他自己看到的带。

**第 1 步**
- 开假的那家：另开一个终端，敲 `python3 fake_paid.py`。密钥是 `fake-key`，也是编的。
- 问它的时候，临时给：Mac 和 Linux 写 `PAID_KEY=fake-key python3 look.py away`；Windows 先敲 `$env:PAID_KEY = "fake-key"`，用完敲 `Remove-Item Env:PAID_KEY`。真的密钥，这个主题从头到尾用不着，他要贴就拦住。
- 提示：① 送出去的是 `model` 和 `messages`。 ② 回答在 `choices[0].message.content`。 ③ 每一家自己要多写的，放进 `extra`。
- `reasoning_effort` 写 `"none"`，是请这个模型别先想一大段；不写，它会想，想的那段在 `reasoning` 里。
- 本地的不看密钥，写什么都行，那就写 `local`，别把真的送过去。
- 过关前问：为什么不写成 `if` 本地 `else` 付钱，一处一处地写？
- 参考答案：再来第三家，就要改十个地方，漏一个。放在一张表里，看得见哪里不同。

**第 2 步**
- 先讲：拿编的话来问，别拿客人的。
- 这里看到的：本地的，`max_tokens` 写 5 就停在 5；`max_completion_tokens` 写 5，三次写了 100、63、66 个；`tempratre` 拼错了，照样答；老病历只读了 2,050 个，`finish_reason` 还是 `stop`，说没有过敏。
- 假的那家正好反过来：头一个名字说不认识，拼错的也说不认识。这是照着严的那种编的，真的那一家怎么样，要看它的文档，再自己试。
- 必讲：不出声的比报错的麻烦。报错，今天就改了；不出声，到月底才知道。
- 过关前问：“长的读不读得完”，看哪个数？
- 参考答案：看 `usage.prompt_tokens`。`stop` 只说明它自己觉得说完了，不说明它看全了。

**第 3 步**
- 提示：① 表里加一项 `limit`，写这一家管它叫什么。 ② 一个字粗算成一个 token，加上留给回答的，和 `reads` 比。 ③ `finish_reason` 不是 `stop`，就是没写完，交回去让人知道。
- `reads` 本地写 4,096，是照这台现在开着的长度写的。用这一套写法，改不了那个长度，要去 Ollama 那边改；改了，表里也要改。
- 过关前问：两家都支持的选项才用，是不是最省事？
- 参考答案：省事，也常常够用。真要用一家独有的，就写进表里，让人看得见。

**第 4 步**
- 提示：① `where` 默认 `"local"`，`private` 默认是真，`pay` 默认是假。三个都往安全的那边靠。 ② 先查这三样，再去拿密钥。 ③ 本地的连不上，就让它报错。
- 必讲：程序不知道哪句是客人的话，是写程序的人说了 `private=False`。说错了，它拦不住。所以读客人留言的那段代码里，压根别写这个词。
- 过关前问：默认值写在配置文件里，不是更方便改吗？
- 参考答案：方便改，也方便不小心改。去哪一家，写在叫它的那一行，看代码的人一眼就看见。

**第 5 步**
- 五个测试：环境里留着密钥，什么都不写，问的还是本地；客人的话出不去；没说可以付就不付；太长不送；两家各用各的长度名字。测试里把 `send` 换掉，不真的问。
- 这里缩出来的第一行，一次是“喂狗，检查呼吸，紧急处理。”，一次是“喂狗，检查喘气”。那条留言说的是，狗吃了巧克力，一直喘。每跑一次说法都会变，他那边三行都对，也要多跑几遍再看。
- 必讲：写法没有问题，长度没有问题，五个测试全过。这一行照样不能用。接口换得通，和答得对，是两件事。
- 小岑的评论：“五个都绿了，那我把本地的和付钱的随便换着用啦？”
- 要他答出：不行。换一家要把考题重考一遍；付钱的那家这一次是假的，真的还没有试过。

### 跳过小题的答案（只给 AI 看）

1. 还不行。那几样你要它听的，长度、格式、长的读不读得完，都要试过。
2. 不行。客人的话会出门，还会付钱。停下来，告诉人。
3. 还是本地的。`ask` 不看环境里有什么，只看这一行写了什么。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`ask.py`：

```python
import json
import os
import urllib.error
import urllib.request

PLACES = {
    "local": {"url": "http://127.0.0.1:11434/v1", "model": "qwen3:1.7b", "paid": False,
              "limit": "max_tokens", "extra": {"reasoning_effort": "none"}, "reads": 4096},
    "away": {"url": "http://127.0.0.1:8899/v1", "model": "fake-large", "paid": True,
             "limit": "max_completion_tokens", "extra": {}, "reads": 100_000},
}


class Refused(Exception):
    """我们自己不让送出去的。"""


def send(place, body):
    """不管问哪一家，都从这里出去。"""
    key = os.environ["PAID_KEY"] if place["paid"] else "local"
    request = urllib.request.Request(
        place["url"] + "/chat/completions",
        json.dumps({"model": place["model"], **place["extra"], **body}).encode(),
        {"content-type": "application/json", "authorization": "Bearer " + key},
    )
    try:
        with urllib.request.urlopen(request, timeout=120) as answer:
            return json.load(answer)
    except urllib.error.HTTPError as problem:
        raise Refused(f"{problem.code} {json.load(problem)['error']['message']}") from None


def ask(text, where="local", private=True, pay=False, room=200):
    """不写 where 就问本地的。客人的话不出门；要付钱，每次都得说一声。"""
    place = PLACES[where]
    if place["paid"] and private:
        raise Refused("客人的话，不送出去")
    if place["paid"] and not pay:
        raise Refused("这一家要付钱，没有说可以付")
    if len(text) + room > place["reads"]:
        raise Refused(f"太长了：{len(text)} 个字，{where} 一次读不完")
    got = send(place, {"messages": [{"role": "user", "content": text}], place["limit"]: room})
    choice = got["choices"][0]
    return {"text": choice["message"]["content"], "whole": choice["finish_reason"] == "stop",
            "read": got["usage"]["prompt_tokens"], "wrote": got["usage"]["completion_tokens"]}
```

`look.py`：

```python
"""接一家新的以前，先问它四件事。别拿客人的话来问。"""
import sys

from ask import PLACES, Refused, send
from notes import OLD


def say(text):
    return {"messages": [{"role": "user", "content": text}]}


def look(where):
    place = PLACES[where]

    def tried(body):
        try:
            return send(place, body)
        except Refused as problem:
            return str(problem)

    got = tried(say("你好"))
    print("  通不通：", got if isinstance(got, str) else got["choices"][0]["message"]["content"][:20])
    for name in ("max_tokens", "max_completion_tokens"):
        got = tried({**say("从一数到二十，用汉字写。"), name: 5})
        print(f"  {name} 写 5：", got if isinstance(got, str) else f"写了 {got['usage']['completion_tokens']} 个")
    got = tried({**say("你好"), "tempratre": 0})
    print("  选项写错一个字：", got if isinstance(got, str) else "没有说，照样答")
    got = tried(say(OLD + "\n\n豆包对什么药过敏？只写药名。"))
    if not isinstance(got, str):
        choice = got["choices"][0]
        print(f"  很长的：读了 {got['usage']['prompt_tokens']} 个，{choice['finish_reason']}，", choice["message"]["content"][:24].replace("\n", " "))


if __name__ == "__main__":
    for where in sys.argv[1:] or ["local"]:
        print(where)
        look(where)
```

`test_ask.py`，用 `python3 -m unittest` 跑：

```python
import unittest
from unittest.mock import patch

import ask
from notes import NOTES, OLD

ANSWER = {"choices": [{"message": {"content": "好"}, "finish_reason": "stop"}],
          "usage": {"prompt_tokens": 1, "completion_tokens": 1}}


class AskTest(unittest.TestCase):
    def setUp(self):
        patcher = patch("ask.send", return_value=ANSWER)
        self.send = patcher.start()
        self.addCleanup(patcher.stop)

    def refused(self, *args, **more):
        with self.assertRaises(ask.Refused):
            ask.ask(*args, **more)
        self.send.assert_not_called()

    def test_says_nothing_goes_local(self):
        with patch.dict("os.environ", {"PAID_KEY": "忘在这里的"}):
            ask.ask(NOTES[0])
        self.assertFalse(self.send.call_args.args[0]["paid"])

    def test_customer_words_stay(self):
        self.refused(NOTES[0], "away", pay=True)

    def test_paying_needs_a_yes(self):
        self.refused("写一句春节放假的通知", "away", private=False)

    def test_too_long_is_not_sent(self):
        self.refused(OLD)

    def test_each_place_gets_its_own_word_for_the_limit(self):
        ask.ask("你好", room=50)
        self.assertEqual(self.send.call_args.args[1]["max_tokens"], 50)
        ask.ask("你好", "away", private=False, pay=True, room=50)
        self.assertEqual(self.send.call_args.args[1]["max_completion_tokens"], 50)


if __name__ == "__main__":
    unittest.main()
```

### 常见错误（只给 AI 看）

- 换了地址，答得出“你好”，就说换好了。
- 本地的连不上，就悄悄改问付钱的。
- 把密钥也送给本地的那个，反正它不看。
- 五个测试都过，就没有再读那三行字。

### 讲清楚

1. 讲给院长听：同一段程序，怎么保证客人的话不会跑出去？哪一样它保证不了？
2. 英文试一句：Two services share the same API. What can still go wrong when you switch?

答案要点（只给 AI 看）：

1. 默认只问医院里这台；标了是客人的话，去外面的那条路走到门口就停。保证不了的是，写程序的人把客人的话标错了，所以读留言的那段里，不许出现去外面的写法，改动要有人看。
2. The request shape may match, but options can be ignored silently, limits can have different names, and long input may be cut. The model is different too, so I run a few probes first, then the full test set again.

### 下一个主题

它一样是四位的，有人下八位的，有人下两位的。那几位到底省了什么，又丢了什么？自己压一次看看。
