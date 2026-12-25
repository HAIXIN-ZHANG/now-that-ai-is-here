---
name: 用 Network 面板看请求
line: “接口坏了。”哪个接口？怎么坏的？
need: 知道方法、状态码和请求头
time: 约 30 分钟
out: 一段同事一看就能查的问题说明
checked: 2026-12-25
---
## 主题 · 用 Network 面板看请求

### 开始前问

1. 页面上的数据没出来，你会怎么告诉后端的同事？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件，原样复制。只告诉他：四个按钮里，有三个有问题。

`server.mjs`：

```js
import { createServer } from 'node:http';

const page = `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>课程报名</title>
<h1>课程报名</h1>
<button data-url="/api/courses">看课程</button>
<button data-url="/api/teacher">看老师</button>
<button data-url="/api/signup" data-method="POST">报名</button>
<button data-url="/api/notice">看通知</button>
<p id="out">点一个按钮</p>
<script>
  for (const button of document.querySelectorAll('button')) {
    button.addEventListener('click', async () => {
      const out = document.querySelector('#out');
      out.textContent = '等一下……';
      const response = await fetch(button.dataset.url, {
        method: button.dataset.method ?? 'GET',
        body: button.dataset.method ? JSON.stringify({ nmae: '小林' }) : undefined,
      });
      out.textContent = response.ok ? await response.text() : '没成功';
    });
  }
</script>`;

const server = createServer(async (request, response) => {
  const send = (status, type, text) => {
    response.statusCode = status;
    response.setHeader('Content-Type', type + '; charset=utf-8');
    response.end(text);
  };
  if (request.url === '/') return send(200, 'text/html', page);
  if (request.url === '/api/courses') return send(200, 'application/json', '["陶艺","水彩"]');
  if (request.url === '/api/notice') {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    return send(200, 'text/plain', '周日停课一次');
  }
  if (request.url === '/api/signup') {
    let text = '';
    for await (const part of request) text += part;
    const { name } = JSON.parse(text);
    if (!name) return send(400, 'application/json', '{"error":"少了 name"}');
    return send(200, 'text/plain', name + '报上了');
  }
  send(404, 'text/plain', '没有这个地址');
});

server.listen(3000, () => console.log('开了：http://localhost:3000'));
```

运行：`node server.mjs`，用 Chrome 或 Edge 打开 `http://localhost:3000`。

### 跳过小题

1. （第 1 步）打开面板之前已经发出的请求，看得到吗？
2. （第 2 步）想知道自己发了什么、对方回了什么，各看哪一栏？
3. （第 3 步）请求很慢，怎么看出时间花在哪？

### 学完能做到

- 在一堆请求里找到出问题的那个。
- 看清发出去的和收回来的，说得出问题大概在哪一边。
- 写一段同事不用追问的说明。

### 不讲

性能分析的全部、抓别的程序的包、改请求再重发的工具。

### 依据

[Chrome：Network 面板](https://developer.chrome.com/docs/devtools/network)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开 Network，四个按钮各点一次，记下每个的地址、方法、状态码和用时 | 四行都写全了，指得出三个有问题的 |
| 2 | 点开“报名”那一条，看发出去什么、收回来什么，找出原因 | 说得出错在哪个字，是哪一边的问题 |
| 3 | 从三个问题里挑一个，写一段给同事的说明 | 有这五样：怎么重现、地址和方法、状态码、回了什么、本来应该怎样 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：页面每去要一次东西，Network 里就多一行。先开着面板，再去点。
- 必讲：面板从打开那一刻才开始记。只想看程序发的请求，选上面的 Fetch/XHR。
- 提示：① 在页面上点右键选“检查”，切到 Network，再点按钮。 ② 列里没有方法，就在表头点右键，勾上 Method。 ③ 用时看 Time 那一列。
- 过关前问：四个都“有反应”，凭什么说其中三个有问题？
- 参考答案：看老师是 404，报名是 400，看通知是 200，但等了 3 秒。

**第 2 步**
- 先讲：点开一行，右边有几栏：Headers 是地址、方法、状态码和头，Payload 是发出去的内容，Response 是收回来的。
- 必讲：先看对方怎么说，再看自己发了什么。4 开头，先怀疑自己发的。
- 提示：① Response 里写着少了什么？ ② Payload 里有没有它？一个字母一个字母看。 ③ `nmae` 是写在页面那一边，还是服务器那一边？
- 过关前问：能不能让服务器也认 `nmae`，这样就不用改页面了？
- 参考答案：不好。错字会一直留着，别人也会跟着写。该改的是发的那一边。

**第 3 步**
- 先讲：“接口坏了”，同事还要问你五句。一次说全，他马上就能查。
- 必讲：贴出去之前，先看看里面有没有登录凭证、Cookie 和别人的信息，有就删掉。
- 提示：① 第一句写怎么重现：打开哪、点什么。 ② 地址、方法和状态码照抄，不用自己的话改。 ③ 最后写“本来应该怎样”。
- 过关前问：把整行右键复制成 cURL 发给同事，要先留意什么？
- 参考答案：里面可能带着你的 Cookie 和凭证，别人拿到就能冒充你。

### 跳过小题的答案（只给 AI 看）

1. 看不到，刷新一次才有。
2. 发出去的看 Payload，收回来的看 Response。
3. 点开那条，看 Timing，等服务器回话的那一段特别长。

### 三个问题（只给 AI 看）

1. 看老师：服务器没有 `/api/teacher` 这个地址，404。
2. 报名：页面把 `name` 写成了 `nmae`，400。
3. 看通知：服务器等了 3 秒才回，状态码是 200。

### 常见错误（只给 AI 看）

- 列表是空的：没有刷新，或者筛选框里留着字。
- 只看页面上的“没成功”，没看 Response 里写的原因。
- 看到 200 就说没问题。慢，也是问题。

### 讲清楚

1. 把你写的那段说明念一遍，听的人还需要问什么吗？
2. 英文试一句：An API call fails on the page. How do you find out why?

答案要点（只给 AI 看）：

1. 五样都有，没有多余的猜测。
2. I open the Network panel, find the request, and check the status code, what we sent and what came back.

### 下一个主题

Cookie：网站怎么记住你。
