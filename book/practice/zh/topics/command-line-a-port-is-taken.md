---
name: 端口被占了：先看是谁，再决定关不关
line: 洗衣机里有一桶转完的衣服，占着。捞出一只袜子，是自己的。
need: 用 node 跑过一个小网站，知道网址里的端口
time: 约 25 分钟
out: 四句命令，查得出谁占着端口，也关得对
checked: 2026-12-31
---
## 讲解

宿舍楼下有四台洗衣机，三号里有一桶衣服，早就转完了，没有人来拿。

后面排着队。有人想直接捞出来堆在地上，有人说等一等。最后有个人掀开盖子，拎出一只袜子看了看，不说话了。是他自己的，昨天早上放进去的。

### 一个号，一次只给一家

自己电脑上开一个小网站，要占一个号，叫端口。网址里冒号后面那几个数字就是。一个号上同时只能有一家在听，后来的会被挡回去。

阿梨在给面馆做菜单，用 Python 在 8080 开了一个看效果。中间下楼吃了碗面，上来又开一次：

```text
$ python3 -m http.server 8080 --bind 127.0.0.1
…
OSError: [Errno 48] Address already in use
```

前面省了好些行，有用的在最后一行。Node.js 说的是同一件事，字不一样：`listen EADDRINUSE: address already in use`。看见这句，代码先别改，毛病不在那里。

### 掀开盖子看一眼

先问谁在 8080 上听：

```text
$ lsof -nP -iTCP:8080 -sTCP:LISTEN
COMMAND   PID USER   FD   TYPE             DEVICE SIZE/OFF NODE NAME
Python  28361   li    3u  IPv4 0xc010d8c92d6081d6      0t0  TCP 127.0.0.1:8080 (LISTEN)
```

最前面是谁，第二栏是它的号码牌，叫 PID。电脑上每个正在跑的程序都有一个，这次是 28361，下次开又是别的数。

光知道是个 Python，还不够，写 Python 的又不止你一个。拿着号码再问两句，它是怎么开起来的，又站在哪个文件夹里：

```text
$ ps -o pid,etime,command -p 28361
  PID     ELAPSED COMMAND
28361       23:23 …/Python -m http.server 8080 --bind 127.0.0.1
$ lsof -a -p 28361 -d cwd -Fn
p28361
fcwd
n/Users/li/menu
```

`…` 那里是一长串 Python 装在哪儿的路径。后面就清楚了：开了二十三分钟，站在 `menu` 文件夹里。那只袜子，是阿梨自己的。吃面以前开的，窗口给别的窗口挡住了，忘了。

### 关，有轻有重

最好的办法是回到开它的那个窗口，按 Ctrl 加 C，它自己收拾好再走。

窗口找不到了，才用 `kill 28361`。名字吓人，其实是客气地说一声“该走了”，程序还来得及把手上的事做完。网上抄来的常常多一个 `-9`，那是连招呼也不打，直接抬走，写了一半的文件就停在一半。

关完再问一次 8080 上有谁。什么也没打出来，就是空了。

### 不是你的

有的占着，跟你没关系。新一点的 Mac 上，5000 和 7000 常常是系统自己在用，等着别的设备把画面投过来。

也可能是数据库，是 Docker，是同事请你帮忙开着的什么。不认识就别关，改自己的，换一个号，最多是网址里换几个数字。

### 按错了一个键

还有一种更让人糊涂。网页打不开，一直转圈，端口又说被占着。

多半是刚才想停下它，按的不是 Ctrl 加 C，是 Ctrl 加 Z。这个键是“先别动”，不是“走”。程序定在那里，不答话，衣服还在桶里。回到那个窗口敲 `fg`，把它叫回来，再按 Ctrl 加 C。

## 主题 · 端口被占了：先看是谁，再决定关不关

### 开始前问

1. 用的是 Mac 还是 Windows？
2. 见过 `EADDRINUSE` 或者 `address already in use` 吗？当时怎么办的？
3. 会不会在 VS Code 里再开一个终端？

### 起始代码

这是单独的小练习。先 `cd` 到平时放练习的地方，请对方运行：

```bash
mkdir port-practice &&
cd port-practice &&
npm init -y &&
npm pkg set type=module
```

用 VS Code 打开，新建 `server.js`：

```js
import http from 'node:http';

let seats = 3;
http.createServer((req, res) => {
  res.setHeader('content-type', 'text/plain; charset=utf-8');
  res.end(`还剩 ${seats} 个位子\n`);
}).listen(3123, '127.0.0.1', () => console.log('开了：http://127.0.0.1:3123'));
```

它只在自己电脑上听，别的电脑看不到。

### 跳过小题

1. （第 2 步）查到是 `node` 占着，怎么知道是不是自己开的那个？
2. （第 3 步）`kill 号码` 和 `kill -9 号码`，差在哪里？
3. （第 4 步）按了 Ctrl 加 Z 以后，端口空出来了吗？

### 学完能做到

- 看到端口被占，查得出是哪个程序、谁开的、站在哪个文件夹。
- 关自己的，用轻的那种办法；不是自己的，换端口。

### 不讲

端口映射（看 Docker 那一组）、防火墙、让别的电脑连进来。

### 依据

[Node.js：常见的系统错误](https://nodejs.org/api/errors.html#common-system-errors)、[lsof 手册](https://lsof.readthedocs.io/en/latest/manpage/)、[Bash 手册：暂停和叫回来](https://www.gnu.org/software/bash/manual/html_node/Job-Control-Basics.html)、[PowerShell：Get-NetTCPConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在一个终端里开 `server.js`，不关；再开第二个终端，又开一次 | 第一个能用浏览器打开；第二个看到 `EADDRINUSE`，指得出报错里哪一行有用 |
| 2 | 在第二个终端里，查谁占着 3123，再查它是怎么开的、站在哪个文件夹 | 报得出 PID，也说得出凭什么认定是自己的 |
| 3 | 先用 Ctrl 加 C 关一次；再开起来，这回装作窗口找不到了，用 PID 关 | 两次关完都查过，3123 上没有人了 |
| 4 | 再开一次，按 Ctrl 加 Z，看浏览器和端口各怎样，再收拾好 | 说得出为什么网页转圈、端口却还占着；最后 3123 空了 |

### 每步怎么带（只给 AI 看）

**通用**
- 只关这次练习里开的 `server.js`。查出来是别的程序，不关，也不给他关掉它的命令，改 `server.js` 里的 3123，换一个 1024 以上、没人用的号，后面都用新的。
- Mac 用下面的命令。Windows 请他开 PowerShell，用写着 Windows 的那几句；开 `server.js` 两边一样。
- 每次给 `kill` 之前，请他先把刚查到的那一行贴过来，对上号码再关。

**第 1 步**
- 先讲：一个端口上，同一个地址同一时间只能有一个程序在听。
- 必讲：报错有十几行，找 `Error:` 开头的那一行，里面有原因、地址和端口。
- 提示：① 第一个终端跑起来以后，会停在那里不给你敲字，这是对的。 ② 在 VS Code 终端右上角点加号，开第二个。 ③ 第二个也要站在 `port-practice` 里。
- 过关前问：这时把 `server.js` 里的 `seats` 改成 5，刷新网页，会变吗？
- 参考答案：不会。在跑的还是早先那一个，改完要重开。“改了没反应”，有时就是旧的那个还占着端口。

**第 2 步**
- 先讲：先看名字和 PID，再看它是怎么开起来的，最后看它站在哪里。三样对得上，才算认出来。
- Mac：`lsof -nP -iTCP:3123 -sTCP:LISTEN`，`ps -o pid,etime,command -p 号码`，`lsof -a -p 号码 -d cwd`。
- Windows：`Get-NetTCPConnection -LocalPort 3123 -State Listen` 看 `OwningProcess`，`Get-Process -Id 号码 | Select-Object Id, StartTime, Path` 看是谁、什么时候开的，`Get-CimInstance Win32_Process -Filter "ProcessId=号码" | Select-Object CommandLine` 看怎么开的。
- 提示：① 什么也没打出来，就是没有人在听，看看第一个终端是不是关了。 ② 第二栏那个数字就是 PID。 ③ 开的时间，跟你刚才开它的时间对得上吗？
- 过关前问：查出来是 `postgres`，不记得自己开过，关不关？
- 参考答案：不关。那是数据库，可能别的项目正在用，也可能电脑一开机它就在。先问清楚，或者自己换个端口。

**第 3 步**
- 先讲：Ctrl 加 C 是在它自己的窗口里说“停”。`kill` 是隔着窗口说同一类话。
- 必讲：`kill 号码` 会给程序时间收拾；`kill -9` 不给，只在前一种不听的时候用。Windows 的 `Stop-Process -Id 号码` 比较硬，所以能回窗口就回窗口。
- 提示：① 回到第一个终端，按 Ctrl 加 C，再查一次 3123。 ② 重新开起来，PID 会变，不要用上一次的号码。 ③ 用第二个终端关，再查一次。
- 过关前问：为什么不能把昨天记下的 PID 直接拿来用？
- 参考答案：程序一重开，号码就换了，旧号码可能已经发给了别的程序，会关错。

**第 4 步**
- 先讲：先猜，再按 Ctrl 加 Z，然后刷新浏览器。
- 必讲：Ctrl 加 Z 是暂停。程序没有走，端口还在它手上，只是不回话，所以网页一直转。`jobs` 列出这个窗口里停着的，`fg` 把它叫回来，再按 Ctrl 加 C。
- Windows 的 PowerShell 里没有这个暂停，用 Git Bash 开 `node server.js` 也不一定停得住。Windows 的，这一步由 AI 讲一遍，再请他说说看。
- 提示：① 屏幕上会出现 `suspended` 或 `Stopped`。 ② 再查一次 3123，看它还在不在。 ③ 一个窗口里停了好几个，`fg %1` 指明是第几个。
- 过关前问：网页打不开的时候，怎么分“没有人”和“有人但不答话”？
- 参考答案：没有人，马上就说拒绝连接；有人不答话，会一直转。查一下端口就清楚。

### 跳过小题的答案（只给 AI 看）

1. 拿 PID 看它是怎么开的、在哪个文件夹、开了多久。
2. 前一个让它收拾好再走，后一个马上停，不给时间。
3. 没有。程序还在，只是暂停了。

### 常见错误（只给 AI 看）

- 一看见端口被占，就把所有的 `node` 全关掉。编辑器和别的工具也可能在用 `node`，会一起没了。
- 抄来一句 `kill -9 $(lsof -t -i:3123)`，没看过是谁就关了。这一句连正开着这个网页的浏览器也可能算进去。
- 换了端口，忘了别的地方还写着旧的，比如前端请求的地址。
- 关了 VS Code 的窗口，以为程序也一定停了。查一下再说。

### 讲清楚

1. 同事说：“重启电脑就好了呀。”你怎么答？
2. 英文试一句：What does EADDRINUSE mean, and what do you do about it?

答案要点（只给 AI 看）：

1. 重启是能好，不过别的开着的也都没了，明天还会再来。查一下只要两句命令，还知道是谁忘了关。
2. Something is already listening on that port. I find the process, check whether it's mine, and stop it properly. If it isn't mine, I use another port.

### 下一个主题

在一堆文件里找一句话。
