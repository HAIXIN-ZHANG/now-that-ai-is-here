---
name: 用 Network 面板看请求
line: “接口坏了。”哪个接口？怎么坏的？
need: 知道方法、状态码和请求头
time: 约 30 分钟
out: 一段同事一看就能查的问题说明
checked: 2026-12-25
---
## 讲解

“哪颗疼？”

“这边。”

牙医没有接话。他把小镜子倒过来，拿柄一颗一颗地敲过去。敲到第三颗，你从椅子上弹了起来。

“接口坏了”，说的就是“这边”。Network 面板是那根小镜子柄。

### 一行，就是一颗牙

在页面上点右键，选“检查”，切到 Network。页面每去要一次东西，这里就多一行。它只记打开以后的，所以先开着它，再刷新或者点按钮。

行太多的时候，点上面的 Fetch/XHR，图片和样式就收起来了，剩下的是程序自己发的请求。

每一行的几个格子，读起来像这样。下面是一张示意图，说的是一个选座位的页面：

```text
Name       Method  Status     Type   Time
seats      GET     500        fetch  1.24 s
movie      GET     200        fetch  31 ms
orders     POST    (pending)  fetch  Pending
```

还没点开，已经知道不少了：电影的资料好好的；座位那边答了，答的是自己出错；订单寄出去了，还没有回音。同一个页面，三件事，三种病。

Method 那一格默认不显示，在表头上点右键，勾上它。

### 敲下去，听四个地方

点开其中一行，右边有几栏，问的是不同的事：

- **Headers**：打给谁，用什么方法，状态码是几，两边各带了什么头。
- **Payload**：你交过去的内容。没有这一栏，就是什么也没交。
- **Response**：对面回的原话。旁边的 Preview 是同样的内容，摆得整齐一点。
- **Timing**：时间花在哪儿，后面说到慢的时候再看。

还有一栏 Initiator，写着是哪个文件的哪一行发出去的。页面里有五处都会要座位，它告诉你这回是哪一处。

### 从那一行往下问

查的时候有个次序，前一问没过，后一问不用看：

| 先看 | 要是这样 | 就去 |
|---|---|---|
| 有没有这一行 | 没有 | 先看上面的筛选关了没有，面板是不是开晚了。都不是，才是请求没发出去：看 Console，按钮没接上，或者前面的代码先报错了。 |
| 有没有状态码 | 写着 `(failed)` 或 `CORS error` | 没连上，或者被浏览器扣下了。Console 里有一句完整的。 |
| 状态码 | 4 开头 | 先看自己交了什么，Payload 和地址一个字一个字对。 |
| 状态码 | 5 开头 | 那边出的错，去看服务器的日志。 |
| Response | 是 200，内容就不对 | 数据来的时候就错了，还是那边的事。 |
| Response | 内容对，页面上错 | 数据到了，画错了，回头看自己的页面代码。 |

最后两行最省时间。前端和后端各说各的没问题，把 Response 点开，看一眼数据对不对，这一架就不用吵了。

### 慢，也有慢在哪儿

一个请求等了三秒，Timing 会把这三秒切开给你看。哪一段最长，就从哪儿查起：

- **Waiting for server response**：先查服务器在忙什么。也可能它不忙，只是路远，去要一样很小的东西，比一比就知道。
- **Content Download**：先查东西是不是太大，能不能少要一点。不大也慢，再去看网。
- **Stalled** 或者 **Queueing**：先查前面排着多少别的请求，它可能还没出门。

三种慢，头一个该去的地方不一样。只说一句“有点慢”，人家只好挨个猜。

### 说给修的人听

牙敲出来了，跟医生说的时候，把听到的照念就行，不用替他诊断：

```text
打开 7 号电影的选座页，座位图是空的，一直转圈。
GET /api/seats?show=88，状态码 500，用时 1.24 秒。
回的是 {"error":"internal"}。
只有 88 这一场这样，换成 89 就正常。
应该看到这一场的座位图。
今天 14:20 试了三次，都一样。
```

中间那句“换成 89 就正常”，值好几个小时。查问题的人最想知道的，就是什么时候坏、什么时候不坏。

贴图、贴文字之前先看一遍。Headers 里常常有 `Cookie` 和 `Authorization`，谁拿到，谁就能冒充你一阵子。右键复制成 cURL，这两样也会跟着走。整份导出的 HAR 文件，Chrome 现在默认会去掉这几个头，可网址、交的内容、回的内容还在里面，别人的名字和电话也还在。

### 明明点了，列表是空的

| 看到的 | 多半是 |
|---|---|
| 一行也没有 | 面板是后来才开的，刷新一次。 |
| 刷新了还是没有 | 上面的筛选框里留着上次打的字。 |
| 一跳转，刚才的全没了 | 勾上 Preserve log，换页也留着。 |
| 改了后端，看到的还是旧的 | Size 那一格写着 `disk cache` 或 `memory cache`，根本没去问。勾上 Disable cache 再试，面板开着的时候它才管用。 |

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
  if (request.url === '/api/courses') return send(200, 'application/json', '["英语","数学"]');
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

server.listen(3000, '127.0.0.1', () => console.log('开了：http://localhost:3000'));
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
