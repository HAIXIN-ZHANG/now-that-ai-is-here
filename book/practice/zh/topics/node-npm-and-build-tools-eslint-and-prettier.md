---
name: ESLint 和 Prettier
line: 一个管写得对不对，一个管排得齐不齐。
need: 会写函数，装过包
time: 约 35 分钟
out: 一个会自己报错、自己排整齐的小项目
checked: 2026-12-25
---
## 讲解

作文比赛的奖状发下来，烫金的字，端端正正。奶奶高兴，当天就拿去裱，挂在客厅正中间，还用水平尺量过。

过了两天，有客人念出了声：“小曼。”

孩子叫小满。

### 裱得再正，名字还是错的

代码里也有这么两件事，一件是写得对不对，一件是排得齐不齐。两件事谁也不替谁。

- **Prettier** 是裱画的。空格、引号、分号、在哪儿换行，都照一个样子重新排。它不看内容，错的名字也给你裱得笔直。
- **ESLint** 是念奖状的那位客人。它不管框正不正，只看哪儿像是写错了。

先看错的。存成 `award.js` 跑一下：

```js
const winner = {
  name: '小满',
  score: 90,
  name: '小曼',
};

function line(score) {
  if (score === NaN) return '还没评';
  return winner.name + ' ' + score + ' 分';
}

console.log(line(winner.score));
console.log(line(Number('缺考')));
```

打印出来：

```text
小曼 90 分
小曼 NaN 分
```

没有一句报错。程序跑得完，只是奖状上的名字不对，缺考的人得了 NaN 分。

### 客人不跑代码，只念一遍

拿 ESLint 自带的推荐规则查同一个文件，报告是这样：

```text
award.js
  4:3  error  Duplicate key 'name'                        no-dupe-keys
  8:7  error  Use the isNaN function to compare with NaN  use-isnan

✖ 2 problems (2 errors, 0 warnings)
```

ESLint 要先装，练习里会装，这里先学着读。一行从左往右：

- **`4:3`**：第 4 行，从第 3 个字开始。
- **`error`**：有多要紧。`error` 会让这条命令算失败，`warning` 只是提一句。
- **中间那句话**：怎么了。
- **最后的词**：哪一条规矩。不懂就拿它去 ESLint 的网站上搜，每一条都有一页，写着错的样子和对的样子。

第一条说，同一个对象里有两个 `name`。JavaScript 不拦你，后写的那个把前面的悄悄盖掉了。

第二条更怪。`NaN` 跟谁都不相等，跟它自己也不相等，所以第 8 行那个 `if`，一次都不会成立。

客人只说两个名字打架，没说该留哪一个。它没见过这个孩子。

### 裱画的只管一种样子

换 Prettier。这一行挤成一团：

```js not-run
const frame={color:"gold",nails:4}
```

它排成这样：

```js not-run
const frame = { color: "gold", nails: 4 };
```

意思一点没变。

为什么要专门有个工具来干这个？因为每个人裱法不一样。你用单引号，同事用双引号，两个人改同一个文件，一来一回，记录里全是引号，真正改了哪儿，埋在里头找不着。

交给一个裱画的，样子由它定，这场架就不用吵了。它能调的地方不多，也是故意的。

### 先念一遍，再送去裱

两个工具都能让它自己动手：

| | 只看，不动 | 动手 |
|---|---|---|
| ESLint | `npx eslint .` | `npx eslint . --fix` |
| Prettier | `npx prettier --check .` | `npx prettier --write .` |

右边一列会改你的文件。先提交一次再跑，跑完看一眼改动，不满意还退得回去。

`--fix` 不是什么都修。哪些它肯动手，哪些它只说不动，练习里你会碰到一个它不肯碰的，猜猜为什么。

ESLint 早年也管过引号和空格。两个人都来裱同一幅，你挪过来，我挪过去。现在的做法是，排版全归一个。

### 客人说错话的时候

| 碰到的 | 怎么办 |
|---|---|
| 它说 `console` 没有定义 | 它不知道代码在哪儿跑。在设置的 `globals` 里告诉它有这个名字。 |
| 照着旧教程写了 `.eslintrc.json`，它不理 | 新版认的是 `eslint.config.js` 这一类，换个新一点的教程。 |
| 报告有几百条，不知道从哪儿下手 | 按最后那个词归一归，常常是同一件事，说了几百遍。 |
| 一条都没有 | 它没看出毛病，不等于没有毛病。小满要是写成“小滿”，它不会吭声。 |

## 主题 · ESLint 和 Prettier

### 开始前问

1. 在团队里，有没有为单引号还是双引号争过？

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

要联网。请对方运行：

```bash
mkdir lint-signup &&
cd lint-signup &&
npm init -y &&
npm pkg set type=module &&
npm install --save-dev eslint @eslint/js prettier
```

用 VS Code 打开。如果装了保存时自动排版的插件，这次先关掉。新建两个文件。

`eslint.config.js`：

```js
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  {
    files: ['**/*.js'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: { globals: { console: 'readonly' } },
  },
]);
```

`signup.js`，写得又乱又错，照抄：

```js
const seats = 10
let signed = [ "小林","阿May" ]
let waiting = []

function signUp(name){
  if (signed.length = seats) { return "满了" }
  signed.push(name)
  return `报上了，还剩 ${seats - signd.length} 位`
}

console.log( signUp("小周") )
```

### 跳过小题

1. （第 1 步）`if (a = b)` 错在哪？程序会报错吗？
2. （第 2 步）Prettier 会告诉你有一个变量没用到吗？
3. （第 3 步）`npx eslint . --fix` 会把所有的错都改好吗？

### 学完能做到

- 说得出这两个工具各管什么。
- 读懂 ESLint 的一行报告，自己改好。

### 不讲

自己写规则、React 和 TypeScript 的规则、提交前自动运行。

### 依据

[ESLint：开始使用](https://eslint.org/docs/latest/use/getting-started)、[ESLint：no-cond-assign](https://eslint.org/docs/latest/rules/no-cond-assign)、[Prettier：安装](https://prettier.io/docs/install)、[Prettier 和检查工具的分工](https://prettier.io/docs/comparison)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先运行 `node signup.js`，再运行 `npx eslint .`，一条一条改好 | 只有两个人却说“满了”；三条报告都改了；再运行显示“报上了，还剩 7 位” |
| 2 | 运行 `npx prettier --check .`，再 `--write`，用改动前后比一比 | 说得出改了哪几种地方，程序的结果没有变 |
| 3 | 在 ESLint 里加两条规则：`prefer-const` 和 `eqeqeq`；看报告，让它自己改能改的 | `let signed` 变成了 `const`；说得出哪种错它不会替你改 |
| 4 | 在 `package.json` 里写好 `lint` 和 `format` 两条命令，故意写坏一处，看 `npm run lint` | 有错时它失败，改好后通过；说得出自动检查里该跑哪几条 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先跑程序。它没有报错，只是答得不对。
- 必讲：ESLint 不运行代码，只读一遍，找可疑的写法。一行报告有四样：第几行第几个字、多严重、说什么、哪条规则。
- 提示：① `no-cond-assign`：一个等号是放进去，不是比较。 ② `no-undef`：这个名字从来没有过，是不是拼错了？ ③ `no-unused-vars`：没用到，是忘了用，还是该删？
- 条件改成 `signed.length >= seats`。
- 过关前问：那个等号，除了答错，还弄坏了什么？
- 参考答案：它把名单的长度改成了 10，凭空多出八个空位。

**第 2 步**
- 先讲：Prettier 不管对错，只把代码照同一个样子重新排一遍。
- 必讲：分工：ESLint 抓错，Prettier 排版。样子由工具定，人就不用争了。
- 提示：① 先 `--check`，只看不改。 ② 再 `--write`。 ③ 引号、空格、分号、换行，各变了吗？
- 过关前问：为什么这次先修 ESLint 的错，再排版？
- 参考答案：Prettier 会给 `if (a = b)` 多加一层括号，写成 `if ((a = b))`，ESLint 就当你是故意的，不再报了。
- 想要单引号，新建 `.prettierrc`，写 `{ "singleQuote": true }`。设置越少越好。

**第 3 步**
- 先讲：推荐的那一套只抓很可能是错的。团队想要的，可以自己加。
- 必讲：在 `extends` 下面加一行 `rules: { 'prefer-const': 'error', eqeqeq: 'error' },`。`prefer-const` 要求不会再换的都用 `const`，`eqeqeq` 要求用三个等号。
- 必讲：这时只报 `prefer-const`，是正常的，因为程序里没有两个等号。想看 `eqeqeq` 怎么报，就在文件最后单独加一行 `console.log(seats == 10);`，看完删掉。判断满没满的那一句不要动。
- 提示：① 加完先不带 `--fix` 跑一次。 ② 再运行 `npx eslint . --fix`。 ③ 看文件哪里变了。
- 过关前问：拼错的名字，它为什么不替你改？
- 参考答案：它不知道你本来想写哪个。改了会变意思的，它都留给人。

**第 4 步**
- 先讲：要天天用，就写成有名字的命令。
- 必讲：`"lint": "eslint ."`，`"format": "prettier --write ."`。自动检查里不改文件，用 `eslint .` 和 `prettier --check .`。
- 提示：① 两条都写进 `scripts`。 ② 把一个名字拼错，跑 `npm run lint`。 ③ 看最后有没有说失败。
- 过关前问：有一处你确定没错，它还是报，怎么办？
- 参考答案：先想想它是不是有道理。真的例外，就只关这一行，并写上原因，不把整条规则关掉。

### 跳过小题的答案（只给 AI 看）

1. 那是放进去，不是比较。不会报错，只会悄悄走错路。
2. 不会，它只管排版。
3. 不会，只改不会变意思的那些。

### 常见错误（只给 AI 看）

- 网上抄来 `.eslintrc.json`。新的 ESLint 只认 `eslint.config.js` 这一类。
- 让 ESLint 也管引号和空格，和 Prettier 打架。排版只交给一个。
- 接手旧项目，第一天就把全部文件重排一遍。改动太大，没法看，要单独提交。

### 讲清楚

1. AI 写的代码已经很整齐了，还要这两个工具吗？
2. 英文试一句：What's the difference between ESLint and Prettier?

答案要点（只给 AI 看）：

1. 要。整齐不等于对，拼错、没用到的它也会留下。工具每次都查，还让几个人和 AI 写的样子一致。
2. ESLint finds likely mistakes in the code. Prettier only reformats it, so the team doesn't argue about style.

### 下一个主题

去下一组《React》，写第一个组件。
