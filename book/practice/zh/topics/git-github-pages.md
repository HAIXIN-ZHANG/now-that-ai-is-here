---
name: 用 GitHub Pages 放上网
line: 在你电脑上能打开，发给朋友就打不开了。
need: 推送过一次；仓库里有一个 index.html
time: 约 30 分钟
out: 一个能发给别人的网址
where: course-signup
checked: 2026-12-24
---
## 主题 · 用 GitHub Pages 放上网

### 开始前问

1. GitHub 上那个仓库里，看得到 `index.html` 吗？它在最外面一层，还是在某个文件夹里？
2. 仓库现在是私有的，还是公开的？

### 起始代码

对方做过前面的主题，就接着用他自己的 `course-signup`，不要重建。没有就请他先做“连上 GitHub，推上去”，再回来，因为这里要用一个推送过的仓库。

### 跳过小题

1. （第 1 步）仓库公开以后，别人只看得到最新的文件吗？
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
- 先讲：这一步的命令都用过了，只说要求：把数学课从“还剩 3 个”改成“还剩 2 个”，让网上也看到。
- 必讲：保存、提交、推送、发布，是四件事。少一件，网上都不会变。
- 提示：① 改完先在自己电脑上打开看看。 ② `git status` 看看走到了哪一步。 ③ 推上去还没变，等几分钟，再用无痕窗口打开，免得看到浏览器存下的旧页面。
- 过关前问：朋友说看到的还是“3 个”，你按什么顺序查？
- 参考答案：先看 GitHub 仓库里的文件变了没有。没变，是没提交或没推送；变了，就是还在发布，或者朋友的浏览器存着旧的。

### 跳过小题的答案（只给 AI 看）

1. 不止，还有全部历史，和提交上的名字、邮箱。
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
