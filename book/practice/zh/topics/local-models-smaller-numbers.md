---
name: 把数记得粗一点：量化省了什么，丢了什么
line: 绣到八种颜色，还是外公；绣到三种，是一只茶壶。
need: 会写 Python，懂一点“模型是一大堆数”；空着 4 GB 内存和 5 GB 硬盘。做过“真的练一次”的，模型和包都现成
time: 约 55 分钟，另外要等大约 1 GB 的模型和几个大的包下载完
out: 一张自己量的“几位、多大、对几题”的表，和一句说得清该下载哪一个的话
checked: 2026-12-31
---
## 讲解

奶奶照着一张照片绣外公，十字绣，一格一针。

照片里的颜色有几万种。绣线的盒子里有四十种。奶奶眯着眼睛，挑最近的那一种。

绣好了，挂在墙上，进门的人都说，像，太像了。

### 每个数，挑最近的那一格

模型是一大堆数，每个数记得很细。记得细，占地方。量化就是给它们一把格子少的尺子，每个数挪到最近的那一格上，只记是第几格。

八位有两百多格，四位有十几格，两位只剩三四格。从零往两边各数一半：

```python
numbers = [0.12, -0.03, 0.41, -0.38, 0.07, 0.88, -0.22, 0.15]

for bits in (8, 4, 3, 2):
    top = 2 ** (bits - 1) - 1
    step = max(abs(one) for one in numbers) / top
    print(bits, "位：", *(f"{round(one / step) * step:.2f}" for one in numbers))
```

打印出来：

```text
8 位： 0.12 -0.03 0.41 -0.38 0.07 0.88 -0.22 0.15
4 位： 0.13 0.00 0.38 -0.38 0.13 0.88 -0.25 0.13
3 位： 0.00 0.00 0.29 -0.29 0.00 0.88 -0.29 0.29
2 位： 0.00 0.00 0.00 0.00 0.00 0.88 0.00 0.00
```

八位的，看不出动过。四位的，有的挪了一点。两位的，只剩一个最大的还站着，别的都坐下了。

### 一把尺子管几个数

看那个 0.88。它一个人很大，尺子就得拉长，格子跟着变宽，小的那些全挤到零上去了。

所以不会整个模型用一把尺子。常见的做法是几十个数分一小堆，每堆自己量一把。哪一堆里没有大个子，格子就细一点。

奶奶也是这样绣的，脸上那一块，单独配了七种肉色；背景一整片，两种就够。

代价是，每堆还要记下自己那把尺子一格多宽。所以“四位”的文件，摊到每个数上，总比四位多一点。真的文件里还有几处特别要紧的，会留得细些。名字像 `Q4_K_M` 的，开头那个 4 说的是大概几位，后面几个字母，说的是用哪一套办法配。

### 省的是地方，常常也省时间

同一个模型，qwen3 的 1.7b，网站上摆着三种（2026 年 12 月 31 日看的）：

| 名字里写着 | 多大 |
|---|---|
| `fp16` | 4.1 GB |
| `q8_0` | 2.2 GB |
| `q4_K_M` | 1.4 GB |

答一个字，要把这一大堆数从内存里过一遍。堆小了，搬得也快。不过快多少，看机器，要自己量。

省不了的是对话那一块。你和它说得越长，那一块越大，跟这里的几位没有关系。

### 丢掉的那些，去哪儿看

它不会变成“什么都差一点点”。多半是，从前答对的，还是对；本来就勉强的那几样，先掉。算数、少见的名字、长一点的规矩，常常走在前面。

再往下压，也不是慢慢变笨。到了某一格，它忽然开始说胡话。那一格在哪里，每个模型不一样，小的来得早。

所以别只问别人“四位的行不行”。拿自己的题，原来的考一遍，压过的考一遍。总分一样，还要看是不是同样的那几题：分数没变，说的话可能已经换了一半。

后来盒子里的线不够了，奶奶又绣了一幅小的，八种颜色。还是像。

堂妹也要学，拿了三种颜色，绣了两个月。

我们都说，这只茶壶绣得真好。

## 主题 · 把数记得粗一点：量化省了什么，丢了什么

### 开始前问

1. 你下载过本地的模型吗？名字里有没有 `Q4`、`Q8` 这样的字？当时怎么挑的？
2. 电脑是哪一种？内存和硬盘各空着多少？

### 起始代码

“半夏动物医院”是编的。票：

```text
VET-26  前台那台，能不能下最小的

小岑：同一个模型有三种大小，我想给前台那台下最小的。
我还看到有人放两位的，才几百兆！
院长：小了会不会变笨？你先弄明白，再告诉我下哪一个。

做完的样子：
- 自己压过一次，有一张表
- 说得出从哪里开始不能用
- 说得出这张表，管不管得着前台要用的那个模型
```

不会去改 Ollama 里的那个。这里另拿一个更小的来压，压的过程看得见。

Python 用 3.13，太新的版本，PyTorch 可能还没有跟上。做过“真的练一次”的，在 `whale-tune` 里打开环境，直接用它的包和模型。没有的，Mac 和 Linux：

```bash
mkdir -p vet-squeeze && cd vet-squeeze && python3.13 -m venv .venv && source .venv/bin/activate && pip install torch==2.16.0 transformers==5.27.1
```

Windows 用 PowerShell，一行一行敲：

```powershell
mkdir vet-squeeze; cd vet-squeeze
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
pip install torch==2.16.0 transformers==5.27.1
```

再下载模型，[Qwen2.5-0.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct)，大约 1 GB，许可是 Apache 2.0，不用登录：

```bash
hf download Qwen/Qwen2.5-0.5B-Instruct --local-dir qwen2.5-0.5b-instruct
```

建 `quiz.py`，原样贴进去：

```python
"""二十道小题：题，对的回答里一定有的字。竖线隔开的，有一个就算对。"""

QUIZ = """法国的首都是哪里？ 巴黎
日本的首都是哪里？ 东京
澳大利亚的首都是哪里？ 堪培拉
水的化学式是什么？ H2O|H₂O
冰融化以后变成什么？ 水
太阳从哪边升起？ 东
一年有几个月？ 12|十二
一个星期有几天？ 7|七
一小时有多少分钟？ 60|六十
三角形有几条边？ 3|三
7加5等于几？ 12|十二
9乘以6等于几？ 54|五十四
100减去37等于几？ 63|六十三
“高”的反义词是什么？ 低|矮
英文 apple 是什么意思？ 苹果
英文 water 是什么意思？ 水
“谢谢”用英文怎么说？ hank
《红楼梦》的作者是谁？ 曹雪芹
《静夜思》是谁写的？ 李白
中国最长的河是哪一条？ 长江"""
QUIZ = [line.rsplit(" ", 1) for line in QUIZ.splitlines()]
```

### 跳过小题

1. （第 1 步）一个模型有八十亿个数，从 16 位压到 4 位，文件大概从多大变成多大？
2. （第 3 步）压完以后，二十题对的比原来还多两题。是不是压一压更聪明了？
3. （第 5 步）说话占的那块内存太大，装不下。换一个位数更少的文件，那一块会变小吗？

### 学完能做到

- 用十几行代码，把一堆数压到几位，说得出每一步丢了什么。
- 算出压完多大，知道为什么比“位数乘个数”大一点。
- 用同一份题，量出从哪里开始不能用。
- 看得懂下载页上的名字，挑一个，再说清楚还没试过什么。

### 不讲

真的工具怎样挑哪几处留细一点，边练边压，都不讲。这里的办法是最笨的那种，真的工具压到四位，通常会比它好。

### 依据

[llama.cpp：量化的工具和说明](https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md)、[Transformers：量化是什么](https://huggingface.co/docs/transformers/main/en/quantization/concept_guide)、[qwen3 有哪些大小](https://ollama.com/library/qwen3/tags)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `rough`：几个数共用一把尺子，挪到最近的格子上；先拿八个数试 | 8、4、3、2 位各打印一行；指得出哪几个变成了零 |
| 2 | 写 `load` 和 `answer`，原样的模型考一遍二十题 | 有一个底分；错的那几题看过 |
| 3 | 压到 8、6、5、4、3 位，各考一遍 | 有一张表：多大，对几题，几题和原来说的不一样 |
| 4 | 还是 4 位，改成一整排共用一把尺子，再考 | 说得出小了多少，对的少了多少，为什么 |
| 5 | 敲 `ollama show qwen3:1.7b`，看它是几位的；在票上写该下哪一个，再回一条评论 | 有一个选择；写明二十题管不管得着前台那件事 |

### 每步怎么带（只给 AI 看）

下面的数，是在一台 M4 Pro、24 GB 内存的 Mac 上跑出来的（2026-12-31，torch 2.16.0，transformers 5.27.1）。只用处理器再跑一遍，分数一样。别的机器可能差一两题，照他自己的带。

**第 1 步**
- 先讲：八个数里最大的是 0.88，尺子就从零拉到它。
- 提示：① 几位，就有 2 的几次方个格子，正的一边是 `2 ** (bits - 1) - 1` 格。 ② 一格多宽，是最大的那个除以格数。 ③ 每个数除以格宽，四舍五入，再乘回来。
- 过关前问：把 0.88 拿走，3 位的那一行会怎样？
- 参考答案：最大的变成 0.41，格子窄了一半多，小的那几个有的就不会变成零了。请他真的拿走试一下。

**第 2 步**
- 提示：① `do_sample=False`，每次都挑最可能的那个字，好比。 ② 回答里有那个字就算对，粗一点没关系，可是要自己读一遍。
- 该看到的：988 MB，对 16 题。原来就不会 9 乘以 6，说 24；也以为最长的河是黄河。
- 必讲：底分不是满分。它原来就错的，不能算在压的头上。
- 过关前问：为什么不拿一个聪明的来压？
- 参考答案：大的一次要等很久，也装不下。这里要看的是压的那条线。大一点的模型通常更经得起压，不过那也要自己量。

**第 3 步**
- 只压中间那些层里的大排数。认字的那张大表没有动，它有一亿三千多万个数，所以 4 位的文件还有 474 MB，不是原来的四分之一。
- 模型在程序里还是照老样子算，这里只看丢了什么；多大是算出来的，没有真的存成小文件，也看不出快了多少。
- 该看到的：

| 几位 | 多大 | 对几题 | 和原来说的不一样 |
|---|---|---|---|
| 原样 16 | 988 MB | 16 | 0 |
| 8 | 653 MB | 16 | 3 |
| 6 | 563 MB | 17 | 4 |
| 5 | 518 MB | 18 | 9 |
| 4 | 474 MB | 14 | 16 |
| 3 | 429 MB | 0 | 20 |

- 5 位对了 18 题，比原样还多。必讲：不是变聪明了。二十题里差一两题，是碰巧；它有九题说的话已经和原来不一样了。
- 3 位的，问法国的首都，它说“25岁岁知家读2岁以下222”。看一眼原话，比看一个 0 有用。
- 过关前问：只看分数，5 位最好。你会选 5 位吗？
- 参考答案：二十题分不出 5 位、6 位和 8 位。要么多出题，要么照地方够不够来选。

**第 4 步**
- 该看到的：474 变成 452 MB，14 题变成 7 题。
- 一排有八百九十六个数，或者更多，里面总有一个大个子，格子被它拉宽了。
- 过关前问：那一个数一把尺子，不是最准吗？
- 参考答案：那每个数都要多记一把 16 位的尺子，比原来还大。

**第 5 步**
- 该看到的：`quantization` 那一行写着 `Q4_K_M`。
- 前两篇用的就是它，1.4 GB。三种大小在讲解的表里；大的那两个，这里没有下载来比过。
- 该写成：前台那台先用 `q4_K_M`；空得出地方，再下 `q8_0`，拿同一份留言比一比；两位的不下。上面这张表是一个更小的模型、最笨的压法，只说明压过头会突然坏掉，不说明 `q4_K_M` 对几题。
- 小岑的评论：“二十题对了十四题，原来对十六，才差两题。四位就四位吧。”
- 要他答出：二十题里有十六题说的已经不一样了，而且这些是问首都、问乘法。前台要的是看留言，得拿留言来考。

### 跳过小题的答案（只给 AI 看）

1. 16 GB 变成 4 GB 多一点。每把尺子、几处留细的，都要另占地方。
2. 不是。二十题太少，多对两题是碰巧。看看它的话变了几句，再多出一些题。
3. 不会。那一块跟你准备让它读多长有关。要小，就把长度调短，或者另外去压那一块。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`squeeze.py`，一遍跑完二十来秒：

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

from quiz import QUIZ

MODEL = "qwen2.5-0.5b-instruct"
WHERE = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
tok = AutoTokenizer.from_pretrained(MODEL)


def rough(numbers, bits, group):
    """每 group 个数用同一把尺子，尺子上只有 2 的 bits 次方个格子。"""
    top = 2 ** (bits - 1) - 1
    rows = numbers.reshape(-1, group)
    step = (rows.abs().amax(1, keepdim=True) / top).clamp(min=1e-12)
    return ((rows / step).round() * step).reshape(numbers.shape)


def load(bits=None, group=32):
    model = AutoModelForCausalLM.from_pretrained(MODEL, dtype=torch.float32).eval().to(WHERE)
    size = 0
    for name, part in model.named_modules():
        if isinstance(part, torch.nn.Linear) and name != "lm_head":
            row = group or part.weight.shape[1]  # 不写 group，就是一整排共用
            if bits:
                with torch.no_grad():
                    part.weight.copy_(rough(part.weight, bits, row))
                size -= part.weight.numel() * (16 - bits - 16 / row)  # 每把尺子自己也要占 16 位
    size += sum(numbers.numel() for numbers in model.parameters()) * 16
    return model, size / 8 / 1e6


def answer(model, question):
    talk = [{"role": "user", "content": question + "只写答案。"}]
    asked = tok.apply_chat_template(talk, add_generation_prompt=True, return_tensors="pt", return_dict=True).to(WHERE)
    with torch.no_grad():
        out = model.generate(**asked, max_new_tokens=24, do_sample=False, temperature=None, top_p=None, top_k=None)
    return tok.decode(out[0][asked["input_ids"].shape[1]:], skip_special_tokens=True).strip().replace("\n", " ")


if __name__ == "__main__":
    first = None
    for bits, group in ((None, None), (8, 32), (6, 32), (5, 32), (4, 32), (3, 32), (4, None)):
        model, size = load(bits, group)
        said = [answer(model, question) for question, _ in QUIZ]
        first = first or said
        right = sum(any(word in text for word in want.split("|")) for text, (_, want) in zip(said, QUIZ))
        other = sum(a != b for a, b in zip(said, first))
        shared = f"{group} 个数" if group else "一整排"
        how = f"{bits} 位，{shared}共用一把尺子" if bits else "原样，16 位"
        print(f"{how}：{size:.0f} MB，对 {right} 题，{other} 题和原来说的不一样｜{said[0][:14]}｜{said[11][:8]}")
        del model
```

### 常见错误（只给 AI 看）

- 只算位数乘个数，忘了尺子也要占地方。
- 只看对几题，不读它说了什么。
- 拿这张表，去说另一个模型的四位也只剩七成。
- 看见“两位”文件最小，就觉得赚了。

### 讲清楚

1. 讲给院长听：为什么从五位到四位只差几题，再少一位就全完了？
2. 英文试一句：What do you give up when you use a 4-bit model?

答案要点（只给 AI 看）：

1. 每少一位，尺子上的格子就少一半。前面格子多，数挪一点点，它还认得；到了三位，正的一边只剩三格，小的都成了零。一层错一点，几十层叠上去，就说胡话了。
2. Each weight is rounded to one of about sixteen levels, so the file is roughly a quarter of the 16-bit size. Some answers change, and weak skills usually go first. I run the same test set on both versions, and I read the answers, not just the score.

### 下一个主题

装得下，叫得动，也知道哪一个大小了。最后一问：真的要自己跑吗？拿数来说。
