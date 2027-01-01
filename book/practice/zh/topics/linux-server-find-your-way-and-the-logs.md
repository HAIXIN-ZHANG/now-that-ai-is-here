---
name: 第一次登上一台服务器：先认清是哪台，再找日志
line: 只有一个黑窗口。前台说，昨晚八点出的事，日志里八点什么也没有。
need: 会用 grep 和管道在文件里找字，电脑上装好了 Docker，用它开过一个容器
time: 约 45 分钟
out: 一张这台服务器的小地图，和两条发得出去的话
where: courts-server
checked: 2026-12-31
---
## 讲解

天黑透了，阿苗才走到山上的气象站。看站的老邱下山补牙，请她替三天，留了一张纸条：钥匙在花盆底下，有事翻本子。

山上有两间小屋，长得一模一样，隔着二十步。她开了门，摸到一台割草机。

钥匙两间都开得了。

### 先看是哪一间

登上一台服务器，看到的是一个黑窗口。再登一台，还是一个黑窗口。一台是大家正在用的，一台是随便试的，它们不会自己说。

所以进门先问三句：

```text
$ hostname
hill-2
$ whoami
amiao
$ date +%Z
UTC
```

这台叫什么，我是谁，它的钟走的是哪里的时间。前两样，提示符上常常就写着，`amiao@hill-2:~$`，只是天天看，就看不见了。

窗口开了三个的那天，最容易敲错地方。要改东西以前，再敲一次 `hostname`，花不了一秒。

### 东西放在哪儿

屋里没有灯，可是老邱的东西放得有规矩。墙上贴着设定，桌上是本子，柜子里是他自己背上山来的。

Linux 的服务器也有个多年的习惯：

| 地方 | 多半放着什么 |
|---|---|
| `/etc` | 设定。每样东西听谁的、用哪个端口、日志写到哪里 |
| `/var/log` | 日志 |
| `/srv`、`/opt` | 后来自己装上去的程序 |
| `/home` | 每个人自己的文件夹 |
| `/tmp` | 随手一放的，哪天就没了 |

是习惯，不是锁。有人就爱把日志写在程序旁边，也没有谁拦着。所以找不到的时候，先看设定，它常常自己写着：

```text
$ cat /etc/weather/weather.conf
STATION=2
LOG_DIR=/var/log/weather
```

### 从最后一页看起

本子很厚。想知道刚才怎么了，没有人从第一页读起。

```text
$ tail -n 2 /var/log/weather/weather.log
2026-12-14T21:10:00Z WARN fog, cannot see the mast
2026-12-14T23:40:00Z INFO fog gone
```

`tail` 只看末尾几行。换成 `tail -f`，它就守在那里，来一行打一行，看够了按 Ctrl + C，停的是你这边的看，不是那边的写。

要前后翻，用 `less`，空格往下，`/` 后面写字是找，`q` 出来。有的机器很小，连它都没装，会说 `command not found`，那就还用 `tail`、`head` 和 `grep`。别用 `cat` 去开一个很大的日志，它会从头到尾打给你看，一个字也不落。

### 旧的那几本

```text
$ ls -l /var/log/weather
total 12
-rw-r----- 1 root adm 152 Dec 14 23:40 weather.log
-rw-r----- 1 root adm  67 Dec 14 00:00 weather.log.1
-rw-r----- 1 root adm  95 Dec 13 00:00 weather.log.2.gz
```

写满一天，换一本新的，昨天的改名叫 `.1`，前天的再往后挪，压扁了省地方，所以多了 `.gz`。数字越大越旧。最旧的那本，到时候就扔了。

压扁的不能直接看。`zcat` 摊开给你看，`zgrep` 隔着就能找，没压的它也认：

```text
$ zgrep WARN /var/log/weather/weather.log*
/var/log/weather/weather.log:2026-12-14T21:10:00Z WARN fog, cannot see the mast
/var/log/weather/weather.log.2.gz:2026-12-12T22:10:00Z WARN rain gauge stuck
```

只翻桌上那一本，就会说“只有一次”。雨量计那次在柜子里。

### 墙上的钟

本子上写，十四号晚上九点十分，起雾，看不见塔。

阿苗想了想。那天晚上九点，她就在山脚下，抬头一天的星星。

行末的 `Z` 是 UTC，全世界说好了用的那个时间。服务器常常走这个钟，免得几个地方的机器各说各的。她的手表走的是北京时间，早八个钟头：

```text
$ TZ=Asia/Shanghai date -d '2026-12-14T21:10:00Z' '+%m-%d %H:%M'
12-15 05:10
```

是第二天早上五点。她那时候在睡觉。

别人说的钟点，是他手表上的。去翻日志以前，先换过来。有夏令时的地方，冬天和夏天差的还不一样多，让 `date` 去算，不要心算。

### 门上写着别进

有的文件，一开就是 `Permission denied`。那不是坏了，是没打算给你看，里面多半是密码。记下它叫什么，要是真的用得着，去问。请你来看日志，没有请你撬柜子。

还有一种找不到日志的：程序没有写文件，把话交给了 systemd，那是很多 Linux 上专管开机关机的。去它那里要：`journalctl -u 名字 --since "1 hour ago"`，想守着看，加 `-f`。上面别的都在一个小小的容器里敲过，容器里没有 systemd，这一句没有。

老邱第三天回来，半边脸还肿着，先去翻本子。

前两天，风，雨，温度，一格不少。第三天多了一行：灯的开关找到了，在割草机那间。

## 主题 · 第一次登上一台服务器：先认清是哪台，再找日志

### 开始前问

1. 用的是 Mac 还是 Windows？`docker version` 打得出 Client 和 Server 两段吗？
2. 登上过别人的服务器吗，进去先敲了什么？
3. 用过 `grep` 吗？没用过的，先去做“在一堆文件里找一句话”。

这里用一个容器当服务器，不用租，不花钱。第一次要联网下载 `node:24-slim`，三百多 MB。真的服务器，多半是用 `ssh` 登上去，进去以后敲的是一样的。

### 起始代码

一家羽毛球馆的订场网站，球馆在悉尼，人和数据都是编的。今天是 2026 年 12 月 16 日，群里的话：

```text
阿凯（前台）：昨晚八点多有人打电话来，说订不了场，点了几次都是“稍后再试”。
今天早上他再试，又好了。到底怎么了？就他一个人吗？

老唐：网站在 courts-1 那台上。我今天在飞机上，给你开了个号，叫 helper。
只看，别改，别重启。看明白了写给我和小庄，他今天值班，改得了。
```

先敲 `node -v`，要 22.18 以上。`cd` 到平时放练习的地方，新建 `make-courts.mjs`，把下面这段原样存进去：

```js
import { mkdirSync, writeFileSync } from 'node:fs';

const root = 'courts-server';
mkdirSync(root); // 已经有同名的文件夹，就停在这里，不覆盖

writeFileSync(root + '/Dockerfile', `FROM node:24-slim
RUN useradd --system courts && useradd --create-home --shell /bin/bash --groups adm helper
COPY app.mjs /srv/courts/app.mjs
COPY fill.mjs /tmp/fill.mjs
RUN node /tmp/fill.mjs && rm /tmp/fill.mjs
WORKDIR /home/helper
USER courts
CMD ["node", "/srv/courts/app.mjs"]
`);

// 网站本身：有人打开一次，就在日志里写一行
writeFileSync(root + '/app.mjs', `import { appendFileSync } from 'node:fs';
import { createServer } from 'node:http';

const log = (text) => appendFileSync('/var/log/courts/app.log', new Date().toISOString().slice(0, 19) + 'Z ' + text + '\\n');
createServer((req, res) => {
  log('INFO GET ' + req.url.slice(0, 80) + ' 200');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('羽毛球馆，网上订场\\n');
}).listen(3000, () => log('INFO started'));
`);

// 摆好这台服务器：设定，和几天的日志
writeFileSync(root + '/fill.mjs', `import { execSync } from 'node:child_process';
import { mkdirSync, utimesSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const put = (name, text, time) => { writeFileSync(name, text); utimesSync(name, new Date(time), new Date(time)); };
const two = (n) => String(n).padStart(2, '0');
const logs = '/var/log/courts';
mkdirSync(logs, { recursive: true });
mkdirSync('/etc/courts');

put('/etc/courts/courts.env', \`PORT=3000
LOG_DIR=/var/log/courts
# 每天早上九点备份，球馆十点才开门
BACKUP_AT=09:00
\`, '2026-12-14T01:20:00Z');
put('/etc/courts/secret.env', 'DB_PASSWORD=made-up-only\\n', '2026-10-02T03:00:00Z');

for (const day of [13, 14, 15, 16]) {
  const lines = [];
  const add = (h, m, s, text) => lines.push('2026-12-' + day + 'T' + two(h) + ':' + two(m) + ':' + two(s) + 'Z ' + text);
  const last = day === 16 ? 3 : 24;
  const backup = day === 13 ? 17 : 9;
  for (let i = 0; i < last * 12; i += 1) {
    const h = Math.floor(i / 12);
    const m = (i % 12) * 5;
    const s = (i * 7) % 60;
    const who = 'm' + ((i * 11 + day) % 60 + 10);
    const court = (i * 5 + day) % 8 + 1;
    const busy = h === backup && m < 25;
    if (day === 14 && h === 1 && m === 20) add(1, 20, 0, 'INFO settings loaded BACKUP_AT=09:00');
    if (h === backup && m === 0) add(h, 0, 0, 'INFO backup started');
    if (h === backup && m === 25) add(h, 25, 0, 'INFO backup finished');
    if (busy && day !== 13) {
      for (let n = 0; n < (day === 15 ? 3 : 1); n += 1) add(h, m + 1 + n, s, 'ERROR booking failed court=' + ((court + n) % 8 + 1) + ' who=m' + (20 + (m / 5 * 2 + n * 3 + day) % 9) + ' reason=locked');
    } else if (h > 12 && h < 20) {
      if (i % 6 === 0) add(h, m, s, 'INFO GET / 200');
    } else if (i % 10 === 3) add(h, m, s, 'INFO booking failed court=' + court + ' who=' + who + ' reason=taken');
    else if (i % 3 === 1) add(h, m, s, 'INFO booking ok court=' + court + ' who=' + who);
    else add(h, m, s, 'INFO GET /courts/' + court + ' 200');
  }
  const text = lines.join('\\n') + '\\n';
  const end = day === 16 ? '2026-12-16T02:55:00Z' : '2026-12-' + (day + 1) + 'T00:00:00Z';
  if (day === 16) put(logs + '/app.log', text, end);
  if (day === 15) put(logs + '/app.log.1', text, end);
  if (day === 14) put(logs + '/app.log.2.gz', gzipSync(text), end);
  if (day === 13) put(logs + '/app.log.3.gz', gzipSync(text), end);
}
execSync('chown -R courts:adm /var/log/courts && chmod 750 /var/log/courts && chmod 640 /var/log/courts/* && chmod 600 /etc/courts/secret.env');
`);
console.log('好了：cd ' + root);
```

先看看`courts` 和 `courts-server` 这两个名字有没有人用，两句都该只有表头：

```bash
docker ps -a --filter "name=^courts$"
docker images courts-server
```

已经有的，要是上次做这一页留下的，照后面的“清理”收掉再来。不是的，别开它，也别删它，换个名字，后面的都跟着换。

然后一行一行敲：

```bash
node make-courts.mjs
cd courts-server
docker build -t courts-server .
docker run -d --init --name courts --hostname courts-1 -p 127.0.0.1:3100:3000 courts-server
docker exec -it -u helper courts bash
```

最后一句是登上去，提示符变成 `helper@courts-1:~$`。说 `courts` 这个名字已经有人用了，先 `docker ps -a` 看看是不是上次自己留下的；说 3100 被占了，把它换成 3101，先 `docker rm courts` 再开一次。Windows 用 PowerShell。要出来敲 `exit`，服务器照样开着。

### 跳过小题

1. （第 2 步）有 `shop.log`、`shop.log.1`、`shop.log.5.gz` 三个，哪个最旧？
2. （第 3 步）服务器走 UTC，北京早八个钟头。北京的客人说今天早上七点出的错，去日志里找几点？
3. （第 4 步）出错的前一行写着“开始发报表”，是不是就能说，是发报表弄坏的？

### 学完能做到

- 登上一台没见过的服务器，先说得出是哪台、我是谁、钟走哪里的时间。
- 从 `/etc` 和 `/var/log` 出发，找到一个程序的设定和日志，旧的、压缩过的也翻得到。
- 把别人说的钟点换成日志里的，再去找。

### 不讲

SSH 怎么连（在“SSH 密钥”那个主题里）、改权限、看有哪些程序在跑、日志平台。

### 依据

[Linux：文件夹各放什么](https://man7.org/linux/man-pages/man7/hier.7.html)、[tail](https://man7.org/linux/man-pages/man1/tail.1.html)、[less](https://man7.org/linux/man-pages/man1/less.1.html)、[logrotate：日志怎么换本](https://man7.org/linux/man-pages/man8/logrotate.8.html)、[journalctl](https://man7.org/linux/man-pages/man1/journalctl.1.html)、[Docker：进到容器里](https://docs.docker.com/reference/cli/docker/container/exec/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 登上去，认清是哪台、我是谁、钟走哪里的。守着日志，用自己电脑的浏览器打开一次 `http://localhost:3100` | 日志里冒出自己那一行；说得出那一行的钟点，和手表差多少 |
| 2 | 从名字 `courts` 出发，找到设定、程序和日志；日志一共几份，各是哪一天的 | 一张小地图，六行以内；说得出哪个文件打不开，要不要紧 |
| 3 | 把“昨晚八点多”换成日志里的时间，找到那一段。再看前几天有没有 | 说得出哪几分钟、几次、几个人；阿凯那句“就他一个人吗”，有了答案 |
| 4 | 看那一段的前后和设定，说出像是什么原因。写两条话，一条给阿凯，一条给老唐和小庄 | 给阿凯的没有术语；给小庄的写明了要在几点以前改 |

### 清理

不花钱，可是容器还开着。先 `exit`，在自己的电脑上敲 `docker rm -f courts` 和 `docker rmi courts-server`。只删这两个，都是这次建的。文件夹 `courts-server` 可以留着，想再来一次就从 `docker build` 开始。

### 每步怎么带（只给 AI 看）

**通用**
- 他说完“看明白了”以前，别把原因告诉他，也别提醒他去看备份。
- `make-courts.mjs` 是出题的，里面写着答案。请他复制就好，不用读。
- 命令由他自己敲。只看，不改：这个号本来也改不了。

**第 1 步**
- 先讲：还没弄清站在哪儿，先别找东西。
- 必讲：`hostname`、`whoami`、`date`。再 `tail -f /var/log/courts/app.log`，开着它去点网页。
- 该看到：`courts-1`，`helper`，`date` 里写着 UTC。网页一开，多一行 `INFO GET / 200`，浏览器可能还会来要 `/favicon.ico`，再多一行。那一行的钟点是 UTC，今天的日期；它前面的停在 12 月 16 日，是编好的。
- 提示：① `tail -f` 按 Ctrl + C 出来。 ② `less` 会说没有这个命令，这个容器小，没装，也不用去装。 ③ 在英国的冬天，手表和 UTC 一样，看不出差别，请他用 `TZ=Australia/Sydney date` 看球馆现在几点。
- 过关前问：按了 Ctrl + C，网站停了吗？
- 参考答案：没有，停的是 `tail`。再开一次网页还打得开。

**第 2 步**
- 先讲：只知道名字，也能找。习惯会告诉你先去哪几个地方。
- 必讲：`ls -d /*/courts /var/*/courts`，星号是什么都行。
- 该看到：`/etc/courts`、`/srv/courts`、`/var/log/courts`。设定里写着 `PORT`、`LOG_DIR`、`BACKUP_AT`。日志四份：`app.log` 从 16 日零点起，`.1` 是 15 日，`.2.gz` 是 14 日，`.3.gz` 是 13 日，都是 UTC 的零点到零点。
- `/etc/courts/secret.env` 打不开，写着 `Permission denied`。看名字就知道是密码，这次用不着，不要紧，也不用去要。
- 提示：① 设定用 `cat`，不长。 ② 看一份是哪天的，`head -n 1` 看第一行；压缩过的，`zcat 文件 | head -n 1`。 ③ `ls -l` 里的日期，是最后一次写它的时候，不是第一行的。
- 过关前问：想看 12 月 10 日的，有吗？
- 参考答案：没有了，最旧的是 13 日。日志留多久是有人定的，过了就没了，所以出了事要早点来看。
- 他要是在设定里看出了什么，先请他记下来，第 4 步再说。

**第 3 步**
- 先讲：阿凯说的是球馆墙上的钟。
- 必讲：`date -d 'TZ="Australia/Sydney" 2026-12-15 20:00'`，打出来是 `Tue Dec 15 09:00:00 UTC 2026`。所以去找 `T09:`，在 `app.log.1` 里。
- 该看到：`grep -c ERROR app.log.1` 是 15。头一次 09:01:36，最后一次 09:23:04，球馆的钟是 20:01 到 20:23，都写着 `reason=locked`。一共 9 个人。
- 前几天：`zgrep -c ERROR app.log*`，14 日有 5 次，5 个人，也是九点到九点半，没有人打电话来。13 日和 16 日是 0。
- 提示：① 直接找 `T20:`，只有一条失败，`reason=taken`，那是场子已经被订走了，天天都有，不是出事。 ② 数人用 `grep ERROR app.log.1 | grep -oE 'who=m[0-9]+' | sort -u | wc -l`。 ③ `ERROR` 和 `INFO booking failed` 要分开数。
- 过关前问：要是只翻了昨天那一份，会怎么回阿凯？
- 参考答案：会说“就昨晚一次”。其实前天也有，明显是到点就来，今晚多半还会来。

**第 4 步**
- 先讲：两天都在差不多的时候开始，差不多的时候停。到点就来的，去看谁是到点就做的。
- 必讲：`grep -B 1 -m 1 ERROR app.log.1`，头一个错的前一行是 `backup started`，09:00；`backup finished` 是 09:25。设定里 `BACKUP_AT=09:00`，上面写着“每天早上九点备份，球馆十点才开门”。写的人想的是悉尼早上九点，服务器的九点是悉尼晚上八点，正是订场的人最多的时候。
- 什么时候改的：`zgrep settings app.log.2.gz`，14 日 01:20 换上了这份设定；`ls -l /etc/courts` 上也是那个时间。13 日的备份还在 17:00，是悉尼凌晨四点。
- 提示：① 设定那一行井号后面的话，再读一遍，它说的是哪里的九点？ ② 13 日的备份是几点？ ③ 写“像是”，不写“就是”：时间对得上，`locked` 是被锁住了，可是没有真的停掉备份再试一次。
- 给阿凯的样子：“不止他一个。昨晚 8 点 01 分到 8 点 23 分，有 9 个人订不了，前天晚上同一段还有 5 个。今晚 8 点可能还会有，已经请小庄在那以前改。今晚要是有人打来，请他过半小时再试，或者你帮他记下。”
- 给老唐和小庄的样子：“13 日以前备份在 17:00 UTC，14 日改成了 09:00。注释写的是早上九点，可是服务器走 UTC，那是悉尼晚上八点。14、15 两天，订场的 `locked` 错误都在备份开始到结束那 25 分钟里，5 次和 15 次。像是备份锁住了表，没有试过停掉它。建议今晚 8 点以前先改回 17:00，注释里写明 UTC。查的命令附在下面，我什么也没改。”
- 过关前问：要是 `helper` 这个号改得动设定，你会顺手改了吗？
- 参考答案：不会。请我来看，没有请我改；改了还要重启，正有人在用。写清楚，请值班的人来，十分钟的事。
- 再问一句：改回 17:00，就查清楚了吗？
- 参考答案：没有。凌晨四点没有人订场，锁不锁都看不出来。只是先不碍着人，表为什么会被锁，另外开一张票。

### 跳过小题的答案（只给 AI 看）

1. `shop.log.5.gz`，数字越大越旧。
2. 前一天的 23 点。
3. 不能，只能说像。前后挨着，不等于是它引起的，要看是不是每次都这样，最好再停掉它试一次。

### 常见错误（只给 AI 看）

- 直接拿“八点”去找，没找到，就说日志里没有。
- 只看 `app.log`，忘了昨天的已经换了本。
- 把 `reason=taken` 也数进去，说有几十次失败。
- 看到 `Permission denied`，就去找怎么变成 root。
- 把整份日志贴给 AI。真的日志里有客人的东西，挑出要的几行，看过再贴。
- 在容器里看不到 `courts` 这个文件夹：没有加 `-u helper`，或者还站在自己电脑上，敲一次 `hostname`。

### 讲清楚

1. 讲给阿凯听：你查的时候，为什么要先问他，他说的八点是哪里的八点？
2. 英文试一句：You've just logged in to a server you've never seen. What do you do first?

答案要点（只给 AI 看）：

1. 服务器的钟走的是另一个时间，比球馆晚十一个钟头。他说的晚上八点，在那本日志里写着早上九点。不先换过来，翻到的是另一段，会以为没事。
2. I check which machine I'm on, which user I am, and what time zone its clock uses. Then I look in /etc for the settings and /var/log for the logs, including the older compressed ones. I only read until I know what's going on, and I ask before I change anything.

### 下一个主题

这次有一个文件打不开。下一个主题讲谁能碰哪个文件，为什么 `ls -l` 最前面有那么一串横线和字母。
