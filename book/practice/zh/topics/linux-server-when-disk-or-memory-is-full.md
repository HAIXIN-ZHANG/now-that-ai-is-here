---
name: 硬盘满了，内存满了：先看是谁占着
line: 名字从牌子上擦掉了，柜子还是打不开。
need: 会登上一台服务器看日志，用 Docker 开过容器
time: 约 55 分钟
out: 腾出来的 33 MB，一条补好的订场记录，和一句“下次在满以前就知道”
where: courts-full
checked: 2026-12-31
---
## 讲解

社区游泳馆的更衣室，进门有一块白板，谁用了几号柜，自己写上去。

礼拜六下午，管更衣室的赵伯看了看白板，还空着一半。可是客人说，柜子全锁着，一个也开不了。

### 数白板，还是数柜子

服务器的硬盘也有两种数法。`du` 是照着文件的名字，一个一个加起来，数的是白板。`df` 是问硬盘还剩多少地方，数的是柜子。

平时两个差不多。有一天差很远：

```text
$ df -h /srv/pool
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           8.0M  4.8M  3.3M  60% /srv/pool
$ du -sh /srv/pool
4.0K	/srv/pool
```

占掉的快五兆，照名字加起来，才四千个字节。

赵伯想起来，早上他嫌白板太乱，把下水半天没回来的那几个人的名字，擦了。

名字擦了，人还在水里，钥匙还套在手腕上。

删一个文件，擦掉的是名字。要是有个程序正开着它，里面的东西就还在，地方也还占着，等那个程序放手，才真的空出来。所以才有这样的事：删了最大的那个日志，硬盘一点没松。

### 找到钥匙在谁手上

每个程序开着哪些文件，Linux 都记着。名字已经擦掉的，后面会写上 `(deleted)`：

```text
$ find /proc/[0-9]*/fd -lname '*(deleted)' -printf '%p -> %l\n' 2>/dev/null
/proc/10/fd/17 -> /srv/pool/towels.log (deleted)
```

10 号程序手里还拿着。装了 `lsof` 的机器，敲 `lsof +L1` 也看得到。

办法是请他上来，把柜子交出来。程序重开一次，手就松了。有的程序听得懂一句“换一本新的写”，连停都不用停。

最好是一开头就别去擦名字。要腾地方，把里面的东西倒掉，名字留着：`: > towels.log`。写日志的程序多半是接着末尾写的，倒空以后，它从头写起。

### 满了以后，写到一半

柜子不够，客人会走。硬盘不够，程序不一定走，它可能话说到一半。

一行记录，写到第二十个字，没地方了，就停在那里。腾出地方以后，下一行接着写，两行粘成一行。所以腾完地方，事情还没完，要去看看满的那一会儿，最后写的是什么。

也有时候 `df` 说还有地方，就是建不了新文件。那多半是小文件太多，号码牌发完了，敲 `df -i` 看。

### 水里人太多了

内存是另一回事。不是柜子，是泳池。

池子装得下多少人，是有数的。再有人往里跳，总得有一个人上来。Linux 不商量，它挑一个，多半是最占地方的那个，直接拎出去。那个程序来不及说话，日志里没有遗言，只在敲它的那个窗口，留下一个词：

```text
Killed
```

退出的号码是 137。看到 137，先想到有人把它拎走了，然后去问是不是内存，机器自己有记录。

被拎走的，不一定是惹事的。池子边上那位，躺在一张很大的气垫上，安安静静漂了一下午，也算最占地方。

看还剩多少，别看 `free` 那个数。Linux 会把空着的内存拿来放刚看过的文件，谁要用，马上让出来，所以 `free` 常年都很小。要看的是 `available`，还拿得出多少。

### 腾完以后

地方腾出来了，日志还在长，下个月同一天，又满。日志要有人定期换本，旧的只留几本。谁一次把整年的账都抱进怀里，就改成写一页，交出去一页，再写下一页。

再立一块牌子，到八成就喊人，别等到满。

傍晚，最后一个客人上岸，把钥匙从手腕上褪下来，去开十七号柜。毛巾还在里面。

他看了一眼白板，问，我的名字呢？

## 主题 · 硬盘满了，内存满了：先看是谁占着

### 开始前问

1. 用的是 Mac 还是 Windows？`docker version` 打得出 Client 和 Server 两段吗？
2. 电脑提示过“空间不足”吗？那次先删了什么？
3. `Permission denied` 和“硬盘满了”，程序说的话会一样吗？

用一个容器当服务器，给它一块只有 40 MB 的盘，256 MB 内存，都很容易满。不花钱，也不会占满自己的电脑。`node:24-slim` 没有用过的，要先下载三百多 MB。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
阿凯（前台）：订不了场，每个人都是“稍后再试”。网站打得开。

小庄：盘满了。我看有个 debug.log 最大，删掉就好了吧？

老唐：先别急。订场记录也在那块盘上，一行都不能少。
还有一件：年底做收据的那个程序，昨晚跑到一半自己没了，
什么也没说。顺便看一眼。
```

`cd` 到平时放练习的地方，新建文件夹 `courts-full`，已经有同名的，先看看里面是什么，别覆盖。里面放三个文件。

`Dockerfile`：

```dockerfile
FROM node:24-slim
COPY app.mjs receipts.mjs /srv/courts/
CMD ["node", "/srv/courts/app.mjs"]
```

`receipts.mjs`：

```js
// 年底了，每一次订场做一张收据，一张 4 KB
const pages = [];
for (let n = 1; n <= 60000; n += 1) {
  pages.push(Buffer.alloc(4096, '收据 ' + n + ' '));
}
for (const page of pages) process.stdout.write(page);
```

`app.mjs`，前面一大段是把盘填满，不用细看，最后两段要看：

```js
import { appendFileSync, mkdirSync, openSync, closeSync, writeSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';

const home = '/var/lib/courts';
const line = (n) => '2026-12-' + String(n % 16 + 1).padStart(2, '0') + ' court=' + (n % 8 + 1) + ' who=m' + (n * 11 % 900 + 100) + ' ok\n';

// 摆好这台机器：订场记录，三份备份，和一本一直在写的调试日志
mkdirSync(home + '/backups', { recursive: true });
mkdirSync(home + '/logs', { recursive: true });
const book = Array.from({ length: 60000 }, (_, n) => line(n)).join('');
writeFileSync(home + '/bookings.txt', book);
for (const day of [13, 14, 15]) writeFileSync(home + '/backups/bookings-12-' + day + '.txt', book);
let log = openSync(home + '/logs/debug.log', 'a');
try {
  for (;;) writeSync(log, 'DEBUG 这一行没有人看 '.repeat(40) + '\n');
} catch (error) {
  console.log('日志写不进去了：' + error.code);
}
let today = 0;
try {
  for (;; today += 1) appendFileSync(home + '/bookings.txt', '2026-12-16 court=' + (today % 8 + 1) + ' who=m' + (today * 7 % 900 + 100) + ' ok\n');
} catch (error) {
  console.log('今天订了 ' + today + ' 次，下一次没写进去：' + error.code);
}

createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.url !== '/book') return res.end('羽毛球馆，网上订场\n');
  try {
    appendFileSync(home + '/bookings.txt', '2026-12-16 court=3 who=m777 ok\n');
    res.end('订上了\n');
  } catch (error) {
    console.log('订场没写进去：' + error.code);
    res.end('稍后再试\n');
  }
}).listen(3000, () => console.log('开了'));

// 收到 HUP，把日志重新开一本
process.on('SIGHUP', () => {
  closeSync(log);
  log = openSync(home + '/logs/debug.log', 'a');
  console.log('日志换了新的一本');
});
```

先看看`courts-full` 这个名字有没有人用，两句都该只有表头：

```bash
docker ps -a --filter "name=^courts-full$"
docker images courts-full
```

已经有的，要是上次做这一页留下的，照后面的“清理”收掉再来。不是的，别开它，也别删它，换个名字，后面的都跟着换。

然后：

```bash
docker build -t courts-full .
docker run -d --init --name courts-full --hostname courts-1 --tmpfs /var/lib/courts:size=40m -m 256m --memory-swap 256m -p 127.0.0.1:3500:3000 courts-full
docker logs courts-full
```

浏览器打开 `http://localhost:3500/book`，就是订一次，这时写着“稍后再试”。登上去用 `docker exec -it -w /var/lib/courts courts-full bash`。说 3500 被占了，换成 3501，先 `docker rm courts-full` 再开一次。

那块 40 MB 的盘其实是内存做的，容器一停，里面的就没了。所以做完以前，不要停它，也不要重开。

### 跳过小题

1. （第 2 步）删掉一个 2 GB 的日志，`df` 一点没变。最可能是什么？
2. （第 3 步）硬盘满过十分钟，现在腾出来了，网站也好了。还要去看什么？
3. （第 4 步）程序忽然没了，日志停在半路，退出的号码是 137。先往哪儿想？

### 学完能做到

- 用 `df` 看满没满，用 `du` 找是谁，两个对不上，找得到谁还拿着。
- 腾地方以前，分得清哪些能删、哪些要问、哪些不能碰。
- 看到 137，找得到内存不够的证据，再把程序改成不用一次全抱着。

### 不讲

给云上的硬盘加大、LVM、swap 怎么调、Node.js 自己的内存上限怎么设。

### 依据

[df](https://man7.org/linux/man-pages/man1/df.1.html)、[du](https://man7.org/linux/man-pages/man1/du.1.html)、[unlink：名字没了，开着的还在](https://man7.org/linux/man-pages/man2/unlink.2.html)、[logrotate：日志怎么换本](https://man7.org/linux/man-pages/man8/logrotate.8.html)、[free 和 available](https://man7.org/linux/man-pages/man1/free.1.html)、[Node.js：write 回答 false 的时候](https://nodejs.org/api/stream.html#event-drain)、[Docker：内存的上限](https://docs.docker.com/engine/containers/resource_constraints/)、[Linux：cgroup 里的 memory.events](https://docs.kernel.org/admin-guide/cgroup-v2.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 只看，不删。盘满到几成，是谁占的，从大到小列出来，每样写上：能删、要问、不能碰 | 四样东西都分好了；说得出为什么网站打得开、场订不了 |
| 2 | 照小庄说的，删掉 `debug.log`，先猜 `df` 会变成多少。没松，就找出是谁拿着，不停网站，让它放手 | `df` 从 100% 降到两成以下，网站一直开着 |
| 3 | 再订一次，然后看 `bookings.txt` 最后几行。把坏的那一行修好，修以前先留一份 | 每一行都是完整的；说得出哪一次订场只剩半行 |
| 4 | 跑一次 `node /srv/courts/receipts.mjs`，接上 `wc -c` 数一共几个字节，它会半路没了，找出为什么；改到跑得完。最后写三句给老唐 | 打出 245760000；说得出下次怎么在满以前就知道 |

### 清理

不花钱，可是容器还开着。先 `exit`，在自己的电脑上敲 `docker rm -f courts-full` 和 `docker rmi courts-full`。只删这两个，都是这次建的。

### 每步怎么带（只给 AI 看）

**通用**
- 删任何东西以前，请他先说：这是什么，还有没有第二份，谁在用。
- 不用 `rm -rf`，这里一个文件一个文件来。
- 他想重开容器，拦一下：这块盘是内存做的，一停，订场记录就没了。真的服务器重开一次，盘上的还在，拿着文件的手也会松，可是网站要停一下。

**第 1 步**
- 先讲：先弄清是哪块盘、满到几成。一台机器常有好几块。
- 必讲：`df -h .`，再 `du -ah . | sort -rh | head`。
- 该看到：40M，用了 100%。`logs/debug.log` 33M，三份备份各 1.8M，`bookings.txt` 1.8M。
- 分法：调试日志能倒掉；备份要问老唐，三份都是哪天的、别处还有没有；`bookings.txt` 不能碰。
- 网站打得开，是因为首页不用写；订场要写一行，写不进去。`docker logs courts-full` 里有 `ENOSPC`，意思是没地方了。
- 提示：① `du` 从 `/` 开始找会很久，从满的那块盘的文件夹开始。 ② `df -i .` 看一眼，才用了百分之一，这次不是号码牌的事。
- 过关前问：删掉三份备份，也能腾出 5 MB，为什么不先删它们？
- 参考答案：正在出事的时候，备份最可能用得上。先动没有人会用的。

**第 2 步**
- 先请他猜，再敲 `rm logs/debug.log`。
- 该看到：`df` 还是 100%，`du` 变成 7.2M 上下。两边差了 33 MB。
- 必讲：`find /proc/[0-9]*/fd -lname '*(deleted)' -printf '%p -> %l\n' 2>/dev/null`，打出来的路径里，`/proc/` 后面那个数字就是程序的号，一个很小的数，每个人的可能不一样。
- 这个网站听得懂 `HUP`，收到就把日志重新开一本，`app.mjs` 最后一段写着。`kill -HUP 那个号`。名字叫 `kill`，其实是递一句话，递的是 `HUP`，不是叫它停。
- 该看到：`df` 变成 18%，`logs/debug.log` 又有了，是空的。网站没停过。
- 提示：① 递话以前，先看清那个号是谁：`tr '\0' ' ' < /proc/号/cmdline`。 ② 不是每个程序都这样听 `HUP`，很多一听到就停了，要先查它的说明。 ③ 已经删了名字，又不能重开的，可以把它手里那份倒空：`: > /proc/号/fd/那个数`。
- 过关前问：早知道这样，一开头该敲什么？
- 参考答案：`: > logs/debug.log`，倒空，不删名字，一步就好。这个网站是接着末尾写的，倒空以后从头写起；有的程序记着自己写到哪一格，倒空以后，文件看着还是那么大，要看它是怎么开的。

**第 3 步**
- 先讲：能订了，不等于刚才没有坏。
- 该看到：再订一次，写着“订上了”。`tail -n 2 bookings.txt`，最后一行像这样，两行粘在了一起：

  ```text
  2026-12-16 court=6 who=m919 ok
  2026-12-16 court=7 who2026-12-16 court=3 who=m777 ok
  ```

- 修：先 `cp bookings.txt /root/bookings-before.txt`，留在别的盘上。把半行和后面那行分开，半行另存一个文件，不要补一个猜的名字上去。`sed -i 's/who2026/who\n2026/' bookings.txt`，再把只有半行的那一行拿出来，记进 `half.txt`。
- 找有没有别的：`grep -vnE '^2026-12-[0-9]{2} court=[0-9] who=m[0-9]+ ok$' bookings.txt`，什么也不打，才算全好。
- 提示：① 那半行的人，看到的是“稍后再试”，所以多半以为没订上。 ② 16 号最后一个完整的，是第几号场？
- 过关前问：程序怎么写，才不会留下半行？
- 参考答案：读的时候认得出坏行，跳过并记下来；要紧的放数据库，它会保证一条要么整条在，要么不在。先写一份新的再换名字，也是一种，适合整个文件重写的时候。

**第 4 步**
- 先讲：什么也没说就没了，去问机器。
- 该看到：`wc` 打出 0。改成 `node /srv/courts/receipts.mjs > /dev/null; echo $?`，写着 `Killed`，137。
- 证据：`cat /sys/fs/cgroup/memory.events`，`oom_kill` 从 0 变成了 1，再跑一次变 2。在自己电脑上，`docker inspect courts-full --format '{{.State.OOMKilled}}'` 是 `true`。真的服务器上看 `dmesg` 或 `journalctl -k`，找 `Out of memory`。
- 订场网站还开着，被拎走的是做收据的，它抱得最多。换一天，被拎走的可能是网站。
- 改法：六万张不要先放进 `pages`，做一张，写一张，再等它写出去。改在自己电脑上的文件，然后 `docker cp receipts.mjs courts-full:/srv/courts/receipts.mjs`，不用重开容器。
- 只改成循环里直接 `write`，多半还是半路没了，只出来几十 MB：做得比对面收得快，没写出去的还堆在内存里。`write` 回答 `false`，意思是先别给了，等到 `drain` 再接着给。改好的样子，只用来对照：

  ```js
  import { once } from 'node:events';

  for (let n = 1; n <= 60000; n += 1) {
    const page = Buffer.alloc(4096, '收据 ' + n + ' ');
    if (!process.stdout.write(page)) await once(process.stdout, 'drain');
  }
  ```

- 该看到：245760000，正好六万乘 4096。连着跑三次都是这个数，才算数。
- 提示：① 六万张，一张 4 KB，一共多少？ ② 上限是多少，网站自己和那块盘已经用了多少？ ③ `memory.max` 是上限，`memory.current` 是现在。
- 过关前问：把内存加到 1 GB，也跑得完。为什么不加？
- 参考答案：今年够了，明年十二万张又不够。先看能不能不用抱着；非抱不可，再加。
- 给老唐的样子：“调试日志 33 MB 把盘占满了，已经放开，现在用了 18%，网站没停。有一次订场只写进去半行，16 号，7 号场，不知道是谁，那个人看到的是‘稍后再试’，记在 `half.txt`，请阿凯问一声。收据程序是内存超了被系统停掉的，改成做一张、写出去一张，连着三次都跑完了。以后调试日志关掉，别的日志每天换本，只留七天；盘到 80% 就发消息给值班的，还没做，请排一张票。”

### 跳过小题的答案（只给 AI 看）

1. 还有程序开着它。找到那个程序，让它重新开一次日志，或者重开它。
2. 满的那十分钟里写的东西，有没有只写了一半、或者根本没写进去的。
3. 被系统停掉的，先看是不是内存不够。137 只说明是被强行停的，也可能是有人敲了 `kill -9`，所以要找证据。

### 常见错误（只给 AI 看）

- 看到最大的就删，没有先问是谁在用。
- 腾出地方就走了，没有去看最后写的那几行。
- 看到 `free` 很小，就说内存不够。要看 `available`。
- 137 一律当成内存不够，没有去看 `oom_kill`。
- 用 `du -sh /*` 从头扫，满着的机器更慢了。

### 讲清楚

1. 讲给小庄听：那个日志明明删掉了，盘怎么还是满的？
2. 英文试一句：A server's disk is full. You delete the biggest log, but df still says 100%. What's going on?

答案要点（只给 AI 看）：

1. 你删掉的是名字。网站还开着那个文件，里面的东西就还占着地方。让它把日志重新开一本，地方才真的空出来。下次先倒空，别删。
2. Deleting a file only removes its name. If a process still has it open, the space isn't freed until the process closes it. I'd find that process with lsof +L1 or in /proc, then ask it to reopen its log or restart it. After that I'd check what was being written while the disk was full, because some records may be cut in half.

### 下一个主题

网站自己倒下、机器重开，谁来把它再开起来？下一个主题把它交给 systemd。
