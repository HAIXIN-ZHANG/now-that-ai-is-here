---
name: 两个 Codex 一起做，最后合得上
line: 两边都绿了，合起来晚了 undefined 天。
need: 会开 Git 分支、合并，请 Codex 做过几件小事
time: 约 60 分钟
out: 一份说好怎么接的约定、两条分开做的分支，和一次合得上的合并
checked: 2027-01-01
---
## 讲解

两个人分头去买东西，准备晚上包饺子。

一个买了馅，一个买了皮。回到家打开一看，馅是两斤，皮是二十张。

谁都没有买错。

### 各做各的，都绿了

图书室要一个提醒：哪些书晚了，晚了几天，写成一句话发出去。

可以拆成两半。一半算哪些书晚了几天，一半把它写成话。两个 Codex 同时做，省一半时间。

两边都做好了，各自的测试都过了。接起来：

```js
const lateLoans = (loans, today) => loans
  .map(({ book, due }) => ({ book, daysLate: (Date.parse(today) - Date.parse(due)) / 86400000 }))
  .filter(({ daysLate }) => daysLate > 0);

const notice = (late) => late.map(({ book, days }) => `《${book}》晚了 ${days} 天`).join('\n');

console.log(notice(lateLoans([{ book: '小王子', due: '2027-05-24' }], '2027-05-27')));
```

打印出来：

```text
《小王子》晚了 undefined 天
```

一边叫它 `daysLate`，一边叫它 `days`。两个名字都起得很好。

### 先说好接口，再分头走

所以在分开以前，要坐下来写一张纸：

```text
中间递什么：一个数组，每本书一个 { book, who, days }。
days 是整数，最少是 1。晚得最久的排在前面。
没有晚的，就是空数组。

算的那一半：只动 late.mjs 和它的测试。
写的那一半：只动 notice.mjs 和它的测试。

怎样算合上了：npm test 里，whole.test.mjs 那条是绿的。
```

最后一行要先写成真的测试，放在两边都看得到的地方，它一开始是红的。两边各做各的时候，它也一直是红的。等合到一起，它才会绿。

自己练，放在 `main` 上就行。真的项目里，`main` 不许红，就另开一条专门用来合的分支，红的放在那里，绿了再进 `main`。

有了它，就不用谁来判断“差不多对上了吧”。

### 一人一张桌子

两个 Codex 要是在同一个文件夹里改，一个刚存好，另一个又盖上去了。

Git 有一个办法，叫 worktree，给同一个仓库再摆一张桌子，另一个文件夹，另一条分支，背后是同一份历史：

```bash
git worktree add ../late -b late
git worktree add ../notice -b notice
```

一个终端进 `late`，一个终端进 `notice`，各开各的 Codex。同一条分支，不能同时摆在两张桌子上，Git 会拦住你。

Codex 自己也会摆桌子，打开的时候加 `--worktree`，或者在里面输入 `/worktree`。自己摆一次，以后看它摆，就知道它在做什么。

有一样要记得，新桌子上只有提交过的东西。没有提交的，还有故意不提交的，比如装好的包，都不在上面。

### 不是什么都值得拆

拆开，要写约定，要看两份改动，用量也是两份。

两边动的是同一个文件，不拆。一边要等另一边做完才能开始，不拆。十分钟就做完的，更不拆。

看东西倒是很适合分头去。一个看测试，一个看文档，一个看历史，看完各说各的，谁也不会盖掉谁。Codex 里跟它说“分三个人去看”，它会自己派。写东西，才要小心。

### 有一半没做好

也会这样：算的那一半好了，写的那一半跑偏了，改了三次还是不对。

好的那一半，先合进去，它自己站得住。不对的那条分支，不合，照着约定重新来过。红的还是原来那一条，没有多坏一样。

要是两边都说“约定里没有写这种情况”，那就停下来，先改那张纸，再各自去改。不要一边悄悄改了，指望另一边猜得到。

那天晚上，多出来的馅做成了丸子。下次去买之前，他们在门口站了一会儿，说好了一斤馅，四十张皮。

## 主题 · 两个 Codex 一起做，最后合得上

### 开始前问

1. 和人分头做过一件东西吗？最后哪里没对上？
2. `git merge` 用过吗？遇到过冲突没有？

### 起始代码

请他新建一个小仓库。旁边等一下会多出两个文件夹，所以先建一层：

```bash
mkdir codex-halves &&
cd codex-halves &&
mkdir main &&
cd main &&
npm init -y &&
npm pkg set type=module scripts.test="node --test" &&
git init -b main &&
git config user.name "Learner" &&
git config user.email "learner@example.com"
```

用 VS Code 打开，建好两个文件。`loans.mjs`：

```js
export const loans = [
  { book: '小王子', who: '小闻', due: '2027-05-24' },
  { book: '城南旧事', who: '阿梁', due: '2027-05-18' },
  { book: '呼兰河传', who: '宋姨', due: '2027-06-02' },
];
```

`whole.test.mjs`：

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { loans } from './loans.mjs';
import { lateLoans } from './late.mjs';
import { notice } from './notice.mjs';

test('从借书记录，一直到提醒', () => {
  assert.equal(notice(lateLoans(loans, '2027-05-27')),
    '阿梁：《城南旧事》晚了 9 天\n小闻：《小王子》晚了 3 天');
});
```

`npm test` 应该没过，说找不到 `late.mjs`，这是对的。带着这条红的测试提交一次。

两个 Codex 各做一次，用量大约是平常的两倍。方案紧的，两边一前一后做也行，约定和合并照样练得到。

你在这个对话里只管讲和看结果。练习用的 Codex 让他另外开，开在练习的文件夹里，不要在这里替他做。

### 跳过小题

1. （第 1 步）哪一种事，不要拆给两个一起做？
2. （第 2 步）两边的测试都绿了，为什么还可能合不上？
3. （第 3 步）同一条分支，能不能同时在两个文件夹里打开？

### 学完能做到

- 看得出一件事拆不拆得开。
- 写一份约定：中间递什么，各动哪些文件，怎样算合上。
- 一半没做好的时候，不拖垮另一半。

### 不讲

冲突怎么一处一处解、云端的 Codex、三个以上一起做。

### 依据

[Codex：worktree](https://learn.chatgpt.com/docs/environments/git-worktrees)、[Codex：subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents)、[Git：`git worktree`](https://git-scm.com/docs/git-worktree)、[OpenAI Academy：Scale Codex Across Teams and Systems](https://academy.openai.com/public/courses/scale-codex-across-teams-and-systems-jr83a)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看四件事，哪几件拆得开 | 每件有理由；说得出图书室这件为什么拆得开 |
| 2 | 写约定，存成 `contract.md`，提交到 `main` | 有中间递的样子、各动哪些文件、怎样算合上 |
| 3 | 摆两张桌子，各开一个 Codex，把约定和自己那一半给它 | 两边各自的测试是绿的；谁也没动对方的文件 |
| 4 | 一条一条合进 `main`，跑全部测试 | `whole.test.mjs` 变绿了 |
| 5 | 把约定改掉一处，说出两边各要怎么办；收桌子 | 先改约定再改两边；`git worktree list` 只剩一行 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：拆得开，是说两边不用等对方，也不动同一个文件。
- 四件事：给图书室做提醒；把一个函数改名，用到它的有二十个文件；查一个只在晚上出现的错，原因还不知道；看三个旧项目，各写一段介绍。
- 提示：① 两边会不会动同一个文件？ ② 一边做的时候，要不要先知道另一边的结果？ ③ 中间递的东西，现在说不说得清？
- 过关前问：原因还不知道的那个错，为什么不适合分两半去修？
- 参考答案：不知道该拆哪里。可以分头去看，看完一个人来修。

**第 2 步**
- 先讲：约定写的是中间那一段，不写各自怎么做。
- 先让他自己写，再对讲解里那张。
- 提示：① 字段叫什么名字，一个一个写出来。 ② `days` 会不会是 0、是小数？ ③ 一本都没有晚，递什么？
- 过关前问：为什么先把 `whole.test.mjs` 放在 `main` 上，红着也放？
- 参考答案：两边都看得到最后要的样子，也不会各写一条只适合自己的。这是练习，`main` 就当专门合的那条分支用。真的项目里另开一条，绿了再进 `main`。

**第 3 步**
- 先讲：一人一张桌子。
- 必讲：在 `main` 文件夹里敲 `git worktree add ../late -b late` 和 `git worktree add ../notice -b notice`，再开两个终端，各进一个。给 Codex 的话：读 `contract.md`，只做算的那一半，只动 `late.mjs` 和 `late.test.mjs`，跑 `node --test late.test.mjs`。另一边照样。
- 提示：① `whole.test.mjs` 这时候还是红的，告诉它不用管，也不许改。 ② 提交由他自己来做，围栏里它提交不了，会来问。 ③ 提交前看 `git status`，有没有动到别的文件。
- 过关前问：一边问你：“约定没有说今天刚好到期算不算晚”，怎么办？
- 参考答案：约定说了最少是 1，当天不算。真的没说的，先改约定，两边都看到，再继续。

**第 4 步**
- 先讲：一条一条合，合一条看一眼。
- 提示：① 回到 `main` 文件夹，`git merge late`。 ② 再 `git merge notice`。 ③ `npm test`，全部都跑。
- 过关前问：合完是红的，先看哪里？
- 参考答案：先看递在中间的东西，打印出来，跟约定对。看清是哪一边没有照约定，再去那一边改。

**第 5 步**
- 先讲：约定会变，变的时候两边一起知道。
- 让他改一处：`days` 之外，还要带上 `due`，提醒里写“原来该哪天还”。
- 提示：① 先改 `contract.md` 和 `whole.test.mjs`。 ② 哪一边先改好，不会让另一边坏掉？ ③ 收桌子用 `git worktree remove ../late`，有没提交的东西，它会拦住你，先看是什么。
- 过关前问：多带一个字段，和把 `days` 改名，哪一个更麻烦？
- 参考答案：改名。多带一个，旧的那边不理它也照样跑；改名，两边要同时换。

### 跳过小题的答案（只给 AI 看）

1. 动同一个文件的，要等对方结果的，很快就做完的。
2. 各自的测试只看自己那一半，中间递的东西没有人看。
3. 不能，Git 会拦住。

### 常见错误（只给 AI 看）

- 先让两边开工，约定后面再补。
- 合不上，就让其中一边改成“两个名字都认”，约定还是没有写清楚。
- 两个 Codex 开在同一个文件夹里。

### 讲清楚

1. 有人说：“开五个一起做，快五倍。”你怎么说？
2. 英文试一句：How do you split work between two agents?

答案要点（只给 AI 看）：

1. 拆得开的才行，还要加上写约定、看五份改动、合起来的时间。用量也是五份。看东西的事先分。
2. I agree on the interface and an end-to-end test first, give each agent its own worktree and files, then merge one at a time and run the full test.

### 下一个主题

这份清单到这里就完了。想拿一个 OpenAI 自己发的徽章，可以去他们的 Academy，看完一组有一份小测验，不收钱。徽章不是证书，他们自己也这样写。
