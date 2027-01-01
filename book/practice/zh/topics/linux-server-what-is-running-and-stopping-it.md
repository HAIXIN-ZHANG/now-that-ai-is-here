---
name: 什么在跑，怎么好好停掉：同一条短信收到两遍
line: 茉莉快淹死了。水阀旁边那个定时器，明明好好的。
need: 会登上一台服务器，知道端口是什么
time: 约 50 分钟
out: 多出来的那一个好好停掉了，和一句“为什么会有两个”
where: courts-running
checked: 2026-12-31
---
## 讲解

花房里的茉莉，叶子一片一片发黄。摸了摸土，是湿的，湿得能攥出水。

管花房的阿青去看水阀旁边的定时器，早上六点浇一次，没有错。他把时间调短了一半。过了三天，土还是湿的。

后来是蹲下来捡剪刀，看见架子底下还有一个。

### 先看有几个

服务器上觉得不对，手先别动，看一眼现在有什么在跑。`ps` 把它们列出来：

```text
$ ps -eo pid,ppid,user,etime,args | grep '[b]ash water'
     20       1 aqing          00:05 bash water.sh
     23       1 garden         00:03 bash water.sh
```

最前面是号码，叫 PID，每个正在跑的程序都有一个，下次开又是别的数。第二个是谁把它开起来的，它上头那一个的号码。然后是用谁的名字在跑，跑了多久，敲的是哪一句。

名字一样，都叫 `water.sh`。两个。

### 两个不是一样的

要停哪一个，不能靠猜。看着一样的两个，问三句就分得开。

谁的？一个是 `aqing`，一个是花房专用的 `garden`。

站在哪个文件夹里？`/proc/号码/cwd` 指着它站的地方：

```text
$ readlink /proc/20/cwd
/home/aqing/try
$ readlink /proc/23/cwd
/srv/garden
```

谁开的？架子上那个，插在总开关后面，总开关管着它。架子底下那个，直接插在墙上，后头没有人管。

阿青想起来了。春天换新定时器以前，他自己拿旧的试过两天。后来新的装好了，旧的没有拔。它一直在浇。

自己开了试试看的东西，最容易这样。窗口关了，人走了，它还在跑，你不去找，它也不会说。

### 说一声，和拉电闸

`kill` 这个词吓人，其实是递一句话。不写别的，递的是 `TERM`，意思是该停了。程序听见，把手上这一件做完，收拾好，自己走。

`kill -9` 不递话，直接没了。水浇到一半，阀门开着，就停在那里。

所以先说一声，等几秒，再看一眼还在不在。真的叫不动，才用那个 `-9`，用完去看看有什么停在一半：写了半行的文件，没删掉的锁，发出去却没有记下来的短信。

程序听见以后怎么收拾，要看写它的人有没有写。怎么写，在“优雅地关掉服务器”里。

### 停了，又回来了

有的程序，你停了它，过两秒又有一个，号码是新的。

那是后头有人管着。它的活就是看见少了，再开一个。跟这样的程序说停，没有用，得去跟管它的那个说。先看 PPID，顺着往上找，找到的那个，才是该去的地方。很多服务器上管这件事的叫 systemd，跟它说停，它就真的停了，不会再开。

反过来也要当心。停掉以后安安静静，再也没有回来，也许是因为它本来就没有人管。那台机器哪天重开，它就没有了，也没有人会发现。

### 停完，还差一句

拔掉插头那天，阿青在旧定时器上贴了张条：三月试用，已停。然后去问，春天还有谁试过什么没有拔。

隔壁棚的说，哎呀。

茉莉又过了一个月，才长出新叶子。阿青浇水的时候，还是会先蹲下去看一眼架子底下。

## 主题 · 什么在跑，怎么好好停掉：同一条短信收到两遍

### 开始前问

1. 用的是 Mac 还是 Windows？`docker version` 打得出 Client 和 Server 两段吗？
2. 在自己电脑上，用 Ctrl + C 停过程序。窗口已经关掉的那种，怎么停？
3. 听过 `kill -9` 吗？在哪儿看到的？

用一个容器当服务器，不花钱。短信是假的，只在日志里写一行。`node:24-slim` 没有用过的，要先下载三百多 MB，做镜像的时候还要装两个小工具，十几 MB。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
阿凯（前台）：好几个会员说，同一条提醒收到两遍。

老唐：发提醒的程序应该只有一个，在 /srv/courts 那里。多出来的停掉。
正在发的那条别断，断了就不知道人家收到没有。
网站别动，正有人在订场。

小庄：我礼拜一好像试过一下……
```

`cd` 到平时放练习的地方，新建文件夹 `courts-running`，已经有同名的，先看看里面是什么，别覆盖。里面放五个文件。

`remind.mjs`，发提醒的：

```js
import { appendFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

// 每三秒提醒一位会员。发一条要两秒，发完才记“发完了”
const log = (text) => appendFileSync('/var/log/courts/remind.log', new Date().toISOString().slice(11, 19) + ' ' + text + '\n');
let closing = false;
process.on('SIGTERM', () => { closing = true; log('有人叫我停，手上这条发完就走'); });
while (!closing) {
  const who = 'm' + (100 + Math.floor(Date.now() / 3000) % 900);
  log('开始发 ' + who);
  await sleep(2000);
  log('发完了 ' + who);
  await sleep(3000 - (Date.now() % 3000));
}
```

`site.mjs`，网站：

```js
import { createServer } from 'node:http';

createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('羽毛球馆，网上订场\n');
}).listen(3000);
```

`keep.sh`，看着提醒的：

```bash
# 提醒停了，不管为什么，两秒后再开一个
cd /srv/courts
while true; do
  node remind.mjs
  sleep 2
done
```

`start.sh`，把这台机器摆成出事的样子：

```bash
# 摆好这台机器，不用读
runuser -u xiaozhuang -- bash -c 'cd /home/xiaozhuang/try && exec nohup node remind.mjs >/dev/null 2>&1' &
sleep 1
runuser -u courts -- bash -c 'cd /srv/courts && exec node site.mjs' &
runuser -u courts -- bash /srv/courts/keep.sh &
exec sleep infinity
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends procps iproute2 && rm -rf /var/lib/apt/lists/*
RUN useradd --system courts && useradd --create-home --shell /bin/bash xiaozhuang
RUN mkdir -p /srv/courts /home/xiaozhuang/try /var/log/courts && touch /var/log/courts/remind.log && chmod 666 /var/log/courts/remind.log
COPY site.mjs remind.mjs keep.sh /srv/courts/
COPY remind.mjs /home/xiaozhuang/try/
COPY start.sh /root/
CMD ["bash", "/root/start.sh"]
```

先看看`courts-running` 这个名字有没有人用，两句都该只有表头：

```bash
docker ps -a --filter "name=^courts-running$"
docker images courts-running
```

已经有的，要是上次做这一页留下的，照后面的“清理”收掉再来。不是的，别开它，也别删它，换个名字，后面的都跟着换。

两个 `.sh` 要用 LF 换行，VS Code 右下角写着 `CRLF` 的，点一下换成 `LF` 再存。然后：

```bash
docker build -t courts-running .
docker run -d --init --name courts-running --hostname courts-1 --cap-add SYS_PTRACE courts-running
docker exec -it courts-running bash
```

`--cap-add SYS_PTRACE` 是让容器里的 root 看得到别人的程序站在哪个文件夹里，真的服务器上，root 本来就看得到。

### 跳过小题

1. （第 1 步）`ps` 里有两行一样的 `node worker.js`。能随便停一个吗？先看什么？
2. （第 2 步）一个程序写到一半，被 `kill -9` 停掉了。重新开起来以前，先去看什么？
3. （第 3 步）停掉一个程序，两秒后又有一个，号码不一样。接下来做什么？

### 学完能做到

- 用 `ps` 和 `ss` 说出这台机器上有什么在跑，谁的，谁开的，占着哪个端口。
- 分得出两个一样的程序，把多的那个好好停掉，手上的事不断。
- 遇到停了又回来的，找得到管它的那一个。

### 不讲

程序听到 `TERM` 以后怎么写（在“优雅地关掉服务器”里）、systemd 怎么设（在“让程序一直跑着”里）、自己电脑上端口被占了（在“端口被占了”里）。

### 依据

[ps](https://man7.org/linux/man-pages/man1/ps.1.html)、[ss](https://man7.org/linux/man-pages/man8/ss.8.html)、[kill](https://man7.org/linux/man-pages/man1/kill.1.html)、[Linux：信号有哪些](https://man7.org/linux/man-pages/man7/signal.7.html)、[/proc 里的 cwd](https://man7.org/linux/man-pages/man5/proc_pid_cwd.5.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 只看，不停。日志里有没有真的发两遍；列出在跑的，画成一棵树；网站是哪一个 | 说得出每一个 `node` 是谁的、上头是谁、站在哪儿 |
| 2 | 把多出来的那个好好停掉，手上那条要发完 | 日志里看得到它说“发完就走”，之后每条只有一遍；网站还开着 |
| 3 | 老唐又说，短信公司今晚维护，提醒先全停。先停它一次看看，再真的停住，最后开回来 | 说得出它为什么会自己回来；停住了十秒没有再发，网站还开着；重开一次机器，只有一个 |
| 4 | 写两条话，给阿凯和老唐。再问小庄一句 | 写着为什么会有两个，怎样才不会再有 |

### 清理

不花钱，可是容器还开着。先 `exit`，在自己的电脑上敲 `docker rm -f courts-running` 和 `docker rmi courts-running`。只删这两个，都是这次建的。

### 每步怎么带（只给 AI 看）

**通用**
- 每次敲 `kill` 以前，请他念出号码、是谁的、站在哪儿，三样都对，再敲。
- 号码每次开都不一样，下面写的只是样子。隔了一会儿再停的，重新查一次号码，旧号码可能已经是别的程序了。
- 不用 `killall node`，网站也是 `node`。

**第 1 步**
- 先讲：阿凯说两遍，先去日志里看是不是。
- 必讲：`tail -n 8 /var/log/courts/remind.log`，每个会员“开始发”两行，“发完了”两行。
- 列出来：`ps -eo pid,ppid,user:12,etime,args --forest`。该看到三个 `node`：一个 `remind.mjs`，用户是 `xiaozhuang`，上头是一个 `runuser`；一个 `site.mjs`；一个 `remind.mjs`，用户是 `courts`，上头是 `bash /srv/courts/keep.sh`。
- 站在哪儿：`readlink /proc/号码/cwd`，一个是 `/home/xiaozhuang/try`，一个是 `/srv/courts`。
- 网站：`ss -ltnp` 写着 3000 是谁在听。名字可能写着 `MainThread`，不写 `node`，新一点的 Node.js 这样叫自己，看后面的 `pid=`。
- 提示：① `pgrep -x node` 什么也找不到，也是因为这个名字；用 `pgrep -af 'node remind'`，它看整句。 ② `--forest` 画出来的线，往左上找，就是谁开的。 ③ `runuser` 那几行，是换个人去跑，不用管。
- 过关前问：两个 `remind.mjs`，你要停哪个，凭什么？
- 参考答案：停 `xiaozhuang` 的，它站在自己的试用文件夹里，没有人看着。老唐说该留的在 `/srv/courts`。

**第 2 步**
- 先讲：先说一声，再等，再看。
- 必讲：另开一个终端登进去，`tail -f` 开着日志。这边 `kill 号码`，不加数字。
- 该看到：日志里多一行“有人叫我停，手上这条发完就走”，再一行“发完了”，然后每个会员只剩一遍。`ps` 里没有了，也没有新的回来。
- 网站还在：`node -e "fetch('http://127.0.0.1:3000').then(r => r.text()).then(console.log)"`。
- 提示：① 刚敲完它还在，别急着敲第二次，发一条要两秒。 ② 等了十秒还在，再看是不是停错了号码。
- 过关前问：要是敲的是 `kill -9`，日志上会差什么？
- 参考答案：会有一行“开始发”，没有“发完了”。短信也许已经送出去，也许没有，没有人说得清，只好去问那位会员。

**第 3 步**
- 先请他猜：对 `/srv/courts` 那个也敲一次 `kill`，会怎样？
- 该看到：它发完就走，两秒后又有一个，号码是新的，继续发。`keep.sh` 就是干这个的。
- 真的停住：先停 `keep.sh`，再停 `remind.mjs`。次序反过来，中间那两秒它又开一个。`pgrep -af keep.sh` 会列出两行，一行是 `runuser`，停 `bash /srv/courts/keep.sh` 那一个。
- 只停 `keep.sh` 是不够的，它开出来的那个 `remind.mjs` 还在发，只是再倒下就没有人扶了。
- 该看到：等十秒，日志没有新的；`pgrep -af '^node'` 只剩 `site.mjs`。
- 开回来以前，先请他猜：现在把机器重开，会有几个？在自己电脑上敲 `docker restart courts-running`，再登进去看，又是两个。小庄那个写在开机要跑的 `start.sh` 里，刚才停掉的只是跑着的那一个。
- 从开它的地方拿掉：在自己电脑上，把 `start.sh` 里带 `xiaozhuang` 的那一行和它下面的 `sleep 1` 删掉，`docker cp start.sh courts-running:/root/start.sh`，再重开一次，只剩一个。
- 提示：① 顺着 PPID 往上找。 ② 换成 systemd 管的，就是 `systemctl stop 名字`，一句就好，不用自己排次序。
- 过关前问：为什么说“停了又回来”不是坏事？
- 参考答案：半夜它自己倒了，也会有人把它扶起来。只是要停的时候，得去跟扶它的那个说。

**第 4 步**
- 给阿凯的样子：“查到了，发提醒的程序多开了一个，已经停掉，从现在起只发一遍。之前重复的不用管，会员不用做什么。”
- 给老唐的样子：“多出来的那个在 `/home/xiaozhuang/try`，是礼拜一试的，用的是同一个程序，所以每条发两遍。已经让它发完手上那条再停，没有断在半路的。开机要跑的 `start.sh` 里还写着它，也拿掉了，重开过一次，只剩一个。建议以后试的时候不要连真的短信，也不要留在服务器上过夜。”
- 问小庄的样子：“礼拜一那次，除了这个，还开过别的没有？”
- 过关前问：怎么写，两个一起开着也不会发两遍？
- 参考答案：发之前先去记一笔“这条我来发”，记得上才发，两个同时来，只有一个记得上。那是数据库里的事，这里不做。

### 跳过小题的答案（只给 AI 看）

1. 不能。先看是谁的、站在哪个文件夹、上头是谁开的。也可能本来就该有两个。
2. 去看它正在写的东西：有没有半行，有没有锁没放，有没有做了没记的。
3. 找是谁把它开起来的，看 PPID，去跟那一个说停。

### 常见错误（只给 AI 看）

- 看到两行一样的，停了上面那个，停错了。
- `killall node`，网站一起没了。
- 一上来就 `-9`，因为网上都这么写。
- 用昨天记下来的号码去停。
- 停掉就走，没有去看它是从哪里开起来的。

### 讲清楚

1. 讲给小庄听：你礼拜一就关掉了窗口，它怎么还在跑？
2. 英文试一句：How do you stop a process on a server safely?

答案要点（只给 AI 看）：

1. 关掉的是窗口。开的时候说了让它留在后面跑，窗口走了，它就自己留着，直到有人叫它停。
2. First I make sure it's the right one: I check the user, the command, the folder it runs from and its parent. Then I send a normal TERM signal and give it a few seconds to finish what it's doing. I only use kill -9 if it doesn't respond, and then I check for half-finished work. If it comes back, something is restarting it, so I stop it through that instead.

### 下一个主题

程序停好了，可是网站又说存不进东西。下一个主题，硬盘满了。
