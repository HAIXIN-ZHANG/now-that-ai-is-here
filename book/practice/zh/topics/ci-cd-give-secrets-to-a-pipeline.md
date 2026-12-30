---
name: 密钥怎么交给流水线
line: 机器要用钥匙，可是仓库谁都看得见。
need: 做过“每次推送自动检查”
time: 约 45 分钟
out: 一把假密钥走完一遍：放哪儿、给谁用、漏了怎么换
where: ci-signup
checked: 2026-12-30
---
## 讲解

出门旅行十天，猫留在家，请楼下的邻居来喂。

钥匙怎么给？贴在门上，写着“喂猫请进”，邻居看得见，整栋楼也看得见。放花盆底下好一点，好在哪儿，说不清，反正小偷第一个翻的也是花盆。

最后还是走下楼，按门铃，放在邻居手里。给的是大门那把。书桌抽屉的没给，猫粮不在抽屉里。

### 流水线为什么要钥匙

跑测试用不着。要往服务器上放东西、往云上传文件、发一条通知，对方就会问：你是谁？

流水线没有手，也没有脸，只能拿一串字给对方看。这串字就是密钥。谁拿到它，谁就是你。

写在 workflow 文件里最省事，也最糟。那份文件跟着代码走，仓库里谁都能看，公开的仓库是全世界。删掉也没用，Git 的历史里还有。

### 放在手里：Secrets

GitHub 的仓库设置里有一处专门放这个，叫 Secrets。存进去以后，网页上只看得到名字，值再也不给你看，忘了只能换新的。

要用的时候，在那一步写明：

```yaml
name: feed-the-cat

on:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  feed:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: ./buy-cat-food.sh
      - run: ./open-the-door.sh
        env:
          DOOR_KEY: ${{ secrets.DOOR_KEY }}
```

看 `env` 写在哪儿。它在开门那一步里面，买猫粮的那步拿不到。写到最上面也能跑，只是一路上每一步、每一个别人写的工具，都揣着你家的钥匙。

### 三颗星，挡不住倒着念

日志里要是不小心打印出来，GitHub 会把它换成 `***`。这很贴心，可别当成锁。

它是照着原样去找的：看见一模一样的那串，就盖住。把它倒过来、换一种编码、从一大段 JSON 里拆出来打印，它就不一定认得出来了。所以规矩还是那条：不打印，也不为了“看看对不对”打印。想知道拿到没有，打印它有几个字就够了。

### 谁拿得到

| 谁 | 拿得到吗 |
|---|---|
| 仓库里自己的分支，跑起来的流水线 | 拿得到。能往仓库推代码的人，写一步就能把它送走 |
| 别人复制一份仓库，改了再开的 pull request | 默认拿不到 |
| 你用的别人写的 action | 你把它给了哪一步，那一步里的就拿得到 |

第一行常常让人一愣。放进 Secrets，防的是路过的人，不防有推送权限的同事，也不防混进来的坏代码。

所以重要的钥匙再加一道，放进“环境”（environment）。比如叫 `production`，规定只有 `main` 能用它。别的分支跑到那里，会被拦下，连钥匙的影子都看不到。

别人写的 action，尽量用官方的，用别家的，就把版本写成那一次提交的完整编号，免得哪天那个标签悄悄指到了别的代码上。

### 更好的办法：不给钥匙

现在有些门锁，可以给邻居发一个临时的密码，过一小时就没用了。没有东西可丢，也不用记得要回来。

云平台也能这样，叫 OIDC。流水线跑起来的时候，GitHub 开一张条子，写着这是哪个仓库、哪个分支；云那边看了信得过，就给它一份很快过期的通行证。仓库里从头到尾没有放过一串长期有效的密钥。AWS、Azure 和 Google Cloud 都支持，能用就先用它。

还有一把钥匙是自动发的，叫 `GITHUB_TOKEN`，只管这个仓库，那件活做完就作废。前面几个主题里写的 `permissions`，管的就是它能做什么。

### 真的漏了

先换锁，再擦门上的字。

次序不能反。到发钥匙的那一家，把旧的作废，换一把新的，放进 Secrets；然后去看旧的那把有没有被人用过；最后才是删日志、清历史。擦得再干净，也不知道刚才有谁拍过照。

## 主题 · 密钥怎么交给流水线

### 开始前问

1. 你的项目里，有哪几样东西是不能让别人看到的？现在放在哪儿？（只说名字，不要把值发给我。）
2. 你的仓库，除了你还有谁能推送？

### 起始代码

这次从头到尾只用一把假密钥：`fake-key-0000`。任何真的密码、密钥、token，都不要放进来，也不要发给 AI。

这一组的练习都放进一个公开的 GitHub 仓库，名字叫 `ci-signup`，里面只有编出来的数据。公开的仓库，用 GitHub 自己的标准机器跑检查不收钱；私有的每个月有一份免费的额度，用完要付费，多少以 [GitHub 的账单说明](https://docs.github.com/en/billing/concepts/product-billing/github-actions)为准。公开，就是谁都看得到，所以密码、真名字、公司的代码，一样都别放。

已经有上次练的 `ci-signup`，就进去接着用，先 `git switch main`，再 `git pull`，下面这段不运行。没有的，到平时放练习的地方，不要在别的项目里，先换掉下面的昵称和邮箱，再运行。这两样会跟着每次提交一起公开，谁都看得到：昵称写一个愿意让人看见的，比如 GitHub 的用户名，不用真名；邮箱用 GitHub 设置里 Emails 那页给的不公开地址。

```bash
mkdir ci-signup &&
cd ci-signup &&
git init -b main &&
git config user.name "公开的昵称" &&
git config user.email "你的不公开邮箱" &&
echo "课程报名，练习用" > README.md &&
git add README.md &&
git commit -m "开一个练习用的仓库"
```

再到 GitHub 网页上新建一个空的公开仓库，也叫 `ci-signup`，不勾选 README，先敲 `git log -1 --format='%an <%ae>'`，看署名是不是刚才写的那两样；不是，就重新设一遍，再敲 `git commit --amend --reset-author --no-edit`。对了，才照页面上“推送已有仓库”的那几行推上去。推上去就公开了，再改也晚了。登录走浏览器，密码和 token 不发给 AI。

仓库里要是加过“合并前必须通过检查”的规则，这次先停用，因为要直接推 `main`。用不到别的代码，写 Python 和写 JavaScript 的一样。新建 `.github/workflows/secret.yml`，这里面有两处不好，是故意的：

```yaml
name: secret

on:
  push:

permissions:
  contents: read

jobs:
  use-key:
    runs-on: ubuntu-latest
    env:
      PRACTICE_KEY: fake-key-0000
    steps:
      - name: Another tool
        run: |
          echo "another tool can see: ${PRACTICE_KEY:-nothing}"
      - name: Use the key
        run: |
          if [ -z "$PRACTICE_KEY" ]; then echo "no key"; exit 1; fi
          echo "key is ready, ${#PRACTICE_KEY} characters"
```

`${PRACTICE_KEY:-nothing}` 是说，有就用它，没有就写 `nothing`。`${#PRACTICE_KEY}` 是它有几个字。

### 跳过小题

1. （第 1 步）密钥只在一个分支上推过，没有合进 `main`，分支也删了。算不算漏了？
2. （第 2 步）为了查错，只打印密钥的前四个字。会变成三颗星吗？
3. （第 3 步）环境 `production` 只许 `main` 用。有人把一个打印密钥的改动合进了 `main`，拦得住吗？
4. （第 4 步）新密钥换上了，露出来的日志也删了，旧的还没作废。还差什么？

### 学完能做到

- 把密钥放进 Secrets，只交给要用的那一步。
- 说得出三颗星挡得住什么，挡不住什么。
- 用环境规定哪个分支才拿得到。
- 漏了，按对的次序处理。

### 不讲

真的去连 AWS、OIDC 怎么一步步设、公司里的密钥管理系统、清理 Git 历史的命令。

### 依据

[GitHub：使用 Secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)、[GitHub：Secrets 的规定](https://docs.github.com/en/actions/reference/security/secrets)、[GitHub：安全地使用 Actions](https://docs.github.com/en/actions/reference/security/secure-use)、[GitHub：环境](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)、[GitHub：OIDC](https://docs.github.com/en/actions/concepts/security/openid-connect)、[GitHub：GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 推上去，找出这把假密钥在哪几处看得到；换一把新的假密钥，放进仓库的 Secrets | 至少说出两处；`secret.yml` 里没有值，只有名字；日志里写着 13 个字 |
| 2 | 只给要用的那一步；再故意打印它，看三颗星，然后倒过来打印 | 另一个工具那步写着 `nothing`；直接打印是 `***`，倒过来的看得见 |
| 3 | 建一个只许 `main` 用的环境，把密钥搬进去；从另一个分支推一次 | `main` 上是绿的；另一个分支上被拦下，没有打印任何东西 |
| 4 | 当作密钥漏了，走一遍：作废、换新、删日志；写一张自己项目的密钥表 | 新密钥跑得通，露出来的那次日志没了；表里每样都写着放哪儿、谁能用、漏了去哪里换 |

### 每步怎么带（只给 AI 看）

他要是贴出像真的密钥的东西，马上停下，请他先去发它的那一家作废，再接着做。不要重复那串字。

**第 1 步**
- 先请他猜：这串字现在有几个地方看得到？
- 答案：仓库里的文件、Git 的历史、这次运行的日志。推送的那台电脑和每个克隆过的人那里也有。
- 必讲：改掉文件，历史还在，所以这一把算漏了，不能搬进 Secrets 接着用，要换新的。
- 新的也编一个假的，13 个字，比如 `fake-key-1111`。在仓库的 Settings、Secrets and variables、Actions 里新建，名字 `PRACTICE_KEY`，值请他自己填。
- 改法：`PRACTICE_KEY: ${{ secrets.PRACTICE_KEY }}`，先还放在原来的位置。
- 提示：① 名字要一模一样。 ② 大括号是两层，前面有 `$`。 ③ 说 `no key`，是名字写错了，或者没存上：找不到的 Secret 不会报错，只会是空的。
- 过关前问：存进去以后，还能在网页上看到值吗？
- 参考答案：不能，只能换一个新的。所以值要另外存在密码管理器里，或者到时候重新发一把。

**第 2 步**
- 这时另一个工具那步打印的是 `***`，说明它拿得到，只是被盖住了。
- 必讲：`env` 写在哪一层，哪一层里的每一步就都拿得到。从 `use-key` 下面搬到 `Use the key` 那一步里面。
- 参考写法：

  ```yaml
      steps:
        - name: Another tool
          run: |
            echo "another tool can see: ${PRACTICE_KEY:-nothing}"
        - name: Use the key
          env:
            PRACTICE_KEY: ${{ secrets.PRACTICE_KEY }}
          run: |
            if [ -z "$PRACTICE_KEY" ]; then echo "no key"; exit 1; fi
            echo "key is ready, ${#PRACTICE_KEY} characters"
            echo "$PRACTICE_KEY"
            echo "$PRACTICE_KEY" | rev
  ```

- `rev` 把一行字倒过来。因为是假的才这样做，真的密钥连第一句都不要写。看完就把最后两行删掉，推上去，记住露出来的是哪一次，第 4 步要删。
- 提示：① `env` 和 `run` 对齐。 ② 先猜两行各打印什么，再看。 ③ 倒着的那行，谁都能再倒回来。
- 过关前问：那平时怎么查密钥有没有交到？
- 参考答案：看它是不是空的，或者有几个字，不看内容。

**第 3 步**
- 在 Settings、Environments 里新建 `production`，把能用它的分支限定为 `main`，在它里面新建同名的 `PRACTICE_KEY`，然后把仓库那一层的删掉。公开的仓库免费就能用环境。
- `use-key` 下面加一行 `environment: production`，和 `runs-on` 对齐，推到 `main`，绿的。
- 再 `git switch -c side-door`，随便改一个字，推上去。
- 必讲：能推分支的人，就能改 workflow，把仓库的 Secrets 送到别处去。放进限定了分支的环境，再配上“合进 `main` 要有人看过”，才算有一道门。
- 提示：① 分支那一栏要选“指定的分支”，再加一条 `main`。 ② 仓库那层的忘了删，等于门锁了，窗还开着。 ③ 被拦下的那次，点进去看它说了什么。
- 过关前问：别人复制仓库、开过来的 pull request，拿得到吗？
- 参考答案：默认拿不到。所以那种检查里别写要密钥的步骤，它会因为拿到空的而变红。看见有人建议换成 `pull_request_target` 来解决，先停一下，那样会带着密钥去碰陌生人的代码，用错了很危险。

**第 4 步**
- 当作第 2 步露出来的那把是真的，请他先说次序，再动手。
- 次序：到发它的那一家作废旧的、发新的（这里就编一个 `fake-key-2222`）；换掉 `production` 里的值，跑一次；查旧的有没有被用过；删掉露出来的那次运行的日志。
- 必讲：先换，再删。删日志救不了已经被看见的密钥。
- 提示：① 那次运行右上角的菜单里有删除日志，请他自己点，删之前看清楚是哪一次。 ② 新密钥先跑通，再说修好了。 ③ 表里只写名字，不写值。
- 密钥表的样子：名字、谁发的、放在哪儿、哪一步用、能做什么、漏了去哪里换。请他写两三样自己项目里的；没有，就写数据库密码和部署用的密钥。
- 必讲：表里属于云平台的，旁边写一句“能不能用 OIDC”，能，就不放长期的密钥。
- 过关前问：假如发密钥的那一家查出来，昨晚有人用过旧的呢？
- 参考答案：这就不只是换密钥了，马上告诉负责的人，看它能碰到哪些数据，按公司的规定处理。
- 最后把 `production` 里的假密钥和 `side-door` 分支删掉，`secret.yml` 也可以删，请他自己来。

### 跳过小题的答案（只给 AI 看）

1. 算。推上去过，就可能有人拿到过。作废，换新的。
2. 不会，它认的是整串。漏出去四个字，也是漏。
3. 拦不住。所以合进 `main` 以前，要有人看过。
4. 差最要紧的一步。旧的还能用，拿到的人照样进得来。

### 常见错误（只给 AI 看）

- 把 `env` 写在最上面，图省事，每一步都拿到了。
- 把一整份 JSON 当成一个 Secret，里面的密码单独打印出来就盖不住。
- 一把密钥到处用，换一次要停三个系统。一处一把，漏了只换那一把。
- 给部署用的密钥开了全部权限。只给它要做的那一两件事。

### 讲清楚

1. 同事说：我们的仓库是私有的，写在文件里没关系。你怎么答？
2. 英文试一句：A deploy key showed up in our build log. What do you do first, and why?

答案要点（只给 AI 看）：

1. 私有只是看得见的人少一点。每个克隆过的人、每台装过它的电脑都有一份，人走了也还在，哪天仓库公开，历史一起公开。放进 Secrets 只要五分钟。
2. Revoke it and issue a new one first, because someone may already have copied it. Then I check whether it was used, delete the log, and fix the step that printed it.

### 下一个主题

先到这里，CI/CD 这一组都有了。想知道应用放到云上是什么样子，去看 AWS 那一组。
