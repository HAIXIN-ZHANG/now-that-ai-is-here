---
name: 优雅地关掉服务器
line: 更新代码时停了一下，小林的名额扣了，名单上却没有他。
need: 用 Express 写过路由，会开两个终端
time: 约 30 分钟
out: 一个先把手里的事做完、再关门的服务器
where: signup-api
checked: 2026-12-27
---
## 讲解

傍晚六点，摩天轮要收工了。

管闸的人把入口的链子挂上，后面的人摆摆手，说明天再来。轮子没有停，它还得转一圈，把顶上那几个座舱里的人一个个放下来。

拉电闸也能收工，一秒钟的事。就是顶上还有人。

### 顶上总有人

服务器不是一直开着的。每次更新代码，旧的要停掉，新的再开起来，一天好几回。

停的那一刻，多半有人正坐在上面。钱扣了，订单还没写下去；文件传了一半。你直接拉闸，他就悬在那儿了。他那边只看到一句连接断了，不知道自己到底算不算办成。

### 挂链子，放人，熄灯

收工有先后。拿最普通的代码演一遍，存成 `wheel.mjs`：

```js
import { setTimeout as turn } from 'node:timers/promises';

const riders = new Set();
let closing = false;

async function ride(name, time) {
  if (closing) return console.log(name, '明天再来');
  const seat = (async () => {
    console.log(name, '上去了');
    await turn(time);
    console.log(name, '下来了');
  })();
  riders.add(seat);
  await seat;
  riders.delete(seat);
}

async function close() {
  closing = true;
  console.log('挂上链子，顶上还有', riders.size, '个');
  await Promise.all(riders);
  console.log('熄灯');
}

ride('小林', 60);
ride('阿May', 120);
await turn(20);
const done = close();
ride('小周', 60);
await done;
```

打印出来：

```text
小林 上去了
阿May 上去了
挂上链子，顶上还有 2 个
小周 明天再来
小林 下来了
阿May 下来了
熄灯
```

三步，次序换不得。先不放新的人进来，再等上面的人下来，最后熄灯。

要是先等人下来，再挂链子，下来一个又上去一个，今天就不用收工了。

Node.js 的服务器自己就会挂链子，不用你去数座舱。用的是哪一句，它管不管已经坐上去的人，练习里试。

### 收工的话，是谁来说

程序怎么知道该停了？有人给它递话，这种话叫信号。常碰到的三个：

| 信号 | 谁在说 | 听得见吗 |
|---|---|---|
| `SIGINT` | 你在终端按了 Ctrl + C | 听得见，可以先收拾 |
| `SIGTERM` | 管机器的程序，更新、重启的时候 | 听得见，可以先收拾 |
| `SIGKILL` | 等得不耐烦的人 | 听不见，直接拉闸 |

前两个是有人走过来跟你说：“该收了。”你要是没安排人听，Node.js 就当场停下，跟拉闸差不多。安排了人听，它就不管了，全交给你，你得自己记得熄灯。

第三个不跟你商量。这一个，谁也没法安排人去听。

### 有人就是不下来

总会碰上一个，坐在顶上拍照，怎么喊都不下来。代码里，就是一个永远等不到回话的请求。

你可以等，可是管机器的那边也有一只表。它说了“该收了”，就开始数，数到头你还没走，它就去拉闸。Docker 平常数到十。

所以自己心里也要有个数，到了点，记下是谁没下来，然后走。这个数该比那边的长，还是短？长一点会怎样，短一点又会怎样？

### 收得不好看的时候

| 看到的 | 多半是 |
|---|---|
| 每次更新，总有几个人说出错了 | 没有人在听 `SIGTERM`，每次都是拉闸。 |
| 自己电脑上收得好好的，网上不行 | 按 Ctrl + C 和网上更新，递的不是同一句话。两句都要听。 |
| 收了半天不熄灯 | 有人没下来，或者还有别的东西开着，数据库的连接、定时的活。 |
| 收拾得再好，还是断过一次 | 会的，机器也会突然停电。所以要紧的事，得经得起再做一遍。 |

## 主题 · 优雅地关掉服务器

### 开始前问

1. 餐馆要打烊了，还有一桌正在吃。直接关灯锁门，和你会做的，差在哪？

### 起始代码

Node.js 和 Express 这一组共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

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

用 VS Code 打开这个文件夹，新建 `shutdown.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import express from 'express';
import { setTimeout as sleep } from 'node:timers/promises';

const app = express();

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.post('/signups', async (req, res) => {
  console.log('1 名额扣掉了');
  await sleep(5000);
  console.log('2 名字写进名单了');
  res.status(201).json({ message: '报上了' });
});

// 假装有个请求卡住了，永远不回答
app.get('/stuck', () => {
  console.log('有人卡住了');
});

const port = process.env.PORT ?? 3000;
const server = app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('开了：http://localhost:' + port + '/health');
});
```

运行 `node shutdown.js`，这次不加 `--watch`，要看清楚是谁停的。报名要 5 秒才做完，在另一个终端敲：`curl -i -X POST http://localhost:3000/signups`。

Windows 请在 VS Code 的终端里做，看看 Ctrl + C 以后，它有没有机会说话。

### 跳过小题

1. （第 1 步）按 Ctrl + C，做到一半的请求会怎样？
2. （第 2 步）`server.close()` 会不会打断正在做的请求？
3. （第 3 步）有个请求永远做不完，服务器还关得掉吗？

### 学完能做到

- 收到要停的信号后，先不接新的，把手里的做完再走。
- 给等待定一个上限。

### 不讲

更新时怎么不停机、数据库的事务、排队的后台任务。

### 依据

[Node.js 24：信号](https://nodejs.org/docs/latest-v24.x/api/process.html#signal-events)、[Node.js 24：server.close](https://nodejs.org/docs/latest-v24.x/api/http.html#serverclosecallback)、[Express：优雅地关](https://expressjs.com/en/advanced/healthcheck-graceful-shutdown.html)、[Docker：停一个容器](https://docs.docker.com/reference/cli/docker/container/stop/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 报一次名，等它做完；再报一次，看到“1 名额扣掉了”就马上在服务器那边按 Ctrl + C | 第一次两句都有；第二次只有第 1 句，`curl` 说 `Empty reply from server`；说得出名单上少了谁 |
| 2 | 听着 `SIGINT` 和 `SIGTERM`，收到就关门：不接新的，手里的做完再走；同样再试一次 | 按了以后，还看得到“2 名字写进名单了”，`curl` 收到 201，服务器才自己停；中间去问 `/health`，连不上 |
| 3 | 先在另一个终端问 `/stuck`，再按 Ctrl + C，看它停不停；加一个上限，最多等 8 秒 | 加之前一直不停，要用别的办法关；加之后，大约 8 秒停下，并说了为什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：5 秒是假装的，真的写数据库、寄信也要时间，只是短一点。
- 必讲：Ctrl + C 是给程序送一个信号，叫 `SIGINT`。没有人听，Node.js 就当场停下，做到一半的也不管。更新代码、重启机器时，送来的通常是 `SIGTERM`，结果一样。
- 提示：① 第 1 句和第 2 句之间，发生了什么？ ② `curl` 那边有没有收到状态码？ ③ 名额和名单，现在对得上吗？
- 过关前问：小林看到出错，会做什么？
- 参考答案：多半再报一次，名额就又扣一个。

**第 2 步**
- 先讲：`app.listen` 会返回一个 `server`，关门要靠它。
- 没用过的，先给他看写法：`process.on('SIGINT', () => { console.log('听到了'); });`。
- 必讲：自己听了信号，Node.js 就不再替你停，要自己收尾。`server.close(做完以后叫谁)`：从现在起不接新的，已经进来的让它做完。都做完了，没有别的事，程序自己就结束。
- 提示：① 两个信号做的是同一件事，写成一个函数，两边都用。 ② 函数里先说一句“收到了”，再关。 ③ 按了没反应？手里那个还没做完，等一等。
- 过关前问：为什么不在收到信号时直接 `process.exit()`？
- 参考答案：那是当场就走，和第 1 步一样，做到一半的又断了。

**第 3 步**
- 先讲：先试没有上限时会怎样。真停不下来，就在问 `/stuck` 的那个终端按 Ctrl + C，那边一走，服务器也就能关了。
- 必讲：管机器的程序也不会一直等。比如 Docker 停一个容器，送出 `SIGTERM`，默认等 10 秒，再不走就强行停掉。自己的上限要比它短，这里定 8 秒：报名要的 5 秒来得及，也赶在被强行停掉之前。
- 提示：① 用 `setTimeout`，到时间就说一声，再 `process.exit(1)`。 ② 早就做完了的话，不该被这个计时器拖着，给它加 `.unref()`。 ③ 连按两次 Ctrl + C，会不会叫两遍？用一个变量记着“已经在关了”。
- 过关前问：为什么是 `exit(1)`，不是 `exit(0)`？
- 参考答案：0 是正常做完。这次丢下了没做完的事，要让启动它的程序看得出来。

### 跳过小题的答案（只给 AI 看）

1. 当场断掉，后面的不会做。
2. 不会，只是不再接新的。
3. 不加上限就关不掉。

### 常见错误（只给 AI 看）

- 用 `npm run` 启动，信号先到 npm 那里，看到的可能不一样。先用 `node` 直接运行来试。
- Windows 不支持别的程序送来 `SIGTERM`，会直接停掉；终端里的 Ctrl + C 可以。没看到“收到了”，把画面写进进度卡，不算他做错。
- 以为这样就万无一失。停电、内存用完，还是会断在半路。名额和名单要一起成、一起不成，得靠数据库的事务。

### 讲清楚

1. 每次更新网站，都有一两个人说报名失败。你会先查什么？
2. 英文试一句：What does a graceful shutdown do?

答案要点（只给 AI 看）：

1. 更新时旧的服务器是怎么停的：有没有听 `SIGTERM`，手里的有没有做完，等的时间够不够。
2. When the server is told to stop, it takes no new requests, finishes the ones in progress, then exits, with a time limit in case something hangs.

### 下一个主题

这一组做完了。你手上有了一个敢天天开着的小服务器。名单还放在内存里，一重启就没了，再往后要学的，是把它存进数据库。先歇一歇，或者照这一组的样子，给自己的小项目写一个。
