---
name: 看懂一次失败的检查
line: 自己电脑上好好的，推上去就红了。
need: 做过“每次推送自动检查”，或者看得懂那份 `check.yml`
time: 约 45 分钟
out: 修好三个只在那边出的错，下次见了红的，知道从哪一行看起
where: ci-signup
checked: 2026-12-30
---
## 讲解

洗衣机洗到一半，停了，滴滴滴地叫，屏幕上两个字：E4。

第一反应是关掉再开。它转了两圈，又停了，又叫，还是 E4。第二反应是拍它一下。

说明书在抽屉最底下，翻到最后一页，E4 是“门没有关好”。门缝里夹着一只袜子的脚尖。

### 最后一行，只是在滴滴叫

检查没过，日志的最后往往是一句“进程以退出码 1 结束”。很多人把这句复制给 AI，或者拿去搜，搜出来几百万条，条条都不一样。

它就是洗衣机在叫。`1` 只说明有事，没说什么事。要找的那句在它上面，有时候隔着两百行。

### 从外往里，走四步

1. 看哪一次。红的那次，和上一次绿的，中间改了什么？
2. 看哪件活、哪一步。GitHub 会把摔倒的那一步自动展开。它后面的没做，它前面的都过了，光这一条就排除掉一半。
3. 在这一步里找第一处错。后面的错，常常是前面那个带倒的。
4. 看这一处里的三样：它说少了什么、哪个文件、第几行。

拿一家洗衣店的小程序试一下，它算衬衫哪天能取，测试只有一条。这一步的日志有三十多行，三分之二是 `at` 开头的，那是程序一路走到这儿的脚印。有用的是这一句：

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'dayjs' imported from …/pickup.js
```

少了什么：一个叫 `dayjs` 的包。谁要的：`pickup.js`。再看日志末尾那句 `'test failed'`，一个字也没多说。

打开 `package.json`，里面没有 `dayjs`。自己电脑上能跑，是因为去年在外面一层文件夹里装过，Node.js 自己找过去了。那台借来的机器，去年还不认识你。

### 先分清是哪一种红

| 哪一种 | 像什么 | 怎么办 |
|---|---|---|
| 代码真的错了 | 在自己电脑上跑，也是红的 | 照平常改 |
| 两边不一样 | 自己这里绿，那边一直红 | 找出差在哪儿，在自己这里弄出一样的红 |
| 运气不好 | 什么都没改，再跑一次就绿 | 看是不是下载断了、等太久；常常这样，就要去修 |

网页上有一个重新跑的按钮。它只对第三种管用。对着前两种按，和拍洗衣机差不多，手疼，它还是 E4。

第三种里有一类要当心：同一条测试，十次里红一两次。大家习惯了“再跑一次就好”，哪天它真的抓到了错，也没人信。

### 两边会差在哪儿

- **装的东西。** 那边只有仓库里写明的。少提交一个文件、少记一个包，马上露出来。
- **大小写。** 苹果和 Windows 的电脑，默认把 `Photo.png` 和 `photo.png` 当成同一个文件。Linux 不，它当成两个人。
- **时区。** 那些机器一般用的是世界标准时间，不在你家那个钟点上。
- **版本。** 你这里 24，那边写着 22，某个新写法它就不认得。
- **没有的东西。** `.env` 不在仓库里，它自然也没有。

### 在自己这里，弄出一样的红

改一行、推一次、等两分钟，再改一行，一下午就这样过去了。

不如先让自己电脑也红一次。它跑什么命令，你就照着跑什么命令；差在时区，就用它的时区跑；差在装的东西，就把仓库重新克隆到一个新文件夹，从头来。看见了一模一样的那句话，再改。改完，自己这里先绿，再推。

改的时候问一句：是让它绿，还是把错修好？把那条测试删掉，灯也会绿。胶带贴住 E4 那两个字，屏幕上也就看不见了。

## 主题 · 看懂一次失败的检查

### 开始前问

1. 上次见到红叉，你第一眼看的是哪里？后来怎么好的？
2. 电脑是 Mac、Windows 还是 Linux？平时写 JavaScript 多，还是写 Python 多？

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

写 Python 的，这次也用下面的 JavaScript，看日志的办法是一样的，要改的只有几个字。先开一个分支：

```bash
git switch -c read-red
```

在里面放六个文件，三个错是故意的，先别改。`package.json` 已经有的，看一眼一样不一样：

```json
{
  "name": "ci-signup",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" }
}
```

`.github/workflows/check.yml`，已经有的，整份换成这个：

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
      - run: date
      - run: npm ci
      - run: npm test
```

`names.js`：

```js
export const courseNames = { 1: '英语', 2: '数学', 3: '编程' };
```

`names.test.js`：

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { courseNames } from './Names.js';

test('course 2 is 数学', () => {
  assert.equal(courseNames[2], '数学');
});
```

`clock.js`，墨尔本的学校，星期六上午十点上英语，数据库里存的是世界标准时间：

```js
export function startTime(iso) {
  const date = new Date(iso);
  return date.getHours() + ':' + String(date.getMinutes()).padStart(2, '0');
}
```

`clock.test.js`：

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { startTime } from './clock.js';

test('the Saturday class starts on time', () => {
  assert.equal(startTime('2027-02-05T23:00:00Z'), '写你电脑上的结果');
});
```

那句 `写你电脑上的结果`，先运行这个，看打印出什么，照抄进去：

```bash
node -e "import('./clock.js').then((m) => console.log(m.startTime('2027-02-05T23:00:00Z')))"
```

然后 `npm test`。用 Mac 或 Windows 的，应该全是绿的。有 `package-lock.json` 的，这次先删掉。

### 跳过小题

1. （第 1 步）把“以退出码 1 结束”这句发给 AI，它给了五个办法。先试哪个？
2. （第 2 步）`import './Names.js'`，文件叫 `names.js`，为什么自己电脑上没事？
3. （第 3 步）日志说，下载一个包的时候连接断了。这次正好也改了两行代码。先改代码，还是先重新跑？

### 学完能做到

- 从一次红叉走到真正出错的那一行。
- 分得清代码错了、两边不一样、运气不好。
- 先在自己电脑上弄出一样的错，再改。

### 不讲

登录到那台机器上去看、缓存、并行、测试覆盖率、怎么治时好时坏的测试。

### 依据

[GitHub：看运行日志](https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs)、[GitHub：重新跑](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)、[npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci)、[Node.js：文件名要一模一样](https://nodejs.org/api/esm.html)、[MDN：toLocaleTimeString](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleTimeString)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 提交，推这个分支，开 Pull Request；找出第一次红在哪一步，修好它 | 说得出后面的 `npm test` 为什么没跑；`package-lock.json` 已经提交 |
| 2 | 再看新的红：两条测试都没过，先挑出和文件名有关的那条，改一个字母 | 指得出日志里少了哪个文件、是谁要的；推上去以后只剩一条红 |
| 3 | 在自己电脑上弄出同样的红，再修时间那条 | `TZ=UTC npm test` 先红后绿；推上去，全绿 |
| 4 | 给三个错各写一行：红在哪一步、为什么只在那边、下次怎么先在自己这里看出来；再判断三句别人的日志 | 三行不看聊天记录写得出；三句都分对了是哪一种 |

### 每步怎么带（只给 AI 看）

三个错一个一个露出来，不要提前告诉他还有几个，也不要替他读日志。每次先请他自己说：哪件活、哪一步、第一处错是哪句。

**第 1 步**
- 用 Linux 的，大小写那条在自己电脑上就是红的，告诉他这很正常，照样往下走。
- 红在 `npm ci`，日志里有 `EUSAGE`，说这个命令要有 `package-lock.json` 才能装。
- 必讲：一步摔了，后面的默认不做，所以 `npm test` 是灰的。灰的不是过了，是没跑。
- 提示：① 展开的是哪一步？ ② 从下往上，跳过 `exit code 1`。 ③ 它说只能在有哪个文件的时候用？
- 改法：运行一次 `npm install`，会生成 `package-lock.json`，提交它。不要把 `npm ci` 改成 `npm install` 去躲：`npm ci` 装的是记下来的那几个版本，对不上就停，检查正需要这样。
- 过关前问：为什么自己电脑上没发现？
- 参考答案：在自己这里，从来没有跑过 `npm ci`。

**第 2 步**
- 现在 `npm test` 跑起来了，两条都红。
- 日志里有这样一句，前面的路径会不一样：`Cannot find module '…/Names.js' imported from …/names.test.js`。
- 必讲：Mac 和 Windows 默认不分文件名的大小写，Linux 分。Git 记的是 `names.js`，那边就只有 `names.js`。
- 提示：① `at` 开头的先都跳过。 ② 少了哪个文件？仓库里有没有长得像的？ ③ 一个字母一个字母地对。
- 改法：把测试里的 `./Names.js` 改成 `./names.js`。要是想改文件名，得用 `git mv`，只在 Finder 或资源管理器里改大小写，Git 可能看不出来。
- 过关前问：两条都红，为什么先修这条？
- 参考答案：它连文件都没读进来，里面的测试一条也没跑，修好才知道还有没有别的。

**第 3 步**
- 日志里是 `'23:00' !== '你写的那个'`。请他看前面那步 `date` 打印的时间后面写着什么，多半是 `UTC`。
- 先在自己电脑上弄出来：`TZ=UTC npm test`。Windows 的 PowerShell 里是 `$env:TZ="UTC"; npm test`，看完关掉这个窗口，再开新的。
- 他的电脑本来就在 UTC 这个钟点上的，比如冬天的英国，这条不会红，请他用 `TZ=Asia/Shanghai npm test` 看红。
- 必讲：`getHours()` 用的是跑程序那台机器的时区。两边都没有算错，是代码没说清楚要哪里的十点。那个“照抄进去”的数也有问题，它记的是自己电脑的样子，不是学校的样子。
- 提示：① 学校在哪个城市？ ② `toLocaleTimeString` 的第二个参数里能写 `timeZone`。 ③ 测试里该写几点？
- 参考写法，测试里改成 `'10:00'`：

  ```js
  export function startTime(iso) {
    return new Date(iso).toLocaleTimeString('en-GB', {
      timeZone: 'Australia/Melbourne',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  ```

- 他想在 `check.yml` 里写一行 `TZ`，让灯变绿，请他想想：放到服务器上，学生看到的是几点？
- 过关前问：怎么证明修好了，不是碰巧？
- 参考答案：自己的时区跑一遍，`TZ=UTC` 再跑一遍，都绿。

**第 4 步**
- 请他先写三行，再给他看这三句，都是编出来的例子，问各是哪一种，要不要按“重新跑”：
  1. `request to https://registry.npmjs.org/… failed, reason: connect ETIMEDOUT`
  2. `4 !== 3`，在自己电脑上跑也是这句
  3. `Error: DATABASE_URL is not set`，自己电脑上没有这句
- 答案：1 是运气，网断了一下，重新跑；2 是代码真的错了；3 是两边不一样，那边没有 `.env`，要另外交给它，后面有个主题专门讲。
- 全绿以后合并，`git switch main`，`git pull`。
- 过关前问：下次把日志交给 AI，你会贴哪几行？
- 参考答案：第一处错的那几行、它红在哪一步、跑的是什么命令、自己电脑上过不过。贴之前看一眼有没有密码和内部地址。

### 跳过小题的答案（只给 AI 看）

1. 都先别试，那句没说是什么事。往上找到第一处错，再去问。
2. Mac 和 Windows 默认不分文件名大小写，Linux 分。
3. 先重新跑，断网和那两行没有关系。再红，再看是不是同一句。

### 常见错误（只给 AI 看）

- 从最后一行开始搜，搜到的都和自己无关。
- 一次改三处再推，绿了也不知道是哪处修好的。
- 把红的测试删掉或跳过。先说清楚它在保护什么，再决定。
- 看见“换一个 Node.js 版本试试”就换。先看日志里有没有提到版本。

### 讲清楚

1. 同事说：在我电脑上是好的，那台机器有毛病。你先请他看哪两样？
2. 英文试一句：The tests pass on my laptop but fail in CI. Name two likely reasons.

答案要点（只给 AI 看）：

1. 看红在哪一步的第一处错，再照着那边的命令和时区，在自己电脑上跑一遍。多半是仓库里少了东西，或者代码悄悄靠着自己电脑的样子。
2. The CI machine only has what's in the repository, so a missing file or package shows up there. It also runs Linux, usually on UTC, so file name case and time zones can behave differently.

### 下一个主题

自动部署和回到上一版。
