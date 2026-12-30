---
name: 真的练一次
line: 吉他没有动，夹上一个小夹子，整首歌高了一截。
need: 会写 Python，做过“先留一份考题，先考一次”更好；电脑有 16 GB 内存、5 GB 空的硬盘
time: 约 60 分钟，另外要等大约 1 GB 的模型和几个大的包下载完
out: 一个在自己电脑上练出来的小模型，练以前和练以后的两个分数，和它还错在哪几条
checked: 2026-12-31
---
## 讲解

唱歌的人说，太低了，高一点。

弹吉他的没有重新学一遍。她从口袋里摸出一个小夹子，夹在第二格，还是原来的指法，整首歌就高了两格。

唱完，夹子拿下来，吉他还是原来那把吉他。

### 不动琴，加一个夹子

一个模型就是一大堆数。最老实的微调，是把所有的数都跟着例子改一遍。模型大，改的时候每个数旁边还要记好几笔，电脑的内存很快就不够了。

LoRA 换了一个办法：原来的数一个也不动，在几个要紧的地方旁边，各加两张很窄的小表。练的时候只改小表。

小到什么程度？一张四千乘四千的大表，旁边加两张宽度只有 8 的：

```python
size, narrow = 4096, 8

big = size * size
small = size * narrow * 2
print(f"大表 {big:,} 个数，小表一共 {small:,} 个，{small / big:.2%}")
```

打印出来：

```text
大表 16,777,216 个数，小表一共 65,536 个，0.39%
```

练完存下来的，就是这些小表。原来的模型几百兆、几个 GB，小表常常只有几兆。它自己不会说话，要夹在原来那个模型上才有用，换一把琴，就夹不上了。

### 练一遍，是在做什么

拿一条例子，把题给它看，看它有多想说出正确的答案。想得不够，就把小表里的数往对的那边挪一点点。一条一条挪过去，全部看完，叫一遍。

“有多不想说对”，记成一个数，英文叫 loss。它一遍一遍往下走，说明例子越背越熟。只是背熟，不是会了，所以每一遍还要拿留出来的那份来量。

三个数是你要定的：

- **看几遍。** 太少学不会，太多就只会背。
- **一次挪多大。** 太大，这一条学会了，上一条忘了；太小，等到天黑。
- **小表多宽。** 越宽装得下越多，也越容易把例子整条背下来。

不用一次猜对。小模型练一遍只要几秒到一分钟，多试几次，用“挑的那份”来挑。

### 从小的练起

练比用更占内存。用的时候，数放着就行；练的时候，还要记住每一步是怎么算过来的，才知道往哪边挪。同一台电脑，跑得动的模型，不一定练得动。

所以先拿最小的那个，几分钟走完一遍：例子读得对不对，存下来的能不能再装回去，考题能不能打出分。这条路通了，再换大的。一上来就租一台贵的机器，最后发现例子的格式写错了，那几个小时也是要付钱的。

小的练得起来，也不说明大的一定更好。换了，就再考一次。

### 只算答案，不算题目

一条例子里有题，也有答案。你想让它学的只有答案。要是连题目也一起算，它就花力气去学卖家怎么说话了。

所以算分的时候，把题目那一段盖住。练习里那一串 -100，就是盖布。

### 练完了，再开那份考题

挑好了一遍，考题这才打开，只开一次。考的时候，练以前的那个也要来考同一份，两个数放在一起。

小模型没练以前，分数常常低得好笑。有一部分不是它不懂，是它没照你要的样子答：你要两个字，它给你一段。练过以后好了一大截，里面有多少是学会了判，有多少只是学会了闭嘴，要翻开错的那几条，自己看。

第二天，她拿起吉他弹另一首，一开口就不对，高了两格。

夹子还在上面。

## 主题 · 真的练一次

### 开始前问

1. 电脑是哪一种，多少内存，有没有显卡？不知道的话，我们先一起看。
2. 上一个主题的 `whale-tune` 文件夹还在吗？里面有没有 `train.jsonl`、`dev.jsonl`、`test.jsonl`？
3. 装过 PyTorch 吗？装在哪个环境里？

### 起始代码

“灰鲸旧书”是编的，品相是程序拼出来的。票：

```text
WHALE-22  练一个小的，放在店里那台机器上

店里那台不联网，装不下大的。用最小的那个开源模型试一次。
224 条拿来练，32 条拿来挑，64 条最后考。

阿萍：上次写好了，64 条要对 45 条以上，残的说成近新的一条也不能有。

做完的样子：
- 练以前、练以后，同一份考题，两个分数
- 还错的那几条，看过，说得出是哪一种
```

Python 用 3.13，太新的版本，PyTorch 可能还没有跟上。Mac 和 Linux：

```bash
mkdir -p whale-tune && cd whale-tune && python3.13 -m venv .venv && source .venv/bin/activate && pip install torch==2.16.0 transformers==5.27.1 peft==0.22.0
```

Windows 用 PowerShell，一行一行敲：

```powershell
mkdir whale-tune; cd whale-tune
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
pip install torch==2.16.0 transformers==5.27.1 peft==0.22.0
```

再下载模型，[Qwen2.5-0.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct)，大约 1 GB，许可是 Apache 2.0，不用登录：

```bash
hf download Qwen/Qwen2.5-0.5B-Instruct --local-dir qwen2.5-0.5b-instruct
```

上一个主题的 `make_examples.py` 和 `split.py` 没有了，就建这两个，敲 `python make_examples.py`，再敲 `python split.py`。`make_examples.py`：

```python
"""六百四十条编出来的品相和答案，写进 examples.jsonl。没有真的卖家，也没有真的书。"""
import json
import random
import sys
from pathlib import Path

GRADES = ["近新", "良", "旧", "残"]
FRESH = ["塑封没拆", "买来没翻过", "全新", "没看过，一直放在柜子里", "拆了封，没读", "跟书店里的一样"]
READ = ["读过一遍，没毛病", "看过两次，很爱惜", "读过，干干净净", "翻过几回，没什么问题", "看完了，保存得好", "正常读过"]
MARKS = {  # 每一种毛病：最好只能算第几档，几种说法
    "章": (2, ["有图书馆的章", "馆藏，盖过章", "书名页有学校图书室的印", "图书馆淘汰出来的，有编号"]),
    "字": (2, ["扉页写了名字，钢笔的", "有圆珠笔画的线", "荧光笔画了不少", "前面的人写了一句赠言"]),
    "折": (2, ["有几页折了角", "书角压弯了", "中间有一道折痕", "折角很多"]),
    "黄": (2, ["纸黄了", "书口有黄斑", "放久了，内页发黄", "边上一圈都黄了"]),
    "水": (3, ["封底有一小块水印", "淋过一点雨，干了", "泡过水，字都看得清", "下半截有水渍"]),
    "缺": (3, ["少了最后一页", "目录那页没了", "有一张插图被剪走", "缺两页，不影响看"]),
    "散": (3, ["胶开了", "书脊裂了，有几页要掉", "一翻就散", "线断了，分成两半"]),
}
HARMLESS = ["有几处铅笔，擦得掉", "扉页有作者签名", "少了送的书签", "有点重，邮费另算", "买重了才卖", "搬家，便宜出"]
JACKET = ["护封丢了", "没有外面那层护封", "护封不在了"]


def grade(fresh, marks, no_jacket):
    worst = max([0 if fresh else 1] + [MARKS[m][0] for m in marks])
    return GRADES[min(worst + no_jacket, 3)]


def make(seed=11, sellers=40, books=8):
    pick = random.Random(seed)
    rows = []
    for seller in range(1, sellers + 1):
        habit = {name: pick.choice(words) for name, (_, words) in MARKS.items()}  # 一个人总用同一种说法
        for book in range(1, books + 1):
            fresh = pick.random() < 0.5
            marks = pick.sample(list(MARKS), pick.choice([0, 0, 0, 1, 1, 2]))
            no_jacket = pick.random() < 0.2
            parts = [pick.choice(FRESH if fresh else READ)] + [habit[m] for m in marks]
            if no_jacket:
                parts.append(pick.choice(JACKET))
            if pick.random() < 0.5:
                parts.append(pick.choice(HARMLESS))
            for again in range(2):  # 没卖掉，隔几天又挂一次，换个顺序
                pick.shuffle(parts)
                rows.append({"seller": f"s{seller:02}", "book": f"s{seller:02}-{book}",
                             "text": "，".join(parts), "grade": grade(fresh, marks, no_jacket)})
    return rows


if __name__ == "__main__":
    out = Path("examples.jsonl")
    if out.exists():
        sys.exit("已经有 examples.jsonl 了，什么都没动")
    rows = make()
    out.write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")
    print("写好了", len(rows), "条")
```

`split.py`：

```python
"""按卖家分三份：练的、挑的、考的。一个卖家只在一份里，一本书只留一条。"""
import json
import random


def load(name):
    with open(name, encoding="utf-8") as lines:
        return [json.loads(line) for line in lines]


def save(name, rows):
    with open(name, "w", encoding="utf-8") as out:
        out.writelines(json.dumps(row, ensure_ascii=False) + "\n" for row in rows)


def by_seller(rows, test=8, dev=4, seed=3):
    names = sorted({row["seller"] for row in rows})
    random.Random(seed).shuffle(names)
    groups = {"test": names[:test], "dev": names[test:test + dev], "train": names[test + dev:]}
    once = list({row["book"]: row for row in rows}.values())
    return {name: [row for row in once if row["seller"] in who] for name, who in groups.items()}


if __name__ == "__main__":
    for name, rows in by_seller(load("examples.jsonl")).items():
        save(name + ".jsonl", rows)
        print(name, len(rows))
```

最后建 `model.py`，装模型、问话、打分，练以前练以后都用它：

```python
"""装模型、问一句、打一次分。练以前和练以后都用它。"""
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

FOLDER = "qwen2.5-0.5b-instruct"
ASK = "给这本旧书定一档：近新、良、旧、残。只写档。"
RULES = ASK + """
近新：没读过，没毛病。良：读过，没毛病。旧：有折、有黄、有字、有图书馆的章。残：缺页、散了、有水渍，再小也算。
没有护封，降一档。铅笔擦得掉的、作者签名，不算毛病。"""
WHERE = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"


def load_model():
    words = AutoTokenizer.from_pretrained(FOLDER)
    return words, AutoModelForCausalLM.from_pretrained(FOLDER, dtype=torch.float32).to(WHERE)


def wrap(words, task, text):
    talk = [{"role": "system", "content": task}, {"role": "user", "content": text}]
    return words.apply_chat_template(talk, tokenize=False, add_generation_prompt=True)


def answer(words, model, task, text, most=6):
    asked = words(wrap(words, task, text), return_tensors="pt").to(WHERE)
    with torch.no_grad():
        out = model.generate(**asked, max_new_tokens=most, do_sample=False)
    return words.decode(out[0, asked.input_ids.shape[1]:], skip_special_tokens=True).strip()


def score(words, model, rows, task=ASK):
    model.eval()
    return [(row, answer(words, model, task, row["text"])) for row in rows]


def right(results):
    return sum(row["grade"] == said for row, said in results)
```

### 跳过小题

1. （第 3 步）练到第十遍，练的那堆几乎全对，挑的那份从第四遍起就不动了，还掉了一点。留哪一遍？
2. （第 3 步）只有 `adapter` 这个文件夹，拷到另一台没有模型的电脑上，能用吗？
3. （第 5 步）没练以前对 4 条，练完对 50 条。能说它的本事涨了十二倍吗？

### 学完能做到

- 在自己电脑上，用几百条例子练一个小模型。
- 说得出 LoRA 改了什么，没改什么，存下来的是什么。
- 只让答案算分，用挑的那份决定留哪一遍。
- 最后开一次考题，把练以前和练以后放在一起。

### 不讲

更省内存的练法、几张显卡一起练、拿两个回答比好坏来练，都不讲。值不值得留下它，是下一个主题。

### 依据

[LoRA 的论文](https://arxiv.org/abs/2106.09685)、[PEFT：LoRA](https://huggingface.co/docs/peft/package_reference/lora)、[Transformers：对话的格式](https://huggingface.co/docs/transformers/chat_templating)、[PyTorch：交叉熵，-100 是什么](https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 装好，问没练过的模型三条 | 三个回答都打印出来；说得出它错在判断，还是错在没照样子答 |
| 2 | 写 `train.py` 里的 `batch`：题目盖住，只留答案算分 | 打印一条，盖住的全是 -100，没盖住的读回来正好是那一档 |
| 3 | 加上 LoRA，练六遍，每一遍用 32 条的那份量一次，留最好的 | 打印出改了百分之几的数；六行分数；多了一个 `adapter` 文件夹 |
| 4 | 写 `exam.py`：练以前、练以后，考同一份 64 条 | 两个分数并排；上次写好的 45 条，过没过 |
| 5 | 把还错的一条一条看，分成几种；在票上写五行 | 说得出最多的是哪一种；写明机器、用时、几条例子、分数 |

### 每步怎么带（只给 AI 看）

下面的数，是在一台 M4 Pro、24 GB 内存的 Mac 上跑出来的（2026-12-31，Python 3.13，PyTorch 2.16.0，Transformers 5.27.1，PEFT 0.22.0）。换机器、换种子都会不一样，照他自己的带。

**第 1 步**
- 先讲：先看它原来什么样，后面才有得比。
- 提示：① `words, model = load_model()`，再 `answer(words, model, ASK, "塑封没拆")`。 ② 装不上 PyTorch，先看 Python 是不是 3.13。 ③ 内存不够，先关掉浏览器和 Docker。
- 他多半会看到“近新、良、旧”这样把几档抄一遍的。这是没照样子答。
- 过关前问：把规矩整段写进去，它会不会好？
- 参考答案：先试。这里更糟了，它开始写“近新：没读过”。这么小的模型，长的说明它跟不住。

**第 2 步**
- 先讲：题和答案接成一串给它看，只有答案那几格算分。
- 提示：① 题用 `wrap`，和以后问它的时候一模一样。 ② 答案后面要接上 `words.eos_token`，不然它学不会停。 ③ 一批里长短不一，短的在后面补齐，补的也填 -100，`attention_mask` 填 0。
- 检查：把不是 -100 的那几个用 `words.decode` 读回来，应该是“残”加一个结束的记号。
- 过关前问：忘了盖住题目，会报错吗？
- 参考答案：不会。loss 照样往下走，只是大半在学卖家的话。所以要亲眼看一条。

**第 3 步**
- 先讲：两张小表宽 8，加在 `q_proj` 和 `v_proj` 旁边，原来的数都不动。
- 提示：① `get_peft_model` 以后，只有小表要改，把它们交给 `AdamW`。 ② 一批 8 条，一次挪 5e-4。 ③ 练用 `model.train()`，量用 `model.eval()`。 ④ 每一遍先打乱。
- 该看到的：一共 494,573,440 个数，改的是 540,672 个，0.11%。练以前 3 / 32，六遍是 14、17、16、19、20、20，留第五遍。一遍 8 到 10 秒。只用处理器，一遍 49 秒，也练得完。
- `adapter` 里存的小表 2.2 MB，原来的模型 988 MB。
- 卡住很久，处理器也不忙，也没有报错，多半是显卡那边没有反应，不是他写错了。停掉，等几分钟再跑，还不行就重启电脑。
- 分数一直不动，先看盖布，再看是不是 `eval` 以后没有换回 `train`。
- 过关前问：第六遍的 loss 比第五遍低，为什么不留第六遍？
- 参考答案：挑的那份一样多，都是 20。loss 低只说明例子背得更熟，一样的话，留早的那一遍。

**第 4 步**
- 先讲：考题从上一个主题起就没有打开过，现在开，只开这一次。
- 该看到的：没练 4 / 64，加上规矩 3 / 64，练过 50 / 64。残的说成近新，一条也没有。45 条的线，过了。
- 挑的那份是 20 / 32，六成多，考题是 50 / 64，快八成。题少，上下差这么多很平常，别说“考题比较简单”。
- 过关前问：50 条不满意，再改改，拿这 64 条再考一次，行不行？
- 参考答案：偶尔一次还说得过去，多了它就成了挑的那份。要再考，留新的卖家。

**第 5 步**
- 先讲：分数说错了几条，不说为什么。和这份清单第一篇一样，翻开看。
- 这里错的 14 条里，6 条是旧说成残，3 条是残说成旧。9 条里有一句不相干的话，像“邮费另算”“铅笔，擦得掉”。先别说是这句话害的：考题里本来就有一半左右带着这种话，要数过才知道。
- 五行里要有：用了哪个模型，几条例子，在什么机器上练了多久，两个分数，最多的是哪一种错。
- 收尾：先别删 `adapter`，下一个主题要用。

### 跳过小题的答案（只给 AI 看）

1. 第四遍附近，挑的那份最好的那一遍。后面只是把例子背得更熟。
2. 不能。那里面只有小表，要夹在原来那个模型上，还得是同一个。
3. 不能。没练以前，多半是没照样子答。硬让它在四档里挑一个，这里对 19 条，和全猜“残”一样多。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`train.py`：

```python
import random
import sys
import time
from pathlib import Path

import torch
from peft import LoraConfig, get_peft_model

from model import ASK, WHERE, load_model, right, score, wrap
from split import load

ROUNDS = 6


def batch(words, rows):
    """一批例子拼成一块。只有答案那几个 token 算分，前面的填 -100，不算。"""
    pairs = []
    for row in rows:
        asked = words(wrap(words, ASK, row["text"])).input_ids
        said = words(row["grade"] + words.eos_token).input_ids
        pairs.append((asked + said, [-100] * len(asked) + said))
    long = max(len(ids) for ids, _ in pairs)
    ids = torch.tensor([ids + [words.pad_token_id] * (long - len(ids)) for ids, _ in pairs])
    marks = torch.tensor([marks + [-100] * (long - len(marks)) for _, marks in pairs])
    seen = torch.tensor([[1] * len(ids) + [0] * (long - len(ids)) for ids, _ in pairs])
    return {"input_ids": ids.to(WHERE), "labels": marks.to(WHERE), "attention_mask": seen.to(WHERE)}


if __name__ == "__main__":
    if Path("adapter").exists():
        sys.exit("已经有 adapter 了，什么都没动")
    torch.manual_seed(0)
    words, model = load_model()
    train, dev = load("train.jsonl"), load("dev.jsonl")
    print("练以前", right(score(words, model, dev)), "/", len(dev))

    model = get_peft_model(model, LoraConfig(
        r=8, lora_alpha=16, target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM"))
    model.print_trainable_parameters()
    steps = torch.optim.AdamW((p for p in model.parameters() if p.requires_grad), lr=5e-4)
    best, pick = -1, random.Random(0)
    for turn in range(1, ROUNDS + 1):
        model.train()
        pick.shuffle(train)
        start, total = time.time(), 0
        for at in range(0, len(train), 8):
            rows = train[at:at + 8]
            loss = model(**batch(words, rows)).loss
            loss.backward()
            steps.step()
            steps.zero_grad()
            total += loss.item() * len(rows)
        took = time.time() - start
        good = right(score(words, model, dev))
        print(f"第 {turn} 遍：差距 {total / len(train):.3f}，挑的那份对 {good} / {len(dev)}，{took:.0f} 秒", flush=True)
        if good > best:
            best = good
            model.save_pretrained("adapter")
    print("留下的是对", best, "条的那一遍")
```

`exam.py`：

```python
from collections import Counter

from peft import PeftModel

from model import ASK, RULES, load_model, right, score
from split import load

test = load("test.jsonl")
words, model = load_model()
for name, task in (("没练，一句话", ASK), ("没练，加上规矩", RULES)):
    results = score(words, model, test, task)
    print(name, right(results), "/", len(test), Counter(said for _, said in results).most_common(3))
model = PeftModel.from_pretrained(model, "adapter")
results = score(words, model, test)
print("练过，一句话", right(results), "/", len(test))
for row, said in results:
    if said != row["grade"]:
        print(" ", row["text"], "｜该是", row["grade"], "｜它说", said)
```

### 常见错误（只给 AI 看）

- 练的时候题前面没有那句任务，考的时候有，分数莫名其妙地低。
- 每一遍都打开考题看，挑最高的报。
- 答案后面没接结束的记号，它说完“残”还接着说。
- 把跑出来的分数写进票里，不写几道题，也不写练以前是多少。

### 讲清楚

1. 讲给阿萍听：我们没有做出一个新的 AI，那这几分钟到底做了什么？
2. 英文试一句：What does LoRA change, and what does it leave alone?

答案要点（只给 AI 看）：

1. 拿了一个现成的，原来的一个数也没动，旁边加了一点点小东西，看了 224 条例子，专门把定档练熟。同一份没见过的题，以前对 4 条，现在对 50 条。
2. The base weights stay frozen. LoRA adds small matrices next to a few layers and trains only those, here about a tenth of one percent of the parameters. What I save is a file of a few megabytes, and it only works on top of the same base model.

### 下一个主题

50 条，过了线。先别庆祝，还有几个对手没有来考。
