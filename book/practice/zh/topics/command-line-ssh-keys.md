---
name: SSH 钥匙：一把留下，一把交出去
line: 铁门上挂着一串锁，四把。随便开哪一把，门都开。
need: 把仓库推上过 GitHub，知道 PATH 和当前文件夹
time: 约 35 分钟
out: 一对只属于这台电脑的钥匙，和一个不再问密码的仓库
checked: 2026-12-31
---
## 讲解

村口果园的铁门上绕着一根铁链，链子不是一把锁锁住的，是四把，一把扣着一把，也成了链子的一节。

一把是果园主人的，一把是隔壁养蜂的，一把是抄水表的，还有一把是小满的，她每个礼拜来拍鸟。谁来了，开自己那把，链子就断开一节，门就开了。走的时候再扣回去。

四个人，四把钥匙，谁也没见过别人的。

### 交出去的是锁

往 GitHub 推代码，或者登录一台远处的电脑，常用的也是这种办法，叫 SSH 钥匙。一造就是两个文件：

```text
$ ssh-keygen -q -t ecdsa -b 384 -C "man-laptop" -N "" -f key
$ ls
key
key.pub
```

没有 `.pub` 的那个叫私钥，是钥匙，留在自己电脑上，哪儿也不去。有 `.pub` 的叫公钥，说是“钥匙”，其实更像那把锁：拿给谁看都行，挂到哪扇门上都行，看见它的人开不了门。

分不清哪个是哪个，看第一行：

```text
$ head -1 key
-----BEGIN OPENSSH PRIVATE KEY-----
$ cut -c1-40 key.pub
ecdsa-sha2-nistp384 AAAAE2VjZHNhLXNoYTIt
```

写着 PRIVATE 的，不发给任何人，也不贴给 AI。`.pub` 整个只有一行，最后面是造的时候写的名字，这里是 `man-laptop`，小满的笔记本。

`-N ""` 是说这把钥匙不加口令，做样子的才这样。真要用的，把这一段去掉，它会请你起一句口令。电脑丢了，捡到的人拿着钥匙文件，还差这一句。

### 开门的时候

你把公钥贴到 GitHub 的设置里，门上就多了一把你的锁。往后每次来，对面出一道题，只有私钥答得出，答对了就进。私钥自己没有离开过你的电脑，路上听着的人，听到的是答案，下一次题目又不一样。

所以不用再打密码。那句口令是锁在自己家里用的，不会发给 GitHub。

公司的服务器也一样。那边有个文件叫 `authorized_keys`，一行一把锁。

### 它也得让你认一认

第一次去，它会停下来问：

```text
The authenticity of host '…' can't be established.
```

后面跟着一串 `SHA256:` 开头的字，是对面那扇门的指纹。很多人看也不看就敲 `yes`。小满第一次去果园，也对过门牌，不然锁就挂到别人家门上去了。GitHub 把自己的指纹写在官网上，对一眼，一样，再敲 `yes`。以后它记住了，不再问。

哪天忽然跳出大大一片，说 `REMOTE HOST IDENTIFICATION HAS CHANGED`，是对面的指纹跟记着的不一样了。可能真的换过，也可能站着的不是它。先去官网看，或者问管服务器的人，别照着网上的办法直接删掉记录。

### 换了电脑

小满换了新笔记本，第一个念头是把旧钥匙拷过去。能用，可是从那天起，两台电脑上是同一把。旧的那台送了人，或者忘在车上，她说不清该拆哪一把锁。

果园那边不是这么做的。养蜂的换了人，新来的带一把自己的锁，扣上去，试一试，开得了，再把旧的那把取下来。别人的三把，碰都没碰。

换电脑也是这样：新电脑上造一对新的，公钥添上去，推一次试试；行了，再到 GitHub 把旧电脑那一条删掉。造的时候写上是哪台电脑，到这一天就知道该删谁。

### 门没开

| 看到的 | 多半是 |
|---|---|
| `Permission denied (publickey)` | 对面没有你这把锁，或者拿错了钥匙。先看公钥贴上去没有，再看用的是哪个账号。 |
| `UNPROTECTED PRIVATE KEY FILE!` | 私钥这个文件，电脑上别的人也读得到，SSH 不肯用。`chmod 600` 加上文件名，只留给自己。 |
| `already exists. Overwrite (y/n)?` | 这个名字的钥匙已经有了。敲 `n`。敲了 `y`，旧的那把就没了，靠它开的门都开不了。 |

## 主题 · SSH 钥匙：一把留下，一把交出去

### 开始前问

1. 用的是 Mac 还是 Windows？这台电脑只有自己用吗？
2. 有没有一个推得上 GitHub 的练习仓库？现在推送是走浏览器登录，还是别的？
3. 以前造过 SSH 钥匙吗？

公司的电脑，或者公司管着的 GitHub 账号，先问公司有没有自己的规矩。

### 起始代码

用自己已经推上过 GitHub 的练习仓库，随便哪一个，不要新建。先走进那个文件夹，再请对方运行：

```bash
git remote -v
ls ~/.ssh
```

第二句说没有这个文件夹，很正常，就是还没造过。

私钥的内容、口令，都不要贴给我。需要我看的，只有 `.pub` 结尾的那个，和报错的那几行。

### 跳过小题

1. （第 2 步）`id_ecdsa` 和 `id_ecdsa.pub`，哪一个可以发给别人？
2. （第 3 步）第一次连，它问你信不信这台主机，敲 `yes` 以前先做什么？
3. （第 4 步）换了新电脑，把旧的私钥拷过去，有什么不好？

### 学完能做到

- 说得出两把各是什么，哪一把不能离开电脑。
- 用 SSH 往 GitHub 推送，第一次连的时候对过指纹。
- 说得出换电脑时先做什么、后做什么。

### 不讲

用钥匙给提交签名、硬件钥匙、一台电脑上两个 GitHub 账号、自己架 SSH 服务器。

### 依据

[GitHub：造一对新的 SSH 钥匙](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent)、[GitHub：把公钥加到账号上](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/adding-a-new-ssh-key-to-your-github-account)、[GitHub：试一试连不连得上](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/testing-your-ssh-connection)、[GitHub 的 SSH 指纹](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints)、[GitHub：22 端口不通的时候](https://docs.github.com/en/authentication/troubleshooting-ssh/using-ssh-over-the-https-port)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看清现在：仓库的地址是哪一种，电脑上有没有旧钥匙 | 说得出地址是 `https://` 还是 `git@` 开头；说得出 `~/.ssh` 里有没有成对的文件 |
| 2 | 照 GitHub 官方页面造一对，加口令，名字写上是哪台电脑 | 两个文件都在；`ssh-keygen -lf 公钥文件` 打出一行，末尾是自己起的名字 |
| 3 | 把公钥贴到 GitHub，对过指纹，再连一次 | 看到 `You've successfully authenticated` |
| 4 | 把练习仓库的地址换成 SSH 的，推一次；再写下换电脑时要做的四件事 | 不用浏览器登录就推上去了；四件事的先后说得出理由 |

### 每步怎么带（只给 AI 看）

**通用**
- 命令以 GitHub 官方页面当天写的为准，和这里不一样就照官方的，并告诉对方哪里不一样。
- 他贴来的东西里要是有 `BEGIN OPENSSH PRIVATE KEY`，马上停下：这一把当它已经漏了，不再用，重新造一对，已经贴到 GitHub 的那条公钥删掉。
- 已经有的钥匙，不改、不删、不覆盖。

**第 1 步**
- 先讲：`https://` 开头的，靠浏览器或登录工具证明是你；`git@` 开头的，靠 SSH 钥匙。两种都行，不是谁比谁正规。
- 必讲：先看有没有旧的。成对的文件，一个带 `.pub`，一个不带。`known_hosts` 不是钥匙，是记着去过哪些主机。
- 提示：① `git remote -v` 看地址开头。 ② `ls ~/.ssh` 里找 `.pub`。 ③ 有旧的，用 `ssh-keygen -lf ~/.ssh/名字.pub` 看末尾写着谁。
- 过关前问：旧的还在用，能不能就用它？
- 参考答案：是这台电脑自己造的、有口令，就能用，第 2 步只看不造。来路说不清的，另造一对，换一个文件名。

**第 2 步**
- 先讲：一造就是一对。不带 `.pub` 的是钥匙，留下；带的像一把锁，交出去。
- 必讲：2026 年 12 月 31 日，官方页面写的是 `ssh-keygen -t ecdsa -b 384 -C "……"`。引号里官方写的是邮箱，写成 `练习-笔记本` 这样的名字也可以，它只是一句备注，公钥给谁看，谁就看得到。
- 它问三次：放在哪里，按回车用默认的；口令，打的时候屏幕上什么也不显示，不是坏了；再打一次。
- 提示：① 它说 `already exists`，敲 `n`，换一个文件名，比如 `~/.ssh/github_laptop`。 ② 文件名不是默认的，要照官方页面在 `~/.ssh/config` 里写上 `IdentityFile`。 ③ 不想每次都打口令，照官方页面把它交给 ssh-agent，Mac 可以存进钥匙串，Windows 的做法在同一页。
- 过关前问：口令和 GitHub 的密码是同一个东西吗？
- 参考答案：不是。口令只锁自己电脑上这个文件，不会发出去。忘了没有人找得回来，只能重新造一对。

**第 3 步**
- 先讲：贴的是 `.pub` 里的那一整行，从头到末尾的名字。
- 必讲：GitHub 右上角头像 → Settings → SSH and GPG keys → New SSH key，类型选 Authentication Key，标题写是哪台电脑。这一步由对方自己点。
- 然后 `ssh -T git@github.com`。第一次会问信不信，请他打开官方的指纹页面，一个字一个字对开头和结尾几位，一样了再敲 `yes`。
- 提示：① 贴的时候只多了空格或者换行，也会不认，重新复制一次：Mac 用 `pbcopy < ~/.ssh/id_ecdsa.pub`，Git Bash 用 `clip < ~/.ssh/id_ecdsa.pub`。 ② `Permission denied (publickey)`，敲 `ssh -vT git@github.com`，看它试了哪几把。 ③ 一直没反应，可能是网络不让走 22 端口，照官方页面改走 443。
- 过关前问：它说“成功了，但是不提供 shell access”，是坏消息吗？
- 参考答案：不是。GitHub 只收代码，本来就不让人登录进去敲命令。

**第 4 步**
- 先讲：钥匙通了，仓库还记着旧地址，要换一下。
- 必讲：在仓库页面点 Code，选 SSH，复制 `git@github.com:` 开头的地址，`git remote set-url origin 新地址`。换的是怎么去，仓库还是那个。
- 提示：① 换完 `git remote -v` 对一遍账号和仓库名。 ② 改一行 README，提交，推送。 ③ 推不上去，换回原来的 `https://` 地址也能接着用，什么都没坏。
- 换电脑的四件事，先请他自己写，再对：新电脑造一对；公钥加到 GitHub；推一次，确认能用；最后才删旧电脑那一条。
- 过关前问：旧电脑已经丢了，次序还一样吗？
- 参考答案：不一样。先到 GitHub 删掉那一条，再慢慢配新的。丢了的那把，早一分钟停用都好。

### 跳过小题的答案（只给 AI 看）

1. 带 `.pub` 的那个。
2. 打开官网的指纹页面对一下。
3. 两台是同一把，旧电脑丢了、送人了，分不清该停哪一把。

### 常见错误（只给 AI 看）

- 把没有 `.pub` 的那个贴到了 GitHub，或者贴给了同事。当它漏了，重新造。
- 造了好几对，不知道 SSH 用的是哪一把。`ssh -vT git@github.com` 会一把一把写出来。
- 私钥放进了仓库文件夹，跟着提交了。
- 在 GitHub 看到两个地方能加：账号的设置里，和单个仓库的 Deploy keys 里。这里用账号的。
- 说私钥“发过去验证”。发过去的只是一个答案，私钥没有离开过。

### 讲清楚

1. 同事要给你开服务器的权限，说“把你的 key 发我一下”。你发哪一个，怎么跟他说？
2. 英文试一句：You got a new laptop. What do you do about your SSH key?

答案要点（只给 AI 看）：

1. 只发 `.pub` 那一行，再说一声是哪台电脑的。他要的要是不带 `.pub` 的，不发，请他再看一眼。
2. I generate a new key on the new laptop and add its public key to GitHub. Once a push works, I remove the old laptop's key. I don't copy the private key across, so each machine can be switched off on its own.

### 下一个主题

端口被占了：先看是谁，再决定关不关。
