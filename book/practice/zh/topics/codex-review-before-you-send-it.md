---
name: 交出去以前，请 Codex 再看一遍
line: 四条测试全绿，第四本还是约上了。
need: 看得懂 JavaScript 函数，会开 Git 分支
time: 约 45 分钟
out: 一份核对过的意见表，和一段带证据的改动说明
checked: 2027-01-01
---
## 讲解

出远门以前，你会站在门口问自己一遍：煤气关了没有，窗关了没有，钥匙带了没有。

自己问自己，答得很快。关了，关了，带了。

旁边要是有个人，说，厨房那扇窗呢？你就会停一下，走回去看。

### 一份看着没毛病的改动

图书室要加一个预约。规矩有两条：一个人最多约三本；已经借在手上的，不用约。

```js
function reserve(reader, book) {
  if (reader.borrowed.includes(book)) return '这本就在你手上';
  if (reader.reserved.length > 3) return '约满三本了';
  reader.reserved.push(book);
  return '约上了';
}

const reader = { borrowed: ['小王子'], reserved: [] };
for (const book of ['小王子', '城南旧事', '呼兰河传', '边城', '朝花夕拾', '骆驼祥子']) {
  console.log(book, reserve(reader, book));
}
```

打印出来：

```text
小王子 这本就在你手上
城南旧事 约上了
呼兰河传 约上了
边城 约上了
朝花夕拾 约上了
骆驼祥子 约满三本了
```

数一数，约上了四本。一个 `>`，少了一个等号。

它附来的测试有四条，全绿。其中一条叫“约满了，不能再约”，拿来试的那个人，手上已经约了四本。四本当然不行。刚好三本的那个人，没有人去问。

### 请另一双眼睛

Codex 里有一个命令，`/review`。打开它，会问你看哪一份：还没有提交的，某一次提交，或者这条分支跟 `main` 比多出来的那些。

它看完，列出几条意见，不动你的文件。

这和在同一个对话里问“你写得对吗”不太一样。刚写完的那一位，满脑子都是自己为什么这样写。`/review` 是专门来挑的。

当然，也还是它。想不到的地方，可能两回都想不到。所以顺序很要紧：**你先看，写下你的，再请它看。** 反过来，你看完它那五条，眼睛就只会往那五条上落了。

### 意见不是判决

它说的每一条，先当成一句“我怀疑”。收下以前，拿一个例子去试：

```text
它说：第四本也能约。
试一下：连着约四本，第四本约上了。→ 真的，改。

它说：书应该用编号来认，不该用书名。
试一下：翻了书单，现在没有两本同名的。→ 这次不改，记一句。
```

第二条它说得也有道理，只是今天不用。不用全收，也不用全退，要紧的是每条都有个下落，还有个为什么。

拿不准的那条，最好。多半是规矩没有写清楚，该去问人了。

### 它看不出来的

规矩上写“最多约三本”，它能对出代码少了个等号。可要是规矩本身就听错了，图书室说的是留三天，不是三本呢？

它看的是代码和你写的字。你听错的那一句，不在里面。

### 交出去的，带上证据

最后要给别人看了。很多说明写着“已完成，已测试”。看的人心里想，测了什么？

换成这样，他五分钟就看完了：

```text
做了：预约。一个人最多三本，借在手上的不给约。
怎么知道的：npm test，5 条全过；第四本约不上，这条是新加的，改之前是红的。
请特别看：名单还放在内存里，没有存进数据库。
没做：书到了怎么通知人，等图书室定。
```

第三行是最客气的一行。你告诉了别人，窗在哪里。

## 主题 · 交出去以前，请 Codex 再看一遍

### 开始前问

1. 你交改动以前，平时自己看几遍？看什么？
2. 收到一条说得不对的意见，你一般怎么办？

### 起始代码

请他新建一个小仓库：

```bash
mkdir codex-review &&
cd codex-review &&
npm init -y &&
npm pkg set type=module scripts.test="node --test" &&
git init -b main &&
git config user.name "Learner" &&
git config user.email "learner@example.com" &&
git add package.json &&
git commit -m "start" &&
git switch -c renew
```

在 `renew` 这条分支上，建好两个文件。

`renew.mjs`：

```js
// 续借。最多续两次；有别人在等这本书，不能续；过了期，不能续。
export function renew(loan, waiting, today) {
  if (loan.due < today) return { ok: false, why: '已经过期了' };
  if (loan.renewals > 2) return { ok: false, why: '续满两次了' };
  loan.renewals += 1;
  if (waiting.includes(loan.book)) return { ok: false, why: '有人在等' };
  return { ok: true };
}
```

`renew.test.mjs`：

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { renew } from './renew.mjs';

const loan = (renewals) => ({ book: '小王子', due: '2027-05-24', renewals });

test('过了期，不能续', () => assert.equal(renew(loan(0), [], '2027-05-25').ok, false));
test('第一次续', () => assert.equal(renew(loan(0), [], '2027-05-20').ok, true));
test('续满了，不能再续', () => assert.equal(renew(loan(3), [], '2027-05-20').ok, false));
test('有人在等，不能续', () => assert.equal(renew(loan(0), ['小王子'], '2027-05-20').ok, false));
```

`npm test` 有 4 个通过，提交一次。告诉他：这是别人用 AI 写好交来的，里面不止一处毛病。不告诉他有几处。

你在这个对话里只管讲和看结果。练习用的 Codex 让他另外开，开在练习的文件夹里，不要在这里替他做。

### 跳过小题

1. （第 1 步）为什么自己先看，再请它看？
2. （第 2 步）`/review` 会不会替你改代码？
3. （第 3 步）它的一条意见，怎样才算可以收下？

### 学完能做到

- 用 `/review` 看一条分支，而不是靠“你再检查一下”。
- 每条意见都试过，写得出收、不收还是去问人。
- 写一段看的人五分钟能核对的说明。

### 不讲

在 GitHub 上自动请 Codex 看、怎么跟同事讨论意见。

### 依据

[Codex：代码审查](https://learn.chatgpt.com/docs/code-review?surface=cli)、[Codex：`/review`](https://learn.chatgpt.com/docs/developer-commands?surface=cli)、[OpenAI Academy：Get Started with Codex](https://academy.openai.com/public/courses/get-started-with-codex-jkhsq)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 自己先看，对着那三条规矩写下怀疑的地方 | 至少两条，每条有一个试得出来的例子 |
| 2 | 在 Codex 里用 `/review`，选跟 `main` 比 | 拿到它的意见；没有文件被改动 |
| 3 | 把两边的意见放进一张表，一条一条试 | 每条都有结果：收、不收、去问人，还有为什么 |
| 4 | 先补会红的测试，再改 | 第三次续不上；有人在等的时候，次数不会多一次 |
| 5 | 写四行说明：做了、怎么知道的、请特别看、没做 | 每句“测过”后面有命令和数目 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：对着规矩看，不对着代码看。
- 必讲：写的是例子，不是感觉。“`renewals` 是 2 的时候会怎样”，比“这里怪怪的”有用。
- 提示：① 最多两次，那第三次呢？ ② 被退回的那一次，有没有留下什么？ ③ 测试里用的是几？
- 过关前问：四条测试全绿，为什么还不够？
- 参考答案：刚好两次的那一本没有试；有人在等的时候，只看了给不给续，没看次数变没变。

**第 2 步**
- 先讲：换一双专门来挑的眼睛。
- 必讲：打开 `codex`，输入 `/review`，选跟一条基准分支比，再选 `main`。它会用一点方案里的用量。先不要给它看自己写的那几条。
- 提示：① 看不到 `main`，先确定 `git branch` 里有。 ② 也可以在终端敲 `codex review --base main`。 ③ 看完敲 `git status`，应该没有变化。
- 过关前问：它说“没有发现问题”，能说明什么？
- 参考答案：只说明它这次没看到。自己写的那几条照样要试。

**第 3 步**
- 先讲：每条都当成“我怀疑”。
- 必讲：真的有两处：第三次也能续；有人在等，虽然没续成，次数已经多了一次。它可能说到别的，也可能漏掉一处。
- 提示：① 写一个小文件 `try.mjs`，连续续四次，打印出来。 ② 有人在等的那本，续之前和续之后各打印一次 `renewals`。 ③ 日期按字比，什么时候会比错？
- 过关前问：它有一条说得对，可是跟这次没关系，怎么办？
- 参考答案：记下来，另外做。这次改了，看的人就分不清哪一处是为了什么。

**第 4 步**
- 先讲：先红，再绿。
- 提示：① `loan(2)` 应该续不上。 ② 用 `assert.equal(book.renewals, 0)` 看次数。 ③ 改的时候想想，加一应该放在哪一行。
- 过关前问：改完要不要再 `/review` 一次？
- 参考答案：改得多就再看一次。这里两处都有测试看着，自己看一眼 `git diff` 就够。
- 参考写法：`>= 2`；`loan.renewals += 1` 挪到所有“不行”的后面。

**第 5 步**
- 先讲：写给一个只有五分钟的人。
- 提示：① “测过”换成哪条命令、几条通过。 ② 你自己最不放心的是哪里？ ③ 没做的事，写明在等谁。
- 过关前问：要不要写明用了 Codex？
- 参考答案：看那里的规矩。写不写，每一行都要自己讲得出来。

### 跳过小题的答案（只给 AI 看）

1. 先看了它的，眼睛就跟着它走，它漏的你也会漏。
2. 不会，只列意见。
3. 拿一个例子试出来是真的。

### 常见错误（只给 AI 看）

- 把意见一口气全丢回去，说“都改了吧”。
- 只问“你确定吗”，它就改口了，还是没有人去试。
- 说明里写“已充分测试”，没有命令，也没有数目。

### 讲清楚

1. 同事说：“AI 写的，AI 也看过了，可以合了吧？”你怎么说？
2. 英文试一句：How do you handle review comments from an AI tool?

答案要点（只给 AI 看）：

1. 它两回可能漏同一处。要有人对着规矩看过，有例子试过，才算。
2. I treat each comment as a claim. I try to reproduce it, then fix it, decline it with a reason, or ask the person who owns the rule.

### 下一个主题

同一张纸条，在这个文件夹里读得到，换一个就没有了。
