---
name: 字符串和模板字符串
line: 把课名和名额，拼成一句人看得懂的话。
need: 会用变量
time: 约 25 分钟
out: 一句拼得对的提示，和一个认得出空名字的检查
checked: 2026-12-24
---
## 主题 · 字符串和模板字符串

### 开始前问

1. 以前拼一句话，用过加号吗？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`words.mjs`：

```js
const name = '陶艺';
const left = 3;
console.log(name + '还剩' + left + '个名额');
```

运行：`node words.mjs`

### 跳过小题

1. （第 1 步）反引号里的 `${}` 是做什么的？
2. （第 2 步）`' 小林 '.trim()` 得到什么？原来的那段变了吗？
3. （第 3 步）怎么知道一段文字里有没有“陶艺”？

### 学完能做到

- 用模板字符串拼一句话。
- 整理用户输入的文字，认出空的。

### 不讲

正则表达式、多语言排序。

### 依据

[MDN：模板字符串](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Template_literals)、[MDN：String](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/String)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把这句话改写成模板字符串 | 打印“陶艺还剩 3 个名额”，换掉 `left`，句子跟着变 |
| 2 | 用户输入的名字是 `'  小林 '`，去掉两边的空格，再看它有几个字 | 打印出 2，原来的变量没有变 |
| 3 | 自己写：课名 `'周六陶艺'` 里有没有“陶艺”；两个邮箱 `'Lin@a.com'` 和 `'lin@A.com'` 是不是同一个 | 分别打印出 `true` 和 `true` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：模板字符串（template literal）用反引号包起来，想放值的地方写 `${}`。
- 提示：① 反引号在键盘左上角，不是单引号。 ② `${name}` 放在要出现课名的地方。 ③ 原样打出 `${left}`，说明用错了引号。
- 过关前问：`${}` 里能不能写 `left - 1`？
- 参考答案：能，里面可以放任何算得出值的写法。

**第 2 步**
- 先讲：文字的方法会给你一份新的，不会改原来那份。
- 必讲：`trim()` 给回新的文字，要接住它，不接就白做了。
- 提示：① `const input = '  小林 ';` ② `const clean = input.trim();` ③ 长度是 `clean.length`，后面没有括号。
- 过关前问：用户只敲了三个空格，`trim()` 以后长度是多少？这算填了名字吗？
- 参考答案：是 0，不算。所以先 `trim()`，再看是不是空的。

**第 3 步**
- 先讲：这一步说清要求，请对方先去官方页面找方法名。
- 必讲：比较之前，先把两边整理成一样的格式。
- 提示：① 找“包含”用 `includes`。 ② 大小写统一用 `toLowerCase()`。 ③ 两边都要转，再用 `===` 比。
- 过关前问：中文名字需要转大小写吗？
- 参考答案：不需要，中文没有大小写，转了也不变。

### 跳过小题的答案（只给 AI 看）

1. 把一个值放进句子里。
2. 得到 `'小林'`，原来的没变。
3. `includes('陶艺')`，得到真或假。

### 常见错误（只给 AI 看）

- 写了 `clean.length()`，会看到 `is not a function`。
- 忘了接住结果：只写 `input.trim();`，`input` 还是老样子。

### 讲清楚

1. 英文试一句：How do you check that a name is not empty?

答案要点（只给 AI 看）：

1. I trim it first, then check that its length is greater than zero.
