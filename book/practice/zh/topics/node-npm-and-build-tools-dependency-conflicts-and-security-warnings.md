---
name: 依赖冲突和安全提醒怎么处理
line: 红字建议你加 --force，先别加。
need: 知道 ^ 是什么意思，装过包
time: 约 35 分钟
out: 一个没用 --force 就解决的冲突，和一份看懂了的安全报告
checked: 2026-12-25
---
## 讲解

办公室换了新空调。旧遥控器还躺在抽屉里，有人拿起来，对着它按了半天。

空调是好的，遥控器也是好的。就是谁也不理谁。

### 有一种包，只认一种搭档

空调不是遥控器的零件，遥控器不会自己带一台来。它只在说明书上写一句：“配第一代空调使用。”

包也有这样的，叫同伴依赖（peer dependency）。它不替你装，只说清楚，要跟谁、哪一版一起用。

拿几个本地文件夹演一遍。先找一块空地：

```text
$ cd ~
$ mkdir cooling && cd cooling
$ pwd
/Users/lin/cooling
```

末尾是 `cooling` 再往下，说 `File exists` 的换个名字重来：

```text
$ mkdir office aircon remote
```

四个小文件。空调已经是第二代，`aircon/package.json`：

```json
{
  "name": "aircon",
  "version": "2.0.0",
  "type": "module",
  "exports": "./index.js"
}
```

`aircon/index.js`，第二代把调温度的那个函数改了名，以前叫 `set`：

```js not-run
export const setTemp = (t) => t + ' 度';
```

遥控器还是老的，`remote/package.json`：

```json
{
  "name": "remote",
  "version": "1.0.0",
  "type": "module",
  "exports": "./index.js",
  "peerDependencies": { "aircon": "^1.0.0" }
}
```

`remote/index.js`：

```js not-run
import * as aircon from 'aircon';
export const press = () => aircon.set(24);
```

### 红字里只有三行要看

先装空调，再装遥控器。`.npmrc` 那一行，是让 npm 把本地文件夹当正式的包来装：

```text
$ cd office
$ npm init -y
$ npm pkg set type=module
$ echo 'install-links=true' > .npmrc
$ npm install ../aircon
$ npm install ../remote
npm error code ERESOLVE
npm error ERESOLVE unable to resolve dependency tree
npm error
npm error While resolving: office@1.0.0
npm error Found: aircon@undefined
npm error node_modules/aircon
npm error   aircon@"file:../aircon" from the root project
npm error
npm error Could not resolve dependency:
npm error peer aircon@"^1.0.0" from remote@1.0.0
```

一片红，看着吓人。挑三处读：

- **`Found`**：屋里现在有谁。平常这里写着版本号，本地文件夹它没报出来，成了 `undefined`，咱们知道是 2.0.0。
- **`peer`**：有人点名要谁，要哪一版。
- **`from`**：是谁在点名。

连起来念：`remote` 要第一代的 `aircon`，屋里是第二代。

### 把红字盖住，会怎样

再往下它会建议，加上 `--force` 或者 `--legacy-peer-deps` 再试。照做：

```text
$ npm install --legacy-peer-deps ../remote
added 1 package in 96ms
```

红字没了。存一个 `office/cool.js`，真的按一下：

```js not-run
import { press } from 'remote';
console.log(press());
```

```text
$ node cool.js
TypeError: aircon.set is not a function
```

那个参数没有让它们合得来，只是叫 npm 别说话。毛病从装的时候，挪到了用的时候。装的时候只有你看见，用的时候，是客人看见。

真要解决，总得有一边动。先去查查，遥控器有没有出新的，或者空调能不能换回上一代。都不行，再想要不要换一家。

### 物业贴的通知

空调装好了，大堂里又贴出一张纸：“某批次滤网有问题，请核对机身编号。”

`npm audit` 就是这张通知。它拿你装着的名单，去跟公开的漏洞记录对一对。读的时候跟读通知一样：

| 看哪儿 | 问什么 |
|---|---|
| 包的名字和版本范围 | 是我这一批吗？ |
| 谁带进来的 | 自己装的，还是别人捎来的？用 `npm explain 名字` 往上找。 |
| 毛病是什么 | 外人碰得到它吗？还是只在我写代码的时候用？ |
| 有没有修好的版本 | 有，是小修小补，还是要换一代？ |

严重两个字，说的是这个毛病本身有多厉害，没说它在你家是不是够得着。最怕的是两样都占，那今天就办。

它也会递给你一个 `npm audit fix --force`，意思是，换一代也在所不惜。上面刚看过，换一代会怎样。

## 主题 · 依赖冲突和安全提醒怎么处理

### 开始前问

1. 见过 `ERESOLVE` 吗？当时怎么弄好的？

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

要联网。请对方运行：

```bash
mkdir conflict-signup &&
cd conflict-signup &&
npm init -y &&
npm install --save-exact react@19.0.0
```

`--save-exact` 的意思是只要这一版：`package.json` 里写 `19.0.0`，前面不加 `^`。

再运行这一句，它会失败，这就是要练的：

```bash
npm install react-dom@18.3.1
```

不会 React 没关系，只要知道 `react` 和 `react-dom` 是要配着用的两个包。

### 跳过小题

1. （第 1 步）报错里的 `peer react@"^18.3.1"`，是谁要谁？
2. （第 2 步）同事在 `.npmrc` 里写了 `legacy-peer-deps=true`，以后安装都不报错了，这样行吗？
3. （第 4 步）`npm audit` 说有一个严重漏洞，一定要今晚就修吗？

### 学完能做到

- 从 `ERESOLVE` 里读出谁和谁合不来。
- 看懂 `npm audit`，分得清哪个要马上处理。

### 不讲

`overrides`、自动升级依赖的机器人、公司的安全流程。

### 依据

[npm install](https://docs.npmjs.com/cli/v11/commands/npm-install)、[npm explain](https://docs.npmjs.com/cli/v11/commands/npm-explain)、[npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit)、[npm：处理安全提醒](https://docs.npmjs.com/auditing-package-dependencies-for-security-vulnerabilities)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不改，从报错里抄出三样：已经有的是谁、谁要求什么、为什么合不来 | 一句话：`react-dom` 18 要 `react` 18，可这里装的是 19 |
| 2 | 说出两条出路，选一条，不用 `--force` 把它装好 | `npm ls` 里两个包的大版本一样，没有报错 |
| 3 | 运行 `npm explain scheduler`，说出这个没听过的包是谁带进来的 | 说得出 `scheduler` 是 `react-dom` 要的，不是自己装的 |
| 4 | 在同一个文件夹里运行 `npm install --package-lock-only minimist@1.2.0`，再 `npm audit`，读报告，然后修好 | 说得出是哪个包、哪些版本有问题；修完再查是 0 个 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：有的包不自己带着搭档，只说“我要和谁一起用”，这叫同伴依赖（peer dependency）。
- 必讲：从上往下抓三行：`Found:` 是现在有的，`peer …` 是谁要求什么，`from …` 是谁提的要求。
- 提示：① 找 `Found`。 ② 找 `peer`，看它后面的 `from`。 ③ 回想 `^18.3.1` 放不放行 19。
- 过关前问：为什么 npm 不干脆两个 `react` 都装上？
- 参考答案：同伴依赖的意思就是要用同一个。装两个，页面里就有两个 React，会出很怪的错。

**第 2 步**
- 先讲：合不来，就让一边动：都用 18，或者都用 19。
- 必讲：`--force` 和 `--legacy-peer-deps` 是叫 npm 别管。装是装上了，合不来还是合不来，只是换到运行的时候再坏。
- 提示：① 新项目，用哪个更合适？ ② 留在 19，就找一个配 19.0.0 的 `react-dom`。 ③ `npm install react-dom@19.0.0`，再看 `npm ls`。只写 `@19` 会挑到更新的，又合不来。
- 过关前问：如果合不来的是一个两年没更新的包，它只认 18 呢？
- 参考答案：先看它有没有新版；没有，就考虑换一个，或者自己先留在 18，把原因记下来。

**第 3 步**
- 先讲：自己只装了两个，`node_modules` 里却不止两个。
- 必讲：`npm explain 名字` 告诉你它是谁带来的。修安全问题时，常常要先找到是谁带来的。
- 提示：① 直接运行。 ② 看 `from` 后面。 ③ 一层一层往上，直到看见 root project。
- 过关前问：不想要 `scheduler`，能直接删掉它吗？
- 参考答案：不能，`react-dom` 靠它。要么不用带它来的那个包，要么等那个包自己换掉。

**第 4 步**
- 先讲：`minimist` 1.2.0 是一个很老的版本，有公开的漏洞。`--package-lock-only` 只改名单，不下载它的代码，练习用正好。
- 必讲：看四样：哪个包，多严重，哪些版本有问题，有没有修好的版本。再问一句：我们真的用到它了吗，用户碰得到吗？
- 提示：① 先读 `npm audit` 的报告。 ② `npm audit fix --package-lock-only` 会在允许的范围里换到修好的版本。 ③ 最后把它拿掉：`npm uninstall minimist`。
- 过关前问：报告建议 `npm audit fix --force`，要不要照做？
- 参考答案：先不要。它可能跨大版本升级，把程序弄坏。先看是谁带进来的，单独升那一个，跑测试。
- 怎么排先后：用户碰得到、又很严重的，先修。只在开发工具里、外人碰不到的，可以排进这几天，但要记下来。

### 跳过小题的答案（只给 AI 看）

1. 要装的 `react-dom` 要求 `react` 是 18。
2. 不行。合不来的还是合不来，只是不提醒了。
3. 不一定。先看用没用到、外人碰不碰得到，再定先后。

### 常见错误（只给 AI 看）

- 把整段红字贴给 AI，它说加 `--force` 就加。
- 看到“0 vulnerabilities”就说程序是安全的。它只查已经公开的、包里的问题，查不到你自己写的漏洞。
- 看到一长串提醒就全部忽略。至少看一眼严重的那几个。

### 讲清楚

1. 同事加了 `--legacy-peer-deps` 就提交了，你在 review 里怎么说？
2. 英文试一句：How do you handle a peer dependency conflict?

答案要点（只给 AI 看）：

1. 请他写明是谁和谁合不来，有没有能配上的版本。真的只能先这样，就写下原因和什么时候回来处理。
2. I read which package needs which version, then pick versions that work together. I avoid `--force`, because it only hides the problem.

### 下一个主题

npm、pnpm 和 yarn 有什么不同。
