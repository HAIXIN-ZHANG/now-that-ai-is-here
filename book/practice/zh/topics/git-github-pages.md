---
name: 用 GitHub Pages 放上网
line: 在你电脑上能打开，发给朋友就打不开了。
need: 推送过一次；仓库里有一个 index.html
time: 约 30 分钟
out: 一个能发给别人的网址
where: course-signup
checked: 2026-12-24
---
## 讲解

“帮我看看，眼镜那一条写清楚了吗？”

朋友收到一个地址，点开来，头一行是 `found.html`，旁边还有一行几分钟前写的提交说明。他很客气，回了一句：“你们电影社还挺有条理。”

发过去的是仓库。朋友看见了你怎么收拾东西，还没看见你摆好的招领簿。

### 有一把已经还掉的伞

先别忙着找发布按钮。上回用两个文件夹演过一次推送。接着在那份练习招领簿里翻翻看。它只有一条分支，三次提交，资料全是编的。

```text
$ git ls-files
found.txt
$ cat found.txt
Black glasses
$ git log --format='%an <%ae> %s'
Film Club <club@example.org> Return the umbrella
Film Club <club@example.org> Record the glasses
Film Club <club@example.org> Record the umbrella
$ git show HEAD~1:found.txt
Blue umbrella
Black glasses
```

第一行命令列出 Git 目前跟踪的文件。打开文件，只剩眼镜。往下看，三条记录都有名字、邮箱和说明。最后请 Git 把上一版的文件拿出来念一遍，蓝伞又回来了。

把“蓝伞”换成失主留下的电话号码，事情就不那么可爱了。今天的网页上可以干干净净，昨天那一版还在仓库里等着人翻。甚至只在提交说明里写了一句“打过这个号码了”，后面跟的那串数字也得算进去。

轮到自己的网页项目，要在**网页项目的仓库**里重新查。逐个看 `git ls-files` 列出的文件，图片也打开。用 `git log --all --format='%an <%ae> %s'` 对各条已知分支的署名和说明，再用 `git log --all -p` 翻改动。遇到分页，空格往下，`q` 退出。电脑上可能没有 GitHub 上的全部分支，补看网站上的分支、旧附件和讨论。别把这些原文贴给别人代查。

有真人资料，或者有哪一处拿不准，就继续留在私有仓库。密码或密钥曾经外泄，先去签发它的地方撤销、换新。公开一会儿再改回来，别人手上已经存下的副本可不会跟着回来。

### 先看清门口写的是哪一家

下面只说你自己愿意公开、已经查清楚的练习网页。上面那份只有 `found.txt` 的小账本，到这里就用完了。轮到电影社的网页，得把准备给访客看的那一页存成 `index.html`，提交、推到选好的分支。从最外面一层发布，打开这个分支就该看见它，不必再进一层文件夹。

在 GitHub 仓库页再认一遍所有者和仓库名。确认愿意公开，才在 Settings 底下的 Danger Zone 找 [Change visibility](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility)，亲自读完提示再决定。拿一个没登录的隐私窗口试开仓库。平常自己的账号两种仓库都能看，当不了陌生人。

接着去 Settings 里的 Pages，按[发布源设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)选 Deploy from a branch，选放着网页的分支，比如 `main`，文件夹选 `/ (root)`，保存。等发布成功，从 [Visit site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) 打开，把这回的地址拿去手机上试。头一回可能迎面一个 `404`。GitHub 说，最多可能要等十分钟，先喝口水再刷新。还是 `404`，就去看文件名是不是全小写的 `index.html`，是不是放在最外面一层。该出现的是招领簿。拿到一串 `file:` 开头的地址，说明你又把自己电脑里的文件递过去了。

### 朋友说，还是周一

把“每周一更新”换成“每周四更新”，先存盘，在本机刷新。再挑中这份文件，提交，推送。到 GitHub 刚才选的分支，点开 `index.html` 找“周四”。

那里还写着周一，先看自己交了哪一版、送到了哪里。那里已经是周四，就去看这次发布有没有成功，再拿没登录的新窗口打开站点网址。仓库收到文件和网站换好页面，中间隔着一次发布。

这页到了朋友手机上，换了台电脑也能读。要是他想在上面按一下“领走了”，让售票室和其他人的手机一起划掉眼镜，那笔账还得有人收、有人记。Pages 能送出这些静态文件。光把这句话写成网页上的一个按钮，售票室可收不到。

## 主题 · 用 GitHub Pages 放上网

### 开始前问

1. GitHub 上那个仓库里，看得到 `index.html` 吗？它在最外面一层，还是在某个文件夹里？
2. 仓库现在是私有的，还是公开的？

### 起始代码

对方做过前面的主题，就接着用他自己的 `course-signup`，不要重建。没有就请他先做“连上 GitHub，推上去”，再回来，因为这里要用一个推送过的仓库。

有了仓库，先别检查，也先别公开。请他打开最外面一层的 `index.html`，看看有没有三门课，数学是不是“还剩 3 个位子”：

- 三门课都在，就一个字都不动，直接进第 1 步。数学写的是别的数字，也不用改回 3，第 4 步从他那个数字改起。
- 整个文件只有练习里那一行 `<h1>课程报名</h1>`，他也说不用留，就换成下面这段。仓库里哪儿都没有 `index.html`，也用这段新建一个。
- 是别的样子，或者拿不准，就先问他，不要替换。缺哪门课，在他自己的网页里补上。

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>课程报名</title>
  </head>
  <body>
    <header>
      <h1>课程报名</h1>
    </header>
    <main>
      <article id="english">
        <h2>英语</h2>
        <p>周日 10:00</p>
        <p>还剩 10 个位子</p>
      </article>
      <article id="maths">
        <h2>数学</h2>
        <p>周六 14:00</p>
        <p>还剩 3 个位子</p>
      </article>
      <article id="coding">
        <h2>编程</h2>
        <p>周六 10:00</p>
        <p>已满</p>
      </article>
    </main>
    <footer>
      <p>练习用的页面，不是真的课</p>
    </footer>
  </body>
</html>
```

用了这段，或者补过课，先做完这四件，再进第 1 步：

1. 在自己电脑上用浏览器打开 `index.html`，看到三门课：英语还剩 10 个，数学还剩 3 个，编程已满。
2. `README.md` 里要是只有练习写的那一行名额，就换成“练习用的课程报名网页，课都是编的”，免得和网页对不上。
3. 用 `git status` 看清改了哪几个文件，只把它们 `add`、提交，再推送。
4. 到 GitHub 上打开 `index.html`，找得到“还剩 3 个位子”。

### 跳过小题

1. （第 1 步）有一条推上去过的旧分支，没有合进 `main`，里面有一张班级合影。仓库公开以后，别人看得到吗？
2. （第 2 步）GitHub 免费版想用 Pages，仓库可以是私有的吗？
3. （第 4 步）改了 `index.html`，保存了，网上会变吗？

### 学完能做到

- 公开之前，自己查一遍会被别人看到什么。
- 把一个静态页面放上网，拿到网址。
- 改一行，让网上的页面也跟着变。

### 不讲

自己的域名、GitHub Actions、后端和数据库、React 项目怎么部署。

### 依据

[GitHub：创建 Pages 站点](https://docs.github.com/zh/pages/getting-started-with-github-pages/creating-a-github-pages-site)、[GitHub：配置发布源](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)、[GitHub：设置仓库可见性](https://docs.github.com/zh/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility)、[GitHub：取消发布](https://docs.github.com/zh/pages/getting-started-with-github-pages/unpublishing-a-github-pages-site)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 公开之前，查一遍仓库里有什么 | 说得出公开以后别人能看到哪三样，并且确认里面没有密码、密钥和真人的信息 |
| 2 | 把仓库改成公开 | 开一个没登录 GitHub 的无痕窗口，打得开仓库页面 |
| 3 | 打开 Pages，拿到网址 | 在手机、别的电脑或者没登录的无痕窗口里，打得开这个网址，看得到三门课 |
| 4 | 改一行，让网上也变 | 刷新网址，看得到新的字；说得出中间经过了哪几步 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：公开仓库，谁都能看。所以先查，再公开，顺序不能反。
- 必讲：公开的不只是现在的文件，还有以前每一次提交的内容，以及提交上写的名字和邮箱。删掉的东西，历史里还在。
- 提示：① `git ls-files` 列出仓库里有哪些文件，一个个想它能不能给陌生人看。 ② `git log --format='%h %an %ae %s'` 列出每次提交的署名、邮箱和说明。 ③ `git log -p` 能翻每次改了什么，按空格往下，按 `q` 退出。
- 查出了问题，先不公开，也不教对方改写历史。做法是：新建一个文件夹，只把能公开的文件复制过去；在里面重新 `git init -b main`；用 `git config user.name` 和 `git config user.email` 设好署名，邮箱用 GitHub 设置里 Emails 那页给的不公开地址，核对一遍再提交；推到一个新的仓库，后面几步都用新的。旧仓库留着，保持私有。要是推上去过真的密钥，先去发它的网站作废。
- 过关前问：上周提交过一个密码，今天删掉了，再公开仓库，安全吗？
- 参考答案：不安全，历史里还看得到。要先把密码作废换新。

**第 2 步**
- 先讲：GitHub 免费版的 Pages 只能用公开仓库。付费版的私有仓库也能用，但网站本身照样谁都打得开。
- 必讲：改成公开以后，别人可能已经复制了一份，改回私有也收不回来。所以第 1 步没过，不做这一步。
- 提示：① 仓库页面上点 Settings。 ② 拉到最下面的 Danger Zone，点 Change visibility。 ③ GitHub 会让你确认几次，把每一屏的字读完，自己点。
- 过关前问：为什么要用没登录的窗口来检查？
- 参考答案：登录着，私有的你也看得到，查不出别人能不能看。

**第 3 步**
- 先讲：你的电脑关了，朋友就打不开你电脑上的文件。Pages 把仓库里的文件放到一台一直开着的电脑上，再给你一个网址。
- 必讲：它放的是 HTML、CSS、JavaScript 这样的网页文件，不会替你运行后端程序。它先找的入口文件就是 `index.html`，要放在你选的那个文件夹的最外面一层。
- 提示：① Settings 左边找 Pages。 ② Source 选 Deploy from a branch，分支选 `main`，文件夹选 `/ (root)`，点 Save。 ③ 等一等再刷新，官方说最多可能要 10 分钟。网址一般是 `https://你的用户名.github.io/仓库名/`。
- 过关前问：在电脑上双击打开，地址以 `file://` 开头；现在以 `https://` 开头。差别在哪？
- 参考答案：前一个是读自己硬盘上的文件，后一个是向网上的一台电脑要。

**第 4 步**
- 先讲：这一步的命令都用过了，只说要求：把数学课从“还剩 3 个位子”改成“还剩 2 个位子”，让网上也看到。
- 必讲：保存、提交、推送、发布，是四件事。少一件，网上都不会变。
- 提示：① 改完先在自己电脑上打开看看。 ② `git status` 看看走到了哪一步。 ③ 推上去还没变，等几分钟，再用无痕窗口打开，免得看到浏览器存下的旧页面。
- 过关前问：朋友说看到的还是“3 个”，你按什么顺序查？
- 参考答案：先看 GitHub 仓库里的文件变了没有。没变，是没提交或没推送；变了，就是还在发布，或者朋友的浏览器存着旧的。

### 跳过小题的答案（只给 AI 看）

1. 看得到。公开的是整个仓库，每条分支和以前的提交都算。
2. 不行，要公开。
3. 不会，要提交、推送，再等它发布。

### 常见错误（只给 AI 看）

- 打开网址是 404：还没发布完、文件名不是全小写的 `index.html`、文件不在最外面一层，或者网址少了仓库名。
- 打开看到的是 README：仓库里没有 `index.html`，没有提交它，或者没有推送。
- 想下线，去 Settings 的 Pages 里取消发布。仓库还是公开的，要另外改。

### 讲清楚

1. 从你改一行字，到朋友的手机上看到，中间发生了什么？
2. 英文试一句：How did you put this page online?

答案要点（只给 AI 看）：

1. 保存、提交、推送到 GitHub，Pages 重新发布，朋友的浏览器再来要一次。
2. I pushed it to a public GitHub repository, and GitHub Pages publishes it from the main branch.

### 做完以后

请对方把网址发给一个人，问他两句：看得出哪门课已经满了吗？第一眼想点哪里？这是真的有人在用你做的东西。

### 下一个主题

盒模型。把这一页排整齐。
