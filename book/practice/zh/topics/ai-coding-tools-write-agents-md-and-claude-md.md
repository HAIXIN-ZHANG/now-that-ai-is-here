---
name: 写 AGENTS.md 和 CLAUDE.md
line: 每次开新对话，都要从头交代一遍。
need: 有 Codex 或 Claude Code 更好，没有也能做
time: 约 45 分钟
out: 一份不到 20 行、试过管用的说明文件
checked: 2026-12-25
---
## 主题 · 写 AGENTS.md 和 CLAUDE.md

### 开始前问

1. 哪句话你跟 AI 说过三遍以上？
2. 用的是 Codex、Claude Code，还是只有对话框？

### 起始代码

请对方新建一个小项目。练习都在这个 `agents-file` 里做，不拿自己真的项目来试：

```bash
mkdir agents-file &&
cd agents-file &&
npm init -y &&
npm pkg set type=module scripts.test="node --test" &&
git init &&
git config user.name "Learner" &&
git config user.email "learner@example.com"
```

用 VS Code 打开，建好 `price.mjs` 和 `price.test.mjs`：

```js
// price.mjs：金额一律用“分”，都是整数
export function total(cents, people) {
  return cents * people;
}
```

```js
// price.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { total } from './price.mjs';

test('两个人', () => assert.equal(total(4500, 2), 9000));
```

运行：`npm test`，看到 1 个通过，就提交一次。

### 跳过小题

1. （第 2 步）哪些事不用写进去？
2. （第 3 步）写了，它就一定会照做吗？
3. （第 4 步）两种文件名都要各写一份吗？

### 学完能做到

- 只写它猜不到的规矩，写短，还试得出有没有用。
- 让两种工具读到同一份，不用改两遍。

### 不讲

大公司分层的规矩、各工具的全部设置、自动记忆。

### 依据

[AGENTS.md](https://agents.md/)、[Claude Code：项目说明和记忆](https://code.claude.com/docs/en/memory)、[Codex：AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 还没有说明文件，先请工具加一个功能：十人以上打九折 | 记下它做的三件你没说清的事；看过 `git status` 和 `git diff`，确定只有它的改动，再用 `git restore price.mjs price.test.mjs` 退回去 |
| 2 | 写 `AGENTS.md`：怎么跑测试、猜不到的规矩、不能碰的 | 不到 20 行；每一行都答得出“不写会怎样” |
| 3 | 代码先回到第 1 步的起点，留着 `AGENTS.md`；新开一个对话，用一模一样的话再请一次 | 对着每一行打勾或打叉；打叉的改写得更具体 |
| 4 | 查清自己用的工具读哪个文件，让两种都读得到 | 问它“这个项目怎么跑测试”，不看代码也答得对 |
| 5 | 删掉两行没有用的，代码回到起点再试一次；然后只提交说明文件，写下什么时候再改它 | 删完再试，结果没变差；提交里只有说明文件，没有试出来的打折代码 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：它看得到代码，看不到你心里的规矩。
- 必讲：这一步就是要看它会猜什么：小数怎么办，报错用哪种语言，有没有加测试，有没有装新的包。
- 必讲：`git restore 文件名` 会丢掉还没 `add` 的改动，自己写的也算，找不回来。所以先看清楚，再写上文件名退，不一口气全退。
- 提示：① `git status` 是干净的，再开口，只说一句：“加一个功能，十人以上打九折。” ② 它做完，看 `git status` 和 `git diff`，记下那三件事。 ③ 确定只有它的改动，再 `git restore price.mjs price.test.mjs`。它还改了别的旧文件，也看过再写上名字退。
- 有自己没提交的改动，或者说不准是谁改的：先停下，把自己的提交好，或者另存一份，再退。
- 它已经 `git add` 过：`git diff` 看不到，要用 `git diff --staged` 看。先 `git restore --staged 文件名` 拿出来，再照上面退。
- 它自己提交了：停下来，一起看它提交了什么，再决定怎么办。不用 `git reset --hard`。
- 它新建的文件，`git restore` 不会删。请他打开看过，自己决定删不删；留着的话，后面再试就不公平了。不用 `git clean`，它会把还没提交的 `AGENTS.md` 也删掉。
- 只有对话框的，把两个文件和这句话一起贴过去，效果一样。
- 过关前问：它猜对的那些，要不要写进说明？
- 参考答案：不用急着写。看代码就能猜对的，写了只占地方。

**第 2 步**
- 先讲：写给第一天来上班的人看。他很能干，只是不知道你们的习惯。
- 必讲：写三类：命令、猜不到的规矩、不能碰的。写得能检查，例如“金额是整数，单位是分”，不写“代码要优雅”。密码不能放进去。
- 提示：① 第一行：改完要跑 `npm test`。 ② 打折算出小数，往哪边取整？ ③ 能不能装新的包？报错写中文还是英文？
- 写好先另存一份，放在这个文件夹外面。它到第 5 步才提交，中间要是被工具改了，Git 退不回来。以后自己改了它，也再存一次。
- 过关前问：“请写高质量的代码”，这一行有用吗？
- 参考答案：没有。它不知道要多做什么，你也没法检查。

**第 3 步**
- 先讲：改的是说明，别的都不动，才看得出是不是它起了作用。所以每次再问之前，代码都要回到第 1 步的起点。
- 必讲：一定要新开对话，旧的还记得刚才的事。它是参考，不是锁，写了也可能漏。
- 开口前先看 `git status`：最多只多了 `AGENTS.md`，做过第 4 步的，还有 `CLAUDE.md`。还有它上次留下的，就照第 1 步退掉。说明文件要留着，只退写了名字的那两个文件，碰不到它们。
- 用 Claude Code 的，开口前先输入 `/memory`，看得到这个文件夹的 `AGENTS.md` 再试。看不到，先做第 4 步，放好那份一行的 `CLAUDE.md`，再回来做这一步。
- 提示：① 同样的一句话。 ② 一行一行对。 ③ 打叉的，加上一个例子，代码退回起点，再试试。
- 过关前问：绝对不能发生的事，只写在这里够不够？
- 参考答案：不够。要用权限、测试或 CI 来拦。

**第 4 步**
- 先讲：好几种工具都读 `AGENTS.md`，Claude Code 本来读的是 `CLAUDE.md`。
- 必讲：现在的 Claude Code，在没有 `CLAUDE.md` 时会直接读 `AGENTS.md`；两个都有，默认只读 `CLAUDE.md`。想稳一点，就放一个只有一行 `@AGENTS.md` 的 `CLAUDE.md`，内容只维护一份。
- 提示：① 先看文件夹里有哪几个。 ② 在 Claude Code 里建那一行的 `CLAUDE.md`。 ③ 新开对话，问它怎么跑测试。
- 自己一个人的习惯，放在自己电脑的个人设置里，不放进项目。
- 过关前问：两份都写全，会怎么坏掉？
- 参考答案：迟早只改了一份，两个工具照着不同的规矩做。

**第 5 步**
- 先讲：每次对话都会带着它，长了就贵，也容易漏看。
- 必讲：删也要试。以后加一行的时机是：同一个错它犯了第二次。
- 提示：① 找代码里已经看得出来的。 ② 找说得很空的。 ③ 代码先退回起点，留着 `AGENTS.md` 和 `CLAUDE.md`，再跑一次第 3 步。
- 试完再提交，顺序是：先把代码再退回起点，再 `git add AGENTS.md`，有 `CLAUDE.md` 也加上它；看 `git status`，准备提交的只有说明文件，才提交。
- 过关前问：规矩过期了没人改，和没写比，哪个更糟？
- 参考答案：过期的更糟，它会很认真地照着错的做。

### 跳过小题的答案（只给 AI 看）

1. 看代码就知道的，和说了也没法检查的。
2. 不一定，它是参考，要紧的得另外拦。
3. 不用，一份内容，另一个指过去。

### 常见错误（只给 AI 看）

- 让 AI 自动生成了两百行，自己没读过就提交了。
- 在旧对话里试，以为是说明起了作用。
- 把 API key 写进去，还提交了。

### 讲清楚

1. 同事说“写得越全越好”，你怎么回？
2. 英文试一句：What goes in your AGENTS.md?

答案要点（只给 AI 看）：

1. 它每次都要读。只留猜不到、能检查的，每一行都试过有没有用。
2. How to run the tests, rules you can't guess from the code, and what not to touch. I keep it short and remove lines that don't change anything.

### 下一个主题

Skill 是什么，写一个自己的。
