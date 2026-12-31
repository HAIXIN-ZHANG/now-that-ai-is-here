---
name: 没信号先记，有信号再送，不送两份
line: “没送到，请再按一次。”再按一次，店里有了两本。
need: 做过“IndexedDB：浏览器里的小数据库”，看得懂 fetch
time: 约 60 分钟
out: 一个断了网也能登记的页面，网回来自己送，店里只记一份
checked: 2026-12-31
---
## 讲解

海边有座灯塔，看灯的人一个星期见一次船。

缺什么，他写张条子交给船带走：煤油两桶。下个星期船来了，没有煤油，也没有回话。他想，条子大概掉海里了，就又写了一张：煤油两桶。

再下个星期，船来了，搬下来四桶。

### 没有回话，不等于没收到

条子送到了，掉在海里的是回条。

从灯塔这头看，两种情形一模一样，都是没有动静。网页也一样：`fetch` 失败了，可能是话没有送到，也可能送到了、办好了，只是回话断在半路。浏览器分不出来。所以“没送到，请再按一次”这句话，前半句它其实不知道，后半句会出事。

可是不再送，又怕真的没到。

### 先写在自己的本子上

他买了个本子。缺什么，先写在本子上，再抄一张交给船。船来不来，条子到不到，本子上那一行都在。收到回条，才在后面打个钩。

页面上的本子就是 IndexedDB。按下“记下”，先存，存好了就告诉人家“记下了”，再去送。这个办法叫发件箱（outbox），邮箱里就有一个。

有一件事要说老实话。存好了，是“记下了，还没送”；店里答应了，才是“送到了”。把前一种也写成“成功”，他就放心走了，本子还留在一台没有信号的手机里。

### 每一行，有个号

店里那头也要改。本子上每一行有个号，抄条子的时候一起抄上：第 17 号，煤油两桶。

店里收到，先翻一翻，17 号送过没有？送过了，再写一张回条，不再搬货。

```js
const shop = new Map();
const receive = (note) => {
  if (!shop.has(note.no)) shop.set(note.no, note.what);
  return note.no;
};

const note = { no: 17, what: '煤油两桶' };
receive(note);
receive(note);
console.log(shop.size, shop.get(17));

receive({ no: 18, what: '煤油两桶' });
console.log(shop.size);
```

打印出来：

```text
1 煤油两桶
2
```

同一张条子来两回，记一份。18 号写的也是煤油两桶，那是真的又要两桶。所以认的是号，不是写了什么。

号要在写下那一行的时候起，不能等到送的时候。每送一次起一个新号，等于没有号。

它挡得住重复，靠的是店里一直记得。店里要是把旧账扔了，17 号再来，又是新的。

### 船什么时候来

`navigator.onLine` 说 `false`，是真的断了。说 `true`，只是说网线插着，不等于到得了店里。所以别先问它，直接去送，送不到就留着。

再挑几个时候去试：打开页面的时候，刚记下一条的时候，浏览器说“网回来了”的时候，还有一个按钮，让人自己按。

页面关着，就没人去送。浏览器有一种后台同步，关了也能送，可是 Safari 和 Firefox 都没有，不能只靠它。

### 有一行，店里看不懂

有一回他写了“那个东西一个”。店里回条说，看不懂。

看不懂的，再送一百次还是看不懂。要是他死心眼，非要这一行办完再办下一行，后面的煤油、面粉、信，全都不用想了。

所以要分开。没有回话的，或者店里自己乱了套的，留着，下次再来。店里看过了，说不行的，放到一边，把原因写给人看，后面的照送。

那年冬天，本子写到了 212 号。第四桶煤油，他用到了开春。

## 主题 · 没信号先记，有信号再送，不送两份

### 开始前问

1. 按了提交，转了半天圈，说失败了。你会再按一次吗？
2. 装了 Node.js 吗？用的是哪个浏览器？

### 起始代码

场景：旧书店的登记页，店员在地下室用。店长说，有的书在账上有两本，架子上只有一本；还有的书登记过，账上没有。

到平时放练习的地方，新建一个文件夹，不要放进上一个主题的 `book-intake`：

```bash
mkdir book-outbox &&
cd book-outbox
```

里面建五个文件。`server.mjs` 是店里那头。开的时候后面加一个 `lose`，新书它照样记下，回话却会丢在半路：

```js
import { createServer } from 'node:http';
import { existsSync, readFileSync, readFile, writeFileSync } from 'node:fs';

// 用 `node server.mjs lose` 开，新书记下以后，回话会丢在半路。
const lose = process.argv[2] === 'lose';
const books = existsSync('shop.json') ? JSON.parse(readFileSync('shop.json', 'utf8')) : [];
const types = { html: 'text/html', js: 'text/javascript' };
const pages = { '/': 'index.html', '/app.js': 'app.js', '/db.js': 'db.js', '/send.js': 'send.js' };

function take(book) {
  if (book.title.length > 20) return [400, { error: '书名最多 20 个字' }];
  books.push(book);
  writeFileSync('shop.json', JSON.stringify(books, null, 2));
  return [201, { id: book.id }];
}

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const reply = (status, type, body) => {
    response.writeHead(status, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'close' });
    response.end(body);
  };
  if (request.method === 'POST' && pathname === '/books') {
    let text = '';
    for await (const part of request) text += part;
    const [status, body] = take(JSON.parse(text));
    if (lose && status === 201) return request.socket.destroy();
    return reply(status, 'application/json', JSON.stringify(body));
  }
  if (pathname === '/shop') return reply(200, 'text/plain', `店里有 ${books.length} 本\n` + books.map((book) => book.title).join('\n'));
  const file = pages[pathname];
  if (!file) return reply(404, 'text/plain', '没有这一页');
  readFile(file, (error, content) => error ? reply(500, 'text/plain', error.message) : reply(200, types[file.split('.')[1]], content));
}).listen(5191, '127.0.0.1', () => console.log('http://localhost:5191'));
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
      <button>记下</button>
    </form>
    <button id="send">现在就送</button>
    <p id="note" role="status"></p>
    <ul></ul>
    <p><a href="/shop" target="_blank">店里那本账</a></p>
  </body>
</html>
```

`db.js`，上一个主题那一套，已经写好，不用改：

```js
function done(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

const request = indexedDB.open('book-outbox', 1);
request.onupgradeneeded = () => request.result.createObjectStore('records', { keyPath: 'id' });
const db = await done(request);

// 有这个编号就换掉，没有就添上。
export function save(record) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', 'readwrite');
    tx.objectStore('records').put(record);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}

// 先记的在前。
export async function all() {
  const records = await done(db.transaction('records').objectStore('records').getAll());
  return records.sort((a, b) => a.at - b.at);
}
```

`send.js`，把一条送去店里：

```js
export function post(record) {
  return fetch('/books', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record),
    signal: AbortSignal.timeout(10_000),
  });
}
```

`app.js`：

```js
import { all, save } from './db.js';
import { post } from './send.js';

const form = document.querySelector('form');
const note = document.querySelector('#note');
const words = { waiting: '还没送', sent: '送到了', refused: '店里不收' };

async function show() {
  document.querySelector('ul').replaceChildren(...(await all()).map((record) => {
    const line = document.createElement('li');
    line.textContent = `${record.title}：${words[record.state]}${record.why ? '，' + record.why : ''}`;
    return line;
  }));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const record = { id: crypto.randomUUID(), at: Date.now(), title: form.elements.title.value.trim(), state: 'waiting' };
  try {
    const response = await post(record);
    note.textContent = response.ok ? '送到了' : '没送到，请再按一次';
    if (response.ok) form.reset();
  } catch {
    note.textContent = '没送到，请再按一次';
  }
});

await show();
```

运行 `node server.mjs`，用平常的窗口打开 `http://localhost:5191`。按 Ctrl + C 停掉它，就当是没有信号。店里的账在 `/shop`，也存在 `shop.json` 里。

### 跳过小题

1. （第 1 步）付款时转圈，最后说超时。钱扣了没有？
2. （第 2 步）离线写了一篇日记，按了保存，页面该说“已同步”还是“已保存在这台手机上”？
3. （第 3 步）送之前，用 `crypto.randomUUID()` 现起一个号，服务器按号认。还会有两份吗？
4. （第 4 步）酒店的 Wi-Fi 连上了，还没在网页上登录，`navigator.onLine` 多半是什么？
5. （第 5 步）服务器回了 503，这一条该放到一边，还是留着再送？

### 学完能做到

- 断了网也能记，网回来以后自己送过去。
- 回话丢了再送一次，服务器上还是一份。
- 分得清哪些失败该再试，哪些该告诉人，也不让一条挡住后面的。

### 不讲

没有网也能打开页面（Service Worker）、两个人改同一条怎么合、改过和删掉的怎么送。

### 依据

[MDN：Navigator.onLine](https://developer.mozilla.org/zh-CN/docs/Web/API/Navigator/onLine)、[MDN：Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API)、[MDN：后台同步](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API)、[MDN：使用 IndexedDB](https://developer.mozilla.org/zh-CN/docs/Web/API/IndexedDB_API/Using_IndexedDB)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把店长说的两件事都弄出来：先停掉服务器记一本；再用 `node server.mjs lose` 开，照页面说的“再按一次” | 一本登记过，账上没有；另一本账上有两份；说得出为什么页面两次说的话一样 |
| 2 | 按下就先存进 `db.js`，再去送；停着服务器记三本，开了再按“现在就送” | 三本先写着“还没送”，按完变成“送到了”，账上正好三本；刷新以后还在 |
| 3 | 用 `lose` 开，记一本，再按一次“现在就送”，看账上有几份；改 `server.mjs`，再来一遍 | 改之前两份，改之后一份，页面也从“还没送”变成“送到了” |
| 4 | 不用人按：打开页面时送，网回来时送；同一时间只让一页在送 | 在“检查”里断网记一本，再连上，不碰页面，它自己变成“送到了” |
| 5 | 记一本书名超过 20 个字的，再记一本正常的；让店里不收的那条说出原因，不挡后面 | 改之前两本都“还没送”；改之后，一本写着“店里不收”和原因，另一本“送到了” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先请他照用户那样按，别先看代码。停掉服务器时，页面开着不要刷新，刷新就打不开了。
- 必讲：没有回话，有三种可能：没送到；送到了，回话丢了；还在路上。浏览器分不出是哪一种。
- 提示：① 账在 `/shop`，要在服务器开着时看。 ② `lose` 开着时，按两次，再看账。 ③ 这两本在 `shop.json` 里的 `id` 一样吗？
- 参考答案：不一样。每按一次，就起了一个新号，店里当成两本不同的书。
- 过关前问：把提示改成“可能没送到”，够不够？
- 参考答案：话是老实了，人还是不知道该不该按。要让再送一次也没关系。

**第 2 步**
- 只说要求，他写：`send.js` 里加一个 `sendAll`，把 `waiting` 的一条条送，成了改成 `sent`；`app.js` 按下只管存，存好了说“记下了”。
- 必讲：先存好，再送。次序倒过来，送到一半页面关了，本子上就没有这一行。
- 提示：① `(await all()).filter(…)` 挑出 `waiting` 的。 ② 送的时候没有回话，就 `return`，后面的也先不送，网多半断了。 ③ 改状态用 `save({ ...record, state: 'sent' })`，编号一样，会换掉原来那条。
- 参考答案，`send.js`，`post` 不动，前后加上：

  ```js
  import { all, save } from './db.js';
  ```

  ```js
  export async function sendAll() {
    for (const record of (await all()).filter((one) => one.state === 'waiting')) {
      let response;
      try {
        response = await post(record);
      } catch {
        return;
      }
      if (!response.ok) return;
      await save({ ...record, state: 'sent' });
    }
  }
  ```

- `app.js` 里，`import { post }` 换成 `import { sendAll }`，加一个 `go`：

  ```js
  async function go() {
    await show();
    await sendAll();
    await show();
  }
  ```

  提交那段，起好 `record` 以后，从 `try` 到最后一个花括号换成：

  ```js
    await save(record);
    form.reset();
    note.textContent = '记下了';
    await go();
  ```

  最后一行 `await show();` 前面加上：

  ```js
  document.querySelector('#send').addEventListener('click', go);
  ```

- 过关前问：存好了，还没送，店员把浏览器数据清了，会怎样？
- 参考答案：没了。店里不知道有过这一条。所以“还没送”要写出来，让人知道还不能走。

**第 3 步**
- 先请他猜：编号已经在按下的时候起好了，再送一次，店里会有几份？再去看。
- 必讲：编号在页面这头起，认不认在店里那头。两头都要做，只有一头没用。重复的也要回“好”，不能回“出错”，不然页面会一直送下去。
- 提示：① 改 `take`，在 `books.push` 前面看有没有同一个 `id`。 ② 有，就回 200 和那个编号，不再添。 ③ 先停掉服务器，删掉 `shop.json`，再用 `lose` 开，从头来一遍。
- 参考答案：

  ```js
  if (books.some((one) => one.id === book.id)) return [200, { id: book.id }];
  ```

- 必讲：这里只有一个程序，一件一件来，先看再添没事。真的服务器会有几份程序一起跑，两张一样的同时到，两边都看到“没有”。要靠数据库的唯一约束来挡。
- 过关前问：书名一样、编号不一样的，要不要也当成重复？
- 参考答案：不要。店里真的可能有两本一样的书。
- 付钱的做法是同一个道理，在“付一次钱，只收一次”那个主题里。

**第 4 步**
- 先讲：`online` 是浏览器说“网回来了”，只是提个醒，不保证到得了店里。
- 提示：① `window.addEventListener('online', go)`。 ② 最后那句 `await show()` 换成 `await go()`，打开时就送一次。 ③ 断网在“检查”的 Network 里，把 No throttling 换成 Offline。这一栏别的浏览器不一定有，用 Chrome 试。关电脑的 Wi-Fi 不管用，服务器就在这台电脑上。
- 一起按的问题，写法直接给他，`sendAll` 改名叫 `sendWaiting`，外面包一层：

  ```js
  // 同一时间，只有一页在送。
  export function sendAll() {
    return navigator.locks.request('book-outbox', sendWaiting);
  }
  ```

- 必讲：这把锁管的是同一个浏览器里的几个标签页，只是省得白跑。不重复，靠的还是编号。
- 过关前问：网一直好好的，是店里的服务器停了，又开了。`online` 会响吗，那一条什么时候送？
- 参考答案：不会响，网没有断过。要等下一次记、重新打开、或者有人按。真的项目会再加一个定时，隔一会儿试一次，越隔越久。

**第 5 步**
- 请他先看，不急着改：长的那本送不过去，后面那本为什么也没送？
- 必讲：没有回话，或者 500 以上，是店里或路上的事，留着再来。400 是店里看过了，说内容不行，再送也一样。放到一边，告诉人为什么。
- 提示：① 三种情形：`response.ok`、`response.status === 400`、别的。 ② 原因在 `(await response.json()).error`。 ③ `app.js` 里已经会显示 `why`。
- 参考答案，换掉 `try` 后面那两句：

  ```js
      if (response.ok) {
        await save({ ...record, state: 'sent' });
      } else if (response.status === 400) {
        await save({ ...record, state: 'refused', why: (await response.json()).error });
      } else {
        return;
      }
  ```

- 过关前问：回了 401，登录过期了，放到一边还是留着？
- 参考答案：留着，内容没有错。请他重新登录，再接着送。
- 收尾：停掉 `server.mjs`。在 Application 里删掉 `localhost:5191` 底下的 `book-outbox`，里面是练习写的书名。

### 跳过小题的答案（只给 AI 看）

1. 不知道。可能扣了，只是回话没到。先去查那一笔，别再付一次。
2. “已保存在这台手机上”。还没有送出去，换一台就看不到。
3. 会。每送一次都是新号，服务器认不出是同一条。号要在写下的时候起，跟着这一条走。
4. 多半是 `true`。它只知道连上了，不知道出不出得去。
5. 留着再送。503 是服务器现在忙不过来，不是内容有错。

### 常见错误（只给 AI 看）

- 编号写在 `post` 里，每送一次换一个。
- 送成了就从本子上删掉，页面上也没了，店员以为没记上。留着，写“送到了”，过几天再清。
- 重复的回了 409，页面当成失败，一直重来。
- 送过、没有回话的那条，又去改书名。号没变，店里可能已经记了旧的，新的就被当成重复，丢掉了。要改，先等它有个结果。
- 说“保证只送一次”。送可能好几次，店里只记一份，还得店里一直记得那个号。

### 讲清楚

1. 用户说：“我按了一次，怎么有两份？”你会先查哪两样？
2. 英文试一句：How do you let people work offline without creating duplicates?

答案要点（只给 AI 看）：

1. 两份的编号一不一样。不一样，是页面每送一次起了新号；一样，是服务器没有认。
2. I save the record locally with an ID first, then send it when there is a connection. If the reply gets lost, I send the same ID again, and the server stores each ID only once. Requests may repeat, but records don't.

### 下一个主题

浏览器这一组到这里。想看同一个办法怎么用在钱上，去做“付一次钱，只收一次”。
