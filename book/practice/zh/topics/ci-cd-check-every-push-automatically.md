---
name: 每次推送自动检查
line: 测试写了，可谁记得每次都跑？
need: 会推送到 GitHub，开过一次 pull request
time: 约 45 分钟
out: 一个仓库，每次推送都有一台机器替你跑一遍测试，红的绿的都见过
where: ci-signup
checked: 2026-12-30
---
## 讲解

学校秋游，两辆大巴，四十三个孩子。

带队的老师每次开车前都站在车门口数一遍。从植物园出来数，吃完午饭数，上个厕所回来还数。有个孩子嫌烦，说刚才不是数过了吗。老师说，刚才是刚才。

第三次数，四十二个。少的那个在小卖部，正为一根冰棍犹豫。

### 记得就数，等于没数

写了测试，改完代码跑一遍，这谁都知道。可真到了下午六点，只改了一行，那行看着又不会错，就先推上去了。

出事的多半是这一次。人不是不负责，是人会觉得“这次应该没事”。

所以把这件事交给一台不会觉得的机器：只要有人推送，它就把代码拿过去，从头跑一遍，跑不过就亮红灯。这叫持续集成，英文缩写是 CI。GitHub 自己带的那一套叫 GitHub Actions。

### 告诉它什么时候数，怎么数

写成一份文件，放在仓库的 `.github/workflows/` 里，名字随便起，结尾是 `.yml`。它和代码一起提交，谁改了规矩，历史里也看得到。

```yaml
name: headcount

on:
  push:
  pull_request:

permissions:
  contents: read

jobs:
  count:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: node --test
```

从上往下，它说的是：

| 这一行 | 意思 |
|---|---|
| `on` | 什么时候跑：有人推送，或者有人开了、更新了 pull request |
| `permissions` | 它能对仓库做什么：只能读，不能改 |
| `jobs` | 要干的活，这里只有一件，叫 `count` |
| `runs-on` | 借一台什么样的机器，这里是 Linux |
| `steps` | 一步一步做，前一步摔了，后面的默认不做 |

`steps` 里有两种。`uses` 是用别人写好的一步，`run` 是在终端里敲一句命令，和你自己敲的一样。

### 借来的机器，是空的

每次跑，都是一台新的机器。它没有你的代码，所以第一步是 `checkout`，把代码取过来；它的 Node.js 也不一定是你要的版本，所以第二步写明用哪个。

跑完，机器就收走了。你电脑上三年前装过、早就忘了的那个工具，它没有。这倒是好处：能在它那儿跑过，说明仓库里的东西是齐的。

### 它怎么知道没通过

不看字，看一个数。每句命令结束，都会留下一个退出码，`0` 是顺利，别的都是出了事。测试没过，`node --test` 就以 `1` 结束，这一步变红，整件活也变红。

所以什么命令都能放进来：测试、类型检查、代码规范。只要它出错时肯留下一个不是 `0` 的数。

反过来，一个测试也没写，它也可能是绿的。它只数你叫它数的。绿灯说的是“你写下的那几条都对”，没说“这份代码没毛病”。

### 红了，还是能合进去

默认的时候，它只管亮灯，不拦人。pull request 上挂着红叉，合并的按钮照样能按。

想让它真的拦，到仓库设置里加一条规则：合进 `main` 之前，`count` 这项一定要过。一个人的小项目，自己看得见就够；人一多，还是让门自己关上。

### 几个容易绊一下的地方

- 文件夹的名字写成 `.github/workflow`，少一个 `s`，什么也不会发生，连红的都没有。
- YAML 靠缩进认里外，用空格，不用 Tab。差两格，意思就变了。
- 用 Python 的，版本写成 `python-version: 3.10`，会被当成小数 3.1。加上引号，`"3.10"`，才是 3.10。
- `actions/checkout@v7` 后面是版本。`actions/` 开头的是 GitHub 自己的；别人写的，用之前看看是谁，它跑起来碰得到你的代码。

回到学校，最后一次，四十三个，一个不少。车开出去两条街，有个孩子举手问：“老师，你数自己了吗？”

## 主题 · 每次推送自动检查

### 开始前问

1. 你写过测试吗？最近一次改完代码，跑了没有？
2. 平时写 JavaScript 多，还是写 Python 多？

### 起始代码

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

在 `ci-signup` 里放三个文件。`package.json`：

```json
{
  "name": "ci-signup",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" }
}
```

`seats.js`，算一门课还剩几个名额：

```js
export function seatsLeft(seats, signups) {
  let left = seats;
  for (const signup of signups) left -= signup.people;
  return left;
}
```

`seats.test.js`：

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { seatsLeft } from './seats.js';

test('a sign-up can bring more than one person', () => {
  assert.equal(seatsLeft(6, [{ people: 1 }, { people: 2 }]), 3);
});

test('a course nobody chose keeps every seat', () => {
  assert.equal(seatsLeft(6, []), 6);
});
```

**写 Python 的**，换成这两个文件，不用 `package.json`。`seats.py`：

```python
def seats_left(seats, signups):
    return seats - sum(signup["people"] for signup in signups)
```

`test_seats.py`：

```python
import unittest

from seats import seats_left


class SeatsLeft(unittest.TestCase):
    def test_a_signup_can_bring_more_than_one_person(self):
        self.assertEqual(seats_left(6, [{"people": 1}, {"people": 2}]), 3)

    def test_a_course_nobody_chose_keeps_every_seat(self):
        self.assertEqual(seats_left(6, []), 6)
```

英语有 6 个名额，小林报 1 个人，王小周报 2 个人，还剩 3 个。测试在自己电脑上怎么跑：JavaScript 是 `npm test`，Python 是 `python3 -m unittest`，Windows 上多半是 `python -m unittest`。

### 跳过小题

1. （第 1 步）以后分成两件活，第一件里 `npm ci` 装好了，第二件直接跑 `npm test`，行吗？
2. （第 2 步）有人把三条测试删了两条，检查还是绿的。只看灯，看得出来吗？
3. （第 3 步）有一步写成 `node check.js || true`。`check.js` 查出了错，这一步会红吗？

### 学完能做到

- 写一份 `.github/workflows/check.yml`，每次推送都跑测试。
- 在 GitHub 上看到绿的和红的，点得进去。
- 说得出绿灯保证了什么，没保证什么。

### 不讲

怎么读长长的日志（下一个主题）、自动部署、密钥、缓存、一次在几种机器上跑、别家的 CI。

### 依据

[GitHub：Actions 快速上手](https://docs.github.com/en/actions/get-started/quickstart)、[GitHub：workflow 文件怎么写](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)、[GitHub：什么时候触发](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)、[actions/checkout](https://github.com/actions/checkout)、[actions/setup-node](https://github.com/actions/setup-node)、[actions/setup-python](https://github.com/actions/setup-python)、[GitHub：规则集](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在自己电脑上跑一遍测试；写 `check.yml`，一行一行说它是什么意思 | 本地 2 个都过；说得出 `on`、`runs-on`、`uses`、`run` 各管什么 |
| 2 | 提交，推送，到仓库的 Actions 页看它跑 | 那一次是绿的；点进去，找得到自己那两个测试的名字 |
| 3 | 开一个分支，把 `seats.js` 改坏，推上去，开 pull request | pull request 上是红叉；日志里找得到 `4 !== 3`，写 Python 的找 `4 != 3` |
| 4 | 在同一个分支改回来，再推；看灯变绿，再合并 | 没有重开 pull request，它自己又跑了一遍；合并以后 `main` 也是绿的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他猜：一台刚借来的空机器，要跑通 `npm test`，得先有哪几样？
- 必讲：文件放在 `.github/workflows/check.yml`，`workflows` 有 `s`。缩进用空格。
- 参考写法：

  ```yaml
  name: check

  on:
    push:
    pull_request:

  permissions:
    contents: read

  jobs:
    test:
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v7
        - uses: actions/setup-node@v7
          with:
            node-version: 24
        - run: npm test
  ```

- 写 Python 的，后三行换成 `uses: actions/setup-python@v7`、`python-version: "3.14"` 和 `run: python -m unittest`。`"3.14"` 的引号不能省。
- 版本号是 2026 年 12 月 30 日查的，带之前到那几个 action 的发布页看一眼有没有更新的大版本。
- 提示：① 先写 `on`，说什么时候跑。 ② 再写 `jobs`，里面一件活，叫 `test`。 ③ `steps` 下面每一步前面有一条短横。
- 过关前问：`permissions` 为什么只写读？
- 参考答案：跑测试只要看代码，用不着改仓库。给少一点，万一哪一步出了问题，能闯的祸也小。

**第 2 步**
- 刚才那几个文件，加上 `check.yml`，一起提交，推到 `main`。
- 必讲：黄点是正在跑，绿勾是过了，红叉是没过。点进去的次序是：哪一次、哪件活、哪一步。
- 提示：① Actions 页是空的，看文件夹名字和是不是真的推上去了。 ② 立刻就红，写着 `Invalid workflow file`，是 YAML 写错，它会说第几行。 ③ 展开 `Run npm test`。
- 推送被拒绝，提到 `workflow` 权限的，是登录用的 token 不许改这种文件，按官方“设置 Git”那页用浏览器重新登录，不要把 token 贴出来。
- 过关前问：绿了，能说名额一定算得对吗？
- 参考答案：不能。只说明那两条过了。取消报名的人算不算，没人写，它也没查。

**第 3 步**
- 改坏的办法：`left -= signup.people` 改成 `left -= 1`。Python 把 `sum(...)` 改成 `len(signups)`。
- 先请他猜：两个测试，会红几个？
- 答案：1 个。没人报名的那个还是对的。
- 必讲：测试没过，命令以不是 `0` 的数结束，这一步就红了。它不读屏幕上的字。
- 提示：① `git switch -c break-seats`，改完提交，再推这个分支。 ② 网页上会出来一个开 pull request 的按钮。 ③ 同一次改动可能列出两行，一行是 `push`，一行是 `pull_request`，都对：后一行查的是和 `main` 合到一起以后的样子。
- 过关前问：现在那个合并按钮，按得下去吗？
- 参考答案：默认按得下去，它只亮灯。要拦，得加规则，第 4 步有。先别合。

**第 4 步**
- 改回来，提交，推送同一个分支，等绿了再合并。然后 `git switch main`，`git pull`。
- 必讲：对着同一个分支再推，pull request 会自己重新检查，不用关掉重开。
- 想让它真的拦：仓库的 Settings、Rules、Rulesets 里新建一条，管默认分支，勾选合并前必须通过状态检查，选 `test`。公开的仓库免费就能用。这是选做，页面的字可能变，照当时看到的走。加了以后，直接推 `main` 也会被拦，后面几个主题要直接推，做完先把它停用。
- 过关前问：一个人写的小项目，还值得放这个吗？
- 参考答案：值得，十几行，不用管它。三个月以后回来改一行，它比自己记得清楚。

### 跳过小题的答案（只给 AI 看）

1. 不行。每件活是另一台空的机器，要自己再取代码、再装。
2. 看不出，它只跑剩下的那条。要去看改动里删了什么。
3. 不会。后面那截让退出码变成了 `0`，它就当过了。

### 常见错误（只给 AI 看）

- 文件夹少了 `s`，或者文件放在了 `.github` 下面，推了没反应。
- 用 Tab 缩进，或者 `with` 没有缩到 `uses` 里面。
- 红了就把测试删掉。先看是代码错，还是测试写的要求变了。
- 从网上抄来 `actions/checkout@v2`，还能看到，早就过时了。去发布页看现在是几。

### 讲清楚

1. 同事说：我每次推之前都自己跑测试，用不着这个。你怎么答？
2. 英文试一句：What does a green check on a pull request tell you, and what doesn't it?

答案要点（只给 AI 看）：

1. 他那儿过，是在他的电脑上，机器替大家在一台空的机器上再跑一遍，漏提交的文件也查得出来。而且人总有一次会忘。
2. It tells me the checks we wrote passed on a clean machine. It doesn't tell me the code has no bugs, only that none of our checks caught one.

### 下一个主题

看懂一次失败的检查。
