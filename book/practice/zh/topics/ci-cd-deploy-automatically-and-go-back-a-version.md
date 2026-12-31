---
name: 自动部署和回到上一版
line: 新的一版上线了，新的错也一起上线了。
need: 做过“每次推送自动检查”，会用 `git revert`
time: 约 60 分钟
out: 推送以后自己上线的网页；写坏了，几分钟内回得去
where: ci-signup
checked: 2026-12-30
---
## 讲解

早餐店换了新菜单，早上六点挂上墙，字大，还塑了封。

六点二十，第一位客人抬头看了一会儿，说：“豆浆三十？”老板回头一看，三块，后面多打了一个零。

旧菜单昨晚就扔了。老板拿一张便利贴去盖那个零，贴歪了，盖住了旁边的油条。这天早上，没有人知道油条多少钱。

要是旧的那块还靠在门后，摘下来，挂回去，十秒钟。零的事，忙完再说。

### 上线这件事，最怕手抖

自己动手上线，要记得先跑测试、再打包、再把对的文件夹传到对的地方。一个月做一次，每次都像第一次。

写进流水线，它每次都照同样的次序做。合进 `main` 就自动上线，这一段常叫持续部署。前一个主题里的 CI 管“查”，这里接着管“送”，合起来就是 CI/CD。

拿早餐店的网页菜单打个比方，它分成两件活：

```yaml
jobs:
  print:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: node --test
      - run: node print-menu.js
      - uses: actions/upload-pages-artifact@v5
        with:
          path: menu

  hang:
    needs: print
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
    steps:
      - uses: actions/deploy-pages@v5
```

`print` 查一遍，印出来，把印好的那一份存好。`hang` 把它挂上墙。中间那句 `needs: print`，意思是印的那件没做成，挂的这件不开始。测试红了，墙上还是昨天那张。

### 为什么分成两件

一是权限。能往墙上挂东西的钥匙，只给 `hang`。跑测试的那件会用到许多别人写的包，它们没必要碰得到这把钥匙。

二是查的是哪一份，挂的就是哪一份。不要查完一份，上线前又重新做一份。隔了十分钟，某个包可能刚好出了新版，挂上去的就成了谁也没查过的东西。

两次推送挨得很近，还会抢着挂。加一段 `concurrency`，让它们排队，正在挂的那次先挂完。不过等着的只能有一个。来了第三次，GitHub 默认会取消正在等的那次，换成最新的。这里不要紧，最新的那版里，前面改的都有。

### 墙上现在是哪一版

出了事，第一个问题总是这个。答得慢，后面都慢。

办法很小：做网页的时候，把这次提交的编号写进去，放在最下面一行小字里。流水线里有一个现成的变量，叫 `GITHUB_SHA`。看一眼网页，就知道它是哪次提交做出来的。

流水线绿了，说的是“送到了”。客人看到的对不对，得有人抬头看一眼。

### 回去的两条路

| 怎么回 | 快不快 | 要记得什么 |
|---|---|---|
| 找到上次好的那次运行，整个重新跑 | 快，不用改代码 | `main` 里还是坏的，下次谁一推，坏的又上去了 |
| `git revert` 坏的那次提交，再推 | 多等一遍检查 | 代码和墙上的一致，历史里也写着退过一次 |

急的时候先走第一条，止住，再补第二条。只走第二条也行，看等不等得起那几分钟。

重新跑也有期限，GitHub 上是第一次运行以后三十天内。这是 2026 年 12 月查的，以官方说明为准。

另外有一条看着更勇敢的路：当场改对，直接推新的。它有时候真的行。可人在着急的时候改出来的东西，常常是便利贴。先回去，再慢慢改。

### 有一样东西回不去

网页和代码可以换回昨天的，数据库不行。

新的一版把表里的“电话”那一列删了，代码退回去，旧代码找电话，那一列已经没有了。所以改表要分着走：先加新的，新旧代码都能用；过几天，确定不会再退了，再删旧的。每次只走一步，每一步都回得去。

发出去的邮件、扣掉的钱，也一样。部署退得回，它做过的事退不回。

### 还要多一道门吗

有的团队在 `hang` 前面加一个人，要他点一下“可以”。查得够细、退得够快的，就不加，一天上线十几次。

该不该加，看退回去要多久、错一次要赔多少。菜单十秒能换，就不用请人签字。

## 主题 · 自动部署和回到上一版

### 开始前问

1. 你做过的东西，现在是怎么上线的？上次出错，用了多久恢复？
2. 用过 `git revert` 吗？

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

这次会用 GitHub Pages 放一个公开的网页，免费的账号要公开的仓库才能用。仓库里要是加过“合并前必须通过检查”的规则，这次先停用，因为要直接推 `main`。

在里面放四个文件。写 Python 的也用这一套，流水线的写法是一样的。`package.json`，已经有的，加上 `build` 那一句：

```json
{
  "name": "ci-signup",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test", "build": "node build.js" }
}
```

`courses.js`：

```js
export const courses = [
  { name: '英语', left: 3 },
  { name: '数学', left: 0 },
  { name: '编程', left: 1 },
];
```

`courses.test.js`：

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { courses } from './courses.js';

test('no course has fewer than zero places left', () => {
  for (const course of courses) assert.ok(course.left >= 0, course.name);
});
```

`build.js`，做出 `dist/index.html`，最下面写着版本：

```js
import { mkdir, writeFile } from 'node:fs/promises';
import { courses } from './courses.js';

const version = (process.env.GITHUB_SHA ?? 'local').slice(0, 7);
const rows = courses.map((course) => `<li>${course.name}：还剩 ${course.left} 个</li>`).join('\n');

await mkdir('dist', { recursive: true });
await writeFile(
  'dist/index.html',
  `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>课程报名</title>
<h1>课程报名</h1>
<ul>
${rows}
</ul>
<p>版本 ${version}</p>
</html>
`,
);
console.log(`built version ${version}`);
```

`.gitignore` 里写一行 `dist/`。先在自己电脑上跑 `npm test` 和 `npm run build`，用浏览器打开 `dist/index.html`，版本写着 `local`。

### 跳过小题

1. （第 1 步）部署那件活里不写 `needs`，会怎样？
2. （第 2 步）测试绿了，部署那件活断了网，红了。网页是新的，还是旧的？
3. （第 3 步）上一次好的那次运行，是四十天前的。还能重新跑它吗？
4. （第 4 步）新版把价钱从元改成按分存，已经存了一百行。代码退回去，这一百行会怎样？

### 学完能做到

- 写一份 `deploy.yml`：测试过了才部署，部署的就是查过的那一份。
- 看一眼网页，说得出它是哪一次提交。
- 用两种办法回到上一版，知道各自留下什么。

### 不讲

服务器和容器怎么部署、先放给一小部分人用、数据库迁移的工具、自己的域名、上线以后的监控。

### 依据

[GitHub：用自己的 workflow 发布 Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)、[actions/deploy-pages](https://github.com/actions/deploy-pages)、[actions/upload-pages-artifact](https://github.com/actions/upload-pages-artifact)、[GitHub：排队和取消](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#concurrency)、[GitHub：重新跑](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)、[GitHub：环境](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)、[git revert](https://git-scm.com/docs/git-revert)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把 Pages 的来源设成 GitHub Actions；写 `deploy.yml`，推到 `main`，打开网页 | 网页上英语还剩 3 个；最下面的版本，和 `git log -1 --format=%h` 开头对得上 |
| 2 | 把数学改成 -1，推上去；看完再改回 0，推上去 | 红的那次里，部署那件没有开始，网页没变；改回来以后，网页换了新版本 |
| 3 | 把英语错写成 0，推上去；看到网页错了，重新跑上一次好的运行 | 测试是绿的，网页却错了；重新跑完，英语又是 3，版本变回上一次的 |
| 4 | 用 `git revert` 退掉那次提交，推上去；写一张回退的小抄 | 网页对了，版本是新的一个；小抄有三行：怎么看现在是哪版、怎么先止住、怎么收尾 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 在仓库的 Settings、Pages 里，把 Source 选成 GitHub Actions。先选再推，不然部署那件会失败。
- 先请他说：要做哪几件事，哪些要在前面？再动手写。
- 参考写法，`.github/workflows/deploy.yml`：

  ```yaml
  name: deploy

  on:
    push:
      branches: [main]

  permissions:
    contents: read

  concurrency:
    group: pages
    cancel-in-progress: false

  jobs:
    build:
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v7
        - uses: actions/setup-node@v7
          with:
            node-version: 24
        - run: npm test
        - run: npm run build
        - uses: actions/upload-pages-artifact@v5
          with:
            path: dist

    deploy:
      needs: build
      runs-on: ubuntu-latest
      permissions:
        pages: write
        id-token: write
      environment:
        name: github-pages
        url: ${{ steps.deployment.outputs.page_url }}
      steps:
        - id: deployment
          uses: actions/deploy-pages@v5
  ```

- 版本号是 2026 年 12 月 30 日查的，带之前到发布页核对一次。
- 必讲：`build` 把做好的文件夹存起来，`deploy` 拿那一份去放，不重新做。`pages: write` 和 `id-token: write` 只写在 `deploy` 里。
- 提示：① 先把 `build` 写到跑绿，再加 `deploy`。 ② 网址在那次运行的 `deploy` 方框里。 ③ 版本对不上，等几分钟，或者在网址后面加 `?v=2` 再看，浏览器和中间的缓存可能还拿着旧的。
- 以前做过“每次推送自动检查”的，`check.yml` 会同时跑，不碍事。
- 连着推送三次的，中间那次可能显示已取消。这是 `concurrency` 默认的做法，不是坏了。
- 过关前问：为什么要把版本写在网页上？
- 参考答案：出错的时候，先要知道现在放着的是哪一版。流水线说送到了，也得有个办法核对。

**第 2 步**
- 先请他猜：测试红了，`deploy` 是红的，还是别的颜色？
- 答案：灰的，跳过了，因为它 `needs: build`。
- 必讲：上线前查出来的错，用户根本看不到，所以检查放在部署前面。
- 提示：① `left: -1`，提交，推送。 ② 刷新网页，看版本变了没有。 ③ 改回 `0`，再提交、推送，记下这次的版本，第 3 步要用。
- 过关前问：这次的错是谁挡住的？它还挡得住什么？
- 参考答案：那条“不能小于零”的测试。写了的它才挡，下一步就有一个它挡不住的。

**第 3 步**
- 把英语的 `left: 3` 改成 `left: 0`，提交，推送。请他看着表，从网页错了开始记时间。
- 必讲：测试是绿的，因为 0 是一个合理的数，只是不对。测试过了不等于内容对，所以上线以后还要看一眼。
- 提示：① Actions 页里，找第 2 步最后绿的那次 `deploy`。 ② 右上角选 Re-run all jobs，不要只跑 `deploy` 那一件。 ③ 看网页的版本，变回第 2 步记下的那个了吗？
- 必讲：重新跑用的是当时那次提交的代码，`main` 没有动。请他打开 GitHub 上的 `courses.js`，看英语写的是几。
- 重新跑完，网页还是没有变的，不要耗着，直接做第 4 步的 `git revert`，再回来看日志。
- 过关前问：现在同事推了一次别的改动，会怎样？
- 参考答案：`main` 里还是坏的，会把坏的又放上去。所以先告诉大家别推，赶紧补 `revert`。

**第 4 步**
- `git revert HEAD --no-edit`，然后推送。`HEAD` 要正好是写错的那次，先看 `git log --oneline -3`。
- 必讲：`revert` 是新加一次提交，把那次的改动反过来，历史不丢，别人的仓库也不会乱。不要用 `reset` 加强制推送。
- 小抄参考：① 看网页最下面的版本，和 `git log --oneline` 对。② 找到上一次好的运行，全部重新跑，告诉大家先别推。③ `git revert` 那次提交，推送，看网页对了，再说一声。
- 过关前问：这次要是还删了数据库的一列，小抄还够用吗？
- 参考答案：不够。代码回去了，那一列回不来。改表要先加后删，分几次上线，删之前先备份。
- 网页留着也行。不想留，在 Settings、Pages 里可以取消发布，请他自己点。

### 跳过小题的答案（只给 AI 看）

1. 两件会同时开始，部署的那件找不到要放的东西，测试没过也拦不住它。
2. 还是旧的，新的没有送到。看见红，要看是哪一件红。
3. 不能了，过了三十天。用 `git revert`，再推一次。
4. 还是分。旧代码当成元，贵了一百倍。数据不会跟着退，要另外改。

### 常见错误（只给 AI 看）

- Pages 的来源没有改成 GitHub Actions，`deploy` 一直失败。
- 把 `pages: write` 写在最上面，测试那件也拿到了。
- 看到流水线绿了就走，没有打开网页看。
- 着急的时候一边改一边推，推了四次，谁也说不清现在是哪一版。

### 讲清楚

1. 上线五分钟，有用户说价钱错了。你头三件做什么？
2. 英文试一句：How would you roll back a bad release, and what can't be rolled back?

答案要点（只给 AI 看）：

1. 看现在是哪一版；退回上一版，先止住，告诉大家别推；网页对了，再去找为什么，补上查得出它的测试。
2. I'd redeploy the last good version first, then revert the bad commit so main matches what's live. Data changes, sent emails and payments don't roll back, so I change the database in small steps that work with both versions.

### 下一个主题

密钥怎么交给流水线。
