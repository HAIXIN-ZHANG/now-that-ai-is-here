---
name: 资源和地址怎么起名
line: 有人把一个网址发到群里，群里的软件替大家先看了一眼，一条报名就没了。
need: 用 Express 写过几条路由，会从地址里取编号
time: 约 35 分钟
out: 一套看名字就猜得到的地址
where: signup-api
checked: 2026-12-30
---
## 讲解

去别人家做客，想找一把剪刀。你会先开厨房的抽屉，再看看书桌，多半就找到了。

也有的人家，剪刀在鞋柜第二层的饼干盒里。主人觉得很顺手，毕竟是他自己放的。

接口的地址也一样。写的人每天看，不觉得怪；来用的人站在门口，只能猜。

### 四个人，四种猜法

一家小影院的后端，前后有四个人写过，留下了这些地址：

```text
/getMovies
/movie?id=7
/screening_list_by_movie?movie=7
/cancelTicket?no=31
```

每一条单看都说得通。可是要拿一场放映的详情，该写 `/getScreening` 还是 `/screening?id=`？编号叫 `id` 还是 `no`？猜不出，只好每次去翻文档，或者去问人。

起名字的人各有各的想法，这不要紧，要紧的是定一个规矩，让下一条地址不用想。

### 地址说“什么”，方法说“怎么”

现在最常见的规矩是：地址里只放东西的名字，这样东西叫资源（resource）。看、加、改、删，交给 HTTP 方法去说。

| 想做的事 | 请求 |
|---|---|
| 看所有电影 | `GET /movies` |
| 看 7 号电影 | `GET /movies/7` |
| 看 7 号电影的场次 | `GET /movies/7/screenings` |
| 买一张票 | `POST /tickets` |
| 退掉 31 号票 | `DELETE /tickets/31` |

看过前两行，后面的你自己也写得出来。同一个 `/tickets/31`，`GET` 是看，`DELETE` 是退，地址不用变。

名字怎么写，标准里没有规定，各家公司的指南也不全一样。下面这几条用得很多：

- **用复数**：`/movies` 是那一整架，`/movies/7` 是架上的一部。
- **小写，两个词用短横线**：`/gift-cards`，不写 `/giftCards`，也不写 `/gift_cards`。
- **用编号，不用名字**：片名会改，也会重，编号不会。
- **筛选放在问号后面**：`/movies?lang=zh`。它还是那架电影，只是挑了挑。

已经在用另一套的项目，跟着它走就好。一致，比哪一套更漂亮要紧。

### 套两层就够了

`/movies/7/screenings` 读起来很顺，于是有人一路写下去：

```text
/cinemas/2/movies/7/screenings/88/tickets/31
```

要看一张票，得先知道它在哪家影院、哪部电影、哪一场。可是 31 号票只有一张，`/tickets/31` 就找得到。

套一层，是为了说“谁的”。东西自己有编号，就让它自己住一个门牌。

### 看一眼，不该把东西看没了

回到那条 `/cancelTicket?no=31`。它在浏览器里敲一下就能用，很方便，方便得有点吓人。

`GET` 是说好了只看不动的。所以别的软件碰到 `GET`，会很放心地自己去看：搜索引擎顺着链接一路点过去，聊天软件替你取一张预览图，浏览器提前把下一页拿好。它们都没有恶意，也都不知道，这个网址看一眼就退一张票。

标准把这种只看不动的方法叫作安全的（safe）。这里的安全不是说防坏人，是说：随便点，不会出事。

所以要改要删的，用 `POST`、`PATCH`、`DELETE`，别用 `GET`。

### 有的事不像东西

“放映”是东西，“退票”是动作。退票要是还得填原因、算手续费，光一个 `DELETE` 就装不下了。

一个办法是把动作也看成东西：退一次票，留下一张退票单，那就 `POST /tickets/31/refund`。以后想查为什么退的，`GET` 同一个地址就行。

也有团队干脆写 `POST /tickets/31/cancel`，看得懂，不改数据的规矩也没破。这种地方可以商量，不必争到散场。

### 大小写和最后那道斜线

地址到了服务器，怎么算“同一个”，框架有自己的脾气。同样只写了一条 `/movies`，我各试了一次：

| 来的地址 | Express 5 | FastAPI |
|---|---|---|
| `/movies` | 找得到 | 找得到 |
| `/movies/` | 找得到 | 307，请你去 `/movies` |
| `/Movies` | 找得到 | 404 |

Express 比较随和，这是它默认的样子，可以关掉。随和的坏处是，前端写错了大小写也一直没人发现，哪天后端换了框架，一起坏给你看。所以两边都照着文档写，别指望它将就。

### 名字改了，老客人还在

地址起得不好，能不能改？能，只是要想到还有人记着旧的。网页可以今天一起换掉，手机里的 App 不行，有人半年不更新一次。

常见的做法是新旧一起留一阵，旧的那条指个路，请来的人去新地址，等没有人来了再拆。

`GET` 的旧地址，用 301 指路就行。别的方法要小心，有的程序跟着 301 走，会把 `POST` 换成 `GET`；想让它原样走过去，用 308。

## 主题 · 资源和地址怎么起名

### 开始前问

1. 看到 `GET /deleteSignup?id=1` 这样一条地址，你觉得哪里不对劲？说不上来也没关系。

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

用 VS Code 打开这个文件夹，新建 `names.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import express from 'express';

const courses = [
  { id: 1, name: '英语', left: 3 },
  { id: 2, name: '数学', left: 0 },
  { id: 3, name: '编程', left: 1 },
];
let signups = [
  { id: 1, courseId: 1, name: '小林' },
  { id: 2, courseId: 1, name: '阿雅' },
  { id: 3, courseId: 3, name: '小何' },
];

const app = express();
app.use(express.json());

app.get('/getCourses', (req, res) => {
  res.json(courses);
});

app.get('/course', (req, res) => {
  res.json(courses.find((item) => item.id === Number(req.query.id)));
});

app.get('/signup_list_of_course', (req, res) => {
  res.json(signups.filter((item) => item.courseId === Number(req.query.course)));
});

app.get('/deleteSignup', (req, res) => {
  signups = signups.filter((item) => item.id !== Number(req.query.id));
  res.json({ ok: true, count: signups.length });
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://127.0.0.1:' + port + '/getCourses');
});
```

运行 `node --watch names.js`，改完存盘，它会自己重新运行，名单也回到开头。看的用浏览器，或者再开一个终端敲 `curl -i 地址`；地址里有 `?` 的，用单引号包起来。

看到“开了”那一句再往下做。说 `EADDRINUSE`，是这个端口上已经有别的程序，不要去关它，也不要往下试，不然问到的是人家。换个端口开：`PORT=3005 node --watch names.js`。下面的地址，都照“开了”后面那一句来，别只记得 3000。

### 跳过小题

1. （第 1 步）为什么不能让 `GET` 删东西？
2. （第 2 步）`/courses/2` 和 `/course?id=2`，为什么多数人选前一种？
3. （第 3 步）`/courses/1/signups/3`，要不要写得这么长？

### 学完能做到

- 把一件要做的事写成“方法加名词”，看到前两条就猜得出后面的。
- 说得出为什么看东西的地址不能改东西。
- 分得清什么放路径里，什么放问号后面，什么时候套一层。

### 不讲

返回什么内容和状态码（下一个主题）、分页、接口的版本号、GraphQL。

### 依据

[HTTP 标准：安全的方法](https://www.rfc-editor.org/rfc/rfc9110.html#name-safe-methods)、[Microsoft：Web API 设计](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)、[Google：资源的名字](https://google.aip.dev/122)、[Express 5：路由](https://expressjs.com/en/guide/routing.html)、[MDN：301 Moved Permanently](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/301)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 四条地址各打开一次；再把 `/deleteSignup?id=1` 在浏览器里开一次，回头看英语的名单；写一张表：现在的地址、想做的事、毛病 | 英语的名单从两个人变成一个人；表有四行，每行说得出一处毛病 |
| 2 | 看课程的两条改成 `/courses` 和 `/courses/:id`；没有这门课时直说 | `/courses` 是三门课，`/courses/2` 是数学，`/courses/9` 是 404，不再是一片空白 |
| 3 | 一门课的名单改成 `/courses/:id/signups`；取消报名改成 `DELETE /signups/:id` | `/courses/1/signups` 是两个人，`/courses/2/signups` 是 `[]`，`/courses/9/signups` 是 404；`curl -X DELETE` 之后少一个人；浏览器里打开 `/signups/2`，谁也没少 |
| 4 | 旧的 `/getCourses` 先不拆，让它指到新地址；另外三条旧的拿掉；再给三件新的事起名字，只写不做 | `curl -i` 看到 301 和 `Location: /courses`，浏览器会自己走过去；三个名字和前面的是一套 |

第 4 步要起名字的三件事：改 3 号报名的姓名；只看还有位子的课；给一门课排一个候补。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 只让他看和填表，先不改。
- 必讲：聊天软件做预览、搜索引擎、浏览器提前加载，都会自己发 `GET`。标准说好 `GET` 只看不动，它们才敢这么做。
- 提示：① 四条里，哪几条地址里有动词？ ② 说“哪门课”，两条用的名字一样吗？ ③ 哪一条，看一眼就变了？
- 四处毛病：`/getCourses` 多了一个 `get`，方法已经说过了；`/course` 用单数，和别的对不上，没有的编号还回 200 和一片空白；`/signup_list_of_course` 用下划线，编号叫 `course`，不叫 `id`；`/deleteSignup` 用 `GET` 删东西。说到意思就算对。
- 过关前问：把第四条改成 `POST /deleteSignup?id=1`，危险还在吗？名字好了吗？
- 参考答案：不会再被看没了，但还是每件事一个新名字，下一条照样要猜。

**第 2 步**
- 先讲：复数的 `/courses` 是一整架，`/courses/2` 是架上那一本。
- 提示：① 编号从 `req.params.id` 来，是文字，比之前先 `Number()`。 ② 找不到先回 404，然后 `return`。
- 过关前问：只看还有位子的课，写成 `/courses/open` 还是 `/courses?open=true`？
- 参考答案：后一种。它还是课程，只是挑了挑；写成 `/courses/open`，和 `/courses/:id` 长得一样，两条要争谁在前面。

**第 3 步**
- 提示：① 先看课在不在，再挑名单。没有人报，和没有这门课，是两回事。 ② 删除用 `app.delete`。找到了，删掉，`res.status(204).end()`；找不到，404。 ③ 会删东西，敲之前看一眼端口和“开了”那句是不是同一个：`curl -i -X DELETE http://127.0.0.1:3000/signups/1`。
- 浏览器里打开 `/signups/2` 会看到 `Cannot GET /signups/2`，那是对的：地址栏只会发 `GET`，这里没有写给它看的。
- 必讲：名单套在课程下面，说的是“谁的名单”。报名自己有编号，取消时不用先说是哪门课。
- 过关前问：`/courses/1/signups/3/name` 这样写下去，毛病在哪儿？
- 参考答案：3 号报名只有一条，前面的课程编号是多余的；万一填错了，写成 `/courses/2/signups/3`，还得决定听谁的。

**第 4 步**
- 提示：① `res.redirect(301, '/courses')`。 ② 浏览器会记住 301，改来改去看不见变化时，用 `curl -i` 看，或者开一个无痕窗口。
- 起名字的参考答案：`PATCH /signups/3`；`GET /courses?open=true`；`POST /courses/2/waitlist`，或者 `/courses/2/waitlist-entries`。单词可以不同，要是名词，方法要对，和前面是一套。
- 必讲：这些是常见的规矩，不是法律。进了一个已经有另一套的项目，跟它走。
- 过关前问：手机 App 里还在用 `POST` 的旧地址，也用 301 指过去，会怎样？
- 参考答案：有的程序跟着走的时候会把 `POST` 换成 `GET`，内容也不带了。要用 308，或者让旧地址照常干活，干到没有人来。

### 跳过小题的答案（只给 AI 看）

1. `GET` 说好了只看不动。预览、爬虫、提前加载都会自己去发，看一眼就删了。
2. 编号是在说哪一个东西，放在路径里，一架和一本是一套；问号后面留给筛选。
3. 不用。报名自己有编号，`/signups/3` 就找得到。

### 常见错误（只给 AI 看）

- 见到动作就造一个动词地址，`/updateName`、`/changePhone`，一个字段一条。改用 `PATCH /signups/3`。
- 把数据库的表名原样搬到地址上。地址是给用的人看的，表以后会改。
- 名字里带上 `.json`、`/api/v1/getAll`。要不要 `/api` 前缀，看项目，不影响这里的规矩。
- 把个人信息放进地址，`/signups?phone=…`。地址会留在日志和浏览记录里。

### 讲清楚

1. 同事说：“用 `GET` 删也能跑，何必多事？”你怎么回？
2. 英文试一句：How do you name your API endpoints?

答案要点（只给 AI 看）：

1. 能跑，可是 `GET` 会被别的软件自己去点，预览一下、爬一遍，数据就没了。删除用 `DELETE`，谁也不会顺手点到它。
2. I use plural nouns for resources and let the HTTP method say what to do. For example, GET /courses lists them, and DELETE /signups/3 cancels one signup.

### 下一个主题

创建、修改和删除各返回什么：地址有了，接下来说说它该回什么话。
