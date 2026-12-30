---
name: 升一个包，换一把钥匙，都别顺手
line: 包都升到最新，测试全绿，台灯只要一块二毛八。
need: 用过 npm install，写过一两个测试，会开 Git 分支、提交，看得懂提交记录
time: 约 60 分钟
out: 两次分开的升级、一把作废了的旧密钥，和一道提交以前的检查
where: repair-shop
checked: 2026-12-30
---
## 讲解

厨房的灯不亮了。

你想，既然搬了梯子，不如把开关也换了，插座也换了，客厅那个有点松的，顺手一起。

忙了一下午，合上电闸，啪，全屋都黑了。

是哪一个？

### 一次换一样

现在只好一样一样拆回去。要是一样一样换，换完灯试一下，换完开关再试一下，黑的那一下，手里拿的是什么，就是什么。

升级别人写的包也是这样。五个一起升，坏了，你只知道“升级弄坏的”，最后全退回去，那个真该换的，也跟着退了。

一次一个，每个单独一次提交，升完就试。慢不了多少，坏了的时候快得多。

### 包装上写着的

新灯泡的盒子上印着字，瓦数，接口，从今年起改用哪种螺口。没有人爱看，拧不进去了才捡回来看。

包的版本号分三段，最前面那个数变了，是作者在说：跟以前不一样了，你得动手改点什么。改什么，写在它的更新记录里。

拧不进去的还算好，看得见。最怕的是拧得进去，也亮，就是不对：

```js
const oldLabel = (name, kilos) => name + ' ' + kilos.toFixed(1) + ' 公斤';
const newLabel = (name, grams) => name + ' ' + (grams / 1000).toFixed(1) + ' 公斤';

console.log(oldLabel('苹果', 2.5));
console.log(newLabel('苹果', 2.5));
```

打印出来：

```text
苹果 2.5 公斤
苹果 0.0 公斤
```

单位换了，名字没换，不报错。测试要是只看“后面有没有公斤两个字”，它也是绿的。所以升级以前，先看看测试守没守住你在乎的那个数，没有，先补上，再升。

### 钥匙掉过一次

再说另一件顺手的事。

你有一天把家门钥匙落在快递柜上，过了一个钟头回去，还在。拿回来，挂好，没事了吧？

那一个钟头里，有没有人拿去配过一把，你不知道。钥匙回到你手上，不等于别人手上没有。

代码里的钥匙也是。写进去，提交了，后来发现不对，删掉，再提交一次，现在的代码里干干净净。可是 Git 记得每一次，翻回去就看得到。每个下载过仓库的人，电脑上都有一份。

所以先换锁。换了锁，外面的那把，管它有几把，都开不了门。到那时候，历史里躺着的只是一串旧字，要不要去擦，可以慢慢商量。

顺序反过来就吃亏了，忙着擦门口的脚印，锁还是原来那把。

换锁也有讲究。先把新的配好，家里人都拿到了，再让旧的作废。先作废，晚上回来的那个人就进不了门。

### 门边放个碗

最后，在门边放个碗，进门钥匙就扔进去。

不是信不过自己的记性，是知道自己总有拎着两袋菜回来的那天。

厨房的灯最后也亮了。坏的是灯泡，三块钱。

## 主题 · 升一个包，换一把钥匙，都别顺手

### 开始前问

1. 上次升级一个包，是为了什么？升完怎么知道没坏？
2. 做过这一组前面的主题吗，`repair-shop` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`repair-shop` 是半日修理铺的网站，铺子和人都是编的。两个要升的包、短信公司、密钥，也都是编的，全在这个文件夹里。**你自己真的密钥，一把也用不着，也不要贴给 AI。** 今天的票：

```text
FIX-39  两件收尾的事

一、price-tag 1.x 有个安全问题，2.0.0 修好了，要升。shop-hours 也有新版。
   小禾上个礼拜一起升过，价钱全变成一块多，又都退回去了。

二、请来帮忙的小林说，他翻提交记录，看到一把发短信的密钥。
   小禾说早就从代码里删掉了。

做完的样子：
- 两个包都升了，李先生的台灯还是 128 元
- 小林看到的那把，已经打不开门了
- 下次再有人把密钥写进代码，提交的时候就拦住
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `repair-shop` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-fix-39.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-39';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\n什么都没动');
  process.exit(1);
};

if (!existsSync(root)) {
  mkdirSync(root);
  git(['init', '-q', '-b', branch]);
  git(['config', 'user.name', '我']);
  git(['config', 'user.email', 'practice@example.com']);
  git(['config', 'commit.gpgsign', 'false']);
  git(['config', 'core.autocrlf', 'false']);
} else {
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# repair-shop')) stop('这里的 repair-shop 不是这一组的项目');
  if (git(['branch', '--list', branch])) stop('已经有 ' + branch + ' 这条分支了，进去接着做：git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('repair-shop 里有没提交的改动，先提交，或者用 git restore 还原：\n' + left);
  git(['switch', '-q', '--orphan', branch]);
}

const names = [];
const put = (name, text) => {
  mkdirSync(dirname(at(name)), { recursive: true });
  writeFileSync(at(name), text);
  names.push(name);
};
const change = (name, from, to) => put(name, readFileSync(at(name), 'utf8').replace(from, () => to));
const commit = (who, date, ...message) => {
  const time = date + 'T17:40:00+08:00';
  const email = { 小禾: 'he' }[who] ?? 'practice';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
dist/
.env
public/uploads/
data/photos/
data/*.log
data/events.json
data/errors.json
data/sms-company.json
`);
put('README.md', `# repair-shop

半日修理铺的网站：客人交单子，老秦修，修好了来拿。

要 Node.js 22.18 以上。npm install，再 npm start，打开终端里打出来的地址。

测试：npm test
`);
put('package.json', `{
  "name": "repair-shop",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.ts",
    "test": "node --test \\"src/*.test.ts\\""
  },
  "dependencies": {
    "express": "^5.3.0"
  }
}
`);

const pkg = (folder, name, version, code, log) => {
  put('packages/' + folder + '/package.json', JSON.stringify({ name, version, type: 'module', exports: './index.js' }, null, 2) + '\n');
  put('packages/' + folder + '/index.js', code);
  put('packages/' + folder + '/CHANGELOG.md', log);
};
// 两个编出来的包，当作是从网上装的。新旧两版都放在 packages 里
const tag1 = `// 价签：名字，加上几块几毛
export const priceTag = (name, yuan) => '<b>' + name + '</b> ' + yuan.toFixed(2) + ' 元';
`;
const tag2 = `// 价签：名字，加上几块几毛
const safe = (text) => text.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export const priceTag = (name, fen) => '<b>' + safe(name) + '</b> ' + (fen / 100).toFixed(2) + ' 元';
`;
const tagLog = `## 1.4.0

- 名字可以加粗
`;
pkg('price-tag-1.4.0', 'price-tag', '1.4.0', tag1, tagLog);
pkg('price-tag-2.0.0', 'price-tag', '2.0.0', tag2, `## 2.0.0

- **不兼容：** \`priceTag\` 的第二个参数改成分，要整数。以前是元
- 安全：名字里的 \`<\` 和引号会先处理，不再原样放进网页。1.x 都有这个问题，不会再修

` + tagLog);
const hours = (extra) => `// 几点开门
export const shopHours = (day${extra ? ', { holiday = false } = {}' : ''}) => (day === 0${extra ? ' || holiday' : ''} ? '今天不开' : '九点到六点');
`;
pkg('shop-hours-1.1.0', 'shop-hours', '1.1.0', hours(false), `## 1.1.0

- 礼拜天不开
`);
pkg('shop-hours-1.2.0', 'shop-hours', '1.2.0', hours(true), `## 1.2.0

- 新增：可以说今天是节日。不说，和以前一样

## 1.1.0

- 礼拜天不开
`);
change('package.json', '"express": "^5.3.0"', '"express": "^5.3.0",\n    "price-tag": "file:packages/price-tag-1.4.0",\n    "shop-hours": "file:packages/shop-hours-1.1.0"');
change('package.json', '"test":', '"sms": "node scripts/sms.mjs",\n    "test":');
put('data/repairs.json', JSON.stringify([
  { id: 1, who: '小周', thing: '收音机', price: 6000 },
  { id: 2, who: '李先生', thing: '台灯', price: 12800 },
  { id: 3, who: '王阿姨', thing: '水壶', price: 1990 },
], null, 2) + '\n');
put('src/bill.ts', `import { priceTag } from 'price-tag';
import { shopHours } from 'shop-hours';

// price 的单位是分
export type Repair = { id: number; who: string; thing: string; price: number };

export const bill = (repair: Repair) => priceTag(repair.thing, repair.price / 100);

export const page = (repairs: Repair[], day: number) =>
  '<!doctype html><meta charset="utf-8" /><title>半日修理铺</title><h1>要付的</h1><p>' + shopHours(day) + '</p><ul>' +
  repairs.map((r) => '<li>' + bill(r) + '</li>').join('') + '</ul>';
`);
put('src/bill.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bill, page } from './bill.ts';

test('账单上有名字，有价钱', () => {
  assert.match(bill({ id: 1, who: '甲', thing: '伞', price: 1990 }), /伞.* 元$/);
});

test('礼拜天不开门', () => {
  assert.match(page([], 0), /今天不开/);
});
`);
put('src/server.ts', `import express from 'express';
import { readFileSync } from 'node:fs';
import { page } from './bill.ts';

const app = express();
app.get('/', (req, res) => {
  res.send(page(JSON.parse(readFileSync('data/repairs.json', 'utf8')), new Date().getDay()));
});
app.listen(4000, '127.0.0.1', () => console.log('开了：http://127.0.0.1:4000'));
`);
put('src/sms.ts', `// 发短信用的密钥，短信公司给的
export const SMS_KEY = 'jia-de-jia-de-jia';
`);
put('scripts/sms.mjs', `// 假的短信公司，只在自己电脑上，一条也不会真的发
//   npm run sms send        用环境变量 SMS_KEY 里的密钥发一条
//   npm run sms new         要一把新密钥，旧的先还能用
//   npm run sms stop 密钥    让一把密钥作废
import { randomInt } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const file = 'data/sms-company.json';
const keys = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : ['jia-de-jia-de-jia'];
const save = (list) => writeFileSync(file, JSON.stringify(list) + '\\n');
const [what, key] = process.argv.slice(2);
if (what === 'send') console.log(keys.includes(process.env.SMS_KEY) ? '发出去了' : '401，这把密钥不能用');
if (what === 'new') {
  const fresh = 'jia-de-' + randomInt(1000, 10000);
  save([...keys, fresh]);
  console.log('新密钥：' + fresh);
}
if (what === 'stop') {
  save(keys.filter((k) => k !== key));
  console.log(keys.includes(key) ? '作废了' : '没有这把密钥');
}
`);
commit('小禾', '2026-11-09', '账单上有价钱和开门的时间，短信先接上');

put('src/sms.ts', `// 发短信用的密钥，短信公司给的，放在 .env 里
export const SMS_KEY = process.env.SMS_KEY;
`);
put('.env.example', '# 短信公司给的密钥，找小禾要，不要写在这里\nSMS_KEY=\n');
change('package.json', '"sms": "node scripts', '"sms": "node --env-file=.env scripts');
commit('小禾', '2026-11-12', '密钥挪到 .env 里');

const before = readFileSync(at('package.json'), 'utf8');
change('package.json', 'price-tag-1.4.0', 'price-tag-2.0.0');
change('package.json', 'shop-hours-1.1.0', 'shop-hours-1.2.0');
commit('小禾', '2026-11-18', '包都升到最新');
put('package.json', before);
commit('小禾', '2026-11-18', '先都退回去', '价钱全变成一块多了，不知道是哪一个弄的。测试是绿的。');
const env = existsSync(at('.env')) ? readFileSync(at('.env'), 'utf8') : '';
if (!env.includes('SMS_KEY=')) writeFileSync(at('.env'), env + 'SMS_KEY=jia-de-jia-de-jia\n');
console.log('好了，进去看看：cd repair-shop，现在在 ' + branch + ' 分支上');
```

运行 `node make-fix-39.mjs`。没有 `repair-shop`，它就造一个；已经有的，它在里面另起一条分支 `fix-39`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd repair-shop`，`npm install`，要联网，不花钱。`npm test` 应该 2 个全绿，`npm start`，用浏览器打开打出来的地址，看得到三张账单。脚本在 `.env` 里放了那把编出来的密钥。

要升的新版不用上网拿，已经在 `packages` 里，每个都带着一份更新记录 `CHANGELOG.md`。这样升一个：

```text
npm install ./packages/shop-hours-1.2.0
```

发短信用的是假的短信公司，一条也不会真的发，也不花钱：

```text
npm run sms send          用 .env 里的密钥发一条
npm run sms new           要一把新的，旧的先还能用
npm run sms stop 旧密钥    让这一把作废
```

### 跳过小题

1. （第 1 步）版本从 1.4.0 到 2.0.0，和从 1.1.0 到 1.2.0，差在哪里？
2. （第 2 步）价钱变成一块多，测试为什么还是绿的？
3. （第 3 步）密钥已经从代码里删掉了，为什么还要换？

### 学完能做到

- 升级以前看更新记录、补测试，一次升一个，各自提交。
- 密钥进过提交记录以后，先换新的，再让旧的作废，并且试给自己看。
- 加一道提交以前的检查，也说得出它拦不住什么。

### 不讲

`npm audit` 怎么看（看“依赖冲突和安全提醒怎么处理”）、装包以前看什么（看“装别人的包之前看什么”）、怎么把历史改掉（看“密钥不小心推上去了，怎么办”）、自动提升级的机器人。

### 依据

[语义化版本](https://semver.org/lang/zh-CN/)、[npm install](https://docs.npmjs.com/cli/commands/npm-install)、[GitHub：清除仓库里的敏感数据](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)、[OWASP：管理密钥](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)、[Git：钩子](https://git-scm.com/docs/githooks)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开分支 `fix-39-update`。看小禾 11 月 18 日那两次提交，读两份更新记录，再找出代码里哪几处用到它们 | 说得出哪个能直接升，哪个要改代码，改哪一行 |
| 2 | 先补两个测试，再一次升一个，各自提交 | 台灯还是 128.00 元；名字里写着网页代码也不怕；测试 3 个全绿 |
| 3 | 在提交记录里找到那把密钥，试试它还能不能用。换新的，再让旧的作废 | 新的发得出去，旧的回 401；代码和提交里没有新的那把 |
| 4 | 写 `scripts/keys.mjs` 和提交以前的检查，故意写错一次看它拦；最后回小禾的评论 | 测试 5 个全绿；写死的提交不了，从环境变量拿的提交得了 |

### 每步怎么带（只给 AI 看）

`make-fix-39.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。全程只用编出来的密钥。他要是说自己真的也漏过一把，先请他放下练习，去真的后台换掉。

**第 1 步**
- 先讲：小禾那次一起升、一起退，退的时候写着“不知道是哪一个弄的”。先把这句话解开。
- 必讲：`shop-hours` 从 1.1 到 1.2，只加了一个可以不写的参数，不写就和以前一样。`price-tag` 到 2.0.0，第二个参数从元改成分，这一条就是一块多的原因；同一版还修了安全问题，所以不能不升。
- 提示：① 看版本号最前面的数变没变。 ② `git grep price-tag -- src` 找出用到的地方。 ③ 单子里的价钱本来就是分，`bill.ts` 里为什么要除以 100？
- 过关前问：只看版本号，不看更新记录，行不行？
- 参考答案：不行。版本号是作者的承诺，有时候会写错；也只有更新记录说得出改什么。

**第 2 步**
- 先讲：升以前先看测试。旧的那个只看后面有没有“元”，1.28 元也是绿的。
- 必讲：把它改成一整句都要一样，`<b>伞</b> 19.90 元`，在旧版上是绿的，留着守价钱。再加一个，名字写成 `<img src=x>`，旧版上是红的，这就是那个安全问题。
- 顺序：`shop-hours` 先升，跑测试，开网页看一眼，提交。再升 `price-tag`，这时价钱那个会红，把 `/ 100` 去掉，绿了，再提交。每次把 `package.json` 和 `package-lock.json` 一起提交。
- 提示：① 升完先别改代码，看它红成什么样。 ② 红的那句里写着 0.20 元，跟小禾看到的是同一件事。 ③ `npm ls --depth 0` 看现在装的是哪一版。
- 过关前问：升完一个星期，才发现 `shop-hours` 有毛病，怎么退？
- 参考答案：只退它一个：`npm install ./packages/shop-hours-1.1.0`，跑测试，提交，价签那个不受影响。在这里直接 `git revert` 那一次会停在冲突上，因为两个包在 `package.json` 里挨着。分开提交还是有用，一眼就看得出那次换了什么。

**第 3 步**
- 先讲：先别急着擦，先看它还能不能开门。
- 必讲：
  - 找：`git log -p -G "KEY" -- src`，11 月 9 日写进去，11 月 12 日挪走，中间那三天和以后，历史里都看得到。
  - 试：`npm run sms send` 发得出去，用的就是这一把。小林拿着，一样发得出去，钱算在铺子头上。
  - 换：`npm run sms new` 要一把新的，写进 `.env`，发一条试试；再 `npm run sms stop jia-de-jia-de-jia`。
  - 证明：把 `.env` 里临时换回旧的，发一条，应该是 401，再换成新的。
- 提示：① 先停旧的会怎样？中间那一会儿谁也发不出去。 ② `git status` 看看 `.env` 有没有被 Git 看见。 ③ 用这把密钥的地方有几处？都要换到。
- 过关前问：换完了，还要告诉谁？
- 参考答案：告诉小禾和老秦，几点换的，请他们更新自己的 `.env`；再请短信公司查一查这段时间有没有不认得的短信，看看有没有人用过。

**第 4 步**
- 先讲：靠记性拦不住，靠检查。
- 必讲：只看这次新加的行，不看整个仓库。找得到就停下，只说在哪个文件，不把密钥打在屏幕上。`git config core.hooksPath hooks` 让 Git 用仓库里的那个钩子。
- 测试里也要写一把假密钥，这个文件自己就会被拦，把名字拆成两半写就行。
- 提示：① 三种不该拦：从环境变量拿的，等号后面空着的，正在删掉的。 ② 用 `git diff --cached`。检查把自己的文件也拦下了，看看是不是哪个变量名里带着 key。 ③ 故意写一个 `src/oops.ts`，提交，看它拦，再删掉。
- 你扮小禾，看完改动留一条：“我 12 号就从代码里删掉了，仓库又是私有的，换密钥是不是有点小题大做？”
- 必讲：对了一半。挪到 `.env` 是对的，私有也确实少了很多人看见。可是进得来的人都翻得到，小林就是这么看到的；哪天仓库公开了，或者谁的电脑丢了，它还在里面。换一把五分钟。
- 过关前问：这道检查，什么情形拦不住？
- 参考答案：名字里没有 key 这类字的；没有设过 `core.hooksPath` 的人；`git commit --no-verify` 跳过去的。所以推上去以后还要再查一遍，用现成的工具更全。

### 跳过小题的答案（只给 AI 看）

1. 最前面的数变了，说明有不兼容的改动，要改代码；中间的数变了，只是多了东西，原来的用法照旧。
2. 它只看后面有没有“元”，没有看是多少。
3. 提交记录里还有，看过的人手上也有。只有作废了，它才没用。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/bill.ts` 只改一行：

```ts
export const bill = (repair: Repair) => priceTag(repair.thing, repair.price);
```

`src/bill.test.ts` 第一个测试的那句换成下面第一行，再加一个新的：

```ts
  assert.equal(bill({ id: 1, who: '甲', thing: '伞', price: 1990 }), '<b>伞</b> 19.90 元');

test('名字里写着网页代码，也只是几个字', () => {
  assert.doesNotMatch(bill({ id: 1, who: '甲', thing: '<img src=x>', price: 1990 }), /<img/);
});
```

`scripts/keys.mjs`：

```js
// 从一份 git diff 里，找出新加的、像是把密钥写死了的行
const hardCoded = /(?:key|secret|token|password)\w*['"]?\s*[:=]\s*['"]?(?!process\.env)[^\s'"]{8,}/i;

export function findKeys(diff) {
  const found = [];
  let file = '';
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) file = line.slice(6);
    else if (line.startsWith('+') && hardCoded.test(line)) found.push(file);
  }
  return found;
}
```

`scripts/check-keys.mjs`：

```js
import { execFileSync } from 'node:child_process';
import { findKeys } from './keys.mjs';

const diff = execFileSync('git', ['diff', '--cached', '--unified=0', '--no-color', '--no-ext-diff'], { encoding: 'utf8' });
const found = findKeys(diff);
if (found.length) {
  // 只说在哪个文件，不把密钥打出来
  console.error('像是有密钥，先别提交：' + [...new Set(found)].join('，'));
  process.exit(1);
}
```

`hooks/pre-commit`，在 Mac 上还要 `chmod +x hooks/pre-commit`：

```sh
#!/bin/sh
node scripts/check-keys.mjs
```

`src/keys.test.ts`：

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findKeys } from '../scripts/keys.mjs';

// 名字拆成两半写，不然这个文件自己先被拦下来
const name = 'SMS_' + 'KEY';
const diff = (line: string) => '+++ b/src/sms.ts\n' + line;

test('写死的密钥，找得出来', () => {
  assert.deepEqual(findKeys(diff('+export const ' + name + " = 'jia-de-jia-de-jia';")), ['src/sms.ts']);
});

test('从环境变量拿的、空着的、正在删掉的，不拦', () => {
  assert.deepEqual(findKeys(diff('+export const ' + name + ' = process.env.' + name + ';')), []);
  assert.deepEqual(findKeys(diff('+' + name + '=')), []);
  assert.deepEqual(findKeys(diff('-export const ' + name + " = 'jia-de-jia-de-jia';")), []);
});
```

回小禾：“挪到 `.env` 是对的，所以现在的代码里没有。不过 9 号那次提交里还有，小林就是在那儿看到的，我拿它试了一下，真的发得出去。已经换了新的，旧的停了，麻烦你更新一下自己的 `.env`，新的我当面给你。历史就先不动它了，那把已经没用了。”

### 常见错误（只给 AI 看）

- 两个包一起升，一次提交。
- 先升级，看见红了，把测试改成新的样子。
- 看见测试绿就算升好了，没有打开网页看一眼价钱。
- 先忙着改历史，旧密钥还能用。
- 新的密钥写在回复里、提交说明里，或者贴给 AI。
- 检查太严，天天误拦，大家都学会了 `--no-verify`。

### 讲清楚

1. 用一分钟讲给老秦听：上个礼拜价钱为什么变成一块多，这次为什么不会？
2. 英文试一句：A key was committed to the repository last month and then removed. What do you do?

答案要点（只给 AI 看）：

1. 新版的价签改用分来算，我们还按元给它，就小了一百倍；上次两样一起换，不知道是谁，这次一样一样换，每换一样都对一遍价钱。
2. I treat it as leaked, even though it's gone from the current code, because it's still in the history and in every clone. I create a new key, switch everything over, then revoke the old one and check that it really fails. I look at the logs for any use I don't recognise, tell the team, and add a check before commits and in CI. Rewriting history comes last, if at all.

### 下一个主题

代码先上去，晚点再打开：功能开关。
