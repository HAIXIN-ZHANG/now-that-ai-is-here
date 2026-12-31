---
name: 仓库自己的规矩：PR 模板、CODEOWNERS、受保护的分支
line: 公用厨房的墙上贴着四条。每一条后面，都有过一个晚上。
need: 会开分支、提交、开 pull request
time: 约 40 分钟
out: 一份照规矩写的 pull request，和自己仓库里的三样规矩
checked: 2026-12-31
---
## 讲解

社区有间公用厨房，谁都能来做饭。墙上贴着一张纸：

最后走的人关燃气。刀洗完插回去。冰箱上层是陈姐的。烤箱坏了找小梅，别自己修。

第一次来的人觉得啰嗦。住得久的人知道，这四条都不是坐在那里想出来的，每一条后面，都有过一个晚上。

### 进门先看墙

代码仓库也有这面墙，只是贴得散。没见过的仓库，动手之前先找这几样：

- `README.md` 说这是什么，怎么跑起来。
- `CONTRIBUTING.md` 说要改东西的话，分支怎么起名，要跑哪些检查，怎么合。
- `.github` 文件夹里，放着给 GitHub 看的几样。

花十分钟。省下来的是第二天早上，别人客客气气地回你一句：“麻烦先看一下我们的规矩。”

### 灶台边上那张单子

厨房后来又贴了一张，在门边，走之前照着看一眼：火关了没有，窗关了没有，垃圾带走没有。

`.github/pull_request_template.md` 就是这张。有了它，谁开 pull request，描述框里都先摆好了几个空：改了什么，为什么，怎么检查的。它不聪明，也拦不住谁，空着照样交得上去。它的好处是不用每次靠想起来。

所以要短。一张单子有二十条，大家就学会了闭着眼睛一路打勾。

### 哪个柜子归谁

`.github/CODEOWNERS` 写的是，动了哪里，要请谁看：

```text
*              @chen
/oven/         @mei
/oven/*.txt    @chen
```

左边是地方，右边是人。改了烤箱那边的程序，GitHub 自动去请小梅。

它有一处跟平常读东西不一样：一个文件对得上好几行的时候，只听最后那一行。`/oven/clean.txt` 三行都对得上，请来的是陈姐，小梅不会知道。所以越特别的，越往下写。

写在这里的人，还得有这个仓库的写权限，没有的话那一行不算数。

### 燃气的总阀

贴在墙上的，总有人看漏。燃气太要紧了，厨房就在总阀上加了一个小盒子，不走那一步，拧不动。

受保护的分支就是这个盒子。给 `main` 加上，谁都不能直接往上推，只能开 pull request；还能再要求，自动检查没过不许合，管那块地方的人没点头不许合。强行覆盖历史、删掉这条分支，本来就一起拦住了。

前面几样是说给人听的，这一样是机器在看。真出过事、再出一次受不了的，才值得放进盒子。样样都锁起来，做一碗面要找三个人开锁，过不了几天，就有人去配一把万能钥匙。

万能钥匙还真有。管理员默认不受它管，要另外勾一下，才算上自己。

### 不合理的那条

有一条规矩，你怎么看都觉得多余。

先照着做，再去问它是怎么来的。也许那个晚上你不在。也许真的过时了，烤箱早就换了新的，那就开一个 pull request，只改这一条，写清楚为什么。墙上的纸，也是这样一张一张换上去的。

## 主题 · 仓库自己的规矩：PR 模板、CODEOWNERS、受保护的分支

### 开始前问

1. 给别人的仓库提过改动吗？先看了哪些文件？
2. GitHub 上有没有一个公开的练习仓库？没有也不要紧，第 4 步再说。

### 起始代码

一张票，学校和人都是编的：

```text
SIGN-21  材料费从 20 元改成 15 元

老师已经跟家长说了，下礼拜一开始收。
```

先敲 `node -v`，要 22 以上。`cd` 到平时放练习的地方，新建 `make-rules.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'rules-practice';
mkdirSync(root); // 已经有同名的文件夹，就停在这里，不覆盖
const put = (name, text) => {
  mkdirSync(dirname(join(root, name)), { recursive: true });
  writeFileSync(join(root, name), text);
};
const git = (...args) => execFileSync('git', args, { cwd: root });

put('README.md', `# 周末学校报名

npm start 看报名单，npm test 跑测试。要改东西，先看 CONTRIBUTING.md。
`);
put('CONTRIBUTING.md', `# 要改东西的人，先看这里

- 从最新的 main 开分支，名字是票号加几个英文字，例如 SIGN-12-room-name
- main 不能直接推，都走 pull request，合并用 Squash and merge
- 一个 pull request 只做一张票。看到别的问题，另开一张票
- 改了钱，一定要有一个测试写着那个数
- data/ 里的文件是老师那边导出来的，不要用手改
`);
put('.github/pull_request_template.md', `## 票号

## 改了什么，为什么

## 怎么检查的
<!-- 写真的做过的，没做的写没做 -->

- [ ] npm test 过了
- [ ] 改了钱的，有一个测试写着那个数
- [ ] 改了页面的，附一张图

## 合并以后，还要谁做什么
`);
put('.github/CODEOWNERS', `# 后面写的，盖过前面写的
*                 @demo-he
/src/pay/         @demo-chen
/data/            @demo-lin
*.test.js         @demo-he
`);
put('package.json', `{
  "name": "rules-practice",
  "private": true,
  "type": "module",
  "scripts": { "start": "node src/list.js", "test": "node --test" }
}
`);
put('data/courses.json', `[
  { "name": "英语班", "price": 8000 },
  { "name": "编程班", "price": 12000 }
]
`);
put('src/pay/fee.js', `// 钱的单位都是分
export const MATERIAL_FEE = 2000;

export const total = (course) => course.price + MATERIAL_FEE;
`);
put('src/pay/fee.test.js', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { total } from './fee.js';

test('学费加上材料费', () => {
  assert.ok(total({ price: 8000 }) > 8000);
});
`);
put('src/list.js', `import { readFileSync } from 'node:fs';
import { total } from './pay/fee.js';

const courses = JSON.parse(readFileSync('data/courses.json', 'utf8'));
for (const course of courses) console.log(course.name + '，一共 ' + total(course) / 100 + ' 圆');
`);
git('init', '-q', '-b', 'main');
git('config', 'user.name', '练习');
git('config', 'user.email', 'practice@example.com');
git('add', '.');
git('commit', '-q', '-m', '报名单，和这个仓库的规矩');
console.log('好了：cd ' + root);
```

运行 `node make-rules.mjs`，再 `cd rules-practice`。这个仓库的规矩都写在里面，先别让我替你念，自己找。

### 跳过小题

1. （第 1 步）`CODEOWNERS` 里，`/docs/ @demo-chen` 在上面，`* @demo-he` 在最下面。改了 `docs/a.md`，请谁来看？
2. （第 3 步）模板里有一条自己没做，怎么写？
3. （第 4 步）只有 PR 模板和 `CONTRIBUTING.md`，拦得住有人直接推 `main` 吗？

### 学完能做到

- 在没见过的仓库里，十分钟找出该怎么开分支、跑什么、请谁看。
- 照模板写一份 pull request，没做的照实写。
- 给自己的仓库加上模板、`CODEOWNERS` 和受保护的分支，也试得出它真的拦。

### 不讲

组织里的团队权限、规则集（rulesets）的细节、自动检查怎么写（看“每次推送自动检查”）。

### 依据

[GitHub：pull request 模板](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository)、[GitHub：CODEOWNERS](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)、[GitHub：受保护的分支](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)、[GitHub：管理分支保护规则](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule)、[GitHub 的各种方案](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 不改代码，先找出这张票要守的规矩，写成五行 | 分支叫什么、跑什么、请谁看、怎么合、什么不能碰，每行后面写着是在哪个文件看到的 |
| 2 | 照规矩开分支，改材料费，补测试 | 测试里写着英语班一共 95 元那个数；`git diff main` 里只有这张票的事 |
| 3 | 照模板写 pull request 的描述，存在仓库外面；再听我扮评审的人问一句 | 每一栏都有字，没做的写着没做，最后一栏想到了已经交过钱的人 |
| 4 | 给自己公开的练习仓库加上这三样，再故意直接推一次 `main` | 直接推被拒绝；走 pull request 合得进去 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先看文件名，再打开。`ls -a`，以点开头的平常看不见。
- 该找到：分支 `SIGN-21-` 加几个英文字；`npm test`；合并用 Squash and merge；`data/` 不能用手改；改了钱要有测试写着那个数。
- 请谁看：`src/pay/fee.js` 对得上第一行和第二行，听后面的，是 `@demo-chen`。`src/pay/fee.test.js` 还对得上最后一行，所以是 `@demo-he`。两个文件都改，两个人都会被请到。
- 提示：① 规矩不止在 `CONTRIBUTING.md` 里。 ② `CODEOWNERS` 第一行就写着怎么读。 ③ 一个文件一个文件地对，不要一次对整个文件夹。
- 过关前问：陈姐想连测试也一起看，那份文件怎么改？
- 参考答案：在最后加一行 `/src/pay/*.test.js @demo-chen`，或者把 `/src/pay/` 那一行挪到最下面。

**第 2 步**
- 先讲：`fee.js` 里的单位是分，20 元写着 2000。
- 必讲：改成 1500 以后，旧测试还是绿的，因为它只看“比学费多”。规矩要的是写着那个数：`assert.equal(total({ price: 8000 }), 9500)`。
- 他多半会看到屏幕上把“元”写成了“圆”。这是另一件事，照规矩另开一张票，不顺手改。没看到就提一句，请他决定。
- 提示：① 先把测试改好，看它红，再改数字。 ② `npm start` 看一眼，英语班 95，编程班 135。 ③ 提交前 `git diff`，数一数动了几个文件。
- 过关前问：`data/courses.json` 里要不要改？
- 参考答案：不用。那里是学费，不是材料费，而且那个文件是导出来的，不能用手改。

**第 3 步**
- 先讲：打开 `.github/pull_request_template.md`，照抄四栏，存成仓库外面的 `pr.md`，这次不真的交。
- 必讲：没动页面，那一条就写“没有改页面”，不是空着，也不是打勾。
- 我扮小何，只问一句：“已经按 20 元交了的家长怎么办？”
- 参考回答：代码管不了，要请老师说清楚退不退、从哪天起算。写进最后一栏，在合并以前问。
- 提示：① “为什么”写老师的决定，和下礼拜一。 ② “怎么检查的”写命令和看到的数。 ③ 看到“圆”字那件事，写一句另开票。
- 过关前问：为什么不在描述里写“测试都过了”就好？
- 参考答案：旧测试也过了，可是它守不住这个数。写清楚加了哪一条，看的人才知道。

**第 4 步**
- 先讲：用自己的练习仓库，不用上面那个。免费的个人账号，要公开的仓库才有受保护的分支；私有的，照官方当天的说明看要什么方案，不用为练习付钱。没有公开仓库的，这一步听我讲一遍，再请他说说看。公开之前，先看一遍里面有没有不该给人看的，以前的提交也会一起公开。
- 三样都放好：`.github/pull_request_template.md` 四五行就够；`.github/CODEOWNERS` 写 `* @自己的用户名`；推到 `main`。模板要在默认分支上才会生效。
- 最后加保护，由对方自己点：Settings → Branches → Add classic branch protection rule，名字写 `main`，勾 Require a pull request before merging。只有一个人的，把里面的 Require approvals 去掉，自己不能批准自己的，不去掉就谁也合不了。再勾 Do not allow bypassing the above settings，不然自己是管理员，拦不到自己。菜单和这里不一样，以官方页面为准。
- 试：改一个字，直接 `git push origin main`，会看到 `protected branch` 之类的字，被拒绝。然后从这次提交开一条分支推上去，开 pull request，看描述框里是不是已经摆好了几栏。
- 提示：① 推上去了没被拦，多半是漏了最后那个勾。 ② 被拒绝以后，提交还在自己电脑上，没有丢：`git switch -c 新分支`。 ③ 本地的 `main` 多出那一次，合完再 `git switch main`，`git pull`，对不上就问我，不要强推。
- 过关前问：自己写的 pull request，自己又是唯一的 owner，GitHub 会请谁？
- 参考答案：没有别人可请。一个人的仓库，`CODEOWNERS` 用处不大，等有第二个人才有意思；受保护的分支一个人也用得上，防的是自己手快。

### 跳过小题的答案（只给 AI 看）

1. 请 `@demo-he`。`*` 什么都对得上，又在最后，上面那行就不算了。
2. 照实写没做，和为什么。
3. 拦不住，那两样是给人看的。要给 `main` 加保护。

### 常见错误（只给 AI 看）

- 把最宽的 `*` 写在最后，前面的几行全都不算数了。
- 模板写了二十条，大家一路打勾。
- 一个人的仓库要求两个人批准，自己把自己锁在外面。
- 嫌规矩麻烦，用管理员的身份绕过去，也不说一声。

### 讲清楚

1. 新同事问：“为什么连我改一个错字也要开 pull request？”你怎么说？
2. 英文试一句：What do you look at before making your first change in a new repository?

答案要点（只给 AI 看）：

1. 盒子分不出是错字还是大改动，一样的路，谁都不用判断。小的改动，看起来也快。真的太慢，就一起改规矩，不要各自找窄门。
2. I read the README and the contributing guide, then look in the .github folder for a pull request template, code owners and checks. I also read a few merged pull requests to see how people really work.

### 下一个主题

出门前照一眼：提交之前自动查一遍。
