---
name: IndexedDB：浏览器里的小数据库
line: 地下室没有信号，三十本书先记在哪儿？
need: 用过 localStorage，会写 async 和 await
time: 约 55 分钟
out: 一个登记旧书的页面，照片也存得住，刷新不丢
checked: 2026-12-31
---
## 讲解

中药铺里最好看的，是柜台后面那一墙小抽屉。陈皮、当归、甘草，一格一味。抓药的人背对着你，手一伸就是，从来不用从第一格翻起。

你家也记东西，记在冰箱门上的便条里：牛奶没了，周四交电费。也很好用。

可是谁也不会拿便条去开药铺。

### 便条贴不下的时候

`localStorage` 就是便条。写一句，看一眼，方便。它只能放字，一个网站大约 5 MB（MDN，2026 年 1 月的说法），改一个字，整张要重写。照片放不进去：用 `JSON.stringify` 转一下，照片变成一对空的花括号，还不报错。

要记几百条，要带照片，要能按名字找，浏览器里另外有一面墙，叫 IndexedDB。

### 一面墙，一格一格

它是一个小数据库，就住在浏览器里，只有几样东西：

- **数据库**（database）：一面墙，有名字，有第几版。
- **对象仓库**（object store）：墙上的一片抽屉。里面直接放对象，照片和文件也行，不用先变成字。
- **键**（key）：每一格的编号，不能重。
- **索引**（index）：编号以外的另一种找法，比如按药名。

打开一个网页，在 Console 里贴进去：

```js not-run
const open = indexedDB.open('herb-shop', 1);

open.onupgradeneeded = () => {
  const drawers = open.result.createObjectStore('drawers', { keyPath: 'id' });
  drawers.createIndex('byName', 'name');
};

open.onsuccess = () => {
  const tx = open.result.transaction('drawers', 'readwrite');
  const drawers = tx.objectStore('drawers');
  drawers.put({ id: 'C7', name: '陈皮', grams: 900 });
  drawers.index('byName').get('陈皮').onsuccess = (event) => {
    console.log(event.target.result.id);
  };
  tx.oncomplete = () => console.log('都记好了');
};
```

在 Chromium 里跑出来是两行：

```text
C7
都记好了
```

`put` 是放进去，有同一个编号的就换掉；换成 `add`，遇到同一个编号，它不肯。

### 喊一声，等他应

你大概发现了，上面没有一句是“拿来”，都是“拿来了叫我”。

抓药的在忙，你把方子递过去，站在一边等，后面的人照样能问路。IndexedDB 每一步都是这样，先还你一张请求（request），办好了再叫 `onsuccess`，办不成叫 `onerror`。页面不会因为它卡住。

这种写法早于 `await`，写多了很啰唆。所以大家会先包一层，变成能 `await` 的，或者用现成的小库，`idb` 和 Dexie 都有很多人用。里面还是这一套。

### 一张方子，抓齐了才算

一张方子八味药，抓到第六味，没货了。不能让你先拿六味回去喝。

`transaction` 管的就是这个：同一张方子上的，都成，才算成；有一样不成，前面的也退回去。所以看见 `onsuccess`，先别说“存好了”，那只是抓了一味。等到 `oncomplete`，才是整张方子好了。

抓药的还有个脾气，不等人。你在柜台前说“等一下，我打个电话”，他就当这张方子结了。写成代码，就是在中间 `await fetch(…)`，回来再接着放，它会说这件事已经结束了。电话先打完，再来抓药。

### 改柜子，要等没人

想多加一排抽屉，得把版本号加一，在 `onupgradeneeded` 里改。只有版本变大的时候，它才会跑。

麻烦在客人。他开着两个标签页，旧的那个还站在柜台前，新的这个要动柜子，动不了，只好干等，页面上什么也没有。你在自己电脑上很少碰见，用户天天碰见。

所以要写两句话：新的那页等着的时候，告诉他“请先关掉另一页”；旧的那页听见有人要改柜子，自己让开。

### 这面墙，在他家

它在那一台设备、那一个浏览器里，换个手机就没有。他能打开看，能改，能清空。硬盘满了，浏览器也可能自己清，不会先问你。Safari 更干脆：开着防跟踪，用了七天浏览器都没碰过你的网站，脚本存下的就删了。

无痕窗口里，关掉就没了。有的连照片都不收，所以存不进去的时候，要说出来，别默默地当成存了。

要紧的东西，在这里只是歇一歇脚。有了信号，还是得送回店里去。

## 主题 · IndexedDB：浏览器里的小数据库

### 开始前问

1. 用 `localStorage` 存过什么？为什么存数组要先 `JSON.stringify`？
2. 装了 Node.js 吗？用的是哪个浏览器？

### 起始代码

场景：旧书店收书，书堆在地下室，没有信号。店员用一个网页登记，书名、哪个架子、拍一张封面。现在只要刷新一下，刚记的就没了。

到平时放练习的地方，新建一个文件夹：

```bash
mkdir book-intake &&
cd book-intake
```

里面建四个文件。`server.mjs`，只是把另外三个文件送给浏览器：

```js
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const files = { '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'], '/db.js': ['db.js', 'text/javascript'] };

createServer(async (request, response) => {
  const found = files[new URL(request.url, 'http://localhost').pathname];
  if (!found) return response.writeHead(404).end();
  response.writeHead(200, { 'Content-Type': found[1] + '; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(await readFile(found[0]));
}).listen(5190, '127.0.0.1', () => console.log('http://localhost:5190'));
```

`index.html`：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>登记旧书</title>
    <script type="module" src="app.js"></script>
  </head>
  <body>
    <h1>登记旧书</h1>
    <form>
      <label>书名 <input name="title" required></label>
      <label>架子 <select name="shelf"><option>A</option><option>B</option></select></label>
      <label>封面 <input name="photo" type="file" accept="image/*"></label>
      <button>记下</button>
    </form>
    <button id="only-a">只看 A 架</button>
    <button id="box">收一箱</button>
    <p id="note" role="status"></p>
    <ul></ul>
  </body>
</html>
```

`app.js`，管画面，这次不用改：

```js
import { addBook, addBox, allBooks, booksOn } from './db.js';

const form = document.querySelector('form');
const note = document.querySelector('#note');

function show(books) {
  document.querySelector('ul').replaceChildren(...books.toSorted((a, b) => a.at - b.at).map((book) => {
    const line = document.createElement('li');
    line.textContent = `${book.title}（${book.shelf} 架）`;
    if (book.photo) {
      const img = new Image(60);
      img.alt = '';
      img.src = URL.createObjectURL(book.photo);
      line.append(img);
    }
    return line;
  }));
}

async function run(work, done) {
  try {
    await work();
    note.textContent = done;
  } catch (error) {
    note.textContent = '没记下：' + error.name;
  }
  show(await allBooks());
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const { title, shelf, photo } = Object.fromEntries(new FormData(form));
  run(() => addBook({ id: crypto.randomUUID(), at: Date.now(), title, shelf, photo: photo.size ? photo : null }), '记下了');
  form.reset();
});

document.querySelector('#only-a').addEventListener('click', async () => show(await booksOn('A')));

// 一箱三本，第三本的编号和第一本重了，是贴标签的人贴错的。
document.querySelector('#box').addEventListener('click', () => {
  const box = ['地图册', '养花', '下棋'].map((title, i) => ({ id: ['b-1', 'b-2', 'b-1'][i], at: Date.now() + i, title, shelf: 'B', photo: null }));
  run(() => addBox(box), '一箱都记下了');
});

note.textContent = '';
show(await allBooks());
```

`db.js`，管存和取，要改的都在这里：

```js
// 现在只记在变量里，一刷新就没了。
const books = [];

export async function addBook(book) {
  books.push(book);
}

export async function allBooks() {
  return books;
}

export async function booksOn(shelf) {
  return (await allBooks()).filter((book) => book.shelf === shelf);
}

export async function addBox(box) {
  for (const book of box) await addBook(book);
}
```

运行：`node server.mjs`，用平常的窗口打开 `http://localhost:5190`，先不要用无痕窗口。说端口被占了，就把 5190 换一个数。

### 跳过小题

1. （第 1 步）改了 `onupgradeneeded` 里的代码，版本号没动，刷新以后会跑吗？
2. （第 2 步）存一段录音，`add` 的 `onsuccess` 响了，页面马上写“已保存”，稳不稳？
3. （第 3 步）用户说“更新以后页面一直是空的”，刷新也没用，关掉浏览器重开就好了。多半是什么？
4. （第 4 步）转账要改两个账户，写成两个事务，先后各改一个，会怎样？

### 学完能做到

- 用 IndexedDB 存下带照片的记录，刷新以后还在。
- 给数据库升一版，开着两个标签页也不会卡死。
- 让几样东西要么都存下，要么都不存。
- 说得出一样东西该放 `localStorage`、IndexedDB，还是服务器。

### 不讲

没有网也能打开页面（Service Worker）、存下的怎么送回服务器（下一个主题）、`idb` 和 Dexie 的写法。

### 依据

[MDN：使用 IndexedDB](https://developer.mozilla.org/zh-CN/docs/Web/API/IndexedDB_API/Using_IndexedDB)、[MDN：IDBTransaction](https://developer.mozilla.org/zh-CN/docs/Web/API/IDBTransaction)、[MDN：存储配额和清除](https://developer.mozilla.org/zh-CN/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先记一本，刷新，看它没了；再在 `db.js` 里打开一个数据库 `book-intake`，建一片 `books` | “检查”的 Application 里看得到 `book-intake` 和空的 `books`；刷新两次，`在建柜子` 只打印过一次 |
| 2 | 把 `addBook` 和 `allBooks` 换成真的存和取，记两本，一本带照片 | 刷新以后两本都在，照片也看得见；在无痕窗口里打开，一本也没有 |
| 3 | 升到第 2 版，加一个按架子找的索引；开着旧的那页，再开一页新的 | 新的那页说“请先关掉另一个登记页”，关掉旧的，名单自己出来；再写好“自己让开”，下次升级不用人去关 |
| 4 | 按“收一箱”，看它存了几本；改成要么都存，要么都不存 | 改之前多出两本，改之后一本也不多；把贴错的编号改对，三本都在 |
| 5 | 给六样东西找地方：`localStorage`、IndexedDB，还是服务器 | 六样都有理由；说得出这个登记页还缺哪一块，才能真的给店员用 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`indexedDB.open` 要名字和第几版。第一次来，或者版本变大了，才会叫 `onupgradeneeded`，柜子只能在那里面建。
- 必讲：它每一步都不是马上给结果，而是还一张请求，办好了再叫你。先给他这两个包好的，贴在 `db.js` 最上面，看懂再往下：

  ```js
  // 把“办完了叫我”变成可以 await 的。
  function done(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // 整件事都落定了，才算成。
  function finished(tx) {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
  }
  ```

- 提示：① `indexedDB.open('book-intake', 1)`。 ② 在 `onupgradeneeded` 里写 `request.result.createObjectStore('books', { keyPath: 'id' })`，再打印一句“在建柜子”。 ③ `keyPath: 'id'` 是拿对象里的 `id` 当编号。
- 参考答案：

  ```js
  function open() {
    const request = indexedDB.open('book-intake', 1);
    request.onupgradeneeded = () => {
      console.log('在建柜子');
      request.result.createObjectStore('books', { keyPath: 'id' });
    };
    return done(request);
  }

  const db = await open();
  ```

- Firefox 和 Safari 里，这一栏叫 Storage 或“存储”。Console 要勾上“保留日志”，刷新才不会清掉。
- 过关前问：为什么第二次刷新没有打印？
- 参考答案：已经是第 1 版了，没有变大，就不叫它。

**第 2 步**
- 只说要求，他写。旧的 `books` 数组删掉。
- 必讲：写要用 `'readwrite'`，读不用写。`addBook` 要等 `finished(tx)`，不能只等 `add` 的 `onsuccess`：那只说明这一样办好了，整件事还可能退回去。
- 提示：① `db.transaction('books', 'readwrite')` 开一件事。 ② `tx.objectStore('books').add(book)`。 ③ 读全部用 `getAll()`，交给 `done`。
- 参考答案：

  ```js
  export async function addBook(book) {
    const tx = db.transaction('books', 'readwrite');
    tx.objectStore('books').add(book);
    await finished(tx);
  }

  export async function allBooks() {
    return done(db.transaction('books').objectStore('books').getAll());
  }
  ```

- `getAll` 按编号的先后给，编号是随机的，所以 `app.js` 里照 `at` 再排一次。
- 在 WebKit 的无痕窗口里试过，带照片的存不进去，页面会说“没记下：UnknownError”，不带照片的可以。这不是他写错了。
- 过关前问：照片为什么不用先变成字？
- 参考答案：IndexedDB 能直接存文件和对象。`localStorage` 只能存字。

**第 3 步**
- 先讲：现在找 A 架，是全拿出来再挑，照片也一起拿。索引是另一种找法，只拿对得上的。书少看不出差别，几百张照片就看得出。
- 先别关第 2 步那一页，它就是“旧的那页”。改好以后，另开一页。
- 必讲：改了柜子的样子，版本一定要变大。`event.oldVersion` 是他现在在第几版，一版一版补，第一次来的人从 0 开始，两样都要做。
- 提示：① `open('book-intake', 2)`。 ② 已经有的仓库，从 `request.transaction.objectStore('books')` 拿，再 `createIndex('shelf', 'shelf')`。 ③ `request.onblocked` 里写一句话给人看。
- 参考答案，`open` 换成这样：

  ```js
  function open() {
    const request = indexedDB.open('book-intake', 2);
    request.onupgradeneeded = (event) => {
      console.log('在改柜子，原来是第', event.oldVersion, '版');
      if (event.oldVersion < 1) request.result.createObjectStore('books', { keyPath: 'id' });
      if (event.oldVersion < 2) request.transaction.objectStore('books').createIndex('shelf', 'shelf');
    };
    request.onblocked = () => {
      document.querySelector('#note').textContent = '请先关掉另一个登记页';
    };
    return done(request);
  }
  ```

  `booksOn` 里那一句换成：

  ```js
  return done(db.transaction('books').objectStore('books').index('shelf').getAll(shelf));
  ```

- 看到那句话以后，关掉旧的那页，新的这页会自己好。然后请他想：能不能不让用户去关？再给他 `versionchange`，接在 `const db = await open();` 后面：

  ```js
  db.onversionchange = () => {
    db.close();
    document.querySelector('#note').textContent = '页面有新版了，请刷新';
  };
  ```

- 验的时候：刷新一次，让这一页带上新写的；把 2 改成 3，再开一页。旧的那页说“页面有新版了”，新的那页直接能用。
- 过关前问：为什么不能直接去改第 1 版那段代码，加上索引？
- 参考答案：已经是第 1 版的人，那段再也不会跑，他永远没有这个索引。只有新来的人有。

**第 4 步**
- 请他先猜，按一下会存几本。第三本的编号和第一本重了。
- 必讲：现在每本一个事务，前两本成了，第三本不成，剩下半箱。放进同一个事务，有一本不成，都退回去。
- 先在 Application 里把“地图册”和“养花”删掉，不然改好以后，第一本就会撞上。
- 提示：① 开一个事务，三次 `add` 都用它。 ② 循环里不要 `await`。 ③ 最后只等一次 `finished(tx)`。
- 参考答案，换掉 `addBox` 里那一行：

  ```js
    const tx = db.transaction('books', 'readwrite');
    for (const book of box) tx.objectStore('books').add(book);
    await finished(tx);
  ```

- 再请他试：在循环里、`add` 前面，加一句 `await fetch('/')`，会说 `InvalidStateError`，事务已经结束了。看完删掉。
- 贴错的编号在 `app.js` 里，把第二个 `'b-1'` 改成 `'b-3'`，三本就都进去了。
- 过关前问：三本都要先问服务器有没有，怎么写？
- 参考答案：先问完，三个答案都拿到了，再开事务，一口气存。

**第 5 步**
- 六样东西请他分：深色还是浅色；地下室登记的三百本，带照片；登录密码；这本书卖出去没有；写到一半的长信，带两张图；店里所有书的总数。
- 参考答案：深色还是浅色，放 `localStorage`。三百本和长信，先放 IndexedDB，有网了再送走。密码哪里都不放。卖没卖、总数，大家要看到同一个，放服务器。
- 必讲：IndexedDB 在这台设备的这个浏览器里，浏览器可能自己清掉，用户也能改。`navigator.storage.persist()` 可以请浏览器别自己清，它可以不答应。
- 提示：① 换一台手机，还要不要看到？ ② 丢了，要紧吗？ ③ 别人也在改同一样吗？
- 过关前问：这个登记页，现在能给店员用了吗？
- 参考答案：还不能。没有网的时候页面本身打不开，记下的也没有送回店里。后一样，下一个主题做。
- 收尾：回终端按 Ctrl + C，停掉 `server.mjs`。Application 里可以删掉 `book-intake` 这个数据库，要接着做下一个主题的就留着。

### 跳过小题的答案（只给 AI 看）

1. 不会。版本没变大，它不叫。
2. 不稳。那只是这一样办好了，要等整个事务 `complete`。
3. 有另一页还开着旧版，升级被挡住了，又没有告诉他。
4. 第一个成了，第二个不成，钱就少了一边。要放在同一个事务里。

### 常见错误（只给 AI 看）

- 改了 `createObjectStore`，忘了加版本号，然后说 `NotFoundError`，找不到那个仓库。
- 事务中间去 `await` 别的，回来就结束了。
- 没有接 `onabort`，空间满了、编号重了，页面照样写“记下了”。
- 练乱了：在 Application 里删掉 `book-intake`，刷新，从头来。先看清是 `localhost:5190` 底下的。
- 把它当成备份，以为存在浏览器里就丢不了。

### 讲清楚

1. 为什么有了 `localStorage`，还要 IndexedDB？
2. 英文试一句：When would you use IndexedDB instead of localStorage?

答案要点（只给 AI 看）：

1. 便条只放得下几句话。东西多、有照片、要按别的条件找、要几样一起成，就要一个小数据库。
2. When there is a lot of structured data, or files, and I need indexes and transactions. It is asynchronous, so it doesn't block the page. It is still only on one device, so the server keeps the real copy.

### 下一个主题

没信号先记，有信号再送，不送两份。
