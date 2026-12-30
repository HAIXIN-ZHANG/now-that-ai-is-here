---
name: 比一比，什么时候该扔
line: 花了一个星期天做的手机架，输给了一本书。
need: 做过“真的练一次”，`whale-tune` 和里面的 `adapter` 还在
time: 约 55 分钟
out: 一张几种办法并排的表，和一页“留还是扔、谁来管、看到什么就扔”的决定
checked: 2026-12-31
---
## 讲解

爸爸花了一个星期天，给手机做了一个木头架子。量过尺寸，磨过边，上了两遍油，手机放上去，严丝合缝。

他叫大家来看。妈妈说好看，顺手把自己的手机靠在一本厚书上，接着看她的戏。

两部手机，看着一样稳。

### 该来考的，不止它一个

练完的模型，比练以前好了一大截，这几乎是一定的。可是没有人会在“练过的”和“没练过的同一个”中间选。真要选的时候，桌上还有别的：

- 大一号的模型，不练，规矩写清楚。
- 二十行普通的程序，看字就判。
- 现在正在做这件事的那个人。

都拿同一份考题来考。它要赢的是这几个，不是昨天的自己。

### 练一次，不算数

练的时候有一点运气在里面：例子先看哪条后看哪条，小表一开始填的是什么数。同样的例子再练两次，分数会上下跳。

只练一次，你不知道拿到的是平常那一次，还是运气好的那一次。所以至少练三次，把三个分数都写出来。两种办法差的那几条，要是比它自己上下跳的还少，就别说谁赢了。

也别只比总分。两个都错十条，一个错在把好书说差了，卖家来信抱怨一句；一个错在把缺页的说成全新，客人退货。总分一样，后一个不能要。

### 换一种说法，还认得吗

考题和例子，常常是同一批人、同一段日子里来的。上线以后，会有人用谁都没用过的说法。

所以另外写十来条新的，自己写，不翻例子。它在老考题上对八成，在这十几条上对一半，你就知道，它学到的有多少是道理，有多少是口头禅。

### 有没有把别的忘了

专心练一件事，别的事有时会变差。只让它做这一件，不要紧。要是它还得回信、翻译，那几样也要考。练得越久、例子越窄，越要看。

### 它要人养

架子做好了，就不用管了。模型不是。

```python
rows, minutes, wage = 300, 1.5, 40

for name, share in (("例子全看一遍", 1), ("只看受影响的一成", 0.1)):
    hours = rows * share * minutes / 60
    print(f"{name}：{hours:.2f} 小时，{hours * wage:.0f} 块")
```

打印出来：

```text
例子全看一遍：7.50 小时，300 块
只看受影响的一成：0.75 小时，30 块
```

这里的数是编的，算法是真的：规矩改一条，写在说明里的，改一行。练进去的，要找出受影响的例子，改答案，重练，重考。练只要几分钟，前后的那些要人。

还有一件事，自己说了不算：它夹在哪个模型上。原来那个模型不再更新了，你想换个新的，小表带不过去，从头再练。

### 什么时候扔

留下来以前，就把这几句写好，到时候照着做，不用再吵一次：

- 规矩改了，还没有重练，先停用。
- 有更省事的办法，在同一份考题上不比它差。
- 没有人负责它了。
- 每个月新抽几十条来考，掉到线下面。

扔的是模型。考题、例子、怎么练的记录，都留着。哪天再要练，从那里开始，一个下午就够了。

一年以后，爸爸换了新手机，厚了两毫米，架子放不进去。

架子没有扔，现在放在厨房，夹着外卖的单子。那本书，妈妈已经看完了，换了一本更厚的。

## 主题 · 比一比，什么时候该扔

### 开始前问

1. 上一个主题练出来的 `adapter` 还在吗？考题对了几条？
2. 你做过什么东西，做的时候很得意，后来发现有更省事的办法？
3. 电脑上有 Ollama 和 `qwen3:1.7b` 吗？没有也行，第 2 步会少一行。

### 起始代码

“灰鲸旧书”是编的。票：

```text
WHALE-23  留下它吗

64 条对 50 条，过了线。小岳想明天就装到店里去。

老秦：那几条错的我看了，有的我闭着眼睛都不会错。
还有，下个月起，没有护封的不再降档。

阿萍：给我一页纸。留，还是不留。留的话谁管，不留的话用什么。
```

接着用 `whale-tune`，先打开它的环境：Mac 和 Linux 敲 `source .venv/bin/activate`，Windows 敲 `.venv\Scripts\Activate.ps1`。里面要有上一个主题的 `make_examples.py`、`split.py`、`model.py`、`test.jsonl` 和 `adapter`。缺了的，先回上一个主题。

再建 `new.py`，原样贴进去：

```python
"""十二条新写的说法，练的时候一条也没有；三件和旧书没关系的小事；还有一条改了的规矩。"""
import make_examples

NEW = [
    ("虫子蛀了一个洞，缺了半个字", "残"), ("咖啡洒过，第三章都是褐色的", "残"),
    ("书皮掉了，里面一页一页是松的", "残"), ("小孩拿蜡笔涂了两页", "旧"),
    ("图章盖在封面上，某某中学藏书", "旧"), ("前主人用红笔打了很多勾", "旧"),
    ("晒得发白，纸也脆了", "旧"), ("地铁上看完的，一点没坏", "良"),
    ("看了三天，很小心", "良"), ("朋友送的，一页没看", "近新"),
    ("刚到手，包装还在", "近新"), ("作者在第一页写了名字，我没看过", "近新"),
]
OTHER = [
    ("把下面这句话翻译成英文，只写译文。", "这本书明天寄出。"),
    ("用一句话回答客人。", "你们周日开门吗？我们周日十点开门。"),
    ("这句话里有几本书？只写数字。", "我买了三本小说。"),
]


def after_change(rows):
    """新规矩：没有护封，不再降档。把每一条该是第几档重算一遍。"""
    old = make_examples.grade
    make_examples.grade = lambda fresh, marks, no_jacket: old(fresh, marks, False)
    now = {row["text"]: row["grade"] for row in make_examples.make()}
    make_examples.grade = old
    return [{**row, "grade": now[row["text"]]} for row in rows]
```

### 跳过小题

1. （第 1 步）练过的在考题上对九成，在新写的二十条上对十一条。先相信哪一个？
2. （第 2 步）普通程序和练过的，分数一样。留哪个？
3. （第 4 步）原来那个模型出了新版，更聪明。把 `adapter` 夹上去，行不行？

### 学完能做到

- 用同一份考题，把练过的和几种更省事的办法放在一起比。
- 用没见过的说法，看它学到的是道理还是口头禅。
- 说得出规矩改一条，各种办法要多少工夫跟上。
- 写一页决定，带着谁来管，和看到什么就扔。

### 不讲

怎样把它装成一个很多人同时用的服务，怎样把小表并进原来的模型，都不讲。

### 依据

[OpenAI：先试说明和例子，换模型以前先量](https://developers.openai.com/api/docs/guides/model-optimization)、[PEFT：LoRA](https://huggingface.co/docs/peft/package_reference/lora)、[Ollama：让回答照一个样子](https://docs.ollama.com/capabilities/structured-outputs)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `compare.py`：练过的，在考题、十二条新说法、三件小事上各考一次 | 三样都有结果；说得出新说法里它最不会哪一种 |
| 2 | 写 `words_only.py`：二十来行，看字判档，只许看 `train.jsonl` 来写；有 Ollama 的，再考大一号的 | 每种办法都有考题和新说法两个分数，摆成一张表 |
| 3 | 换一个种子再练两次，各考一次 | 三个分数并排；说得出“50 条”该怎么说才老实 |
| 4 | 用 `after_change` 换上新规矩，再考一次；算算各要改什么 | 有新规矩下的分数；每种办法写一句“要跟上，得做什么” |
| 5 | 写 `decision.md`，一页以内；回一条评论；照决定收拾 | 阿萍的四个问题都答了；扔掉的和留下的各是什么，写得清 |

### 每步怎么带（只给 AI 看）

下面的数，是在一台 M4 Pro、24 GB 内存的 Mac 上跑出来的（2026-12-31）。对方的会不一样，照他自己的带。

**第 1 步**
- 先讲：上一个主题只看了考题。考题里的话，和例子是同一个程序拼出来的。
- 该看到的：考题 50 / 64，新说法 7 / 12，一条 0.05 秒。虫蛀、散了的书皮、蜡笔、红笔、晒白，这几种它都没认出来。
- 三件小事：翻译和回客人都还行，数书从“3”变成了“三”。这里没有明显变差；三件太少，只能说这三件没坏。
- 过关前问：十二条里对 7 条，能说它只有五成八吗？
- 参考答案：不能说得这么准，十二条太少。只能说，碰到新说法，它靠不住。

**第 2 步**
- 先讲：先写最省事的那个。写不过它，后面就不用比了。
- 提示：① 每一档记一串字，看到就往坏的那边走。 ② “没看过”里有“看过”两个字，先拿掉。 ③ 有“护封”两个字，再降一档。 ④ 不许看考题来加字，不然它也是背的。
- 该看到的：参考的那份程序，考题 59 / 64，新说法 7 / 12。它赢了练过的。
- 必讲：这里的品相是程序拼的，说法就那几十种，看字的办法占了便宜。真人写的话乱得多，它不会赢这么多，也许会输。所以要自己量，不能抄这个结论。
- 大一号的：开着 Ollama，跑 `bigger.py`，规矩、五个例子，再用 `format` 让它只能在四档里挑。这里是考题 31 / 64，新说法 5 / 12，一条 0.16 秒。不加 `format`，它一条也没照样子答。
- 过关前问：看字的程序，新说法也只对 7 条。它和练过的，错法有什么不一样？
- 参考答案：它不认得的字，就当没有毛病，错在哪个字，一找就找到，加一个字就好。练过的说不出为什么。

**第 3 步**
- 提示：把 `train.py` 里 `manual_seed` 和 `random.Random` 的 0 换成 1，再换成 2；每次先把 `adapter` 改个名字收好，不要盖掉。
- 该看到的：50、53、46。同样的例子，同样的办法，只换了种子。
- 老实的说法：“练了三次，64 条里对 46 到 53 条。”只报 53 的，是在挑。
- 过关前问：看字的程序，要不要也跑三次？
- 参考答案：不用，它每次都一样。这也是它的好处。

**第 4 步**
- 该看到的：考题里有 8 条的答案变了。练过的那个，掉到 44 / 64；看字的程序，`jacket_matters` 改成 `False`，还是 59。
- 要跟上：程序改一处；大一号的改说明里一句；练过的，要把 224 条里有护封的都找出来，改答案，重练，再拿新的考题考。
- 过关前问：下个月 1 号规矩就改，模型 5 号才练好，中间四天怎么办？
- 参考答案：停用，先用别的办法，或者人来定。旧模型不会自己知道规矩改了。

**第 5 步**
- 参考的决定：不装。先用看字的程序，它不认得的字，交给老秦；真的卖家说法多了，看字的跟不上，再拿出来谈。什么数算跟不上，要写出来，比如“一个月里交给老秦的超过三成”。
- 他决定留，也可以，只要有谁来管、每个月怎么考、新规矩哪天练进去、掉到几条就停。
- 小岳的评论：“都练好了，不用多可惜。要不两个一起用，有一个说残就算残？”
- 要他答出：可以试，可是要拿考题量，看多抓住几条残的，又冤枉了几条好的，还要养两样东西。花掉的那个下午，不是留下它的理由。
- 收拾：决定不留的，把三个 `adapter` 文件夹删掉，先看清路径，是 `whale-tune` 里面的。考题、例子、`train.py` 和这页决定都留着。

### 跳过小题的答案（只给 AI 看）

1. 新写的那二十条更像明天会来的，所以别照九成去说。再多写些新的来量。
2. 普通程序。看得懂，改得快，不用显卡，每次都一样。
3. 不行。小表是照着原来那个模型练的，换了要重练。大小碰巧对得上，也不能当它对。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`compare.py`：

```python
import time

from peft import PeftModel

from model import answer, load_model, right, score
from new import NEW, OTHER, after_change
from split import load

words, model = load_model()
before = [answer(words, model, task, text, 30) for task, text in OTHER]
tuned = PeftModel.from_pretrained(model, "adapter")

test = load("test.jsonl")
start = time.time()
results = score(words, tuned, test)
print("考题", right(results), "/", len(test), f"一条 {(time.time() - start) / len(test):.2f} 秒")
print("残的说成近新", sum(row["grade"] == "残" and said == "近新" for row, said in results))
print("改了规矩", right(score(words, tuned, after_change(test))), "/", len(test))

results = score(words, tuned, [{"text": text, "grade": grade} for text, grade in NEW])
print("新说法", right(results), "/", len(NEW))
for row, said in results:
    if said != row["grade"]:
        print("  ", row["text"], "｜该是", row["grade"], "｜它说", said)
for (task, text), old in zip(OTHER, before):
    print(task, "｜练以前", old, "｜练以后", answer(words, tuned, task, text, 30))
```

`words_only.py`：

```python
from new import NEW, after_change
from split import load

GRADES = ["近新", "良", "旧", "残"]
READ = ["读过", "看过", "翻过几回", "看完"]
WORST = {"旧": ["章", "图书馆", "图书室", "钢笔", "圆珠笔", "荧光笔", "赠言", "折", "压弯", "黄"],
         "残": ["水", "雨", "少了最后", "没了", "剪走", "缺", "胶", "掉", "散", "断"]}


def by_words(text, jacket_matters=True):
    text = text.replace("没看过", "")
    worst = 1 if any(word in text for word in READ) else 0
    for grade, found in WORST.items():
        if any(word in text for word in found):
            worst = max(worst, GRADES.index(grade))
    return GRADES[min(worst + (jacket_matters and "护封" in text), 3)]


if __name__ == "__main__":
    test = load("test.jsonl")
    print("考题", sum(by_words(row["text"]) == row["grade"] for row in test), "/", len(test))
    print("新说法", sum(by_words(text) == grade for text, grade in NEW), "/", len(NEW))
    print("改了规矩", sum(by_words(row["text"], False) == row["grade"] for row in after_change(test)), "/", len(test))
```

`bigger.py`，要先开着 Ollama，里面有 `qwen3:1.7b`：

```python
import json
import time
import urllib.request

from new import NEW
from split import load

RULES = """给这本旧书定一档：近新、良、旧、残。
近新：没读过，没毛病。良：读过，没毛病。旧：有折、有黄、有字、有图书馆的章。残：缺页、散了、有水渍，再小也算。
没有护封，降一档。铅笔擦得掉的、作者签名，不算毛病。
例子：
全新，铅笔写了页码 → 近新
读过，护封丢了 → 旧
没看过，有图书馆的章 → 旧
读过，缺一页 → 残
读过，没毛病 → 良"""
SHAPE = {"type": "object", "required": ["grade"],
         "properties": {"grade": {"type": "string", "enum": ["近新", "良", "旧", "残"]}}}


def ask(text):
    body = {"model": "qwen3:1.7b", "system": RULES, "prompt": text, "stream": False, "think": False,
            "format": SHAPE, "options": {"num_ctx": 2048, "temperature": 0}}
    request = urllib.request.Request("http://127.0.0.1:11434/api/generate", json.dumps(body).encode(),
                                     {"content-type": "application/json"})
    with urllib.request.urlopen(request, timeout=300) as got:
        return json.loads(json.load(got)["response"])["grade"]


if __name__ == "__main__":
    ask("全新")
    test = load("test.jsonl")
    start = time.time()
    good = sum(ask(row["text"]) == row["grade"] for row in test)
    print("大一号，加规矩和例子", good, "/", len(test), f"一条 {(time.time() - start) / len(test):.2f} 秒")
    print("新说法", sum(ask(text) == grade for text, grade in NEW), "/", len(NEW))
```

### 常见错误（只给 AI 看）

- 只和没练过的自己比，写“提高了十二倍”。
- 练了三次，只报最好的一次。
- 看着考题给程序加字，加到全对。
- 写成“微调不如关键词”。只在这份拼出来的数据上是这样。

### 讲清楚

1. 讲给小岳听：对 50 条，过了线，为什么还是不装？
2. 英文试一句：You fine-tuned a model. When would you throw it away?

答案要点（只给 AI 看）：

1. 过线，只说明它有用。同一份考题，二十来行程序对 59 条，下个月改规矩，改一处就跟上了。它要重练，还要有人养。考题和例子都留着，哪天说法多到程序跟不上，再来一次很快。
2. When something simpler scores as well on the same test set, when the policy it learned has changed, when nobody owns it, or when fresh samples show it slipping. I keep the test set, the data and the training script, so I can rebuild it if I need to.

### 下一个主题

这份清单到这里就完了。最值得留下的，也许是第一篇的那张表：先翻开错的那几条。
