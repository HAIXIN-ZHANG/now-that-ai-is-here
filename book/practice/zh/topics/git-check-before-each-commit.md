---
name: 提交之前，先自动查一遍：husky 和 lint-staged
line: 他在门口站住，挨个拍了拍口袋。钥匙，手机，饭卡。
need: 会用 npm 装包，跑过 ESLint，会提交
time: 约 35 分钟
out: 一个仓库，写错变量名就提交不进去
checked: 2026-12-31
---
## 讲解

阿远出门前总要在门口站一下，挨个拍口袋。钥匙，手机，饭卡。前后三秒钟。

他有个同事从来不拍。每个月总有一天，这位同事站在公司楼下，给家里打电话。

少带了一样，在门口发现，回身拿就是了。到了公司才发现，就是一个来回。

### 拍口袋的那一下

Git 在提交的时候，肯停下来等你拍一拍。仓库里要是有一个叫 `pre-commit` 的小程序，它就先跑这个，顺利，接着提交；不顺利，这次提交就不算。这类小程序叫钩子（hook）。

麻烦在于，钩子本来放在 `.git` 文件夹里，那里面的东西不跟着仓库走。你家门口贴的条子，同事家没有。

husky 做的就是把条子贴进仓库，放在 `.husky` 里，和代码一起提交。同事拉下来，敲一次 `npm install`，他家门口也就有了。

### 只拍口袋，不翻箱子

条子上写什么？要是写“把整个家检查一遍”，头两天还行，第三天就有人翻窗户走了。

lint-staged 管的是，只看这次要带出门的。这次提交里挑了哪几个文件，就只查那几个。写在 `package.json` 里：

```json
{
  "lint-staged": {
    "*.js": "eslint --fix"
  }
}
```

左边说哪种文件，右边说拿什么查。阿远写了个看班车的小程序，手一快，`first` 打成了 `frist`：

```text
$ git commit -m "头班车"
…
✖ eslint --fix:

/Users/yuan/bus/bus.js
  2:37  error  'frist' is not defined  no-undef

✖ 1 problem (1 error, 0 warnings)

husky - pre-commit script failed (code 1)
```

没提交成，文件还好好地挑在那里。改过来，再提交一次就过了。

`--fix` 让它顺手把改得动的先改了，比如该用 `const` 的地方写了 `let`。改完的样子直接进这次提交，不用再挑一遍。所以提交完，看一眼它改了什么。

一个文件只挑了一半的，它也分得清：先把没挑的那半收起来，查完再放回去。

### 三秒钟

拍口袋的好处，全在它只要三秒。要是换成在门口把测试从头跑一遍，四分钟，人就会想办法不拍。Git 也留了这扇窗，`git commit --no-verify`，什么也不查，直接出门。

所以放在这里的，只放快的：拼错的名字，忘了删的变量，排版。慢的，像整套测试，交给推上去以后的自动检查。那边是大楼门口的闸机，不管你在家拍没拍过，都得刷卡。

两处不是重复。一处为自己快，一处为大家稳。

### Python 那边

也是一样的拍法，工具换成 Ruff。它一个人干两样活：`ruff check` 找毛病，比如引进来没用到的包、写错的名字，加上 `--fix` 会改掉其中一些；`ruff format` 只管排版。它很快，所以特别适合站在门口。

Python 的项目里，常见的是用另一个叫 pre-commit 的工具来贴条子，跟那个钩子同名，别弄混。前后端都在一个仓库的，也可以还用 lint-staged，添一行 `"*.py"`。

### 没拍的那一天

它只是条子，不是锁。没装过包的，跳过去的，在 GitHub 网页上直接改的，都不会经过它。

还有它看不懂的。`frist` 它一眼就看得出，因为没有这个东西；你把头班车写成 7:40，它觉得挺好。

## 主题 · 提交之前，先自动查一遍：husky 和 lint-staged

### 开始前问

1. 用过 ESLint 吗？看得懂它的一行报告吗？
2. 平时提交之前，会自己先跑什么？

### 起始代码

这是单独的小练习，不要建在别的仓库里面。先敲 `node -v`，要 22.22.1 以上。要联网，不花钱。请对方运行：

```bash
mkdir commit-check &&
cd commit-check &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
npm init -y &&
npm pkg set type=module scripts.lint="eslint ." &&
npm install --save-dev eslint @eslint/js husky lint-staged &&
printf 'node_modules/\n' > .gitignore &&
printf 'let open = true;\nconsole.log(open);\n' > old.js
```

用 VS Code 打开，新建 `eslint.config.js`：

```js
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  {
    files: ['**/*.js'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: { globals: { console: 'readonly' } },
    rules: { 'prefer-const': 'error' },
  },
]);
```

再提交第一次：

```bash
git add .
git commit -m "工具和一个旧文件"
```

`old.js` 当作是以前别人写的，里面有一处该用 `const`。先留着，后面有用。

### 跳过小题

1. （第 1 步）钩子放在 `.git` 里，同事拉下来会有吗？
2. （第 2 步）lint-staged 查的是整个项目，还是这次挑好的？
3. （第 4 步）有了提交前的检查，推上去以后的自动检查还要不要？

### 学完能做到

- 给一个仓库加上提交前的检查，同事装完包就有。
- 看得懂它为什么拦，改好再提交。
- 说得出什么该放在提交前，什么该留给推送以后。

### 不讲

自己写 ESLint 的规则、检查提交说明的写法、Python 的 pre-commit 怎么配。

### 依据

[husky：开始使用](https://typicode.github.io/husky/get-started.html)、[husky：各种做法](https://typicode.github.io/husky/how-to.html)、[lint-staged](https://github.com/lint-staged/lint-staged)、[Git：钩子](https://git-scm.com/docs/githooks)、[Ruff](https://docs.astral.sh/ruff/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 husky 贴上条子，条子上先只写一句话，提交一次看看 | 提交的时候，屏幕上看到自己写的那句话 |
| 2 | 条子换成 lint-staged，只查这次挑好的 `.js`；写一个有错的 `waitlist.js`，提交 | 被拦住，指得出哪一行；`git log` 里没有这一次 |
| 3 | 改好再提交，看它自己改了什么；再看 `old.js` 动没动 | 提交里的 `let` 变成了 `const`；`old.js` 一个字没变，说得出为什么 |
| 4 | 用 `--no-verify` 跳过去一次，再写一句：哪些放门口，哪些放闸机 | 坏的那次真的进去了；`npm run lint` 说得出它的名字；分得清两处各查什么 |

### 每步怎么带（只给 AI 看）

**通用**
- 只在这个练习仓库里做。对方公司的仓库要不要加，先跟那边的人商量。
- 命令以官方页面当天写的为准。

**第 1 步**
- 先讲：钩子是 Git 在提交前会先跑的小程序。`npx husky init` 做两件事：建 `.husky/pre-commit`，在 `package.json` 里加一句 `prepare`，让别人 `npm install` 的时候也装上。
- 必讲：它建好的 `pre-commit` 里写着 `npm test`，这里没有测试，会一直拦。先把整个文件改成一行 `echo 我在门口`。
- 提示：① `git config core.hooksPath`，打出 `.husky/_`，就是贴上了。 ② `git add .` 以后提交，看屏幕。 ③ 没看到那句话，看看文件是不是存了，名字有没有多出 `.txt`。
- 过关前问：同事拉下这个仓库，还没有 `npm install` 就提交，会看到这句话吗？
- 参考答案：不会。条子在他的文件夹里，可是还没有告诉 Git 去看，要装过一次包才行。

**第 2 步**
- 先讲：`.husky/pre-commit` 改成一行 `npx lint-staged`；`package.json` 里加 `"lint-staged": { "*.js": "eslint --fix" }`，或者敲 `npm pkg set 'lint-staged[*.js]=eslint --fix'`。这两处先提交一次，它会说没有要查的文件，正常。
- 再请他照抄 `waitlist.js`，错字是故意的：

```js
let limit = 5;
export const canWait = (waiting) => {
  let left = limit - waitng.length;
  return left > 0;
};
```

- 该看到：`'waitng' is not defined`，和 `'waiting' is defined but never used`，最后一行 `husky - pre-commit script failed (code 1)`。
- 提示：① 从下往上找 `error`。 ② 前面的数是第几行第几个字。 ③ 两条说的是同一个错字。
- 过关前问：为什么 `let` 该换成 `const`，它没有说？
- 参考答案：那个它自己就能改，先改掉了。可是因为还有改不了的错，这次改动又全部退了回去，所以文件看着没变。

**第 3 步**
- 先讲：改掉错字，`git add`，再提交，说明还是同一句。
- 必讲：提交以后 `git show`，两个 `let` 都成了 `const`，是它改的，已经在这次提交里。工具替你改的，也算你交的，要看一眼。
- `old.js` 没有被挑，所以没有人查。旧文件谁哪天改到它，谁就顺带收拾，不用为了装这个，一天之内改遍全项目。
- 提示：① `git show --stat` 看这次提交了哪几个文件。 ② `npm run lint` 查的是全部，会说到 `old.js`。 ③ 两句命令，一句查挑好的，一句查全部。
- 过关前问：想把 `old.js` 也收拾掉，和候补的事一起提交，好不好？
- 参考答案：分开。单独一次，说明写“只改写法”，看的人才不用在里面找真正的改动。

**第 4 步**
- 先讲：新建 `rush.js`，写一行 `let fee = 60;`，用 `git commit --no-verify -m "很急"` 交上去。
- 必讲：真的进去了，没有人拦。所以这道检查是为自己好，不能当成保证。推上去以后的自动检查里，也要写上 `npm run lint`，那里跳不过去。
- 提示：① 跑一次 `npm run lint`，看它说到几个文件。 ② 想一想，整套测试要四分钟，放在哪里？ ③ 密钥有没有写进代码，放在哪里？
- 过关前问：上面最后两样，各放哪里？
- 参考答案：整套测试放闸机，门口太慢。密钥两处都放，因为一旦推上去，就算漏了，越早拦越好。

### 跳过小题的答案（只给 AI 看）

1. 不会，`.git` 里的钩子不跟着仓库走。
2. 只查这次挑好的。
3. 要。提交前的能跳过，也不是人人都装了。

### 常见错误（只给 AI 看）

- `npx husky init` 以后没改 `pre-commit`，里面的 `npm test` 一直失败，什么也交不上去。
- 在门口跑整套测试和整个项目的类型检查，慢到大家都用 `--no-verify`。
- 右边的命令写成了 `eslint --fix .`，多了一个点，又变成查全部。文件名是 lint-staged 自己接上去的。
- 在大仓库的子文件夹里装，husky 找不到 `.git`。照官方“项目不在根目录”的做法。
- 自动检查的机器上不需要钩子，嫌它吵，可以设 `HUSKY=0`。

### 讲清楚

1. 同事说：“反正推上去也要查，提交前这一道多余。”你怎么说？
2. 英文试一句：What would you put in a pre-commit hook, and what would you leave to CI?

答案要点（只给 AI 看）：

1. 推上去要等几分钟，红了，你已经在做别的了，还得回头。在门口三秒就知道。不过它跳得过去，所以那一道也不能少。
2. Fast checks on the files I'm committing go in the hook, such as linting and formatting. The full test suite, the type check and the build go in CI, because hooks can be skipped and CI can't.

### 下一个主题

写一份照着能跑的 README。
