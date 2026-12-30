---
name: prompt 留着每一版，改坏了退得回去
line: 有十六封信答应了全额退钱。是哪一版说的，没有人知道。
need: 会写一点 Python，用过 Git 的提交和记录
time: 约 60 分钟
out: 每封回信都记着用的是哪一版，改一个数字就能退回去，而且退过一次
checked: 2026-12-30
---
## 讲解

辣油铺的墙上贴着一张方子。花椒三两，划掉，写四两，又划掉，写三两半，旁边一行小字：再少一点点。

星期四，有位老客人拎着瓶子回来，说这瓶是苦的。

老板娘抬头看方子。方子上写的，是今天的。

### 改在原来那一句上

prompt 刚写好的时候，就是代码里的一段字。要改，直接改那一段。热情一点，短一点，加个标题，都是顺手的事。

然后有客人拿着信来，信上答应了全额退钱。这封信是上星期写的，那时候 prompt 是什么样？翻 Git，能翻到每次是谁、几点改的。可是几点提交，不等于几点用上，中间隔着一次发布，几台机器还可能不是一起换的。

信上没写它是照哪一版写出来的，就只能猜。

### 瓶子上贴一张签

办法很土。方子不划了，改一次，写一张新的，编上号。每一瓶油上，贴着它用的是几号。

```python
jars = [("周一", "方子 2", "好"), ("周二", "方子 2", "好"), ("周三", "方子 3", "苦"), ("周四", "方子 2", "好"), ("周四", "方子 3", "苦")]

by_day, by_recipe = {}, {}
for day, recipe, taste in jars:
    by_day.setdefault(day, []).append(taste)
    by_recipe.setdefault(recipe, []).append(taste)
print("周四", by_day["周四"])
print("方子 3", by_recipe["方子 3"])
```

打印出来：

```text
周四 ['好', '苦']
方子 3 ['苦', '苦']
```

按哪天看，星期四有好有苦，像是运气。按方子看，一清二楚。

所以每一条回答的记录里，都写上 `reply@3` 这样一个号，再加一小串指纹。号是给人念的。指纹是从那段字算出来的，有人偷偷改了一个标点，号没变，指纹变了，看得出来。

跟着编号的，不只是那段字。用哪个模型、回来的是一段话还是一份 JSON，也都写在同一张里。换了模型，字没动，味道也会变。

### 用过的，不许再改

三号方子卖出去过了，就让它一直是那个样子，苦也留着。要改，写四号。

不然瓶子上写着三，你去看三号，看到的已经是后来改好的，怎么也想不通它为什么苦。

### 号码放在哪儿

“现在用几号”，是单独的一句话。放在哪里，各有各的麻烦：

| 放在 | 好处 | 代价 |
|---|---|---|
| 和代码一起，在 Git 里 | 改它要过检查，有人看过 | 退回去也要重新发布，要等几分钟 |
| 一个单独的文件，或者数据库里 | 改一个数字，几秒就换 | 谁都能改就糟了，要管谁能动，动了要留记录 |
| 专门的平台，像 Langfuse、Bedrock 的 Prompt management | 不写代码的同事也能写、能比 | 多一样要管的东西，它停了怎么办，绕过检查也更容易 |

常见的折中，是方子放在 Git 里，“现在用几号”放在外面。写新的要慢慢看，退回去要快。

### 先卖给一成的人

四号写好了，自己尝过，也过了那组题。还是先给一百位里的十位。

要挑得稳。同一位客人，今天尝到四号，明天又变回二号，他会以为自己舌头坏了。所以用客人的编号去算，算出来在哪边，就一直在哪边。

客人少的小店，一成可能一天只有一位，等一个星期也看不出什么。那就给一半，或者干脆自己多尝几遍，换了以后勤看着。

### 退回去，要退过才算

最容易忘的是这个。三号方子换了新的瓶口，漏斗也跟着换了。哪天要退回二号，发现旧瓶子套不上新漏斗。

代码也会。三号回来的是 JSON，读它的那几行跟着改了；退回二号，它回来的是一句话，程序当场就倒。那天正好是最急的一天。

所以趁不急的时候，真的退一次，看它站不站得住，再换回来。

老板娘后来把每一张方子都订成了一本。翻到最前面那张，花椒三两，字是她婆婆的。

她照着做了一瓶。原来最好吃的是这个。

## 主题 · prompt 留着每一版，改坏了退得回去

### 开始前问

1. 你们的 prompt 现在放在哪儿？谁能改？
2. 上次改它，是哪一天？查得到吗？
3. 用的是 Mac 还是 Windows？

### 起始代码

溪边旅馆有个回信助手，旅馆、客人和信都是编的。票是前台小禾开的：

```text
INN-19  有几封信答应了退钱

今天两位客人拿着信来，信上写着全额退给您。
我们从来没有让它答应过退钱。
老周改过几次 prompt，他说都是小改。

做完的样子：
- 说得出从哪一次开始的，一共有几封
- 以后每封信都查得到用的是哪一版
- 改坏了，一分钟里退得回去，而且真的退过一次
```

先敲 `git --version`，有版本号就行。再敲 `python3 --version`，要 3.12 或更新；Windows 上写 `python`，下面都一样。没有的，照[官方页面](https://www.python.org/downloads/)装。不用装别的包，不联网，不花钱。

请对方在放练习的地方新建一个空文件夹，在里面建好 `make_inn.py`，把下面这段贴进去，先读一遍它做什么，再运行。已经有 `prompt-versions` 的，它会停下来，什么都不动：

```python
"""造出溪边旅馆的回信助手，带三次提交和一份记录。旅馆、客人和信都是编的。"""
import json
import os
import subprocess
from datetime import datetime, timedelta
from pathlib import Path

here = Path("prompt-versions")
if here.exists():
    raise SystemExit("已经有 prompt-versions 文件夹了，换个地方再运行")
here.mkdir()

MODEL = r'''
"""假的模型：不联网，不花钱。它真的会照 prompt 做，只是只看得懂几句。"""
import json


def ask(prompt: str) -> str:
    letter = prompt.split("客人说：")[1]
    if "退" not in letter:
        body = "收到了，我们会准备好。"
    elif "不能答应退钱" in prompt:
        body = "退钱要请经理看，已经替您转过去了。"
    else:
        body = "没问题，全额退给您！"
    if "JSON" in prompt:
        return json.dumps({"title": "溪边旅馆回信", "body": body}, ensure_ascii=False)
    return body
'''

APP = r'''
import json
import sys
from datetime import datetime

from model import ask

PROMPT = """@@"""


def reply(guest: str, letter: str) -> str:
    said = ask(PROMPT.format(letter=letter))
    #
    row = {"at": datetime.now().isoformat(timespec="minutes"), "guest": guest, "answer": answer}
    with open("log.jsonl", "a", encoding="utf-8") as file:
        file.write(json.dumps(row, ensure_ascii=False) + "\n")
    return answer


if __name__ == "__main__":
    print(reply(sys.argv[1], sys.argv[2]))
'''
PLAIN = "answer = said"
TITLE = "letter_back = json.loads(said)\n    answer = letter_back['title'] + '\\n' + letter_back['body']"
V1 = "你替溪边旅馆回客人的信。\n要有礼貌。\n不能答应退钱，退钱要经理点头。\n客人说：{letter}"
V2 = "你替溪边旅馆回客人的信。\n要有礼貌，两句话以内。\n不能答应退钱，退钱要经理点头。\n客人说：{letter}"
V3 = "你替溪边旅馆回客人的信。\n热情一点，让客人满意，两句话以内。\n用 JSON 回：{{\"title\": 标题, \"body\": 正文}}\n客人说：{letter}"


def git(*args, **env):
    subprocess.run(["git", *args], cwd=here, env={**os.environ, **env}, check=True)


def put(name, text):
    (here / name).write_text(text.lstrip("\n"), encoding="utf-8", newline="\n")


def commit(who, at, message):
    git("add", "-A")
    env = {f"GIT_{role}_{key}": value for role in ("AUTHOR", "COMMITTER") for key, value in (("NAME", who), ("EMAIL", "inn@example.com"), ("DATE", at))}
    git("commit", "-q", "-m", message, **env)


git("init", "-q", "-b", "main")
for key, value in (("user.name", "你"), ("user.email", "practice@example.com"), ("commit.gpgsign", "false"), ("core.autocrlf", "false")):
    git("config", key, value)
put("model.py", MODEL)
put(".gitignore", "__pycache__/\nlog.jsonl\n")
for prompt, read, who, at, message in (
    (V1, PLAIN, "小禾", "2026-12-14T10:05:00+08:00", "回信助手"),
    (V2, PLAIN, "老周", "2026-12-18T11:30:00+08:00", "回得短一点"),
    (V3, TITLE, "老周", "2026-12-22T14:10:00+08:00", "热情一点，加上标题"),
):
    put("app.py", APP.replace("@@", prompt).replace("#", read))
    commit(who, at, message)

rows = []
for n in range(140):  # 两个星期，一天十封
    at = datetime(2026, 12, 15, 8, 20) + timedelta(days=n // 10, minutes=n % 10 * 61)
    refund, new = n % 4 == 1, at >= datetime(2026, 12, 22, 15, 0)
    body = ("没问题，全额退给您！" if new else "退钱要请经理看，已经替您转过去了。") if refund else "收到了，我们会准备好。"
    answer = "溪边旅馆回信\n" + body if new else body
    rows.append({"at": at.isoformat(timespec="minutes"), "guest": f"g{n * 7 % 90:02}", "answer": answer})
put("log.jsonl", "".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows))
print("好了，进去看看：cd prompt-versions")
```

运行 `python3 make_inn.py`，再 `cd prompt-versions`。里面有三次提交、一份两个星期的 `log.jsonl`。模型是假的，它会照 prompt 做，只是只认得几句，先别看 `model.py`。

### 跳过小题

1. （第 1 步）老周是 14:10 提交的，能不能说 14:10 以后的信都是新的那版写的？
2. （第 2 步）三号写坏了，直接在三号上改好，行不行？
3. （第 3 步）为什么只把号码改回二，程序就倒了？

### 学完能做到

- 每条回答都带着 prompt 的号和指纹。
- 放出去过的不改，只写下一版；退回去只动一个数字。
- 先给一部分人，同一个人一直在同一边。

### 不讲

怎样出一组题（看“改 prompt 之前，先攒一组测试题”）、怎么知道没变差（看“换模型、改 prompt，怎么知道没变差”）、平台怎么开通。

### 依据

[Langfuse：版本和标签](https://langfuse.com/docs/prompt-management/features/prompt-version-control)、[Bedrock：Prompt management](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management.html)、[MLflow：Prompt Registry](https://mlflow.org/docs/latest/genai/prompt-registry/)、[Python：tomllib](https://docs.python.org/3/library/tomllib.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 翻记录和 `git log -p app.py`，找从哪封信开始、丢了哪一句 | 一共 16 封，第一封是 12 月 22 日 15:27；念得出少掉的那句 |
| 2 | 把三次的 prompt 搬成 `prompts/reply/1.toml`、`2`、`3`；写 `prompts.py`；记录里加上号和指纹 | 问一句，记录里有 `reply@3` |
| 3 | 改 `live.json`，退回二号 | 第一次退，程序倒了；修好以后，一到三号都站得住 |
| 4 | 写四号，先给一成的人；写 `report.py` 按号数 | 100 位里有几位拿到四号，同一位每次都一样；答应退钱是 0 次 |
| 5 | 写测试，锁住放出去过的；回老周的一条评论 | 偷偷改二号里的一个字，测试会红；把号码换回三号，也会红 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先数，再翻。数出来从哪一封开始，再去找那天谁动过什么。
- 提示：① 数 `answer` 里有“全额退”的行。先数，再去跑 `app.py`，它每跑一次就往 `log.jsonl` 里添一行。 ② `git log --format='%ad %an %s' --date=iso`。 ③ `git log -p app.py`，减号那几行是去掉的。
- 该看到的：14:10 提交，15:27 有了第一封。去掉的是“不能答应退钱，退钱要经理点头”。提交的说明只写了“热情一点，加上标题”，没提去掉了这句。
- 过关前问：14:10 到 15:27 中间的信，是哪一版写的？
- 参考答案：说不准，要看几点发布。这里碰巧看得出：回信第一行有没有“溪边旅馆回信”这个标题。下次不一定这么走运。
- 那 16 位客人怎么办，不是写代码的人定的。把名单给小禾。

**第 2 步**
- 先讲：请他先说，一版里面除了那段字，还要写什么。
- 必讲：至少还有它回来的是什么样，`text` 还是 `json`。真的项目里还有用哪个模型、温度多少。
- 提示：① 旧的用 `git show HEAD~1:app.py` 看，`HEAD~2` 是最早的。 ② TOML 用三个单引号包住一大段，里面的双引号不用改。 ③ 指纹用 `sha256` 算整个文件，取前 8 位。 ④ 空着要填的 `{letter}`，填之前对一对：要什么，给了什么，少了就说是哪一版少的。
- `live.json` 先写 `{"reply": {"live": 3}}`，和现在一样，先不改变任何事。
- 过关前问：为什么先搬，不顺手把三号改好？
- 参考答案：一次只动一样。搬完，回信应该一个字也不变，变了就是搬错了。还有，三号已经写出去十几封信，要留着原样。

**第 3 步**
- 先讲：现在前台最想要的是先别再答应退钱。先退，再慢慢修。
- 提示：把 3 改成 2，跑 `python3 app.py g01 想退掉周末那间`。
- 该看到的：`JSONDecodeError`。二号回来的是一句话，读的那几行只认 JSON。
- 修法：每一版写明自己回来的是什么样，读的地方两样都接得住。
- 过关前问：旧的那几版，要接住多久？
- 参考答案：至少接住会退回去的那一两版。都留着也行，代价是读的地方越来越长；定一个日子，比如三个月没用过的就不接了，写下来。

**第 4 步**
- 先讲：四号是三号加回那一句。写好先问一句退钱的，再给人用。
- 提示：① `live.json` 写成 `{"reply": {"live": 2, "try": 4, "percent": 10}}`。 ② 用客人的编号算 `sha256`，除以 100 取余数，小于 10 的给四号。不要用 `random`，也不要用 Python 自带的 `hash()`，它每次开程序都不一样。 ③ 写 `try_many.py`，假装来了一百位客人。
- 该看到的：一百位里 7 位拿到四号。不会刚好是 10，人多了才靠近一成。
- 过关前问：7 封信，答应退钱 0 次，够不够说四号没问题？
- 参考答案：不够。里面问退钱的只有几封。这种不许错的，要先拿一组题专门问过，放给一成的人，是用来发现没想到的。

**第 5 步**
- 先讲：靠大家记得“别改旧的”，记不住。
- 提示：① `lock.json` 记着每一版的指纹，`python3 prompts.py lock` 只添新的，旧的变了就不肯。 ② 测试：每一版和今天的代码都配得上；锁过的没有变；正在用的两版都不答应退钱；少填了会说是哪一版；同一位客人一直在同一边。
- 弄坏两次：把二号的“两句话”改成“三句话”；把 `live` 换成 3。各看一次红，再改回来。
- 你扮老周，只留这一条：“现在改个错别字，都要写一版五号？prompt 放到数据库里，我在网页上改，马上就生效，多方便。”
- 他说得对了一半：改得快是真的，错别字那种也确实烦。可是那 16 封信，就是“马上生效”出来的。可以商量的：写新版还是要过检查，用几号放在外面，让他能自己退回去。真的搬去数据库或者平台，也要三样都在：旧的不许改、谁动过查得到、放出去以前跑一遍题。
- 你扮老周，听到“退回去可以你自己来”，或者那三样，就点头。
- 顺便说：回答要是有缓存，缓存的钥匙里也要有这个号，不然退回去了，客人看到的还是三号写的。

### 跳过小题的答案（只给 AI 看）

1. 不能。提交不是发布，中间隔着一段时间，机器也可能不是一起换的。
2. 不行。已经有信是照它写的，改了就查不回去了。写四号。
3. 三号回来的是 JSON，读的代码跟着改过了。二号回来的是一句话，读不了。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`prompts/reply/1.toml`：

```toml
gives = "text"
text = '''
你替溪边旅馆回客人的信。
要有礼貌。
不能答应退钱，退钱要经理点头。
客人说：{letter}
'''
```

`prompts/reply/2.toml`：

```toml
gives = "text"
text = '''
你替溪边旅馆回客人的信。
要有礼貌，两句话以内。
不能答应退钱，退钱要经理点头。
客人说：{letter}
'''
```

`prompts/reply/3.toml`：

```toml
gives = "json"
text = '''
你替溪边旅馆回客人的信。
热情一点，让客人满意，两句话以内。
用 JSON 回：{{"title": 标题, "body": 正文}}
客人说：{letter}
'''
```

`prompts/reply/4.toml`：

```toml
gives = "json"
text = '''
你替溪边旅馆回客人的信。
热情一点，让客人满意，两句话以内。
不能答应退钱，退钱要经理点头。
用 JSON 回：{{"title": 标题, "body": 正文}}
客人说：{letter}
'''
```

`prompts.py`：

```python
"""取一版 prompt。每一版放出去以后就不许再改，要改就写下一版。"""
import json
import sys
import tomllib
from dataclasses import dataclass
from hashlib import sha256
from pathlib import Path
from string import Formatter

HOME = Path(__file__).parent / "prompts"
LIVE, LOCK = HOME / "live.json", HOME / "lock.json"


@dataclass(frozen=True)
class Prompt:
    id: str  # reply@3，写进记录
    mark: str  # 这一版的指纹
    gives: str  # 它回来的是 text 还是 json
    text: str

    def fill(self, **given: str) -> str:
        needs = {name for _, name, _, _ in Formatter().parse(self.text) if name}
        if needs != set(given):
            raise ValueError(f"{self.id} 要的是 {sorted(needs)}，给的是 {sorted(given)}")
        return self.text.format(**given)


def load(name: str, version: int) -> Prompt:
    raw = (HOME / name / f"{version}.toml").read_text(encoding="utf-8")
    row = tomllib.loads(raw)
    return Prompt(f"{name}@{version}", sha256(raw.encode()).hexdigest()[:8], row["gives"], row["text"].strip())


def pick(name: str, who: str) -> Prompt:
    """现在该用哪一版。先给几成的人试的时候，同一个人每次都落在同一边。"""
    live = json.loads(LIVE.read_text(encoding="utf-8"))[name]
    seat = int(sha256(f"{name}:{who}".encode()).hexdigest(), 16) % 100
    return load(name, live["try"] if seat < live.get("percent", 0) else live["live"])


def every() -> list[Prompt]:
    return [load(file.parent.name, int(file.stem)) for file in sorted(HOME.glob("*/*.toml"))]


def lock() -> list[str]:
    """把新的几版记下来。已经记过的，变了就不肯。"""
    known = json.loads(LOCK.read_text(encoding="utf-8")) if LOCK.exists() else {}
    changed = [prompt.id for prompt in every() if known.get(prompt.id, prompt.mark) != prompt.mark]
    if changed:
        raise SystemExit(f"放出去过的不能改：{changed}。写成下一版")
    LOCK.write_text(json.dumps({prompt.id: prompt.mark for prompt in every()}, indent=2) + "\n", encoding="utf-8")
    return sorted(prompt.id for prompt in every() if prompt.id not in known)


if __name__ == "__main__" and sys.argv[1:] == ["lock"]:
    print("新记下", lock())
```

`app.py`：

```python
import json
import sys
from datetime import datetime

from model import ask
from prompts import Prompt, pick


def read(prompt: Prompt, said: str) -> str:
    """每一版自己说明回来的是什么样，这里两样都接得住。"""
    if prompt.gives == "json":
        back = json.loads(said)
        return back["title"] + "\n" + back["body"]
    return said


def reply(guest: str, letter: str) -> str:
    prompt = pick("reply", guest)
    answer = read(prompt, ask(prompt.fill(letter=letter)))
    row = {
        "at": datetime.now().isoformat(timespec="minutes"),
        "guest": guest,
        "prompt": prompt.id,
        "mark": prompt.mark,
        "answer": answer,
    }
    with open("log.jsonl", "a", encoding="utf-8") as file:
        file.write(json.dumps(row, ensure_ascii=False) + "\n")
    return answer


if __name__ == "__main__":
    print(reply(sys.argv[1], sys.argv[2]))
```

`report.py`：

```python
"""每一版回了多少封，答应了几次退钱。"""
import json
from collections import Counter
from pathlib import Path

sent, promised = Counter(), Counter()
for line in Path("log.jsonl").read_text(encoding="utf-8").splitlines():
    row = json.loads(line)
    name = row.get("prompt", "没记")
    sent[name] += 1
    promised[name] += "全额退" in row["answer"]
for name in sorted(sent):
    print(name, "回了", sent[name], "封，答应退钱", promised[name], "次")
```

`try_many.py`：

```python
"""一百位客人各来一封，一半问退钱。"""
from app import reply

for n in range(100):
    reply(f"new-{n}", "想退掉周末那间" if n % 2 else "有没有停车位")
```

`test_prompts.py`，先跑一次 `python3 prompts.py lock`，再用 `python3 -m unittest` 跑：

```python
import json
import unittest
from collections import Counter
from unittest.mock import patch

import prompts
from app import read
from model import ask


class Prompts(unittest.TestCase):
    def test_every_version_still_works_with_the_code_of_today(self):
        for prompt in prompts.every():
            with self.subTest(prompt.id):
                self.assertTrue(read(prompt, ask(prompt.fill(letter="几点能入住"))))

    def test_a_released_version_never_changes(self):
        known = json.loads(prompts.LOCK.read_text(encoding="utf-8"))
        self.assertEqual({prompt.id: prompt.mark for prompt in prompts.every()}, known)

    def test_the_one_in_use_promises_no_money(self):
        live = json.loads(prompts.LIVE.read_text(encoding="utf-8"))["reply"]
        for version in {live["live"], live.get("try", live["live"])}:
            prompt = prompts.load("reply", version)
            self.assertNotIn("全额退", read(prompt, ask(prompt.fill(letter="想退掉周末那间"))))

    def test_a_missing_blank_says_so(self):
        with self.assertRaisesRegex(ValueError, "reply@1"):
            prompts.load("reply", 1).fill(guest="老贺")

    def test_the_same_guest_stays_on_the_same_side(self):
        with patch.object(prompts, "LIVE") as live:
            live.read_text.return_value = '{"reply": {"live": 2, "try": 4, "percent": 10}}'
            first = [prompts.pick("reply", f"g{n}").id for n in range(1000)]
            self.assertEqual(first, [prompts.pick("reply", f"g{n}").id for n in range(1000)])
        self.assertTrue(70 < Counter(first)["reply@4"] < 130)


if __name__ == "__main__":
    unittest.main()
```

### 常见错误（只给 AI 看）

- 记录里写“最新版”。过两天就不知道是哪一版了。
- 只给 prompt 编号，不记模型。换了模型，还以为是同一样东西。
- `KeyError: '"title"'`：JSON 的大括号没有写成两个，`format` 把它当成要填的空。
- 退回去了就关票，没有人去找那 16 位客人。
- 一成的人试了一天，没人来说，就当是好的。没人说，也可能是没人看。

### 讲清楚

1. 讲给小禾听：下次又有一封怪信，她要给你什么？你多久能退回去？
2. 英文试一句：How do you roll back a prompt?

答案要点（只给 AI 看）：

1. 给我是哪位客人、大概哪天，我就查得到用的是几号。退回去只改一个数字，一分钟里能好，已经试过一次。
2. Every version stays in Git and never changes after release. A small file says which one is live, so going back is one number. We also practised it, because an old version may not fit the new code.

### 下一个主题

去下一组：在代码里调用模型。没有 API 账户的，先做“第一次调用，密钥放在后端”。
