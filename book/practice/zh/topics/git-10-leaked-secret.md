---
name: 密钥不小心推上去了，怎么办
line: 先作废，再收拾。顺序错了，收拾得再干净也没用。
need: 会提交，知道 `.gitignore`
time: 约 30 分钟
out: 一张自己的“密钥泄露了怎么办”步骤单
checked: 2026-12-24
---
## 讲解

搬新家，领到钥匙那天，拍了张照片发出去：有家了！

很快有人留言：“齿都拍清楚了，快删。”

删了。前后三分钟，十一个人看过。照着一张清楚的照片，是配得出钥匙来的。

### 要是你这会儿手里就有一把真的

先别往下读。密钥是在哪个网站领的，就去哪个网站，把旧的作废，再领一把新的。公司的东西，马上告诉管它的人。别把它贴给 AI，问要不要紧。

办完了再回来。后面讲的那些，都不急。

### 你删的是自己这一张

现在用一把假的，看看为什么要这么急。仍旧不连网，用几个文件夹来演。在 `practice` 里：

```text
$ mkdir new-home && cd new-home
$ pwd
/Users/lin/practice/new-home
```

末尾是 `new-home`，再往下。已经有一个，就换名字。

`web.git` 当作网上那份，`mine` 是你的电脑。密钥是编的，练习里永远只用编的。除了 `empty repository` 那句，`clone` 和 `cd` 有一步报错，就先停下，别接着敲：

```text
$ git init -q --bare -b main web.git
$ git clone -q web.git mine
warning: You appear to have cloned an empty repository.
$ cd mine
$ git config user.name "New Home"
$ git config user.email "home@example.org"
$ echo "搬家啦" > README.md
$ echo "fake-front-door-key" > key.txt
$ git add .
$ git commit -qm "有家了"
$ git push -q -u origin main
$ cd ..
```

就在这时候，有个路过的人顺手抄了一份：

```text
$ git clone -q web.git passer-by
```

三分钟后，你发现了，赶紧删掉，再推一次：

```text
$ cd mine
$ git rm -q key.txt
$ git commit -qm "删掉钥匙"
$ git push -q
$ ls
README.md
$ cd ..
```

你这边干干净净，只剩 `README.md`。网页上点开，也看不见钥匙了。去看看路过的那位：

```text
$ cat passer-by/key.txt
fake-front-door-key
```

还在。你推了什么，他不用知道，也不用理。

而且你自己这边，也只是看着干净。删除是新的一次提交，前面那次一个字没动，练习里你会亲手把它翻出来。

### 把历史也改了，行不行

有办法把历史从头改写，让那次提交像没有过一样。很多人忙了一个晚上，忙的就是这个。

可它改得到的，是你手里的，和网上那一份。路过的人的抽屉，你打不开。[GitHub 自己的说明](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)也讲，改写以后，那些提交在别人抄走的副本里、在 fork 里，都可能还在，网站缓存过的页面和 pull request 里，也可能还翻得到。

改写历史还会惊动所有人，大家手里的都跟网上对不上了。这种活，找有经验的人一起做。

换锁就不一样。锁一换，那十一个人手里的照片，就只是一张照片。同一份说明里还写着，密钥作废以后，通常就用不着再去改历史了。

### 换锁以前，想想谁还拿着旧的

有一个人，你多半会忘记，就是你自己。你的网站也在用这把钥匙开门。旧的一作废，它就进不去了。所以新的领到手，要记得给它也送一把。

别的步骤，练习里请你自己排一张单子。真出事的时候，手是抖的，那会儿再想，容易先去擦桌子。

### 有人替你看着门

往公开的仓库推的时候，GitHub 会先看一眼，像是密钥的，就拦下来不收。这叫推送保护，个人账号默认是开着的。

它认得的是有固定样子的那些，很多大网站发的密钥都有特别的开头。你自己编的一串密码，它看不出来。它要是真拦了你，别急着叫它放行，先看看拦下的是什么。

自己能做的，前面有两篇各讲过一样，一样在第一次提交之前，一样在每次提交之前。

锁匠半小时就到了。换完，他把新钥匙放在我手心里，我又拍了一张照片。拍的是门。

## 主题 · 密钥不小心推上去了，怎么办

### 开始前问

1. 你现在是来练习，还是真的泄露了？真的泄露了，先去发放它的网站作废，做完再回来。密钥不要贴给我。
2. 知道 `.env` 通常放什么吗？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-secret &&
cd git-secret &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "课程报名" > README.md &&
echo "SECRET=fake-123" > .env &&
git add . &&
git commit -m "开始项目"
```

### 跳过小题

1. （第 1 步）密钥没有进 Git，是录屏的时候露出来的，已经发到了群里。也要换吗？
2. （第 1 步）仓库是私有的，还要换吗？
3. （第 2 步）还没推就发现了，那次提交只在自己电脑上。和推上去的有什么不同？

### 学完能做到

- 说得出正确的顺序，以及为什么。
- 在历史里找到被提交过的秘密。
- 以后不再发生。

### 不讲

动手改写历史、各家云的权限设置。

### 依据

[GitHub：从仓库中删除敏感数据](https://docs.github.com/zh/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)、[OWASP：管理密钥](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 假设真的密钥刚推上去。先不敲命令，排出你要做的事 | 第一件是作废，不是删文件 |
| 2 | 用练习仓库里的假密钥：删掉 `.env` 再提交，然后去历史里找它 | 贴出历史里仍然看得到 `fake-123` 的那一段 |
| 3 | 写一张步骤单，再补上以后怎么防 | 顺序对，每步写了去哪里做；防的办法至少两条 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：推上去以后，可能已经有人或程序拿走了。你删得再快，也收不回来。
- 必讲：推上去了，就当已经泄露。先作废，再换新，然后才收拾。
- 提示：① 想一想：删掉文件以后，拿走的那份还能用吗？ ② 怎样让拿走的那份变成没用？ ③ 先作废，再换新，再收拾仓库。
- 过关前问：作废以后网站可能会停一下，还要马上做吗？
- 参考答案：通常要。可以先准备好新密钥再切换，但不能拖着不换；重要系统要马上告诉负责的人。

**第 2 步**
- 先讲：删除也只是一次新的提交，以前的照片还在。
- 必讲：删掉文件再提交，历史里还看得到。
- 提示：① `git rm .env`，再提交。 ② `git log --oneline -- .env` 看哪些提交碰过它。 ③ `git log -p -S fake-123` 直接找这串字。
- 过关前问：现在把仓库改成私有，问题解决了吗？
- 参考答案：没有，拿过副本的人还有。

**第 3 步**
- 先讲：出事时人会慌，所以现在写好。
- 必讲：改写已经推送的历史会影响所有人，新手别自己动手，先找有经验的人。
- 必讲：换完以后，去发放它的网站看使用记录，有没有异常。
- 提示：① 收拾仓库放在作废和换新之后。 ② 防的办法：第一次提交前就写 `.gitignore`；提交前看 `git diff --staged`。 ③ 公司项目，第一时间告诉负责的人，不要自己悄悄处理。
- 过关前问：你会先告诉谁？怕被骂，要不要先瞒着？
- 参考答案：告诉负责的人。瞒着只会让别人有更多时间用它。

### 跳过小题的答案（只给 AI 看）

1. 要。看过的人都可能留了一份，和推上去一样算漏。
2. 要。能看到仓库的人、拿过副本的人和工具都可能有。
3. 别人还没有拿到。先别推，把它从那次提交里拿掉；拿不准，就换一把。

### 常见错误（只给 AI 看）

- 把真的密钥贴进对话请 AI 检查。请对方停下，先去作废它。
- 以为强推覆盖一下就没事了。
- 只换了密钥，没更新用到它的地方，网站就停了。

### 讲清楚

1. 为什么顺序是先作废，再清理？
2. 英文试一句：You pushed an API key by mistake. What do you do first?

答案要点（只给 AI 看）：

1. 清理收不回已经被拿走的那份，作废才让它失效。
2. I revoke it first and create a new one. Then I tell the team, check the usage logs, and clean up the repository.
