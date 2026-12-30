---
name: MongoDB 的增查改删
line: 他只想改个价钱，结果这门课只剩下价钱了。
need: 会写 async 和 await，见过 JSON，装了 Docker
time: 约 45 分钟
out: 一个小程序，存、找、改、删各做过几次
where: signup-api
checked: 2026-12-30
---
## 讲解

爸爸让孩子去把冰箱上的便条改一下，牛奶改成两盒。

孩子很认真，把原来那张撕了，换上一张新的，上面写着：牛奶两盒。

鸡蛋、面包、给奶奶打电话，都没有了。

### 一张张便条

MongoDB 里，一条资料叫一份文档（document），样子就是 JavaScript 的对象。放在一起的一堆，叫集合（collection），像一张表，只是每一份可以长得不一样。

在 Node.js 里，装上 `mongodb` 这个包，拿到一个集合，后面的事都在它身上做：

```js not-run
const books = client.db('library').collection('books');
await books.insertOne({ title: '小王子', price: 28, tags: ['童话', '法国'], author: { name: '圣埃克苏佩里' } });
```

不用先建表。这个集合本来没有，存进第一份，它就有了。

方便归方便，也有另一面：名字打错成 `bookz`，它也不吭声，给你新开一个。所以查出来是空的，先看看名字。

### 编号是它给的

存进去的每一份，都有一个 `_id`。你不给，它自己做一个，二十四个字母和数字，叫 `ObjectId`。

它打印出来像文字，其实不是。从网址里拿到的那一串，是文字，直接去比，找不到，也不报错。要先包一下：

```js not-run
import { ObjectId } from 'mongodb';
const book = await books.findOne({ _id: new ObjectId(idFromUrl) });
```

那一串要是乱写的，包的时候会出错，所以先用 `ObjectId.isValid` 看一眼。

### 找：照着样子描一个

找东西，是写一个“差不多长这样”的对象给它：

| 写法 | 意思 |
|---|---|
| `{}` | 全部 |
| `{ title: '小王子' }` | 书名是它的 |
| `{ price: { $lt: 30 } }` | 价钱不到 30 |
| `{ 'author.name': '林海音' }` | 往里一层，中间有点，要加引号 |
| `{ tags: '童话' }` | 标签有好几个，其中有一个是它就行 |
| `{ $or: [{ … }, { … }] }` | 两样占一样 |

带 `$` 的，是它认得的词，不是你的字段。

`findOne` 给你一份，没有就是 `null`。`find` 给的不是数组，是一个游标（cursor），还没真去拿。后面接上排序、限制几份，最后一句 `toArray()` 才把东西搬回来：

```js not-run
const cheap = await books.find({ price: { $lt: 30 } }).sort({ price: 1 }).limit(10).toArray();
```

两样要留神。文字的 `'28'` 和数字的 `28`，在它眼里是两回事，比不上，也不提醒。还有，`{ author: { name: '林海音' } }` 不是“作者名叫林海音”，是“作者这一块，从头到尾正好就是这样”。多一个字段都不算。所以往里找，用带点的写法。

### 改：说清楚改哪一格

`updateOne` 要两样东西：找哪一份，怎么改。怎么改，用带 `$` 的词说：

```js not-run
await books.updateOne({ title: '小王子' }, { $set: { price: 32 } });
await books.updateOne({ title: '小王子' }, { $inc: { stock: -1 } });
```

`$set` 是这一格换成这个，别的不动。`$inc` 是加几，减就写负的。标签里添一个，用 `$push`。

要是忘了写 `$set`，直接给 `{ price: 32 }`，它现在会报错，不让改。可是有另一个方法叫 `replaceOne`，那就是整份换掉，除了 `_id`，别的都没了。这就是冰箱上那张便条。

改完，看一眼它回的话：`matchedCount` 是找到几份，`modifiedCount` 是真改了几份。找到零份，它不当是错，要你自己看。

### 最后一本，两个人都要

库存还有 1，两个人同时来借。先查一次，看到 1，再去减，两个人都看到了 1。

把条件写进“找哪一份”里：

```js not-run
const result = await books.updateOne({ title: '小王子', stock: { $gte: 1 } }, { $inc: { stock: -1 } });
```

改一份文档，是一口气做完的，中间插不进别人。后来的那位，条件已经不成立，`matchedCount` 是 0，你就告诉他，没了。

### 删，先看一眼

`deleteOne` 删一份，`deleteMany` 删所有对得上的。

`deleteMany({})`，花括号是空的，就是全部。最怕的是条件从别处来，来的时候恰好是空的。所以动手前，用同样的条件 `countDocuments` 数一下。删了，没有撤销。

Python 那边用 `pymongo`，词是一样的，方法名换成 `insert_one`、`update_one`，带 `$` 的要加引号。

### 用户给的，别整个塞进去

它没有 SQL，可是也能被钻空子。登录时，把 `req.body` 直接当条件，人家寄来的密码不是文字，是 `{ "$ne": null }`，意思成了“密码不是空的”，那谁都对得上。

所以从外面来的，先看清楚是不是文字，再放进条件里。真的密码更不该这样比，那是另一个主题的事。

## 主题 · MongoDB 的增查改删

### 开始前问

1. 你用过 SQL 吗？用过的话，今天每学一样，我们都对一下它在 SQL 里是哪一句。

### 起始代码

这一组的代码和 Node.js、Express 放在同一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面，运行 `npm install mongodb`，装过的再敲一次也没关系。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install mongodb
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

装好后看一眼 `package.json`，`type` 要是 `module`。这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

再开一个 MongoDB，用 Docker。它要先下载一个三百多 MB 的镜像，请 AI 在这之前先问你一句。版本以官网当时写的为准。

先敲 `docker ps -a --filter name=signup-mongo`，看这个名字有没有人用。已经有一个，是自己上次练的，`docker start signup-mongo` 接着用；不是，或者说不准，不去开它，也不删它，换个名字，后面的都跟着换。今天新建的，会打出一长串编号，记下来，收尾只删它：

```bash
docker run --name signup-mongo -d -p 127.0.0.1:27017:27017 mongo:8.0
```

`127.0.0.1` 不能省。这个练习用的没有设密码，有了它，就只有你自己这台电脑连得上。说端口被占了，是这台电脑上已经开着一个 MongoDB，不要连到它那里去。容器这时已经建好了，只是没开起来，先用 `docker rm -v` 加刚才的编号删掉它，再把左边的 27017 换成 27018 重来。

不管是新开的还是上次留下的，写代码之前都看一眼它接在哪个端口：

```bash
docker port signup-mongo
```

箭头右边是 `127.0.0.1:27018` 这样的，`mongo.js` 里的地址就写哪个数。上次换过端口的，这次还是那个。

新建 `mongo.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import { MongoClient } from 'mongodb';

const client = new MongoClient('mongodb://127.0.0.1:27017', { serverSelectionTimeoutMS: 3000 });

try {
  await client.connect();
  // 每跑一次就开一个新的集合，名字带着时间。不用清谁，也碰不到谁。
  const courses = client.db('signup_practice').collection('courses_' + Date.now());

  await courses.insertMany([
    { name: '英语', price: 80, left: 6, tags: ['成人', '晚上'], teacher: { name: 'Anna', city: 'Sydney' } },
    { name: '数学', price: 95, left: 0, tags: ['少儿'], teacher: { name: 'Ben', city: 'Perth' } },
    { name: '编程', price: 120, left: 3, tags: ['成人', '周末'], teacher: { name: 'Mia', city: 'Sydney' } },
  ]);

  console.log(await courses.findOne({ name: '英语' }));
} finally {
  await client.close();
}
```

等几秒，运行 `node mongo.js`，看到英语那门课，就通了。它每次都开一个新集合，放进三门，所以改坏了不怕。攒下的旧集合，跟着容器走：容器是今天新建的，最后一起收掉；是上次留下的，就都留着。

数据库这一头还没有真的跑过（2026 年 12 月 30 日），查和改的条件是用一个模仿它的小工具对过的。和你看到的对不上，以官网为准。

### 跳过小题

1. （第 2 步）标签是一个数组，想找有“成人”这个标签的，条件怎么写？
2. （第 3 步）`updateOne` 里写 `{ $set: { price: 90 } }` 和用 `replaceOne` 给 `{ price: 90 }`，差在哪？
3. （第 4 步）名额不够就不许减，该把“够不够”写在哪儿？

### 学完能做到

- 存一份、好几份，认得 `_id`。
- 按大小、按里面一层、按标签找，能排序，能只拿几份。
- 用 `$set`、`$inc`、`$push` 改，看 `matchedCount` 知道改到没有。

### 不讲

聚合管道、索引、副本和事务、Mongoose、线上的密码和权限。

### 依据

[MongoDB Node.js：插入](https://www.mongodb.com/docs/drivers/node/current/crud/insert/)、[MongoDB Node.js：查找](https://www.mongodb.com/docs/drivers/node/current/crud/query/retrieve/)、[MongoDB Node.js：修改](https://www.mongodb.com/docs/drivers/node/current/crud/update/modify/)、[MongoDB：用 Docker 装](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-community-with-docker/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `mongo.js`，看英语那一份多了什么；用 `insertOne` 再存一门画画，故意不写 `left`，打印新的编号 | 指得出 `_id` 是谁给的；画画没有 `left`，也存进去了 |
| 2 | 找五次：还有名额的；老师在 Sydney 的；有“成人”标签的；最便宜的两门，只要名字和价钱；用编号找画画 | 依次是英语和编程、英语和编程、英语和编程、最便宜的先出来；用文字的编号找不到，用 `ObjectId` 找得到 |
| 3 | 把英语的价钱改成 90；给编程添一个“新课”标签；再试一次忘了写 `$set` 的，看它说什么；最后对画画用 `replaceOne` 给 `{ price: 50 }` | 英语别的都还在；忘了 `$set` 的报错；画画只剩 `_id` 和 `price` |
| 4 | 写 `take(name, people)`：名额够才减，一次做完；同时叫五次，每次给编程要 1 位 | 编程有 3 位，三次成，两次不成，最后是 0，不是负的 |
| 5 | 数一数已经满了的，再删掉它们；数一数，还剩几门 | 删之前先看到了是哪几门；删的数目和数的一样；最后关掉这个容器 |

### 每步怎么带（只给 AI 看）

下载镜像、开容器前，先说清楚名字和大小，等他说好。电脑上已经有 MongoDB 的，还是另开这个容器，用另一个端口，不要碰他原来的。

**第 1 步**
- 提示：`const made = await courses.insertOne({ name: '画画', price: 45, tags: ['少儿'] })`，编号在 `made.insertedId`。
- 连不上时，是等 3 秒以后的 `MongoServerSelectionError`，里面有 `ECONNREFUSED`：容器没开，或者还没准备好，`docker ps` 看一眼。
- 过关前问：画画没有 `left`，以后哪段代码会出事？
- 参考答案：所有拿 `left` 来算的。数据库没拦，就要代码自己防，或者加校验。

**第 2 步**
- 条件依次：`{ left: { $gt: 0 } }`、`{ 'teacher.city': 'Sydney' }`、`{ tags: '成人' }`。便宜的：`find({}, { projection: { _id: 0, name: 1, price: 1 } }).sort({ price: 1 }).limit(2)`，是画画和英语。
- 试一下 `{ teacher: { city: 'Sydney' } }`，一门也没有，因为要整块一样。再试 `{ price: '80' }`，也没有。
- 忘了 `toArray()`，打印出来的是一个很长的 `FindCursor`。
- 过关前问：画画没有 `left`，第一次为什么没出来？
- 参考答案：没有这一格，比不了大小，就不算。

**第 3 步**
- 提示：`$push: { tags: '新课' }`。
- 忘了 `$set` 的报错是 `Update document requires atomic operators`，由驱动在寄出去之前就拦下。
- 必讲：`matchedCount` 是 0 也不报错，要自己看。
- 过关前问：把英语改成 90，它本来就是 90，`matchedCount` 和 `modifiedCount` 各是几？
- 参考答案：1 和 0。找到了，但没什么可改的。

**第 4 步**
- 提示：① `updateOne({ name, left: { $gte: people } }, { $inc: { left: -people } })`。 ② 交回 `matchedCount === 1`。 ③ 同时五次：`await Promise.all(Array.from({ length: 5 }, () => take('编程', 1)))`。
- 必讲：先查再改，中间有空当；写在一句里，就没有。和 SQL 的 `UPDATE … WHERE left >= …` 是一回事。
- 过关前问：还要同时存一条报名，两份文档，怎么保证一起成？
- 参考答案：要用事务，而且 MongoDB 要跑成副本集；或者把报名放进课那一份里，一份文档本来就是一口气改完的。

**第 5 步**
- 条件 `{ left: 0 }`，这时是数学和编程。先 `find` 看名字，再 `countDocuments`，再 `deleteMany`，看 `deletedCount`。
- 收尾：容器是今天新建的，`docker rm -f -v` 加记下的编号，里面的练习数据一起没了，拿不回来，先问一声。复用上次的，或者还想留着，只 `docker stop`。
- 过关前问：条件是从网页传来的，有一天传来的是空，会怎样？
- 参考答案：`deleteMany({})` 会全删。先检查，再动手。

### 跳过小题的答案（只给 AI 看）

1. `{ tags: '成人' }`，里面有一个是它就算。
2. 前一个只改价钱，后一个把整份换掉，只剩 `_id` 和价钱。
3. 写在“找哪一份”的条件里，和减放在同一句。

### 常见错误（只给 AI 看）

- 每来一个请求就 `new MongoClient`。它自己带着连接池，整个程序一个就够。
- 开容器时写 `-p 27017:27017`，没有密码，同一个网里的人都可能连得上。
- 用 `find` 忘了 `await … toArray()`。
- 把 `req.body` 整个当条件或整个存进去。

### 讲清楚

1. 同事说：“我明明改了，没报错，怎么还是旧的？”你先请他看什么？
2. 英文试一句：How do you update one field without replacing the whole document?

答案要点（只给 AI 看）：

1. 看 `matchedCount`。是 0，多半是条件没对上：编号是文字、数字写成了文字，或者集合名字打错了。
2. Use updateOne with the $set operator. It only changes the fields you name. replaceOne swaps the whole document, so anything you leave out is gone.

### 下一个主题

Redis 和缓存：存什么，什么时候过期。
