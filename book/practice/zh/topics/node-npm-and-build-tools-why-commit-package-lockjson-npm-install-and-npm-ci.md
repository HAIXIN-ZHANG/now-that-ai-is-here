---
name: package-lock.json 为什么要提交，npm install 和 npm ci
line: 同一份 package.json，上个月装的和今天装的不一样。
need: 知道 ^ 放行到哪里
time: 约 30 分钟
out: 一次亲手做出来的“你我装的不一样”，和防住它的办法
checked: 2026-12-25
---
## 讲解

毛衣织到第二只袖子，线不够了。你回店里，报出色号，灰蓝，店员递过来一团。

织完摊开一看，两只袖子不是一个颜色。色号没错。店员翻过标签给你看，下面还有一行小字，缸号。每一缸染出来的，都差那么一点点。

### 色号和缸号

`package.json` 里写的是色号。`^2.1.0`，这个范围里的都行。三月去店里，最新的是一团；五月再去，范围没变，架上添了新的。

`package-lock.json` 记的是缸号。上一次到底拿了哪一团，写得死死的。

存成 `yarn-shop.mjs` 跑一下，里面的“店员”总是拿架上最新的，除非你手里有标签：

```js
function buy(shelf, tag) {
  return tag ?? shelf.at(-1);
}

const march = ['0417'];
const may = ['0417', '0502'];

console.log('只报色号', buy(march), buy(may));

const tag = '0417';
console.log('带着标签', buy(march, tag), buy(may, tag));
```

打印出来：

```text
只报色号 0417 0502
带着标签 0417 0417
```

头一行，两次去说的话一样，拿到的不一样。把三月换成你，五月换成新来的同事，就是那句“我这儿是好的”。

### 标签上写了什么

真的锁文件动不动几千行，拆开看，都是一条一条这样的。这是从一个真项目里抄来的，指纹太长，截了一段：

```json
{
  "node_modules/ms": {
    "version": "2.1.3",
    "resolved": "https://registry.npmjs.org/ms/-/ms-2.1.3.tgz",
    "integrity": "sha512-6FlzubTLZG3J2a…"
  }
}
```

装的是哪一版，从哪儿拿的，还有一串指纹。没有“大概”，也没有小尖角。

它之所以长，是因为不光记你自己要的几样。你要的包，自己也要别的包，那些包还要别的，一根线牵出一大串，全在上面。这种东西别用手改，npm 会写。

提交代码的时候，`package.json` 和它一起交。只交前一个，等于告诉同事色号，把标签扔了。

### 一个会改标签，一个只照着拿

装的命令有两条，脾气不一样。

`npm install` 是来买线的。手里有标签，它照标签拿。你要添一样新的，或者改了范围，它就去挑，挑完把标签重新写好。

`npm ci` 是照着标签取货的，一个字都不改。它先把 `node_modules` 整个清掉，再从头拿一遍。标签上没有的，它不会自己做主。

用两个本地文件夹当线团和纽扣，看看它的脾气。先找一块空地：

```text
$ cd ~
$ mkdir sweater && cd sweater
$ pwd
/Users/lin/sweater
```

末尾是 `sweater` 再接着敲，说 `File exists` 的换个名字重来：

```text
$ mkdir sleeve wool button
$ echo '{"name":"wool","version":"1.0.0"}' > wool/package.json
$ echo '{"name":"button","version":"1.0.0"}' > button/package.json
$ cd sleeve
$ npm init -y
$ npm install ../wool
$ npm ci
```

到这里都顺顺当当。现在假装有人手动在 `package.json` 里添了纽扣，忘了更新标签：

```text
$ npm pkg set dependencies.button=file:../button
$ npm ci
npm error code EUSAGE
npm error Missing: button@1.0.0 from lock file
```

中间还有一长串说明，要紧的是这两行。单子上要纽扣，标签上没有纽扣，它就停在这儿。

敲一次 `npm install`，标签补上了，再 `npm ci` 就通了。它宁可停在那儿，也不替你拿主意。

### 袖子颜色不对的时候

| 碰到的 | 先这样 |
|---|---|
| 同事能跑，你不能 | 看看两边的锁文件一样不一样，是不是忘了拉最新的。再只删 `node_modules`，重装。 |
| `npm ci` 说没有 `package-lock.json` | 这个项目用的可能不是 npm，或者锁文件没提交。 |
| 只改了一行，锁文件变了几百行 | 看 `package.json` 改了什么，对不对得上。那几百行不用一行行读。 |

## 主题 · package-lock.json 为什么要提交，npm install 和 npm ci

### 开始前问

1. 在提交里见过几千行的 `package-lock.json` 改动吗？当时怎么处理的？

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

要联网。请对方运行。这里故意装一个旧一点的版本：

```bash
mkdir lock-signup &&
cd lock-signup &&
npm init -y &&
npm install nanoid@5.0.9
```

看现在装着哪一版：`npm ls nanoid`

### 跳过小题

1. （第 1 步）`package.json` 写着 `^5.0.9`，锁文件里写着什么？
2. （第 2 步）没有锁文件，两个人隔几个月各装一次，会一样吗？
3. （第 3 步）同事手改了 `package.json` 里的版本，锁文件没动，`npm ci` 会照哪一份装？

### 学完能做到

- 说得出锁文件记了什么，为什么要提交。
- 分清什么时候用 `npm install`，什么时候用 `npm ci`。

### 不讲

锁文件每一项的格式、合并时冲突的细节。

### 依据

[npm：package-lock.json](https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json)、[npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 找出两个文件里 `nanoid` 的版本各怎么写；再只删 `node_modules`，重新 `npm install`，看版本 | 一个写着 `^5.0.9`，一个写着 `5.0.9`；重装以后还是 5.0.9 |
| 2 | 这次把 `node_modules` 和 `package-lock.json` 一起删掉，再 `npm install`，看版本 | 版本变成了更新的 5.1 点几；说得出为什么 `package.json` 一个字没改 |
| 3 | 运行 `npm pkg set dependencies.nanoid='^6.0.0'`，先跑 `npm ci` 看报错，再用 `npm install` 对齐，再跑一次 `npm ci` | 在报错里找到 `does not satisfy` 那一行，说得出谁不满足谁；对齐以后 `npm ci` 成功 |
| 4 | 填一张小表：加一个新包、同事刚拉下代码、自动检查的服务器上，各用哪一条命令，锁文件要不要提交 | 三行都有命令和理由 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`package.json` 写的是“这个范围都行”，锁文件写的是“上次准确装了这一版”。
- 必讲：有锁文件，`npm install` 就照着它装，不去找更新的。它连包用到的包，也一个个记着。
- 提示：① 在锁文件里搜 `node_modules/nanoid`。 ② 只删 `node_modules`，别动锁文件。 ③ 用 `npm ls nanoid` 看。
- 过关前问：`integrity` 后面那一长串是干什么的？
- 参考答案：是这个包的指纹。下载来的和指纹对不上，npm 就不装。

**第 2 步**
- 先讲：先猜，删掉锁文件以后会装到几。
- 必讲：没有锁文件，npm 就在范围里挑最新的。你上个月装，同事今天装，拿到的就不一样了。
- 提示：① 只删这个练习文件夹里的这两样。 ② 重装后再看 `npm ls nanoid`。 ③ 回想 `^5.0.9` 放行到哪里。
- 过关前问：碰到怪错，有人说“把锁文件删了重装”，问题在哪？
- 参考答案：一下子换掉了几十个包的版本，可能碰巧好了，也可能带来新的错，还说不清是谁引起的。先只删 `node_modules`。

**第 3 步**
- 先讲：这一步模拟有人手改了 `package.json`，忘了更新锁文件。
- 必讲：`npm ci` 只照锁文件装。对不上就停下来，绝不自己改。它每次都先清掉 `node_modules`，从头装。
- 提示：① 报错很长，往上翻，找 `does not satisfy` 那一行。 ② `npm install` 会让两个文件重新一致。 ③ 再跑一次 `npm ci`。
- 过关前问：它停下来，为什么是好事？
- 参考答案：自动检查时就发现了，不会悄悄装上一套谁都没试过的版本，再送上线。

**第 4 步**
- 先讲：请对方自己先填。
- 必讲：要改变装什么，用 `npm install`，改完两个文件一起提交。只想照原样装一遍，用 `npm ci`。
- 提示：① 问一句：我是想换东西，还是照着装？ ② 服务器上要的是一模一样。 ③ 锁文件永远和 `package.json` 一起提交。
- 过关前问：合并时锁文件冲突了，要一行一行手改吗？
- 参考答案：不要。先把 `package.json` 的冲突解决好，再运行 `npm install`，让 npm 重新写好锁文件，然后跑一遍测试。

### 跳过小题的答案（只给 AI 看）

1. 准确的 `5.0.9`。
2. 不一定，会装到范围里当时最新的。
3. 哪一份都不装。对不上就报错停下，不改任何文件。

### 常见错误（只给 AI 看）

- 把 `package-lock.json` 写进 `.gitignore`。
- 一个项目里同时有 npm、pnpm、yarn 的锁文件。只留一种。
- 看到锁文件改了几千行，就不看也不问。至少看 `package.json` 改了什么。

### 讲清楚

1. 同事说“锁文件太长了，别提交”，你怎么说？
2. 英文试一句：When do you use npm ci instead of npm install?

答案要点（只给 AI 看）：

1. 它就是保证我们几个人和服务器装的是同一套。不提交，今天好的，明天可能就坏了，还没人改过代码。
2. In CI and for clean installs. It installs exactly what's in the lock file, and fails if it doesn't match package.json.

### 下一个主题

npm scripts 和 npx。
