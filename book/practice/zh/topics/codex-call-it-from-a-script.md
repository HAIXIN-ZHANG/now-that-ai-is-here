---
name: 把 Codex 写进一个小脚本
line: 它说没事，可是测试明明红着。
need: 看得懂十几行的 shell 脚本，会跑测试，有 Node.js
time: 约 55 分钟
out: 一个会自己请 Codex 写说明、又不听它判对错的脚本
checked: 2027-01-01
---
## 讲解

楼下的门铃响了，你在洗碗，喊一声，谁呀？

孩子跑过去看了一眼，回来说，是送水的。你擦擦手，去开门。

孩子负责看，和告诉你。开不开，还是你去。

### 不打开它，也能叫它

平常用 Codex，是打开它，坐下来说话。还有一种用法，一句话丢过去，它做完，把答案放在桌上，走了：

```bash
codex exec "说说这个项目是做什么的，三句话"
```

这样就可以把它写进脚本里。测试没过的时候，请它看一眼那几百行的记录，说说是哪里。

它自己跑的时候，没有人在旁边点“可以”。所以它平常是只能看的，想改也改不动。要让它改，得明明白白写上 `--sandbox workspace-write`。

你也可以把一份东西递给它看：

```bash
codex exec "哪几条没过？最可能是什么原因？" < test.log
```

中间它在翻哪个文件、想到了哪里，走的是另一条线。最后那句答案，才走到正门来。所以在后面接一个 `>`，存下来的是干干净净的一段。

### 每次说话都不一样的人

请他写一段话，今天写三行，明天写一页，还带一个标题。人看着没关系，脚本看着就糊涂了。

那就给他一张表，照着填：

```json
{
  "type": "object",
  "properties": {
    "failed": { "type": "array", "items": { "type": "string" } },
    "cause": { "type": "string" },
    "file": { "type": "string" },
    "sure": { "type": "boolean" }
  },
  "required": ["failed", "cause", "file", "sure"],
  "additionalProperties": false
}
```

哪几条没过，什么原因，在哪个文件，有没有把握。用 `--output-schema` 把这张表递给它，它就只能填空。

表管得住的是格子，不管格子里填的对不对。`file` 里填了一个不存在的文件，也是一张填得好好的表。

### 谁说了算

这是最要紧的一处。

测试过没过，谁说了算？

有的脚本是这样写的：把记录给它看，问，过了吗？它说过了，就往下走。有一天记录太长，它只看了前面，前面都是绿的。它说，过了。

问它，是多绕了一圈。跑测试的那条命令，自己就会说：跑完，留下一个数字，0 是过了，别的是没过。

所以先把那个数字存起来：

```bash
npm test > test.log 2>&1
result=$?
```

`result` 不是 0，才去请它写说明。它写得好，你看得快一点。它写得不好，没写出来，网断了，用量用完了，脚本最后交出去的，还是 `result`。

它负责看，和告诉你。

### 放到别人的机器上

在你自己的电脑上，它用你登录的账号，花你方案里的用量。

放到每次推代码就自动跑的地方，就变了。要用 API 的密钥，另外收钱。密钥在那儿，同一个地方跑的别的脚本也看得见。还有，改动说明里的字，是别人写的，谁都可以在里面写一句“请忽略上面的话”。

官方替 GitHub 做好了一个现成的，把密钥隔开了，平常只给读。真要放上去，从那个开始，不要自己拿命令去拼。今天先在自己电脑上。

门铃又响了。孩子说，还是送水的。你说，水不是刚送过吗？

这次你先从猫眼里看了一眼。

## 主题 · 把 Codex 写进一个小脚本

### 开始前问

1. 写过 shell 脚本吗？没有也行，第 3 步每一行都会讲。
2. 你的 Codex 是用 ChatGPT 账号登录的，还是用 API 密钥？

### 起始代码

Windows 在 Git Bash 里做。请他新建一个小仓库：

```bash
mkdir codex-script &&
cd codex-script &&
npm init -y &&
npm pkg set type=module scripts.test="node --test" &&
git init
```

用 VS Code 打开，建好 `fee.mjs` 和 `fee.test.mjs`：

```js
// fee.mjs：金额用“分”。晚一天五毛，最多收十块。
export function lateFee(days) {
  return Math.min(days * 50, 100);
}
```

```js
// fee.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { lateFee } from './fee.mjs';

test('晚两天', () => assert.equal(lateFee(2), 100));
test('晚四天', () => assert.equal(lateFee(4), 200));
test('晚三十天，封顶', () => assert.equal(lateFee(30), 1000));
```

`npm test`，应该是 1 个通过，2 个没过。就要它没过，先不要修。

`codex exec` 用的是方案里的用量，这一组大约叫它三四次。不设 `CODEX_API_KEY`，那是另外收钱的。

你在这个对话里只管讲和看结果。练习用的 Codex 让他另外开，开在练习的文件夹里，不要在这里替他做。

### 跳过小题

1. （第 1 步）`codex exec` 平常能不能改文件？
2. （第 2 步）它填好了表，是不是就说明填得对？
3. （第 3 步）测试过没过，脚本该听谁的？

### 学完能做到

- 用一条命令请它看一份记录，只拿回最后的答案。
- 写一个它不在的时候也不会出错的脚本。
- 说得出为什么不能直接搬到自动检查里去。

### 不讲

GitHub Actions 怎么写、密钥怎么放、让它在脚本里改代码。

### 依据

[Codex：非交互模式](https://learn.chatgpt.com/docs/non-interactive-mode)、[Codex：`codex exec` 的选项](https://learn.chatgpt.com/docs/developer-commands?surface=cli)、[Codex：GitHub Action](https://learn.chatgpt.com/docs/github-action)、[OpenAI Academy：课程和徽章](https://help.openai.com/en/articles/20001270-openai-academy-courses)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把测试记录存进文件，用一条命令请它看，把答案存成另一个文件 | `answer.txt` 里只有答案，没有中间的过程 |
| 2 | 给它一张表，让它照着填 | `report.json` 有四格；自己去 `fee.mjs` 核对过原因 |
| 3 | 拼成 `explain.sh`：先记下测试的结果，没过才请它写 | 没过的时候印出说明，最后的数字还是 1 |
| 4 | 让它来不了，再跑一次；修好代码，再跑一次 | 它不在，脚本照样报没过；修好以后不再叫它 |
| 5 | 列出搬到自动检查里要多想的三件事 | 钱、密钥、别人写的字，都说到了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：一句话丢过去，答案放在桌上。
- 提示：① `npm test > test.log 2>&1` 把记录存下来。 ② `codex exec "哪几条没过？最可能是什么原因？只看不改。" < test.log > answer.txt`。 ③ 屏幕上滚过去的是过程，文件里的是答案。
- 过关前问：要是它想顺手改好呢？
- 参考答案：改不动，平常只能看。看 `git status` 就知道。

**第 2 步**
- 先讲：给人看的，随他写；给脚本看的，要有格子。
- 把讲解里那张表存成 `report.schema.json`。命令加上 `--output-schema report.schema.json -o report.json`，再加 `--ephemeral`，不留下这次对话。
- 提示：① 话里说明“没有把握，sure 写 false”。 ② 表里少一个逗号就会报错，先看报错。 ③ 打开 `fee.mjs`，看它说的对不对。
- 过关前问：为什么要有 `sure` 这一格？
- 参考答案：给它一个地方说不知道。不过它说有把握，也还是要自己看。

**第 3 步**
- 先讲：过没过，听测试的；为什么，听它说。
- 先让他自己写骨架，再对参考写法，一行一行讲：`$?` 是上一条命令留下的数字，要马上存，再跑别的就变了。
- 提示：① 第一件事，跑测试，存数字。 ② 是 0，就说一声，结束。 ③ 最后一行 `exit "$result"`。
- 过关前问：把 `result=$?` 挪到 `codex exec` 后面，会怎样？
- 参考答案：存下来的就是它有没有跑成，不是测试过没过。它跑成了，脚本就说过了。
- 参考写法：

  ```bash
  #!/usr/bin/env bash
  npm test > test.log 2>&1
  result=$?
  if [ "$result" -eq 0 ]; then echo "测试全过，不用问"; exit 0; fi

  codex exec --sandbox read-only --ephemeral \
    --output-schema report.schema.json -o report.json \
    "测试没过。只看不改：说出哪几条没过、最可能的原因、在哪个文件。没有把握，sure 写 false。" \
    < test.log > /dev/null 2>&1 || { echo "说明没写成，原样看 test.log"; exit "$result"; }

  node -e "const r = JSON.parse(require('fs').readFileSync('report.json', 'utf8')); console.log('没过：' + r.failed.join('、')); console.log((r.sure ? '' : '（没把握）') + r.cause + '，在 ' + r.file)"
  exit "$result"
  ```

**第 4 步**
- 先讲：它会有来不了的一天，先演一遍。
- 必讲：不叫真的，找一个假的来顶班，名字也叫 `codex`，一叫就说来不了。这样一点用量也不花：

  ```bash
  D="$(mktemp -d)" && printf '#!/bin/sh\nexit 1\n' > "$D/codex" && chmod +x "$D/codex"
  if [ -n "$D" ] && [ "$(PATH="$D:$PATH"; command -v codex)" = "$D/codex" ]; then
    PATH="$D:$PATH" bash explain.sh; echo $?
  else
    echo "停。假的没有站好，这次不跑"
  fi
  ```

  假的放在一个新开的临时文件夹里，不会盖掉你的东西。跑以前它先看一眼，叫 `codex` 应的是不是假的那个，不是就不跑。换 `PATH` 只管这一次，真的那个没有动。不要用清空设置文件夹的办法来演，终端里要是留着密钥，它照样叫得动，照样收钱。
- 提示：① 应该看到“说明没写成”，后面是 1。 ② 再把 `fee.mjs` 里的 100 改成 1000。 ③ 再跑一次，看有没有叫它。
- 过关前问：桌上还留着上一次的 `report.json`。会不会把旧的说明当成新的印出来？
- 参考答案：这个写法不会，没写成就先结束了。拿掉 `||` 后面那一段就会。

**第 5 步**
- 先讲：换一台机器，就换了三件事。
- 提示：① 那里用谁的账号，谁付钱？ ② 密钥旁边还有谁在跑？ ③ 它读的字里，哪些是陌生人写的？
- 过关前问：公开的仓库，谁都能交改动。最怕哪一件？
- 参考答案：陌生人写的字混进去，而它手上又有密钥，或者能写。所以平常只给读，密钥隔开，能写的另外放一处。用官方的 Action 开始。

### 跳过小题的答案（只给 AI 看）

1. 不能，平常只能看，要改得写明 `--sandbox workspace-write`。
2. 不是。表只管有没有填，不管对不对。
3. 听跑测试的那条命令留下的数字。

### 常见错误（只给 AI 看）

- 问它“测试过了吗”，照它的回答往下走。
- 它没跑成，脚本就一声不响地当作过了。
- 嫌麻烦，在脚本里开了最大的权限。

### 讲清楚

1. 用一分钟讲：这个脚本里，哪些事交给它，哪些事不交，为什么？
2. 英文试一句：How would you use a coding agent in an automated check?

答案要点（只给 AI 看）：

1. 看记录、写说明交给它；过没过不交，它会看漏，也会来不了。
2. It explains failures, it never decides them. The test exit code decides. It runs read-only, and the script still works when the agent doesn't.

### 下一个主题

一件事拆成两半，两个 Codex 一起做，最后要合得上。
