---
name: 流式输出
line: 一样要等十秒，一个字一个字地来，就不觉得久。
need: 做过第一次调用，会写 `async` 函数，用过 `fetch`
time: 约 60 分钟
out: 一个边写边显示、随时能停的问答页
paid: ai
checked: 2026-12-25
---
## 讲解

点了“问一问”，页面上什么也没有。一秒，两秒，五秒。你怀疑没点上，又点了一次。十秒，一整段字“啪”地全出来了，接着又来了一段一模一样的。

它一直在写。只是没人告诉你。

### 写得一样快，看见得早

模型的回答是一小块一小块写出来的。普通的调用，等它全部写完，再一起交给你；流式（streaming）是写出一块，就送来一块。

写完的时间差不多，差的是第一个字什么时候到。下面这个模型是假的，钟也是假的：每写一块，钟走一秒，一共五块。两种拿法各试一次：

```js
let clock = 0;
async function* pretendModel() {
  for (const piece of ['分数', '就是', '把东西', '平均', '分。']) {
    clock += 1;
    yield piece;
  }
}

let all = '';
for await (const piece of pretendModel()) all += piece;
console.log(`攒齐了再给：第 ${clock} 秒看到“${all}”`);

clock = 0;
for await (const piece of pretendModel()) console.log(`来一块给一块：第 ${clock} 秒看到“${piece}”`);
```

打印出来：

```text
攒齐了再给：第 5 秒看到“分数就是把东西平均分。”
来一块给一块：第 1 秒看到“分数”
来一块给一块：第 2 秒看到“就是”
来一块给一块：第 3 秒看到“把东西”
来一块给一块：第 4 秒看到“平均”
来一块给一块：第 5 秒看到“分。”
```

都是第五秒写完。一种让你对着空白等五秒，一种第一秒就有东西看。

`async function*` 是一种能分几次交货的函数，每 `yield` 一次交一块。`for await` 站在另一头收，来一块，循环转一圈。

有字在动，人就肯等，还能边等边读。读了两句发现问错了，也不必等它说完。

### 一根管子，中间不能有人攒着

从模型到眼睛，字要过两道手：

```picture
模型写出一块｜后端转手送走｜页面接到，加在后面
三站里只要有一站攒着不放，用户看到的就还是一整段。
```

后端那一站，平时用 `response.end(整段)` 一次交完。流式的时候，来一块就 `response.write(这一块)`，最后空着手 `response.end()`，表示没有了。

页面那一站，平时用 `await response.text()`，那句话的意思就是“等齐了再叫我”。流式要换成一个读取器，自己一次一次去接：`read()` 每次给你一块 `value`，和一个 `done`，告诉你还有没有。

本地好好的，放到网上又变回一整段，多半是中间多了一站，比如替你转发请求的代理，它也爱攒。

### 一个汉字，可能被切成两半

`read()` 拿到的不是字，是字节。一个常用汉字占三个字节，而一块切在哪里，网络可不看你的字写完没有。拿“加法”两个字，故意从第四个字节后面切开：

```js
const bytes = new TextEncoder().encode('加法');
const pieces = [bytes.slice(0, 4), bytes.slice(4)];

const careless = pieces.map(piece => new TextDecoder().decode(piece)).join('');
console.log('各翻各的：', careless.includes('\uFFFD') ? '出现了乱码' : careless);

const decoder = new TextDecoder();
let text = '';
for (const piece of pieces) text += decoder.decode(piece, { stream: true });
console.log('记着上一块：', text);
```

打印出来：

```text
各翻各的： 出现了乱码
记着上一块： 加法
```

`{ stream: true }` 的意思是：后面还有，要是最后剩半个字，先留着，跟下一块拼起来。整个过程用同一个 `decoder`，它才留得住。

这种毛病很会躲。英文字母一个字节一个，怎么切都不坏，拿英文试一百遍都是好的。

### 点了“停”，后端也得知道

页面上放一个“停”，点了就不再加字，看上去是停了。后端不知道这回事，模型接着往下写，写完的都算在你的账上。

停要一路传到底。JavaScript 里有个现成的东西叫 `AbortController`，好比一个遥控器：`signal` 交给干活的那边，你这边按 `abort()`，那边就知道该收工。

```js
async function* pretendModel(signal) {
  for (const piece of ['先', '通分', '，再', '相加', '。']) {
    if (signal.aborted) return console.log('模型：好，不写了');
    yield piece;
  }
}

const remote = new AbortController();
let shown = '';
for await (const piece of pretendModel(remote.signal)) {
  shown += piece;
  if (shown.length >= 3) remote.abort();
}
console.log('页面上留着：', shown);
```

打印出来：

```text
模型：好，不写了
页面上留着： 先通分
```

真的网页里，这样的遥控器要两个，因为页面和后端是两个程序，手伸不过去。页面按下自己的，连接就断了；后端看见连接断了，再按自己的那一个，叫模型停。用户直接关掉网页，走的也是这条路。

停下之前读进去的和写出来的，通常照样算钱，以各家的收费说明为准。

### 先说了“成功”，后来才出事

普通的请求，出错就是出错，状态码一看便知。流式麻烦在这里：第一块送出去的时候，“200，成功”已经跟着走了。写到一半模型那边忙不过来，线断了，那个 200 收不回来。

于是页面上停着半句话：“取消的话，提前一天说就可以，不过”。不过什么？要是你不吭声，看的人会以为说完了。

所以收的那一头要分清三种结尾：正常收完；用户自己点的停；中途断了。断了的，已经出来的字留着，下面老老实实加一句，说没讲完。真的接口也会在末尾给一个“写完了”的记号，没等到它，就别当成完整的回答。

### 有些东西不该流着给

要整段检查过才能用的，比如一份 JSON，收到一半的 JSON 什么也不是。只有两三个字的，比如“退款”“改时间”，一下就到，用不着流。先发出去就收不回来的，也要想一想：每一块都直接上了屏幕，你就没有机会先看一眼。

### 真的接口送来的

换成真的接口，你收到的是一串事件：开始了，多了一块字，用了多少，结束了。只挑“多了一块字”的那种往外送，别的先认得就行。用量要到最后才齐。

## 主题 · 流式输出

### 开始前问

1. 见过 AI 的回答一个字一个字冒出来吗？觉得为什么要这样？
2. `node -v` 打出来是多少？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，就进第 1 步。到了最后一步，真的要调用之前，先说这次最多调几次、大约多少钱，等他亲口说“知道了，费用我自己承担”，才调。

- **前面几步都用假的回答练，不花钱。** 只有最后一步真的调用 AI，那一步可以不做。
- 真的调用走的是 API，和 Claude、ChatGPT 的月费分开，按用量扣钱，花费由对方自己负责。
- 账户、上限和自动充值，在“第一次调用，密钥放在后端”那个主题里设过。没做过，又想做最后一步，就先去做它。
- 模型选当前最便宜的那一档，练习够用。名字和价格当场查官方价格页，不凭记忆报。
- 不想花钱，就停在假的回答那里，最后一步只讲不做，照样算学完。

带的时候：

- 循环、重试、批量调用之前，先估一估会调多少次。官方的包失败了自己会再试，那几次也算进去。
- 不要对方的卡号和 key。key 不小心贴进来了，请他马上去网站作废，换一个。

### 起始代码

请对方新建一个文件夹 `ai-stream`，已经有同名的就换个名字，用 VS Code 打开，建好三个文件。

`fake-model.mjs`：

```js
// 假的模型：一小块一小块地写。不花钱，也不联网。
const words = '周日上午 10 点还有 3 个位子。想来的话，点“报名”，填上名字就行。'.match(/.{1,3}/gu);

export async function* streamModel({ signal, breakAt } = {}) {
  for (const [index, word] of words.entries()) {
    await new Promise(done => setTimeout(done, 200));
    if (signal?.aborted) return console.log('模型：有人喊停，不写了');
    if (index === breakAt) throw new Error('线断了');
    yield word;
  }
  console.log('模型：写完了');
}
```

`server.mjs`：

```js
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { streamModel } from './fake-model.mjs';

createServer(async (request, response) => {
  if (request.url === '/') {
    response.setHeader('content-type', 'text/html; charset=utf-8');
    return response.end(readFileSync('index.html'));
  }
  if (request.url !== '/ask') return response.writeHead(404).end();
  response.setHeader('content-type', 'text/plain; charset=utf-8');
  let all = '';
  for await (const word of streamModel()) all += word;
  response.end(all);
}).listen(3000, '127.0.0.1', () => console.log('打开 http://127.0.0.1:3000'));
```

`index.html`：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>问一句</title>
<button id="ask">周日还有位子吗</button>
<button id="stop">停</button>
<p id="answer"></p>
<script type="module">
  const answer = document.querySelector('#answer');
  document.querySelector('#ask').addEventListener('click', async () => {
    answer.textContent = '……';
    const response = await fetch('/ask');
    answer.textContent = await response.text();
  });
</script>
</html>
```

运行：`node server.mjs`，改了后端要按 Ctrl + C 停掉再运行。

### 跳过小题

1. （第 1 步）流式能让模型写得更快吗？
2. （第 3 步）用户点了停，只在页面上停，够不够？
3. （第 4 步）写到一半断了，已经显示的那半句要不要删掉？

### 学完能做到

- 把模型写出来的一小块，马上送到页面上。
- 处理好两件事：用户喊停，和中途断线。

### 不讲

WebSocket、流式的 JSON、把 Markdown 边收边排版。

### 依据

[Claude：流式输出](https://platform.claude.com/docs/en/build-with-claude/streaming)、[OpenAI：流式输出](https://developers.openai.com/api/docs/guides/streaming-responses)、[MDN：使用可读流](https://developer.mozilla.org/zh-CN/docs/Web/API/Streams_API/Using_readable_streams)、[Node.js：HTTP](https://nodejs.org/api/http.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 按现在的写法点一次，数一数等了几秒才看到字 | 说得出这几秒里，字其实都在哪里 |
| 2 | 后端来一块送一块，页面收一块加一块 | 点了以后很快出现第一个字，后面一点一点长出来 |
| 3 | 让“停”真的停：页面不再等，后端也叫模型别写了 | 点停以后，后端终端里出现“有人喊停，不写了” |
| 4 | 让它写到第 5 块就断线，处理好页面 | 已经出来的字还在，下面有一句“没说完，请再试一次” |
| 5 | 选做，会花一点钱：换成真的流式接口 | 真的回答一点一点出来，最后还打印了用量 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 关掉还在跑的程序。
- 没做最后一步的，到这里就好，没有花钱。
- 做了最后一步的：还要接着学，密钥就留着，记下它叫什么、是不是这次新建的。不学了，去密钥那一页，对上名字，只删这次新建的那一把。以前建的、借来用的不删，别的程序可能正用着。
- 看一眼用量页，对一对这次花了多少。确认自动充值还关着。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：模型本来就是一块一块写的。普通的做法，是等它全写完再一起送过来。
- 必讲：流式不会让它写得更快，只是让人早点看到第一个字。
- 提示：① 点按钮，心里数秒。 ② 看终端里“写完了”是什么时候出来的。 ③ 找到 `server.mjs` 里把字攒起来的那一行。
- 过关前问：那几秒里，字在哪里？
- 参考答案：在后端的 `all` 里攒着。

**第 2 步**
- 先讲：两头都要改。后端不攒了，来一块送一块；页面也不等整段了，来一块接一块。
- 必讲：后端用 `response.write(word)` 送一块，最后 `response.end()`。页面用 `response.body.getReader()`，每次 `read()` 拿到 `{ value, done }`。`value` 是字节，要用 `TextDecoder` 变成文字，还要写 `{ stream: true }`，因为一个汉字可能被切在两块里。这几个写法先给他看，再请他接起来。
- 提示：① 先改后端，用 `curl -N http://127.0.0.1:3000/ask` 看是不是一点一点出来。 ② 页面里先清空，写一个 `while (true)`，`done` 了就跳出来。 ③ 每次 `answer.textContent += decoder.decode(value, { stream: true })`。
- 过关前问：为什么用 `textContent`，不用 `innerHTML`？
- 参考答案：模型写的也是外面来的东西，当成网页代码放进去，可能会被人塞进坏东西。

**第 3 步**
- 先讲：不停后端，模型会一直写完，钱也照样算。
- 必讲：`AbortController` 是一个遥控器：把 `signal` 交出去，按 `abort()`，拿着 `signal` 的那边就知道该停了。前后端各要一个。
- 提示：① 页面：`fetch('/ask', { signal: stop.signal })`，点停就 `stop.abort()`，用 `try...catch` 接住。 ② 后端：`response.on('close', () => stop.abort())`。 ③ 再把后端的 `stop.signal` 交给 `streamModel({ signal: stop.signal })`。
- 过关前问：用户直接关掉网页，后端会知道吗？
- 参考答案：会，连接断了，也会走到 `close`。

**第 4 步**
- 先讲：流式有个麻烦：先说了“成功”，后面才出错。状态码已经送出去，改不了了。
- 必讲：后端接住错误，用 `response.destroy()` 掐断连接，页面的 `read()` 就会报错。已经显示的字留着，再加一句说明。
- 提示：① 后端先写成 `streamModel({ signal: stop.signal, breakAt: 5 })`。 ② 后端用 `try...catch`，页面也用。 ③ 页面里分清：是用户点的停，就写“已停止”；不是，才写“没说完，请再试一次”。
- 过关前问：要是断了还不说，用户会怎么以为？
- 参考答案：以为这就是全部的回答，照着半句话去做。

**第 5 步**
- 先讲：外面都做好了，只换 `streamModel` 里面。
- 必讲：官方的包会给你一串事件，只挑“文字多了一块”的那种。用量在最后才来。先估次数，回答设长度上限。
- 提示：① 在官方页面找最小的流式例子。 ② 在循环里，遇到文字就 `yield`。 ③ 把 `signal` 也交给官方的包，具体写法看官方说明。
- 过关前问：用户点了停，已经写出来的部分要不要付钱？
- 参考答案：通常要，读进去的和已经写出来的都算。以官方的收费说明为准。

### 跳过小题的答案（只给 AI 看）

1. 不能，只是早点看到。
2. 不够，后端和模型那边也要停，不然还在花钱。
3. 不用删，但要说清楚没说完。

### 常见错误（只给 AI 看）

- 改了 `server.mjs`，没有重启。
- 每一块都用 `=`，不是 `+=`，页面上只剩最后几个字。
- 本地好好的，放到网上又变成一整段：中间的代理把它攒起来了，要查那一层的设置。

### 讲清楚

1. 什么样的功能不适合流式？
2. 英文试一句：Why do you stream the answer?

答案要点（只给 AI 看）：

1. 要整段检查过才能用的，例如 JSON、分类结果；或者很短，一下就好。
2. People see the first words right away. It isn't faster overall, but the wait feels shorter, and they can stop it.

### 下一个主题

超时、限流和重试：它忙的时候，你的程序怎么办。
