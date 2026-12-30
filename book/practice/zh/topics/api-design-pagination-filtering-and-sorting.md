---
name: 分页、筛选和排序
line: 翻到第二页，头一个人在第一页见过了。
need: 用 Express 写过 GET，会从问号后面取条件
time: 约 45 分钟
out: 一条给得快、翻不乱的名单接口
where: signup-api
checked: 2026-12-30
---
## 讲解

在手机上翻一个很热闹的群。你往上翻，翻到昨天晚上，停下来看一张菜谱。正看着，群里又冒出六条新消息，屏幕一跳，菜谱不见了。

你没有动，是整条河往下流了一段。

列表接口也是一条河。

### 一次全给，早晚要出事

刚开始只有十几条，`GET /recipes` 全部寄出去，又快又省心。

一年以后有四万条。手机收下好几兆，画半天，用户只看了最上面的八条。服务器要从数据库里全部搬出来，搬的时候别人都在等。

没有人改过这行代码。它只是慢慢地，从对的变成了错的。

所以名单类的接口，一开始就只给一段。

### 要几条，从哪儿开始

最简单的一种，是告诉它跳过几条、拿几条：

```text
GET /recipes?limit=8&offset=16
```

跳过 16 条，拿 8 条，正好是第三页。下面这段不用装任何东西就能跑：

```js
const recipes = Array.from({ length: 21 }, (_, i) => ({ id: 21 - i, name: '第 ' + (21 - i) + ' 道菜' }));

function page(limit, offset) {
  const items = recipes.slice(offset, offset + limit);
  return { ids: items.map((item) => item.id), total: recipes.length };
}

console.log(page(8, 0));
console.log(page(8, 16));
```

打印出来：

```text
{
  ids: [
    21, 20, 19, 18,
    17, 16, 15, 14
  ],
  total: 21
}
{ ids: [ 5, 4, 3, 2, 1 ], total: 21 }
```

一共 21 道，新的在前。第三页只剩 5 道，不够 8 道就给 5 道，这不算错。

`total` 是给页面算“共几页”的。正文外面包一层，`{ items, total }`，以后想加别的，也有地方放。

### 对方写什么都有可能

`limit` 是从地址里来的，谁都能改。三种要防：

- **没写**：给一个默认的数，比如 20。
- **写了一万**：定一个上限，最多给 100。没有上限，等于没有分页。
- **写了 `abc` 或者 `-3`**：回 400，说清楚要什么。

第三种最容易漏。JavaScript 不会替你报错，它会算出一个奇怪的结果，然后很有礼貌地寄出去：

```js
const list = ['粥', '面', '饼', '汤'];
console.log(list.slice(0, Number('abc')));
console.log(list.slice(0, -3));
```

打印出来：

```text
[]
[ '粥' ]
```

一个空空如也，一个只剩粥。用户看见空的，会以为真的没有。

### 筛选和排序，只认名单上的

`/recipes?cuisine=川菜` 是筛选，先挑，再分页，`total` 数的是挑完以后的。顺序反了，就成了在这一页的 8 道里找川菜，运气好才找得到。

排序多一个麻烦：对方写的是一个字段的名字。`?sort=createdAt`，直接拿去拼进 SQL，就等于让外面的人替你写一段数据库命令。

所以自己列一张单子，能按什么排，写在代码里。单子上没有的，回 400。常见的写法是前面加一个减号表示倒过来，`-createdAt` 就是新的在前。

还有一处小地方。同一天有五道菜，只按日期排，这五道谁先谁后，没有人说过，数据库可以今天这样，明天那样。翻页时就可能有一道出现两次，另一道一次也没出现。

最后总要加一个不会重的，比如编号：先按日期，日期一样再按编号。

### 河往下流的时候

回到那个群。你看完第一页，正要翻第二页，这时来了一道新菜，插在最前面。

大家都往后挪了一位。原来第 8 个，现在是第 9 个，跳过 8 条以后，头一个就是它。你又看见它一次。

要是有人删掉了一道，就反过来：有一道被挪到前面去了，你永远没看见，也不会知道。

这是 `offset` 天生的毛病：它记的是“第几个”，可是位子会动。

### 记住看到了哪一个

换一种记法，不说跳过几条，说“我看到 14 号了，给我它后面的”：

```js
const recipes = Array.from({ length: 21 }, (_, i) => ({ id: 21 - i }));

function after(cursor, limit) {
  const items = recipes.filter((item) => item.id < cursor).slice(0, limit);
  return items.map((item) => item.id).join(' ');
}

console.log(after(14, 8));
recipes.unshift({ id: 22 });
console.log(after(14, 8));
```

打印出来：

```text
13 12 11 10 9 8 7 6
13 12 11 10 9 8 7 6
```

前面多了一道新菜，后面一点没动。14 号就像夹在书里的书签，谁在前面加几页，书签还夹在那儿。这叫游标（cursor）。

它还有一个好处。跳过四万条，数据库得先数过四万条；从 14 号往后拿，有索引的话直接就到了。

它也有做不到的事：没法跳到第 37 页，因为它只知道“下一个”。

| 页面长什么样 | 用哪种 |
|---|---|
| 后台的表格，要跳页，要看共几条 | `limit` 加 `offset` |
| 手机上一直往下滑 | 游标 |
| 数据很多，又一直在变 | 游标 |

真的产品常把游标编成一串看不懂的字，只说“下次把它带回来”。这样里面放什么，以后还能换。

### FastAPI 里省一半

检查数字这件事，FastAPI 替你做：

```python
from typing import Annotated, Literal

from fastapi import FastAPI, Query

app = FastAPI()


@app.get("/recipes")
def recipes(
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
    sort: Literal["createdAt", "-createdAt"] = "-createdAt",
):
    return {"limit": limit, "offset": offset, "sort": sort}
```

`limit=abc`、`limit=500`、单子上没有的 `sort`，都自动回 422。注意，写 `limit=500` 在这里是被退回，不是改成 100。两种做法都有人用，写进说明里就好。

## 主题 · 分页、筛选和排序

### 开始前问

1. 你见过往下滑着滑着，同一条内容又出现一次的 App 吗？

### 起始代码

这一组和 Node.js、Express 共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install express`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`express` 后面要是 5 开头的，`type` 是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

用 VS Code 打开这个文件夹，新建 `paging.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import express from 'express';

// 45 条报名，编号越大越新。每 5 个人是同一天报的。
const signups = Array.from({ length: 45 }, (_, index) => ({
  id: index + 1,
  courseId: (index % 3) + 1,
  name: '同学' + (index + 1),
  day: '2027-01-' + String(Math.floor(index / 5) + 1).padStart(2, '0'),
}));

const app = express();
app.use(express.json());

app.get('/signups', (req, res) => {
  res.json(signups);
});

app.post('/signups', (req, res) => {
  const signup = { id: signups.length + 1, courseId: 1, name: req.body.name, day: '2027-01-09' };
  signups.push(signup);
  res.status(201).json(signup);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://127.0.0.1:' + port + '/signups');
});
```

先运行 `node --watch paging.js`，看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，也不要往下试，不然问到的是人家。换个端口开：`PORT=3005 node --watch paging.js`。下面的地址，都照“开了”后面那一句来，别只记得 3000。

改完存盘，它会自己重新运行，名单回到 45 条。用浏览器看就行；加一条报名，在另一个终端敲：

`curl -H 'Content-Type: application/json' -d '{"name":"刚来的"}' http://127.0.0.1:3000/signups`

### 跳过小题

1. （第 1 步）`limit` 为什么要有上限？
2. （第 2 步）对方说按什么排，为什么不能照单全收？
3. （第 3 步）用 `offset` 翻页时，前面插进来一条，第二页会怎样？

### 学完能做到

- 写一条会分页的接口：有默认、有上限，写错了直说。
- 只让人按单子上的字段筛选和排序，顺序是定死的。
- 说得出 `offset` 和游标各适合什么页面。

### 不讲

数据库里怎么写（SQL 那一组讲过 `LIMIT` 和索引）、按两个字段的游标、全文搜索、前端怎么做无限滚动。

### 依据

[Postgres：LIMIT 和 OFFSET](https://www.postgresql.org/docs/current/queries-limit.html)、[Google：分页](https://google.aip.dev/158)、[Microsoft：Web API 的筛选和分页](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)、[Express 5：request](https://expressjs.com/en/5x/api/request/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先看 `/signups` 一次给了多少；改成新的在前，加 `limit` 和 `offset`：默认 10 条，最多 50 条，写错回 400；正文改成 `{ items, total }` | `/signups` 是 45 到 36 号，`total` 是 45；`?limit=10&offset=40` 是 5 到 1 号；`?limit=abc`、`?limit=0`、`?limit=-3` 都是 400 |
| 2 | 加 `courseId` 筛选；加 `sort`，只认 `day` 和 `-day`，同一天的按编号 | `?courseId=2` 的 `total` 是 15；`?sort=day&limit=6` 是 1 到 6 号；`?sort=name` 是 400，话里说了能按什么排 |
| 3 | 打开第一页，记下最后一个编号；用 `curl` 加一条报名；再打开 `?offset=10` | 第二页的头一个是 36 号，第一页见过了；说得出为什么 |
| 4 | 加 `before`：只给编号比它小的；正文里多一个 `next`，放这一页最后一个编号，没有下一页就是 `null`。存盘让名单复原，重做第 3 步，这次用 `next` 翻 | 第一页的 `next` 是 36；加了一条以后，`?before=36` 是 35 到 26 号；`?before=6` 是 5 到 1 号，`next` 是 `null` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 提示：① 地址里来的都是文字，先看它是不是只有数字：`/^\d+$/.test(…)`，再 `Number()`。 ② 上限用 `Math.min(limit, 50)`。 ③ 排序会改动原来的数组，用 `toSorted`，或者先 `filter` 再排。 ④ `total` 数的是切之前的。
- 必讲：默认和上限是两件事。没写给 10 条，写了一万也只给 50 条。超过上限的，改成 50 或者回 400 都行，说明里写清楚。
- `offset` 写错也回 400。`offset=100` 是对的写法，只是后面没有了，给一个空的 `items`。
- 过关前问：`limit=abc` 不检查，会给出什么？
- 参考答案：`Number('abc')` 是 `NaN`，`slice` 当它是 0，给一个空名单。页面会说“还没有人报名”，没有任何报错。

**第 2 步**
- 提示：① 先筛，再排，最后切。 ② 能排的写成一个对象：`{ day: (a, b) => …, '-day': … }`。查有没有用 `Object.hasOwn(sorts, sort)`，不要直接 `sorts[sort]`，`constructor` 这种名字也会找到东西。 ③ 日期一样时，`||` 后面接着比编号。
- 必讲：真的项目里，这个字段名会进 SQL，字段名没法用参数传，只能靠单子。
- 过关前问：只按 `day` 排，不管编号，有什么风险？
- 参考答案：同一天有 5 个人，谁先谁后没有说定。在数据库里，两次查可能不一样，翻页会重复或者漏掉。

**第 3 步**
- 按这个顺序，不要存盘：看第一页，`curl` 加一条，看 `?offset=10`。中间存了盘，服务器重开，新的那条就没了。
- 必讲：46 号插在最前，大家都往后挪一位，原来第 10 个变成第 11 个。
- 过关前问：不是加，是删掉了 40 号，再看 `?offset=10`，会怎样？
- 参考答案：35 号挪到了第一页的末尾，第二页从 34 号开始，35 号谁也没看见。漏掉比重复更糟，因为看不出来。

**第 4 步**
- 提示：① `before` 没写就当它是 `Infinity`，都给。 ② 有没有下一页：拿完这些以后还有没有剩的。 ③ `total` 数的是筛选以后的全部，不管 `before`。
- 必讲：这里能只用编号，是因为日期越新编号越大，两种顺序是一样的。按别的排，游标里要带上排的那个值和编号，今天不做。
- `sort=day` 和 `before` 一起用，会不对。写一句 400，或者只在 `-day` 时认 `before`，都行。
- 过关前问：老师的后台要一个“跳到第 4 页”的按钮，用哪种？
- 参考答案：`offset`。游标只知道下一个。后台的名单不大，偶尔重复一条，可以接受。

### 跳过小题的答案（只给 AI 看）

1. 不设上限，谁写一个很大的数，就又成了一次全给，服务器和对方都受罪。
2. 不在单子上的字段可能不该给人看，拼进 SQL 还会被注入。只认自己列的几个。
3. 大家往后挪一位，第一页最后一条在第二页又出现一次。

### 常见错误（只给 AI 看）

- 前端拿到全部，再在浏览器里分页。看着一样，慢的那一半没有解决。
- 先切再筛，一页里只剩两三条，有时一条也没有。
- 没有更多时回 404。名单是空的，不是地址不存在，回 200 和空的 `items`。
- 为了一个很少看的“共几条”，每次都数一遍几百万行。数得慢时可以不给。

### 讲清楚

1. 产品说：“手机上滑着滑着，有人出现两次。”你怎么解释，怎么改？
2. 英文试一句：What's wrong with offset pagination?

答案要点（只给 AI 看）：

1. 你滑的时候又有新报名，大家往后挪了，上一页最后一个就又来一次。我改成记住你看到了哪一条，从它后面接着给，前面加多少都不影响。
2. If rows are added or removed while someone is paging, items can repeat or be skipped. It also gets slow for deep pages, because the database still has to go through the rows it skips.

### 下一个主题

错误信息怎么写，前端才用得上：前端拿到一句“参数错误”，能做的只有把它再说一遍。
