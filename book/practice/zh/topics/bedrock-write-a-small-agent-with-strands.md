---
name: 用 Strands 写一个小 Agent
line: 循环不用自己写了，刹车还得自己踩。
need: 手写过一个 Agent 循环，做过 Bedrock 的第一次调用，看得懂 Python 函数
time: 约 55 分钟
out: 一个会查位子、换场次前先问人的小 Agent，和一张对照表
where: bedrock-practice
paid: aws
checked: 2026-12-30
---
## 讲解

手洗过衣服的人，买了洗衣机以后，知道它在里面忙什么：进水，搓，漏掉，再来一遍。没洗过的人，只看见一个会响的箱子。

它省下的是搓。哪件不能扔进去，还是你的事。第一件缩成娃娃衣的羊毛衫，说明书上其实都写着。

Agent 的框架就是这么一台机器。你手写过的那个循环，问模型、跑工具、把结果交回去、再问一遍，它替你转。Strands 是其中一种，开源的，AWS 做的，Python 和 TypeScript 都有。它默认就去找 Bedrock 上的模型，所以前面那把密钥直接能用。

### 把函数交进去

还是那个学校。家长来问，孩子的卷子改好了没有。先写一个普通的 Python 函数：

```python
papers = {"小周": "改好了", "小郑": "还没改"}


def find_paper(name: str) -> dict:
    """查某个人的卷子改好了没有。只能查，不能改分数。

    Args:
        name: 报名时用的名字，例如：小周
    """
    if name not in papers:
        return {"error": f"没有{name}，请核对名字"}
    return {"name": name, "state": papers[name]}


print(find_paper("小周"))
print(find_paper("小舟"))
```

打印出来：

```text
{'name': '小周', 'state': '改好了'}
{'error': '没有小舟，请核对名字'}
```

三个引号中间那段，平时是写给同事看的，写不写随缘。交给 Strands，它就成了写给模型看的说明。在函数上面加一行 `@tool`，它自己去取：函数名当工具的名字，那段话当说明，`Args:` 底下的当参数的说明，`name: str` 当类型。

手写的时候，说明和函数分两处放，改了一处忘了另一处，是常有的事。现在挨在一起，要忘也得忘两回。

下面这段接在后面。`find_paper` 头上先加好 `@tool`，它也是从 `strands` 里 `import` 来的。要装包、要密钥，会花一点钱，这里没有运行：

```python
import os

from strands import Agent
from strands.models import BedrockModel

model = BedrockModel(
    model_id=os.environ["MODEL_ID"],
    region_name=os.environ["AWS_REGION"],
    max_tokens=300,
)
agent = Agent(model=model, tools=[find_paper], callback_handler=None)
result = agent("小周的卷子好了吗？", limits={"turns": 4})
print(result)
```

模型和地区都要写明白。不写，它就用自己默认的那一个模型、默认的那个地区，跑是跑得通，账单上写着谁，你未必猜得到。

`callback_handler=None` 是叫它别边想边往屏幕上打字。

### 刹车是一个参数，得你来写

手写的循环里，最多几步是你自己数的。Strands 有现成的，叫 `limits`。`turns` 是最多转几圈，还可以按 token 数来拦。

不写会怎样？它转到自己觉得办完为止。多数时候两三圈就完了，可“多数时候”这几个字，不该拿来管钱。

还有个细节。它在每一圈开头看一眼到了没有，不在半路急停。所以一圈里要的工具会先跑完，用量也可能超出一点。拿它当护栏可以，别拿它当秤。

停下来以后，先看 `result.stop_reason`。`end_turn` 是说完了；`limit_turns` 是圈数用光了，把 `result` 打印出来，可能是空的一行，这时候要自己给用户一句话。

### 它刚才到底干了什么

机器盖着盖子转，衣服染了色，你得能打开看。

`agent.messages` 里是全部来回，一条不少：谁问了什么，它想用哪个工具，带了什么参数，拿回来什么。格子的样子和 Converse 的一样，`toolUse` 是它提出的，`toolResult` 是你的函数交回去的。

用了多少在 `result.metrics.accumulated_usage`，是几圈加起来的数。一句“卷子好了吗”，读进去的 token 比你想的多，因为第二圈要把第一圈的全部再读一遍，工具的说明也每圈都带着。

| 看到的 | 先看哪里 |
|---|---|
| 没用工具，直接编了一个回答 | `@tool` 写了没有；说明写清楚了没有：什么时候该用它 |
| 同一个工具叫了好几遍 | `toolResult` 里是不是一句没用的话，它看不出该怎么改 |
| 停在 `limit_turns` | 它在打转，还是这件事真的要多几圈 |
| 说没有权限 | 密钥过期了，或者身份缺一项流式调用的权限 |

### 动手之前，问人的还是你

查卷子随便查，改分数就不行。框架不知道哪个工具要紧，它一视同仁，叫了就跑。

它留了一个口子：每次跑工具之前，先叫你的函数一声。你在那里看名字，是要紧的就停下来问人，不答应就写上一句“用户没有同意”，这次工具就不跑了，那句话会交回给模型。和手写时那张“要先问”的单子是同一回事，只是换了个地方挂。

函数里面该查的也照样查。名字对不对，位子够不够，别指望前面那一问全拦住。人点头点顺了，手比眼睛快。

### 那还要不要自己写

一个模型、两三个工具、几圈就完，自己那几十行挺好，少一样要跟着升级的东西。等你开始往里面加第二种计数、换一家模型、断了接着跑，就会发现自己在造一台洗衣机。那时候再买，也知道该看哪几个按钮。

羊毛衫后来给了楼下的猫。猫很合身。

## 主题 · 用 Strands 写一个小 Agent

### 开始前问

1. 手写过的那个循环，它在哪几种情况下会停？
2. `python3 --version` 打出几（Windows 是 `python --version`）？`bedrock-practice` 还在吗，今天的短期密钥生成了吗？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 这个主题用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。
- 还没有账户，或者没设过预算提醒，先去做“开账号：免费额度、预算提醒和 MFA”。
- 免费方案能用哪些服务会变。页面说这一项要升级方案才能用，就停下来讲清楚：升级以后，超出额度会真的扣钱。升不升级由对方决定。
- 第 1 步不调用模型，不花钱。后面按 token 收，一问要转两三圈，每圈调用一次，整个主题大约十五次，每次很短。价格当场查官方价格页，不凭记忆报。
- **练完要清理。** 没清理产生的费用，也是对方自己承担。
- 对方不想花钱，就只讲不做，改成看图和口头练习，照样能学会道理。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 不要对方的卡号、密码、验证码、密钥。贴结果前，请他把账户编号遮掉。
- 对方中途要走，先问：开过的东西现在删，还是留着继续计费？

### 起始代码

接着用 `bedrock-practice` 文件夹，`.env` 里有今天的密钥 `AWS_BEARER_TOKEN_BEDROCK`、`AWS_REGION` 和 `MODEL_ID`。Python 要 3.10 或更新。

在这个文件夹里建虚拟环境，装官方的包。最后一句会从网上下载：

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install strands-agents
```

Windows 的 Git Bash，前两句换成 `python -m venv .venv` 和 `source .venv/Scripts/activate`。文件夹已经是 Git 仓库的，敲 `git check-ignore .env .venv`，两个名字都打出来才算挡住了。少了哪个，就在 `.gitignore` 里补一行，再敲一次。还是少 `.env`，多半是它早就提交过：先别提交别的，照“已经提交过的文件，怎么不再跟踪”做，里面有过的密钥当成已经泄露。

建 `seats.py`，现在它还只是两个普通的函数：

```python
seats = {"周六": 0, "周日上午": 4, "周日下午": 2}
bookings = {"小林": "周日上午"}


def get_seats(day: str) -> dict:
    """查某一场还有几个位子。只能查，不会改动报名。

    Args:
        day: 场次，例如：周六、周日下午
    """
    if day not in seats:
        return {"error": f"没有{day}这一场，有：{'、'.join(seats)}"}
    return {"day": day, "seats": seats[day]}


def move_booking(name: str, day: str) -> dict:
    """把一个人的报名换到另一场，会真的改动报名。换之前先用 get_seats 查位子。

    Args:
        name: 报名时用的名字，例如：小林
        day: 要换到的场次，例如：周日下午
    """
    if name not in bookings:
        return {"error": f"没有{name}的报名"}
    if seats.get(day, 0) < 1:
        return {"error": f"{day}没有位子，报名没有改动"}
    old = bookings[name]
    seats[old] += 1
    seats[day] -= 1
    bookings[name] = day
    return {"ok": True, "name": name, "from": old, "to": day}
```

### 跳过小题

1. （第 1 步）`@tool` 从函数的哪几处，取出写给模型看的东西？
2. （第 3 步）想知道它中间做了什么，看哪里？
3. （第 4 步）不写 `limits`，它什么时候停？

### 学完能做到

- 用 Strands 把自己的函数变成工具，接上 Bedrock 的模型，跑出一个回答。
- 读得出它走了哪几步、用了多少、为什么停。
- 限制它最多转几圈，在改东西之前先问人。
- 说得出哪几件事框架替你做了，哪几件还是自己的。

### 不讲

记住上一次的对话、好几个 Agent、接 MCP、放到线上去跑。

### 依据

[Strands：Python 入门](https://strandsagents.com/docs/user-guide/sdk/quickstart/python/)、[Strands：接 Bedrock](https://strandsagents.com/docs/user-guide/sdk/model-providers/amazon-bedrock/)、[Strands：自己写工具](https://strandsagents.com/docs/user-guide/sdk/tools/custom-tools/)、[Strands：限制和停止的原因](https://strandsagents.com/docs/user-guide/sdk/agents/lifecycle-controls/)、[Strands：在中途插一手](https://strandsagents.com/docs/user-guide/sdk/agents/hooks/)、[Strands：框架还是自己的循环](https://strandsagents.com/docs/user-guide/migrate/choosing-an-agent-foundation/)、[AWS：Bedrock 价格](https://aws.amazon.com/bedrock/pricing/)

Strands 改得很勤。写法和这里对不上，以官方现在的页面为准。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 给两个函数加上 `@tool`，直接调用一次，再打印 `get_seats.tool_spec` | 周六返回 0，和没加时一样；指得出名字、说明、参数各是从函数的哪里来的 |
| 2 | 写 `agent.py`，只给它 `get_seats`，问“周六还有位子吗？没有的话，周日下午呢？” | 回答里周六 0 个、周日下午 2 个；停止的原因是 `end_turn` |
| 3 | 把 `agent.messages` 一行一行打印出来，再打印用量 | 数得出它转了几圈、叫了几次工具、带了什么参数；说得出用量为什么比一次普通的问答多 |
| 4 | 把最多几圈改成 1，再问同一句；然后改回 5 | 看到 `limit_turns`，工具查过了，却没有像样的回答；说得出这时该对用户说什么 |
| 5 | 加上 `move_booking`，动手前先问人；和手写的循环比一比，填一张表 | 答 n，小林还在周日上午；答 y，变成周日下午；表里每一行都写了“谁做” |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 没有建会一直计费的东西，只有调用的费用。密钥会自己过期。
- 敲 `deactivate` 退出虚拟环境。`.venv` 可以留着，下个主题用得上。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：两个函数先是普通的 Python，加了 `@tool`，还是能直接调用。
- 必讲：函数名、三个引号里的说明、`Args:` 下面的每一行、参数的类型，都会变成交给模型的字。说明写得含糊，模型就用得含糊。
- 提示：① 第一行写 `from strands import tool`。 ② `@tool` 写在 `def` 的上一行，两个函数都要。 ③ 在终端里：`python -c 'from seats import get_seats; print(get_seats("周六")); print(get_seats.tool_spec)'`。
- 过关前问：把那段说明整个删掉，会怎样？
- 参考答案：还能跑，说明就只剩函数名，模型要靠猜。

**第 2 步**
- 先讲：`Agent` 收四样：用哪个模型、有哪些工具、规矩、要不要边做边打字。
- 必讲：Python 不会自己读 `.env`。在这个终端里先运行 `set -a; source .env; set +a`，把里面的几行放进环境变量。密钥不写进代码，也不打印。
- 必讲：模型和地区都要写明，不写就用它默认的。模型挑当前便宜的一档，在它的页面上确认支持工具调用和流式。
- 给他这个架子，规矩和工具由他填：

  ```python
  import os

  from strands import Agent
  from strands.models import BedrockModel

  from seats import get_seats

  model = BedrockModel(
      model_id=os.environ["MODEL_ID"],
      region_name=os.environ["AWS_REGION"],
      max_tokens=400,
  )
  agent = Agent(
      model=model,
      tools=[],
      system_prompt="",
      callback_handler=None,
  )
  result = agent("周六还有位子吗？没有的话，周日下午呢？", limits={"turns": 5})
  print(result)
  print("为什么停：", result.stop_reason)
  ```

- 提示：① `tools=[get_seats]`，放函数本身，不加括号。 ② 规矩写“位子只按工具查到的说，查不到就说不知道。两句话以内。” ③ `KeyError: 'MODEL_ID'`，是上面那句没在这个终端里跑。
- 过关前问：循环在哪里？
- 参考答案：在 `agent(…)` 里面。问模型、跑工具、交回去、再问，都是它做的。

**第 3 步**
- 先讲：看它做了什么，不要只看最后那句回答。
- 给他这一段，加在最后：

  ```python
  import json

  for message in agent.messages:
      for block in message["content"]:
          if "toolUse" in block:
              use = block["toolUse"]
              print("要工具：", use["name"], json.dumps(use["input"], ensure_ascii=False))
          elif "toolResult" in block:
              print("拿回来：", block["toolResult"]["status"], block["toolResult"]["content"])
          elif "text" in block:
              print(message["role"], "：", block["text"])

  print("用量：", result.metrics.accumulated_usage)
  ```

- 必讲：每多一圈，前面的对话和工具的说明都要再读一遍，所以读进去的会越滚越多。用量是几圈加起来的。
- 两个场次，它可能一圈里一起问，也可能分两圈问，都对。照打印出来的数，不要按哪一种去纠正他。
- 提示：① 一次“要工具”，应该对着一次“拿回来”。 ② 数一数它回了几次话，就是几圈。 ③ 用量里分读的、写的和合计。
- 过关前问：回答里的“2 个”，在这份记录里从哪一行来？
- 参考答案：从 `get_seats` 拿回来的那一行。回答里有数、记录里没有的，就是它编的。

**第 4 步**
- 先讲：先猜，只准转一圈，用户会看到什么？再试。
- 必讲：它在每一圈开头检查，不在半路停。所以第一圈要的工具会跑完，然后才停。`limits` 只管这一次提问，下次从头数。
- 提示：① `limits={"turns": 1}`。 ② 不会报错，`print(result)` 多半是空的，要看停止的原因。 ③ 改回 5。
- 要是它一圈就答完了，多半是没用工具，照记录查一查那个数从哪来。
- 过关前问：停在 `limit_turns`，程序该做什么？
- 参考答案：不把半截的东西当回答。告诉用户还没查完，可以再试或者找人；自己把记录留下来看它是不是在打转。

**第 5 步**
- 先讲：查可以随便查，换别人的报名要先点头。
- 必讲：框架给了一个口子，每次跑工具之前先叫一声你的函数。在那里把 `event.cancel_tool` 写成一句话，这次工具就不跑，那句话会交回给模型。
- 给他这一段，中间两行由他补：

  ```python
  from strands.hooks import BeforeToolCallEvent


  def ask_first(event: BeforeToolCallEvent) -> None:
      if event.tool_use["name"] != "move_booking":
          return
      plan = event.tool_use["input"]
      # 补上：把要做的事说全，问 y 还是 n
      # 补上：不是 y，就写上 event.cancel_tool


  agent.add_hook(ask_first)
  ```

- `add_hook` 要写在提问之前。`tools` 里也要加上 `move_booking`，`import` 补上它和 `bookings`。提问换成“我是小林，周日上午来不了，帮我换到周日下午”。最后打印 `bookings`。
- 提示：① `answer = input(f"要把 {plan.get('name')} 换到 {plan.get('day')}，可以吗？(y/n) ")`。 ② `if answer != "y":`。 ③ `event.cancel_tool = "用户没有同意，报名没有改动"`。
- 每次运行都是从头开始的数据，所以两次试验互不影响。
- 表这样填：问模型、跑工具、交回结果、数圈数、出错交回去、写工具的说明、定最多几圈、决定哪个要问人、检查参数对不对。一列“手写时谁做”，一列“用了 Strands 谁做”。参考：手写时全是自己；用了 Strands，前五件它做，后四件还是自己。
- 过关前问：系统说明里写一句“换之前先问用户”，够不够？
- 参考答案：不够。那是请它记得，它可能忘。写在代码里的那一问，它绕不过去。

### 跳过小题的答案（只给 AI 看）

1. 函数名、三个引号里的说明、`Args:` 里的参数说明，还有参数的类型。
2. `agent.messages`，里面有每次要的工具、参数和拿回来的结果。
3. 模型自己不再要工具的时候。打转的话，就一直转。

### 常见错误（只给 AI 看）

- `ModuleNotFoundError: No module named 'strands'`：没有进虚拟环境，新开的终端要再 `source` 一次。
- 忘了写 `@tool`：不会停下来报错，只打出一行 `unrecognized tool specification`，然后模型一个工具也没有，只好自己编。
- 说没有权限：短期密钥过期了；或者身份缺 `bedrock:InvokeModelWithResponseStream`，它默认用流式。也可以给 `BedrockModel` 加 `streaming=False` 试一试。
- 说模型不认识：有的模型在这个地区要用带 `us.` 这类前缀的 ID，照模型页面抄。
- 照旧教程装了 `strands-agents-tools`。官方已经不再维护它，这个练习也用不着。
- 工具里直接抛出错误，把一长串内部信息交给了模型。自己返回一句有用的 `error`。

### 讲清楚

1. 面试官问：“用了框架，你自己还写了什么？”你怎么答？
2. 英文试一句：What does the framework do for you, and what is still your job?

答案要点（只给 AI 看）：

1. 工具和它的说明、参数的检查、最多转几圈、哪些事要先问人、停在半路时对用户说什么。循环和对话的格式，是它做的。
2. It runs the loop: it calls the model, runs my tools and sends the results back. I still write the tools, set the limits, and decide which actions need approval.

### 下一个主题

用一组题，比两个模型：便宜的那个，够不够用？
