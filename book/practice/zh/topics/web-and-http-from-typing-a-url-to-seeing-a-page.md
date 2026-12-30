---
name: 从敲网址到看见页面
line: 按下回车到页面出现，不到一秒，中间换了好几次手。
need: 会打开终端敲命令
time: 约 25 分钟
out: 一张自己画的过程图
checked: 2026-12-25
---
## 讲解

朋友说起一家书店，叫“灯塔”，值得去。你没问门牌，他也没提，说了也记不住。

出门前打开地图，敲两个字，地图告诉你，哪条街，几号。你按着门牌走过去，推门，说要一本什么书。

在地址栏里敲一个网址，按下回车，走的也是这么一趟，只是不到一秒。

### 一行网址，好几样东西

先把网址拆开看。JavaScript 自带一把拆它的刀，存成 `parts.mjs`，运行 `node parts.mjs`：

```js
const url = new URL(
  'https://shop.example.com/tea?size=small#notes'
);
console.log(url.protocol);
console.log(url.hostname);
console.log(url.pathname);
console.log(url.search);
console.log(url.hash);
```

打印出来：

```text
https:
shop.example.com
/tea
?size=small
#notes
```

- **`https:`** 是协议，说好用哪种方式说话。
- **`shop.example.com`** 是域名，要找哪一家。
- **`/tea`** 是路径，到了那一家，要哪一份。
- **`?size=small`** 是查询参数，附带几句条件。
- **`#notes`** 是片段，拿到页面以后翻到哪一段。它是浏览器写给自己的便条，不寄出去。

有时域名后面还有一截 `:3000`，那是端口，同一台机器上的几号窗口。平时看不见，因为 `https` 默认走 443，不用写。

### 名字换成门牌

机器之间认的是 IP 地址，一串数字。把域名换成 IP 地址的这张地图，叫 DNS。你也可以自己去查一次。这是 2026 年 12 月 30 日查到的，你查的时候，数字多半不一样：

```text
$ nslookup example.com
Server:		192.168.0.1
Address:	192.168.0.1#53

Non-authoritative answer:
Name:	example.com
Address: 172.66.147.243
Name:	example.com
Address: 104.20.23.154
```

上面那两行说的是谁替你查的，这里是家里的路由器。下面才是查到的，一个名字底下留了两个门牌，去哪个都行。

查过的会先记一阵子，不用每次都问。所以有人给网站搬了家，改完登记，自己这边已经是新的，朋友那边还去敲旧的门，得等他记的那份过了期。

### 进了门，才开始说话

拿到地址，浏览器去连那台机器。用 `https` 的，还要先对一对身份，约好怎么加密。都妥了，才说出第一句正经话，也就是请求：`shop.example.com` 的 `/tea`，小份的，给我一份。

服务器回一个响应：先说成没成，再把东西递过来。递过来的头一样，是一份 HTML。

### 第一趟拿回来的，更像一张清单

HTML 里写着字，也写着“这里有张图，在 `/cup.png`”。图本身不在里面，得再跑一趟。

想亲眼看它跑几趟，就开个小服务器，来一次记一笔：

```js not-run
import http from 'node:http';

const page = `<!doctype html>
<link rel="stylesheet" href="/tea.css">
<h1>绿茶</h1>
<img src="/cup.png" alt="一杯茶">`;

http.createServer((req, res) => {
  console.log(req.url);
  const type = 'text/html; charset=utf-8';
  res.setHeader('Content-Type', type);
  res.end(req.url === '/' ? page : '');
}).listen(3000, '127.0.0.1');
```

存成 `tea.mjs`，运行起来，用浏览器打开 `http://127.0.0.1:3000`。要是一运行就报 `EADDRINUSE`，是 3000 这个端口已经有人在用，把它换成 3001，网址跟着换，别去关不认识的程序。

只开了一个网址，这一次终端里却有四行：

```text
/
/tea.css
/cup.png
/favicon.ico
```

第一行是网页本身。中间两行，是浏览器读着读着发现还缺，自己又去要的，两样一起出发，谁先到不一定。最后那个是标签页上的小图标，没人写它，浏览器照例问一声；有的浏览器问过就不再问了，你那边可能只有三行。

页面上那张图是破的，不用修。这个小服务器只管记账，来要样式和图的，它都递回去一张白纸。看完按 Ctrl + C 停掉。

真的网站上，后面跟着的不是三样，常常是几十上百样，还不一定都在同一家，每换一个域名，又要从查地址开始。

东西陆续到齐，浏览器把结构和样式合在一起，算好每一块多大、放哪儿，再一笔一笔画出来。你看见的是最后一步。

### 停在哪一步，话就不一样

打不开的时候，Chrome 会在页面底下写一行大写字母。它说的正好是走到哪一步停的：

| 写着 | 停在 |
|---|---|
| `DNS_PROBE_FINISHED_NXDOMAIN` | 查地址。地图上没有这个名字，先看有没有敲错。 |
| `ERR_CONNECTION_REFUSED` | 敲门。楼在，这个窗口没有人。自己电脑上碰到，多半是服务器没开。 |
| `ERR_CONNECTION_TIMED_OUT` | 敲门。敲了半天，没有一点回音。 |
| `ERR_CERT_DATE_INVALID` | 对身份。证书过期了，或者自己电脑的日期不对。 |

还有一个你一定见过的，404，没有列在上面。它停在哪一步，练习里会问你。

## 主题 · 从敲网址到看见页面

### 开始前问

1. 你觉得敲下网址、按回车以后，发生了什么？随便说，错了没关系。

### 起始代码

不用写代码。请对方开着浏览器和终端，用这个网址练：`https://developer.mozilla.org/zh-CN/docs/Web/HTML?plain=1#指南`

### 跳过小题

1. （第 1 步）网址里 `?` 后面和 `#` 后面的，各是做什么的？
2. （第 2 步）DNS 做什么？
3. （第 3 步）打开一个网页，只发一次请求吗？

### 学完能做到

- 把一个网址拆成几段，说出每段的用处。
- 按顺序讲出从回车到看见页面的几步。

### 不讲

TCP 的细节、缓存的规则、证书（后面讲）。

### 依据

[MDN：网络是如何工作的](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works)、[MDN：什么是 URL](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把上面那个网址拆成五段 | 五段都写得出名字，说得出改掉每一段会怎样 |
| 2 | 用 `nslookup` 问出这个域名对应的地址，再问一个不存在的 | 见过一串地址，也见过找不到时的样子 |
| 3 | 打开网页，在“检查”的 Network 里刷新，看它要了多少东西；再画一张图 | 说得出第一个要的是什么；图上的几步能按顺序讲一遍 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：网址是一份说明：用什么方式、找谁、要哪一份、附带什么、看到哪一段。
- 必讲：五段是协议 `https`、域名 `developer.mozilla.org`、路径 `/zh-CN/docs/Web/HTML`、问号后面的查询参数、井号后面的片段。片段不会发给服务器，是浏览器自己用来跳到那一段的。
- 提示：① 先找 `://`，前面是协议。 ② 域名到第一个单独的 `/` 为止。 ③ 剩下的，用 `?` 和 `#` 切开。
- 过关前问：把 `zh-CN` 改成 `en-US`，换的是哪一段？服务器会知道吗？
- 参考答案：路径。会知道，它会给另一份内容。

**第 2 步**
- 先讲：机器之间认的是一串数字的地址，不是名字。先要有人把名字翻成地址，这就是 DNS。
- 必讲：先查到地址，才能连过去。名字查不到，浏览器就说找不到网站，这时候还没有任何服务器收到你的请求。
- 没用过的先告诉他：`nslookup 域名`，意思是问 DNS：这个名字的地址是什么？
- 提示：① `nslookup developer.mozilla.org`，结果里最后几行的 `Address` 就是。 ② 再问 `nslookup no-such-course-page.example`。 ③ 上面第一个 `Server`，是替你去查的那台，不是答案。
- 过关前问：“找不到这个网站”和“404”，差在哪？
- 参考答案：前一个连服务器在哪都不知道。404 是找到了服务器，它说没有这一页。

**第 3 步**
- 先讲：浏览器先要来一份 HTML，边读边发现还要样式、图片和脚本，再一样样去要。
- 必讲：顺序是：拆网址 → 查地址 → 连过去 → 发请求 → 收到 HTML → 再要别的 → 画出来。
- 提示：① 打开“检查”，切到 Network，再刷新页面。 ② 看最上面那条，类型是不是 document。 ③ 左下角写着一共多少次请求。
- 过关前问：图片特别慢的时候，文字能不能先出来？为什么？
- 参考答案：通常能。HTML 先到，图片是后来另外去要的。

### 跳过小题的答案（只给 AI 看）

1. `?` 后面是附带给服务器的条件。`#` 后面是页面里的位置，不发给服务器。
2. 把域名变成机器的地址。
3. 通常很多次。

### 常见错误（只给 AI 看）

- 把 `Server` 那一行的地址当成网站的地址。
- Network 里是空的：先开了面板，但没刷新。
- 有的公司网络不让用 `nslookup`，就请他讲得出它要做什么，跳过实际查。如实写“没试成”。

### 讲清楚

1. 对着自己画的图，用一分钟讲一遍。
2. 英文试一句：What happens when you type a URL and press Enter?

答案要点（只给 AI 看）：

1. 有拆网址、查地址、连接、请求、响应、再要别的、画出来，顺序对。
2. The browser finds the server's address with DNS, connects to it, sends a request, gets HTML back, then asks for the other files it needs and draws the page.

### 下一个主题

请求和响应长什么样。
