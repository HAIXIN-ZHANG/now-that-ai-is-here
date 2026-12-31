---
name: 出门前照一眼：提交之前自动查一遍
line: 地铁上，对面的人一直在看我的脚。
need: 会用分支和提交，装得了 npm 的包；做过“ESLint 和 Prettier”更好
time: 约 55 分钟
out: 一个提交前会自己查一遍的仓库，别人拿到也一样
checked: 2026-12-31
---
## 讲解

有天早上出门晚了，跑到地铁站，挤上去，站稳，对面的人看了我一眼，又看了一眼我的脚。

我低头一看，左脚是皮鞋，右脚是拖鞋。

第二天，我把一面镜子挂到了大门上。以前镜子在卧室。

### 查得出来，和查得及时

代码也有这样的事。留了一句调试用的，忘了删；一个名字打错一个字母。机器一查就知道，本来就有工具查。可是要自己想得起来去敲那一句，赶时间的那天，偏偏想不起来。

推上去以后，网站上的检查也会红。那已经是十分钟以后，人都坐在地铁上了。

镜子要挂在非经过不可的地方。写代码的时候，这个地方是提交。

### 门上本来就有个钩子

Git 做一件事的前后，会去看一个文件夹里有没有某个名字的小脚本，有就跑。这叫 **hook**，钩子。`pre-commit` 这一个，在提交之前跑。它离开的时候留下 0，就提交；留下别的数，这次就不提交。

一个记菜谱的仓库，不想把没写完的交进去，可以在 `.git/hooks/pre-commit` 里写：

```sh
#!/bin/sh
if git diff --cached | grep -q '^+.*还没写完'; then
  echo '有一句“还没写完”，写完再来'
  exit 1
fi
```

再 `chmod +x` 让它能跑。加了一道“红烧肉，还没写完”，去提交：

```text
$ git commit -m "红烧肉"
有一句“还没写完”，写完再来
```

没有提交成。它没有删你的东西，菜谱还在原来的地方，改完再来一次就行。

### 镜子怎么发给每个人

麻烦的是，`.git` 这个文件夹不跟着仓库走。你在自己家门上挂了镜子，同事拿到仓库，他家门上还是空的。

**husky** 管的是这件事。它把小脚本放进仓库里一个平常的文件夹，叫 `.husky`，一起提交，再告诉 Git 去那儿找。同事拿到仓库，照常装一次包，镜子就挂上了。装包的时候顺便跑一句，靠的是 `package.json` 里的 `prepare`。

### 只照今天穿的

要是每次出门，镜子都把你整个衣柜翻出来，一件一件说哪件起球了，用不了三天，你就把镜子摘了。

一个写了三年的仓库，从头查一遍，出来几百条，没有一条是今天的。**lint-staged** 就管一样：这次要提交的是哪几个文件，只把这几个交给查的工具。查得快，说的也都是你刚碰过的。

有的毛病它顺手就改了，改完的一起提交。改不了的，就停下来，告诉你在哪一行。

同一个文件里，你可能只想交一半，另一半还没弄好。它会先把没打算交的那一半收起来，查完再放回去。

### 写 Python 的，用 Ruff

真正去看代码的，是另外的工具。JavaScript 多半用 ESLint。Python 这边现在很多人用 **Ruff**，一个工具管两样：`ruff check` 找毛病，比如引进来没有用的、名字没有定义的；`ruff format` 排整齐。它很快，几百个文件也是一眨眼。

它不管的也要知道：不跑你的测试，也不查类型对不对。绿了，只说明写得没有明显的毛病，没有说算得对。

只有 Python 的仓库，挂镜子的多半不是 husky，是一个就叫 pre-commit 的工具，道理一样。

### 门是可以不照就出的

着火了，谁还照镜子。Git 留了一句 `--no-verify`，这次不查，直接提交。

所以别把它当门锁。它是替你省那十分钟的，不是守着大家的。守着大家的那一道，在推上去以后的检查那里，跑的是同样的几句，谁也绕不过去。两边都要有。

门口这面，还得照得快。超过几秒，人就开始学会那句 `--no-verify` 了，学会了，就再也不照了。慢的，比如整套测试，留给后面那道。

那只拖鞋，我在公司穿了一天。下班的时候，对面桌的人说，他还以为是新款。

## 主题 · 出门前照一眼：提交之前自动查一遍

### 开始前问

1. 平时写 JavaScript 多，还是写 Python 多？写 Python 的，第 4 步换成 Ruff 那几句。
2. 有没有哪样东西，你不止一次提交以后才发现忘了删？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **`debugger` 又推上去了，这个月第三次**
> 每次都是推上去十分钟以后检查才红，再补一个“删掉 debugger”。仓库里有些老文件也有毛病，这次不许动，别人正在改。
> 验收：再有人留下，当场就提交不了；老文件的毛病不会拦住别人；新来的人不用另外做什么；真急的时候有办法过去，过去了后面也查得出来。

### 起始代码

单独建一个仓库，不要在别的项目里试。先看 `node -v`，lint-staged 要 22.22.1 以上，太老就先换新的。到平时放练习的地方，运行这段：

```bash
mkdir git-before-commit &&
cd git-before-commit &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com"
```

终端说 `File exists`，就换个新名字，两处都换。`package.json`，版本写死：

```json
{
  "name": "git-before-commit",
  "private": true,
  "type": "module",
  "scripts": {
    "lint": "eslint --max-warnings 0 ."
  },
  "devDependencies": {
    "@eslint/js": "10.0.1",
    "eslint": "10.15.0",
    "husky": "9.1.7",
    "lint-staged": "17.7.1"
  }
}
```

`eslint.config.js`：

```js
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  { files: ['**/*.js'], plugins: { js }, extends: ['js/recommended'], rules: { 'prefer-const': 'error' } },
]);
```

`old-report.js`，三年前的老文件，有毛病，**这次谁也不许动它**：

```js
export function report(rows) {
  const title = '收费';
  return rows.length;
}
```

`signup.js`，今天要改的：

```js
export function seatsLeft(seats, taken) {
  return seats - taken;
}
```

再写一个 `.gitignore`，一行 `node_modules/`。要联网装一次包，装完提交：

```bash
npm install
git add .
git commit -m "开始项目"
```

### 跳过小题

1. （第 1 步）钩子里的小脚本，最后留下的数是 2。这次提交得成吗？
2. （第 2 步）配置里只写了 `*.js`，这次只改了 `README.md`。会查什么？
3. （第 5 步）有人在 GitHub 的网页上直接改了一个文件，点了提交。你这个钩子会跑吗？

### 学完能做到

- 让一个仓库每次提交前自己查一遍，别人拿到也一样。
- 只查这次要提交的，说得出为什么不查全部。
- 说得出它拦不住什么，后面还要靠什么。

### 不讲

ESLint 的规则怎么挑、查提交说明写得好不好、怎么查漏进去的密钥、一个仓库里好几个项目。

### 依据

[Git：hooks](https://git-scm.com/docs/githooks)、[husky：开始用](https://typicode.github.io/husky/get-started.html)、[lint-staged 的说明](https://github.com/lint-staged/lint-staged)、[Ruff：找毛病](https://docs.astral.sh/ruff/linter/)、[Ruff：和 pre-commit 一起用](https://docs.astral.sh/ruff/integrations/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 husky 挂上钩子，提交一次，看它拦在哪，再把里面那句换掉 | 看见 `husky - pre-commit script failed (code 1)`；说得出钩子放在哪个文件夹 |
| 2 | 配好 lint-staged，在 `signup.js` 里留一句 `debugger`，提交 | 提交不了，指着 `signup.js`；一个字也没有提到 `old-report.js` |
| 3 | 让它顺手改能改的；同一个文件只交一半，看另一半还在不在 | `let` 变成了 `const`，在提交里；没交的那半还在，没有进去 |
| 4 | 换一种文件：给 `.py` 也配上 Ruff，或者只看着讲 | 说得出 Ruff 管哪两样，不管哪两样 |
| 5 | 用 `--no-verify` 过去一次，再用 `npm run lint` 查出来；写修改说明，答一条审查意见 | 绕过去的那句，后面那道查得出来 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- `npx husky init`。它建了 `.husky/pre-commit`，里面是 `npm test`，还在 `package.json` 里加了 `prepare`。
- 新开一条分支再试，`git switch -c check-before-commit`。随便提交一次，说 `Missing script: "test"`，拦下了。
- 提示：① 看 `git config core.hooksPath`，打印的是 `.husky/_`，Git 去那儿找。 ② 这个设置只写在这个仓库里，不碰别的。 ③ `.husky/_` 自己不用提交，它会挡住自己。
- 把 `.husky/pre-commit` 里那一句，换成 `npx lint-staged`。
- 过关前问：`prepare` 为什么写在 `package.json` 里？
- 参考答案：别人 `npm install` 的时候会自己跑它，钩子就挂上了，不用另外看说明。

**第 2 步**
- 在 `package.json` 里加，和 `scripts` 并排：

```json
"lint-staged": {
  "*.js": "eslint --max-warnings 0"
}
```

- 先把前面的东西提交好：`git add .`，`git commit -m "提交前查一遍"`。这一次会过，因为这次没有碰老文件。
- 再在 `signup.js` 的 `return` 上面加一句 `debugger;`，`git add signup.js`，提交。说 `Unexpected 'debugger' statement`。
- 提示：① 它查了几个文件？ ② 现在敲 `npm run lint` 呢？多出来的是谁的？
- 老文件那条是 `title` 没有用到。`npm run lint` 看得见，提交的时候不提。
- 过关前问：哪天有人改了 `old-report.js`，会怎样？
- 参考答案：会查它，老毛病也算在里面，一起修掉。碰到谁修谁，慢慢就干净了。

**第 3 步**
- 把配置改成 `"eslint --fix --max-warnings 0"`。
- `signup.js` 去掉 `debugger`，写成 `let left = seats - taken; return left;`，提交。看 `git show`，已经是 `const`。
- 交一半：在文件最上面加一行注释，`git add signup.js`；再在最下面加一行“还没想好”的注释，不 add。提交。
- 提示：① `git show` 里有没有最下面那行？ ② `git diff` 里呢？ ③ 查的时候，那一半去哪儿了？
- 过关前问：什么样的毛病，不该让它顺手改？
- 参考答案：会变意思的。`--fix` 只改它有把握不变意思的，别的留给人。改完还是要看一眼 `git show`。

**第 4 步**
- 写 Python 的，或者仓库里两样都有的，加一行：

```json
"*.py": ["ruff check --fix", "ruff format"]
```

- 前面那句找毛病，后面那句排整齐，次序别反。Ruff 是 Python 的工具，`npm install` 装不来，要在 Python 那边装，终端里敲得到 `ruff` 才行。
- 新建一个 `fee.py`，写 `import os`，空一行，再写 `def fee( a,b ): return a+b`，提交，看 `git show`：`import os` 没了，空格也排好了。
- 没装 Ruff 的，今天不为了它去装，读一遍就行。
- 过关前问：Ruff 绿了，`fee(1, 2)` 算得对不对，它知道吗？
- 参考答案：不知道，那是测试的事。类型对不对，也是别的工具查。

**第 5 步**
- 留一句 `debugger`，`git commit --no-verify -m "很急"`，过去了。再 `npm run lint`，红的，指得出是哪一行。
- 这一句，就是推上去以后那道检查要跑的。今天的仓库里还有老文件那一条，所以要先约好：老的修掉，或者先记在名单里，不然那边天天是红的。
- 看完把 `debugger` 删掉，正常提交。
- 修改说明，三五句：为什么这么做；新来的人要做什么；急的时候怎么过去；后面靠什么。
- 审查意见：“既然都有钩子了，把 `npm test` 也放进去吧，两分钟而已，更放心。”请他回。
- 提示：① 一天提交十几次，加起来是多少？ ② 等不及的人会怎么做？
- 过关前问：那测试放在哪儿？
- 参考答案：推上去以后跑全部的。想早一点知道，可以在推送之前跑几个最快的，另有一个 `pre-push` 的钩子。

### 跳过小题的答案（只给 AI 看）

1. 不成。只有 0 才放行。
2. 什么也不查，直接提交。
3. 不会。钩子在各人自己的电脑上，网页上没有。所以推上去以后还得有一道。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`.husky/pre-commit` 只有一句：

```sh
npx lint-staged
```

`package.json` 里多出来的：

```json
"scripts": {
  "lint": "eslint --max-warnings 0 .",
  "prepare": "husky"
},
"lint-staged": {
  "*.js": "eslint --fix --max-warnings 0"
}
```

### 常见错误（只给 AI 看）

- 在 `lint-staged` 里写 `eslint .`，又变成查全部了。文件名它会自己接在后面。
- 钩子没反应：看 `git config core.hooksPath`，空的就再 `npm install` 一次。
- 用图形界面提交，说找不到 `npx`：它没有你终端里的那些设置，照 husky 说明里的办法补。
- 一上来就全仓库 `--fix`，改了两百个文件，正在改老文件的人全撞上了。
- 把 `--no-verify` 写进了自己的快捷命令。

### 讲清楚

1. 同事说：反正可以 `--no-verify`，这个钩子有什么用？你怎么答？
2. 英文试一句：Why run checks before a commit if CI runs them anyway?

答案要点（只给 AI 看）：

1. 它不是用来拦人的，是替人省时间。忘了删的，两秒就告诉你，不用等十分钟，也不用再补一个提交。真的绕过去了，推上去以后那道还会查。
2. It's faster feedback. The hook checks only the files I'm committing, so I find out in seconds. CI is still the one that counts, because anyone can skip a hook.

### 下一个主题

写一份照着能跑的 README。推上去以后的那一道检查，在 CI/CD 的第一个主题“每次推送自动检查”。
