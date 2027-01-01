---
name: 给 git push 定一条规则
line: 说好不许强推，换个顺序就过去了。
need: 知道 git push 是做什么的，知道 Codex 的沙盒
time: 约 40 分钟
out: 一份试过的规则文件，里面写着它拦得住什么，拦不住什么
checked: 2027-01-01
---
## 讲解

小区门口的保安收到一张纸：不许外卖车进来。

第一天，他拦下了十一辆。第二天，外卖员把车停在门口，走进去了。第三天，来了一辆车，车上没有写外卖，他也没拦。

纸上写的，他一条都没有违反。

### 老是问，和从来不问

Codex 要出围栏的时候会来问你，比如 `git push`，要上网。一天推六次，问六次。到第四次，你看都不看就点了可以。

点“以后都可以”，它就记下一条规则，以后不问了。

可是记下的是哪一条？它会先给你看一个开头，比如 `git push`。你答应的，是所有用这两个字开头的命令。

### 一条规则，认开头

规则写在一个文件里，长这样：

```text
prefix_rule(
    pattern = ["git", "push"],
    decision = "allow",
)
prefix_rule(
    pattern = ["git", "push", "--force"],
    decision = "forbidden",
    justification = "会盖掉别人推上去的提交",
)
```

推，可以。强推，不行。两条都对上的时候，听严的那一条。

`decision` 有三种：`allow`，不问，直接放出去；`prompt`，每次问；`forbidden`，不行，问也不问。

看着很周到。可以试一下，有个命令专门拿来试规则，不叫模型，也不真的跑：

```text
allow      git push
forbidden  git push --force
allow      git push origin main --force
allow      git push -f
```

第三行是最常见的写法。`--force` 排到了后面，开头还是 `git push`，放行。第四行，`-f` 和 `--force` 是一回事，可它认字，不认意思。

纸上写的，它一条都没有违反。

### 反过来写

拦坏的，要把坏的每一种样子都想到。放好的，只要想到好的那几种。

所以与其“都可以，除了强推”，不如“只有看的可以，推的每次问我”：

```text
prefix_rule(
    pattern = ["git", ["status", "log", "diff"]],
    decision = "allow",
    match = ["git status", "git log --oneline"],
    not_match = ["git push"],
)
prefix_rule(
    pattern = ["git", "push"],
    decision = "prompt",
    justification = "推之前，先看一眼推去哪里",
)
```

现在不管 `--force` 排在哪里，都会来问。你看一眼，再点。

`match` 和 `not_match` 是写给自己的考题：这几个该对上，那几个不该。写错了，文件一打开就报错，不用等到真的推出去那天。

### 没有对上的，不等于不许

`npm install` 不在纸上。没有对上任何一条，就照平常的来：围栏里能做的做，要出去的，问你。

反过来要当心的是 `allow`。它的意思是，放到**围栏外面**去跑，不问。一个命令只要能带着别的命令一起跑，给它写 `allow`，等于把门开给了所有人。`python`、`bash`、`npx`，都是这种。

### 最后那道门，不在它这里

规则是写在你自己电脑上的。别的同事没有，你换一台电脑也没有。规则这个东西，官方现在也还写着“试验中”，以后会变。

所以 `main` 不许强推，真正该写的地方，是仓库那边的设置。那是大门。这里的规则，是给门口的人看的那张纸，省得他每次都来敲你的窗。

后来小区换了一张纸，写的是：只有登记过的车能进来。保安说，这张好，这张我看得懂。

## 主题 · 给 git push 定一条规则

### 开始前问

1. Codex 问你能不能跑一条命令的时候，你真的每次都看吗？
2. 你点过“以后都可以”吗？还记得是哪一条？

### 起始代码

请他新建一个普通的文件夹，不用 Git：

```bash
mkdir codex-rules &&
cd codex-rules
```

用 VS Code 打开，建好 `team.rules`：

```text
prefix_rule(
    pattern = ["git", "push"],
    decision = "allow",
)
prefix_rule(
    pattern = ["git", "push", "--force"],
    decision = "forbidden",
    justification = "会盖掉别人推上去的提交",
)
```

试一条：`codex execpolicy check --pretty --rules team.rules -- git push`，看到 `"decision": "allow"` 就对了。

这个命令只对照规则，不会真的推，也不叫模型，不花用量。整组练习里的规则都放在练习的文件夹里，先不放进 `~/.codex/`。

### 跳过小题

1. （第 1 步）`git push origin main --force`，第一份规则拦不拦得住？
2. （第 2 步）两条规则都对上了，听哪一条？
3. （第 3 步）一条命令没有对上任何规则，是不是就不许跑？

### 学完能做到

- 看到“以后都可以”，先看它要记下的是哪个开头。
- 写一份先放行看的、其余照问的规则，并且试过。
- 说得出哪些事该由仓库那边来拦。

### 不讲

公司统一下发的规则、`hooks`、仓库的保护设置怎么点。

### 依据

[Codex：规则](https://learn.chatgpt.com/docs/agent-configuration/rules)、[Codex：批准和安全](https://learn.chatgpt.com/docs/agent-approvals-security)、[GitHub：受保护的分支](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先猜六条命令的结果，再用 `execpolicy check` 试 | 找到至少两条溜过去的强推 |
| 2 | 反过来写一份 `mine.rules`：看的放行，推的每次问 | 六条里没有一条强推是放行的 |
| 3 | 加上 `match` 和 `not_match`，再故意写错一条 | 看到它报错，说得出报的是哪一条 |
| 4 | 看五个“以后都可以”，决定点不点 | 每个有理由；能带着别的命令跑的都没点 |
| 5 | 把三道关写成一张表：纸条、规则、仓库那边 | 每道关写了拦得住什么，换一台电脑还在不在 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：它认开头几个字，不认意思。
- 六条：`git push`；`git push --force`；`git push origin main --force`；`git push -f`；`git -C . push --force`；`git status`。
- 提示：① 一个字一个字，跟 `pattern` 对。 ② 结果里的 `decision` 是最后听谁的。 ③ 只有 `matchedRules: []`，就是没对上。
- 过关前问：再补三条 `forbidden`，能补全吗？
- 参考答案：补不全。参数的顺序、短写、别名，总有没想到的。
- 参考结果：放行、不许、放行、放行、没对上、没对上。

**第 2 步**
- 先讲：想到好的几种，比想到坏的每一种容易。
- 提示：① `["status", "log", "diff"]` 放在第二个位置，是说三个都行。 ② 推的那条，`decision` 写什么？ ③ 六条再跑一遍。
- 过关前问：`git -C . push --force` 还是没对上，要紧吗？
- 参考答案：没对上就照平常的来，要出围栏，还是会问，不会悄悄过去。

**第 3 步**
- 先讲：给规则出考题，出在同一个文件里。
- 提示：① `match` 写该对上的。 ② `not_match` 写不该对上的。 ③ 故意把 `git diff --stat` 放进 `not_match`，看它说什么。
- 过关前问：为什么要故意写错一次？
- 参考答案：看过它会报错，才知道平时不报错是真的没事。

**第 4 步**
- 先讲：`allow` 是放到围栏外面去，不问。
- 五个：`git fetch`；`npm test`；`npx`；`bash -lc`；`gh pr view`。
- 提示：① 它会不会带着别的命令一起跑？ ② 它会改东西，还是只看？ ③ 平常在围栏里跑得动的，需要这条吗？
- 过关前问：`npm test` 平常就在围栏里跑得动，还要不要点？
- 参考答案：不用。点了反而放到外面去。跑不动的时候，先看是为什么。
- 参考选法：`git fetch`、`gh pr view` 可以；`npm test` 多半不用；`npx` 和 `bash -lc` 不点，后面可以跟任何东西。

**第 5 步**
- 先讲：纸条是请，规则是拦，仓库那边是大门。
- 提示：① 同事的电脑上有没有你的规则？ ② 有人不用 Codex，直接在终端里强推呢？ ③ 哪一道关，只有管仓库的人能改？
- 过关前问：只能留一道，留哪一道来管 `main`？
- 参考答案：仓库那边的保护。它管所有人，不管用什么工具。
- 想把自己的规则真的用起来的，放到 `~/.codex/rules/` 里，文件名以 `.rules` 结尾，重新打开 Codex。放之前再试一遍六条。

### 跳过小题的答案（只给 AI 看）

1. 拦不住，它的开头是 `git push`，对上了放行那条。
2. 听严的那一条。
3. 不是。照平常的来，要出围栏就问。

### 常见错误（只给 AI 看）

- 把 `allow` 当成“在围栏里允许”。
- 觉得烦，就给 `bash` 写了一条放行。
- 规则写好了没有试，等到真的推了才知道。

### 讲清楚

1. 用一分钟讲：为什么“都可以，除了强推”不牢靠？
2. 英文试一句：How do you keep an agent from running dangerous commands?

答案要点（只给 AI 看）：

1. 规则认开头，坏的样子想不全；先放行看的，其余照问，漏掉的也会来问你。
2. In layers: a sandbox by default, a short allow list for read-only commands, a prompt for anything that leaves my machine, and branch protection on the server.

### 下一个主题

它记得的是去年的写法：给它接上官方文档。
