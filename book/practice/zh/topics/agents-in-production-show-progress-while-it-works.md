---
name: 边做边告诉用户：做到哪一步了
line: 转圈转了二十秒，谁知道它是在忙，还是死了。
need: 做过“流式输出”，会一点网页脚本
time: 约 55 分钟
out: 一个看得见进度、断了能接上的页面
checked: 2026-12-25
---
## 主题 · 边做边告诉用户：做到哪一步了

### 开始前问

1. 等一个程序二十秒，怎样你会愿意等下去？
2. 做过把文字一点一点送到页面上吗？

### 起始代码

请对方新建一个文件夹 `agent-progress`，用 VS Code 打开，建好两个文件。

`server.mjs`：

```js
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';

// 假的 Agent：每做完一步，就交出一件事。
async function* runAgent() {
  const events = [
    { type: 'step', name: 'search' },
    { type: 'step', name: 'getSeats' },
    { type: 'text', text: '周六满了，' },
    { type: 'text', text: '周日下午还有 2 个位子。' },
    { type: 'done' },
  ];
  for (const event of events) {
    await wait(1000);
    yield event;
  }
}

createServer(async (request, response) => {
  if (request.url === '/') {
    response.setHeader('content-type', 'text/html; charset=utf-8');
    return response.end(readFileSync('index.html'));
  }
  if (request.url !== '/run') return response.writeHead(404).end();
  let all = '';
  for await (const event of runAgent()) all += event.text ?? '';
  response.setHeader('content-type', 'text/plain; charset=utf-8');
  response.end(all);
}).listen(3000, () => console.log('打开 http://localhost:3000'));
```

`index.html`：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>换一天</title>
<button id="ask">周六还能换吗</button>
<p id="status" role="status"></p>
<p id="answer"></p>
<script type="module">
  const status = document.querySelector('#status');
  const answer = document.querySelector('#answer');
  document.querySelector('#ask').addEventListener('click', async () => {
    status.textContent = '……';
    answer.textContent = await (await fetch('/run')).text();
    status.textContent = '';
  });
</script>
</html>
```

运行：`node server.mjs`，改了后端要停掉再运行。

### 跳过小题

1. （第 2 步）除了回答的字，还要送什么？
2. （第 3 步）能不能把 `getSeats` 直接显示给用户？
3. （第 4 步）断线以后重连，怎么知道从哪里接着送？

### 学完能做到

- 用 SSE 送出不同种类的事件，页面分开处理。
- 断线后接得上，不重复，也不漏。

### 不讲

WebSocket、手机推送、进度百分比怎么估。

### 依据

[MDN：使用服务器发送事件](https://developer.mozilla.org/zh-CN/docs/Web/API/Server-sent_events/Using_server-sent_events)、[MDN：EventSource](https://developer.mozilla.org/zh-CN/docs/Web/API/EventSource)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点一次，数一数空等了几秒，写下心里在想什么 | 大约 5 秒，写了一句真实的感受 |
| 2 | 后端改成 SSE，来一件事送一件 | `curl -N http://localhost:3000/run` 每秒多出一段，看得到五件事 |
| 3 | 页面用 `EventSource` 接，把每种事件变成人话 | 依次看到“在翻规定”“在查位子”，然后是回答；做完按钮能再点 |
| 4 | 每件事带编号；断线重连时，只送后面没送过的 | 中途断一次，最后的回答和没断时一模一样 |
| 5 | 写下哪些事不该显示，和卡住太久时说什么 | 至少三样不显示；有一句超过 15 秒时的话 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：做的事一样多，看得见在动，人就肯等。
- 必讲：Agent 要走好几步，常常比单次回答慢得多，所以更要说。
- 提示：① 数秒。 ② 看终端里有没有动静。 ③ 第几秒开始想关掉？
- 过关前问：前两秒，它其实已经做完什么了？
- 参考答案：第 1 秒翻完了规定，第 2 秒查完了位子，只是没告诉人。

**第 2 步**
- 先讲：SSE 是一条一直开着的回应，后端往里一行一行写。浏览器自带接收它的工具。
- 必讲：格式很简单：`data: ` 后面放一行 JSON，再空一行，算一件事。开头的类型是 `text/event-stream`。
- 提示：① `response.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' })`。 ② `` response.write(`data: ${JSON.stringify(event)}\n\n`) ``。 ③ 循环完了再 `response.end()`。
- 过关前问：少写了一个换行，会怎样？
- 参考答案：浏览器以为这件事还没说完，一直不处理。

**第 3 步**
- 先讲：后端说的是程序的话，页面要翻成人的话。
- 必讲：收到 `done` 一定要 `source.close()`。不关的话，浏览器会以为断线了，自动再连一次，整件事又跑一遍。
- 提示：① `const source = new EventSource('/run')`，`source.onmessage = message => { const event = JSON.parse(message.data); … }`。 ② 用一张对照表：`{ search: '在翻规定', getSeats: '在查位子' }`。 ③ `text` 用 `+=` 接到回答后面。
- 过关前问：表里没有的步骤，该显示什么？
- 参考答案：显示“还在处理”，不把内部的名字漏出去。

**第 4 步**
- 先讲：手机进电梯就会断。`EventSource` 会自己重连，还会告诉你它收到哪里了。
- 必讲：要做到这一点，跑的事和送的事要分开：Agent 只跑一次，每件事先记下来；谁来连，就把没收到的送给他。
- 提示：① 事件前面多写一行 `id: 编号`。 ② 重连时，编号在 `request.headers['last-event-id']` 里。 ③ 做一个数组 `log`，第一次有人连才开始跑，跑一件放一件；每个连接从自己的编号往后送，没有新的就等一小会儿再看。
- 先不管断线，做到页面和原来一样，五件事都是从 `log` 里送出去的，再加编号和断开。
- 试断线：后端送完第 3 件时，故意对第一个连接 `response.destroy()` 一次。
- 这一步只有一次运行，所以一个 `log` 就够。真的要每次提问各有一份，按运行编号存，还要核对是谁的。
- 过关前问：不分开的话，重连会出什么事？
- 参考答案：又从头跑一遍，多花钱；要是里面改了报名，就改了两次。

**第 5 步**
- 先讲：说得刚刚好：让人放心，不让人看不懂，也不漏别人的事。
- 必讲：不显示的有：工具的参数和原始结果、内部的报错、别人的信息、还没定下来的承诺。
- 提示：① 查位子的结果里，会不会有别人的名字？ ② 15 秒没有新消息，说什么？ ③ 能不能让人停下来？
- 过关前问：显示“模型正在思考：用户好像很生气……”，好不好？
- 参考答案：不好。那是内部的草稿，不准，也可能伤人。

### 跳过小题的答案（只给 AI 看）

1. 正在做哪一步、做完了、出错了。
2. 不能，要翻成人话。
3. 每件事有编号，浏览器重连时会带上最后收到的那个。

### 常见错误（只给 AI 看）

- 收到 `done` 没有关，页面上的字一遍一遍地重复。
- JSON 里直接带了换行。用 `JSON.stringify` 就不会。
- 本地好好的，放上去变成一整段：中间的代理把它攒住了，要查那一层的设置。

### 讲清楚

1. 流式输出和进度事件，差在哪里？
2. 英文试一句：How do you keep users informed during a long agent run?

答案要点（只给 AI 看）：

1. 一个送回答的字，一个送“正在做什么”。Agent 常常两样都要。
2. I send events for each step, turn them into plain words on the page, and let the browser reconnect without starting the run again.

### 下一个主题

停下来等人点头，再接着做。
