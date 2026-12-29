---
name: 看懂 status 和 diff
line: 先看清楚，再动手。
need: 自己提交过一次
time: 约 25 分钟
out: 提交前检查自己改动的习惯
checked: 2026-12-24
---
## 讲解

下午改了三个文件，中间接了个电话，下楼拿了趟快递。晚上要提交，脑子里只剩一句话：好像改了点东西。

人记不住自己改了什么，这很正常。Git 替你记着，问它两句就行：`git status` 问动了哪些文件，`git diff` 问每个文件里动了哪几行。

### 从前，改动是寄来寄去的

从 1991 年到 2002 年，Linux 内核的改动，是做成补丁（patch）和压缩包传来传去的。补丁里不放整份代码，只写哪个文件、哪几行，去掉了什么，加上了什么。收的人不用把几千行重新读一遍，看这几行就够了。

2005 年，这群人动手写了 Git。今天你敲 `git diff`，看到的还是补丁那种写法。

### status：先看大局

假设你有一份通知 `notice.md`，以前提交过一次，今天改了一行；又新建了一个 `todo.md`，还从没提交过。问一句：

```text
$ git status -s
 M notice.md
?? todo.md
```

`-s` 是 short，请它长话短说。文件名前面就是答案：`M` 是 modified，改过的；`??` 是 Git 还没见过的新文件，它客气地打了两个问号。

不加 `-s`，它会用整句话说同样的事，还顺便告诉你下一步能敲什么。刚开始用，长的那种更好懂。

### diff：信封和信

再问一句，那份通知到底改了哪儿：

```diff
$ git diff
diff --git a/notice.md b/notice.md
index cc358ce..fdfec66 100644
--- a/notice.md
+++ b/notice.md
@@ -1,3 +1,3 @@
 英语，周日开始
-上午十点
+下午两点
 带一支笔
```

头一回看像天书，其实分两截：前五行是信封，后四行才是信。

信封上写着这几样：

- **`a/` 和 `b/`**：同一个文件，a 是改之前，b 是改之后。你没有多出两个文件夹。
- **`index` 那一行**：给 Git 自己看的编号，跳过。
- **`@@ -1,3 +1,3 @@`**：位置。改之前，从第 1 行起的 3 行；改之后，还是从第 1 行起的 3 行。

信里只看每行的第一个记号：

- **减号**：原来有，现在没了。
- **加号**：现在新添的。
- **空着的**：没动过的邻居，印出来让你认得这是哪儿。

只改了一个时间，它却记成一删一加。因为它按行比，不按字比：一行里哪怕只动了一个标点，也是旧的一行出去，新的一行进来。终端里，减号那行通常是红的，加号那行通常是绿的。颜色不用记，看记号就行。

### 一行改动，要走三个地方

改动不是一存盘就进了历史。它先待在你正在改的文件里；`git add` 把它挑出来，放进准备提交的那一堆；`git commit` 才把那一堆记下来。三个地方：正在改的，挑好的，提交了的。

这回只交通知，`todo.md` 先不交。不交也不用藏，让它在底下站着，等会儿有用。刚改完，还没挑：

```text
$ git status -s
 M notice.md
?? todo.md
```

挑出来，再问一次：

```text
$ git add notice.md
$ git status -s
M  notice.md
?? todo.md
```

`M` 往左挪了一格。右边那格说的是还在改的，左边那格说的是挑好的。`todo.md` 没人挑它，两个问号原样站着。不加 `-s`，它们是两行标题：`Changes not staged for commit` 是还没挑的，`Changes to be committed` 是挑好的。

这时候看 diff，头一回都会吓一跳：

```diff
$ git diff
$ git diff --staged
diff --git a/notice.md b/notice.md
index cc358ce..fdfec66 100644
--- a/notice.md
+++ b/notice.md
@@ -1,3 +1,3 @@
 英语，周日开始
-上午十点
+下午两点
 带一支笔
```

`git diff` 什么也没印。改动没丢，它比的是“正在改的”和“挑好的”，这会儿两边一模一样，当然没话说。`git diff --staged` 比的是“挑好的”和“上一次提交的”，那两行在这儿。里头没有 `todo.md`，因为你没挑它。

所以提交之前，最后看的是 `git diff --staged`：它印出来什么，这次记进历史的就是什么。看过了，提交，再问一次：

```text
$ git commit -m "时间改到下午"
[main debdee4] 时间改到下午
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git status -s
?? todo.md
```

通知那一行不见了，它已经进了历史。`todo.md` 还站在那儿：没挑，就没跟着走。中间非要多隔一堆，图的就是这个，手上动了两个文件，这次可以只交一个。

哪天这句问出去，它一声不吭，那才是一件不剩，全干净了。

### 拿一封真的来拆

报名按钮点完以后，字该从“报名”变成“报好了”。你改完试过，没问题，提交之前看了一眼：

```diff
$ git diff
diff --git a/signup.js b/signup.js
index 52fe271..1b34432 100644
--- a/signup.js
+++ b/signup.js
@@ -1,6 +1,7 @@
 const button = document.querySelector('#signup');
 
 button.addEventListener('click', () => {
-  button.textContent = '报名';
+  console.log('到这儿了');
+  button.textContent = '报好了';
   save();
 });
```

`@@` 那行先透了底：改之前这一段是 6 行，改之后这一段是 7 行，多了一行。往下看，“报名”换成“报好了”，一减一加，是你要的。另一个加号后面站着一句 `console.log('到这儿了')`，那是下午找问题时随手写的。它不吵不闹，网页也照常能用，只有 diff 记得它。

删掉，再看一遍，减号和加号各剩一行。这才是你以为自己做过的那件事。

### 几次虚惊

| 屏幕上看到 | 是怎么回事 |
|---|---|
| `add` 完，`git diff` 什么也没有 | 没丢，已经在挑好的那一堆里了。看 `git diff --staged`。 |
| 新建了文件，`git diff` 里没有它 | Git 还没见过它，没有旧的可比。`status` 里那两个问号就是它，`add` 以后，`--staged` 里看得到。 |
| 停在一个 `:` 或 `(END)`，打字没反应 | 内容太长，Git 开了一个翻页器。空格往下翻，按 `q` 出来。 |
| 只改了一行，整个文件却先全删、再全加 | 多半是换行的记号变了，Windows 和 Mac 的习惯不一样。字可能一个都没动。 |
| `fatal: not a git repository` | 站错文件夹了。先用 `cd` 进到项目里，再问一遍。 |

### 往后天天见

GitHub 上的 pull request，满屏红红绿绿的那一页，也是 diff，只是有人替它排了版。

AI 替你改完代码，编辑器递过来等你点头的，还是它。代码不是你打的，提交记录上写的可是你的名字。

## 主题 · 看懂 status 和 diff

### 开始前问

1. 自己提交过几次？
2. 提交之前，你会先看一眼改了什么吗？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-look &&
cd git-look &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额"
```

### 跳过小题

1. （第 1 步）`git status` 里的 `Changes to be committed` 是什么意思？
2. （第 2 步）改了一行，`add`，又在同一个文件里添了一行。`git diff` 和 `git diff --staged` 各印出哪一行？
3. （第 2 步）`diff` 里开头的 `-` 和 `+` 是什么？

### 学完能做到

- 从 `git status` 看出文件在哪个阶段。
- 提交前用 `diff` 检查自己的改动。

### 不讲

翻历史（下一个主题）、图形界面。

### 依据

[git-status](https://git-scm.com/docs/git-status)、[git-diff](https://git-scm.com/docs/git-diff)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把名额改成 20，看 `status`；`add` 以后再看；提交以后再看 | 贴出三次输出，每次说得出文件在哪个阶段 |
| 2 | 改一行，先看 `git diff`，`add` 以后再看一次 `git diff` 和 `git diff --staged` | 三次输出都贴出来，指着自己的输出说，改的那一行每次在哪里 |
| 3 | 自己改两行，提交前检查一遍，再提交 | 先后看过 `git status` 和 `git diff --staged`，说得出这次提交里有什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：改动从左走到右：正在改的 → 准备提交的 → 已经提交的。`status` 就是告诉你现在走到哪。
- 必讲：改动有三个地方：正在改的、挑好准备提交的、已经提交的。
- 提示：① 每做一个动作就敲一次 `git status`。 ② 找 `Changes not staged` 和 `Changes to be committed` 这两行。 ③ 都没有，说明工作区是干净的。
- 过关前问：同一个文件，能不能同时出现在两个地方？
- 参考答案：能。`add` 以后又改了，新改的部分还没挑进去。

**第 2 步**
- 先讲：`diff` 比的是两个地方有什么不同。默认比“正在改的”和“挑好的”。
- 必讲：已经 `add` 的改动，`git diff` 看不到，要用 `git diff --staged`。
- 提示：① 先不要提交。 ② 第二次 `git diff` 没输出，不代表改动没了。 ③ 加上 `--staged` 再看。
- 过关前问：先不提交，在同一个文件末尾再添一行，也不 `add`。现在提交的话，哪一行会进去，哪一行不会？贴出输出来证明。
- 参考答案：以他贴出来的为准。会进去的在 `git diff --staged` 里，后添的那行只在 `git diff` 里。`git status -s` 这时在文件名前印 `MM`。添的这行留着，第 3 步接着用。

**第 3 步**
- 先讲：这一步只说要求，不给命令。
- 必讲：这几条命令只看不改，随便敲都不会弄坏东西。
- 提示：① 先看有没有漏掉或多带文件。 ② 再看挑好的内容对不对。 ③ 都对了才 `git commit`。
- 过关前问：对着你提交前那份 `git diff --staged`，逐行说：这一行为什么改？
- 参考答案：每一个加号和减号他都说得出原因。有一行说不出，就是带进了不相干的改动。

### 跳过小题的答案（只给 AI 看）

1. 已经 `add`、等着提交的改动。
2. `git diff` 印后添的那行，它还没 `add`；`git diff --staged` 印先改的那行，它已经 `add`、还没提交。
3. 删掉的行和加上的行。改一行会显示成一删一加。

### 常见错误（只给 AI 看）

- `git diff` 没输出，以为改动丢了。
- 新建的文件还没 `add`，`git diff` 里看不到它。

### 讲清楚

1. 提交前你会看哪两样，各为了什么？
2. 英文试一句：How do you check your changes before you commit?

答案要点（只给 AI 看）：

1. `git status` 看有没有漏掉或多带文件，`git diff --staged` 看内容对不对。
2. I run git status to see which files changed, then git diff --staged to read exactly what I am about to commit.
