---
name: 让程序一直跑着：倒了有人扶，重开也回来
line: 殿里那盏灯，说是三百年没有灭过。其实一个月灭好几回。
need: 会登上一台服务器，做过“什么在跑，怎么好好停掉”
time: 约 60 分钟
out: 一个你自己写的 .service 文件，倒下、重开机器都试过
where: courts-systemd
checked: 2026-12-31
---
## 讲解

山上的庙里有一盏长明灯。导游说，三百年没有灭过。

管灯的慧师傅听见了，笑了笑。一个月总要灭几回的，风大，灯芯歪，油见底。只是每回灭了，都有人马上点上。

### 有人看着，才叫长明

在服务器上敲 `node app.mjs`，网站开了，窗口一关，它常常也没了。加个 `nohup`，窗口关了还在。可是夜里它自己倒了，没有人点。机器一重开，也没有人点。

看着它的那个人，多数 Linux 服务器上本来就有，叫 systemd。它是机器开起来以后头一个跑的程序，别的都由它开。你写一张纸条给它，它就照着做。

### 纸条上写什么

慧师傅的纸条贴在柱子上，新来的人也看得懂。灯在哪儿，谁去点，灭了隔多久再点。systemd 的也差不多：

```ini
[Unit]
Description=殿里的灯
StartLimitIntervalSec=60
StartLimitBurst=3

[Service]
ExecStart=/bin/bash /srv/lamp/lamp.sh
Restart=on-failure
RestartSec=2

[Install]
WantedBy=multi-user.target
```

`ExecStart` 是点灯的那句话，从头写全，`/bin/bash` 不能只写 `bash` 就指望它猜得到你平时用的是哪一个。`Restart=on-failure`，出了错倒下的，再开。`RestartSec=2`，隔两秒。

还有一行这张里没有，`User=`。不写，就是用 root 去跑，网站让人钻了空子，整台机器都是他的。所以网站的那张，一定要写。

### 油里有水

有一回，灯点上，三个呼吸就灭。再点，又灭。小徒弟点了一夜，火柴用掉两盒，早上来报，说灯一直有人看着。

油里有水。

上面那张纸条真的跑了一遍，`lamp.sh` 点着三秒就倒：

```text
19:13:21 systemd[1]: Started lamp.service - 殿里的灯.
19:13:24 bash[224]: 油里有水
19:13:26 systemd[1]: lamp.service: Scheduled restart job, restart counter is at 1.
19:13:31 systemd[1]: lamp.service: Scheduled restart job, restart counter is at 2.
19:13:37 systemd[1]: lamp.service: Scheduled restart job, restart counter is at 3.
19:13:37 systemd[1]: lamp.service: Start request repeated too quickly.
19:13:37 systemd[1]: Failed to start lamp.service - 殿里的灯.
```

中间略去了几行。一分钟里开了三回，第四回它就不点了，躺在那里，写着 `failed`。这是 `StartLimitBurst` 说好的。

不点了，反倒是好事，有人会来看油。要是隔得久一点，一分钟开不满三回，它就会一直点下去，看着是亮的，客人每隔几秒撞上一回黑。所以扶起来了几次，也要有人去数。

### 今天点着，和明天早上还会点

有两件事，听起来像一件。

`systemctl start`，现在点上。`systemctl enable`，以后每次开门，都点上。

只做了头一件的，今天好好的，过两个月机器重开，灯是黑的，谁也想不起来为什么。所以写好以后，要挑一个没有客人的时候，真的把机器重开一次，看它自己回不回来。

反过来，你叫它停，它就停了，不会去扶。它分得清倒下的和让人放下的。

### 师傅的本子

灯什么时候灭的，慧师傅有个本子。systemd 也有，程序往屏幕上写的每一句，它都收着，`journalctl -u` 后面接名字，就翻得到，前面还有几点几分。

本子上有一行是大前年的。半夜两点，灭，风。两点零一分，点上。

导游问他，那到底算不算三百年没有灭过？

他说，你来的时候，它是亮的吧。

## 主题 · 让程序一直跑着：倒了有人扶，重开也回来

### 开始前问

1. 以前在服务器上，是怎么让网站一直开着的？`nohup`、`pm2`、一直开着窗口，都算。
2. 用的是 Mac 还是 Windows？`docker version` 打得出 Client 和 Server 两段吗？
3. 见过 `.service` 结尾的文件吗？

用一个容器当服务器，里面跑着真的 systemd，不花钱。systemd 要管进程、挂载和内存的上限，普通的容器不让它管，所以要加 `--privileged`。这样的容器，隔开它的那几层几乎都没有了，只在这个练习里开，不接你电脑上的文件夹，做完就删，平时跑网站不要加。`node:24-slim` 没有用过的，要先下载三百多 MB，做镜像的时候还要装几个工具，二十 MB 上下。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。小庄的票：

```text
昨晚两点机房重开了一次机器，网站到早上八点才有人发现没开。
上个礼拜它自己也倒过一次，倒了四十分钟。

我现在是登上去敲 node app.mjs &，每次都要有人记得。
要做到：倒了自己起来，机器重开自己回来，出了什么事翻得到。
```

`cd` 到平时放练习的地方，新建文件夹 `courts-systemd`，已经有同名的，先看看里面是什么，别覆盖。里面放三个文件。

`app.mjs`：

```js
import { appendFileSync } from 'node:fs';
import { createServer } from 'node:http';

if (!process.env.HALL) {
  console.error('没有 HALL，不知道是哪家球馆');
  process.exit(1);
}
let booked = 0;
createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.url === '/crash') { console.error('练习用的：倒下'); process.exit(1); }
  if (req.url === '/book') { booked += 1; appendFileSync('/var/lib/courts/bookings.txt', new Date().toISOString() + '\n'); }
  res.end(process.env.HALL + '，网上订场，这次开起来以后订了 ' + booked + ' 次\n');
}).listen(3000, () => console.log('开了，号是 ' + process.pid));
process.on('SIGTERM', () => { console.log('叫我停，收拾好了'); process.exit(0); });
```

`courts.env`：

```text
HALL=东边羽毛球馆
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends systemd systemd-sysv procps && rm -rf /var/lib/apt/lists/*
RUN useradd --system courts && mkdir -p /srv/courts /etc/courts
COPY app.mjs /srv/courts/
COPY courts.env /etc/courts/
CMD ["/sbin/init"]
```

先看看`courts-systemd` 这个名字有没有人用，两句都该只有表头：

```bash
docker ps -a --filter "name=^courts-systemd$"
docker images courts-systemd
```

已经有的，要是上次做这一页留下的，照后面的“清理”收掉再来。不是的，别开它，也别删它，换个名字，后面的都跟着换。

然后：

```bash
docker build -t courts-systemd .
docker run -d --name courts-systemd --hostname courts-1 --privileged --tmpfs /run --tmpfs /tmp courts-systemd
docker exec -it courts-systemd bash
```

登进去，敲 `systemctl is-system-running`，写着 `running` 或者 `degraded` 都可以往下走。写着 `starting` 的，等几秒。

### 跳过小题

1. （第 1 步）`.service` 里写着 `ExecStart=node server.js`，在终端里敲得动，systemd 却说找不到文件。差在哪儿？
2. （第 2 步）一个发信的程序，每次开起来十秒就倒，设了一直重开。第二天早上，你最担心什么？
3. （第 3 步）`systemctl status` 写着 `active (running)`，还写着 `disabled`。下次重开机器会怎样？

### 学完能做到

- 自己写一个 `.service`，每一行说得出为什么要。
- 试过四种情形：倒下、连着倒、叫它停、重开机器，说得出各会怎样。
- 从 `systemctl status` 和 `journalctl` 里，说出它几点倒的、为什么。

### 不讲

定时跑的（systemd 的 timer）、一台机器上开几份、不停机地换新版本。网站放在 Docker 或者 Kubernetes 里的，扶它起来的是它们，不用再写这个。

### 依据

[systemd：service 文件](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html)、[systemd：重开的次数限制](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html)、[systemd：能碰哪些地方](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html)、[systemctl](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html)、[journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `courts.service`，放进去，开起来，订一次场 | `status` 写着 `active (running)`；跑它的是 `courts`，不是 root |
| 2 | 让它倒一次，再让它连着倒。去日志里找原因，修好 | 说得出隔几秒回来的；说得出连着倒几次以后它不再试了 |
| 3 | 叫它停，看它回不回来。再重开机器，补上差的那一句，再重开一次 | 头一次重开，网站没有回来；第二次自己回来了 |
| 4 | 回小庄的票 | 写着试过哪四种；写着它还挡不住什么 |

### 清理

不花钱，可是容器还开着。先 `exit`，在自己的电脑上敲 `docker rm -f courts-systemd` 和 `docker rmi courts-systemd`。只删这两个，都是这次建的。

### 每步怎么带（只给 AI 看）

**通用**
- `.service` 在自己电脑上写，写完敲 `docker cp courts.service courts-systemd:/etc/systemd/system/courts.service`。
- 每改一次，两句都要：`systemctl daemon-reload`，再 `systemctl restart courts`。漏了头一句，它照旧的那张做。
- 每试一样，先请他猜，再动手。
- 里面没有 `curl`。订一次场，敲 `node -e "fetch('http://127.0.0.1:3000/book').then(r => r.text()).then(console.log, e => console.log('没有人应'))"`。

**第 1 步**
- 先讲：三段，`[Unit]` 说它是什么，`[Service]` 说怎么跑，`[Install]` 说开机的时候要不要带上。
- 请他先写最少的几行：`User`、`EnvironmentFile`、`ExecStart`、`StateDirectory`，再看下面的样子补。
- 放进去以后先查：`systemd-analyze verify /etc/systemd/system/courts.service`，什么也不说，就是没有挑出毛病。它看不出程序自己会不会倒。
- 该看到：`systemctl status courts --no-pager` 写着 `active (running)`，还有号码、用了多少内存、最近几行日志。`ps -o user,args -C node` 找不到的话，用 `ps -eo user,args | grep '[a]pp.mjs'`。
- 提示：① `ExecStart` 要从 `/` 写起，`command -v node` 看得到在哪儿。 ② 设定放在 `courts.env`，不写进 `.service`，真的密码也放那种文件里，只给要用的人看。 ③ `StateDirectory=courts` 会建好 `/var/lib/courts`，主人就是 `courts`。
- 过关前问：把 `User=courts` 拿掉，也跑得起来，为什么要写？
- 参考答案：不写就是 root。网站是给外面的人敲门的，让人钻进来的那天，他能碰到的只有 `courts` 碰得到的。

**第 2 步**
- 倒一次：把上面那句里的 `/book` 换成 `/crash`。马上再看，没有人应；两秒后又有了，订场次数从 0 数起，因为那个数只放在内存里。
- 日志：`journalctl -u courts --no-pager`，该看到“练习用的：倒下”，`status=1/FAILURE`，`Scheduled restart job, restart counter is at 1`。
- 连着倒：`echo > /etc/courts/courts.env`，再 `systemctl restart courts`。等十几秒，`status` 写着 `failed`，`Start request repeated too quickly`，往上翻，有“没有 HALL，不知道是哪家球馆”。
- 修好：在里面敲 `echo 'HALL=东边羽毛球馆' > /etc/courts/courts.env`，再 `systemctl start courts`。说开得太快、不肯开的，先 `systemctl reset-failed courts`。
- 提示：① 前面试过几次重开，也算在那一分钟里，所以次数不一定正好是五。 ② 光看 `status` 的最后一行，只写着太快了，原因在前面。 ③ `systemctl show courts -p NRestarts` 看它自己扶了几回。
- 过关前问：把次数限制拿掉，让它一直试，是不是更稳？
- 参考答案：看着更稳，坏的设定不会自己变好。一直试，日志很快写满，也没有人知道它坏了。先停下来，再有人被叫来看。

**第 3 步**
- 叫它停：`systemctl stop courts`，等三秒，`systemctl is-active courts` 写着 `inactive`，没有回来。再开起来。
- 对它敲 `kill -9` 呢？会回来，那不是你跟 systemd 说的停。
- 重开机器：先 `exit`，在自己电脑上敲 `docker restart courts-systemd`，等几秒再登进去。写着 `inactive`。
- 补上：`systemctl enable --now courts`，会说建了一个链接。再重开一次，写着 `active`。
- 提示：① `systemctl is-enabled courts` 一句就问得出来。 ② 要是 `enable` 说没有什么可以装的，是漏了 `[Install]` 那一段。
- 过关前问：重开以后，刚才订的场还在不在？
- 参考答案：`/var/lib/courts/bookings.txt` 里还在，那是写在硬盘上的。网页上写的那个次数归零了。要紧的数，不能只放在内存里。

**第 4 步**
- 票的样子：“写了一个 `courts.service`。试过四种：程序出错倒下，两秒后回来；设定坏了，连着倒几次就停住，写着 failed；叫它停，就停住；重开机器，自己回来。日志用 `journalctl -u courts` 看。挡不住的：程序没有倒，可是卡住了不应人，它不知道；一分钟倒不满五次的，它会一直扶，没有人会来告诉你；整台机器坏了，也没有办法。前两样要靠从外面看着的告警。以后不要再登上去敲 `node app.mjs &`，会多出一个来。”
- 过关前问：机房说昨晚两点重开过，下回你怎么知道网站几点回来的？
- 参考答案：`journalctl -u courts` 里，那次 `Started` 前面的时间。更早的翻不到的话，看日志有没有存在硬盘上，`/var/log/journal` 在不在。

### 跳过小题的答案（只给 AI 看）

1. 要写全，从 `/` 开始。终端里敲得动，是因为你登进去的时候设好了去哪儿找，它没有那一份。
2. 有的信也许发了几百遍。每次开起来，都从头再做一次。
3. 不会自己开。现在在跑，和下次还会跑，是两件事。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`courts.service`：

```ini
[Unit]
Description=羽毛球馆订场网站
After=network.target
StartLimitIntervalSec=60
StartLimitBurst=5

[Service]
User=courts
WorkingDirectory=/srv/courts
EnvironmentFile=/etc/courts/courts.env
ExecStart=/usr/local/bin/node /srv/courts/app.mjs
Restart=on-failure
RestartSec=2
StateDirectory=courts
ProtectSystem=strict
NoNewPrivileges=yes

[Install]
WantedBy=multi-user.target
```

`ProtectSystem=strict` 让它除了几处以外，别的地方都写不进去，`StateDirectory` 那里还写得了。`NoNewPrivileges=yes` 让它变不成别的用户。

### 常见错误（只给 AI 看）

- 改了 `.service`，没有 `daemon-reload`，以为改了没有用。
- 只 `start`，没有 `enable`，也没有真的重开过一次。
- `Restart=always` 加上很长的间隔，坏了一个礼拜没有人知道。
- 把密码写在 `.service` 里，谁都看得到。
- `ExecStart` 里写了 `&`，或者写了 `nohup`。

### 讲清楚

1. 讲给老唐听：网站自己会起来了，为什么还要有告警？
2. 英文试一句：How do you make sure a service comes back after a crash or a reboot?

答案要点（只给 AI 看）：

1. 它只扶倒下的。卡住了不应人的，它看不出来；一天倒几十次，它也一声不响地扶几十次。客人碰到的，要从外面看。
2. I write a systemd unit with a restart policy and a short delay, run it as its own user, and enable it so it starts at boot. Then I test it: I crash it, break its config, stop it on purpose and reboot the machine. A restart policy won't notice a process that hangs, so I still need a check from outside.

### 下一个主题

门里的事都摆好了，门还敞着。下一个主题，一台新服务器的头十分钟：钥匙、防火墙、更新。
