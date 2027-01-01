---
name: 一台新服务器的头十分钟：钥匙、门、补洞
line: 房子交到手里了。前一个人的钥匙，还开得了门。
need: 有过自己的 SSH 密钥，做过“谁能碰哪个文件”
time: 约 60 分钟
out: 一台只有你进得来的服务器，和一张下回照着做的单子
where: courts-door
checked: 2026-12-31
---
## 讲解

阿棠租下了巷底那间老房子。下午四点，房东把钥匙放在她手里，说，住得开心。

箱子还没有拆。她先绕着房子走了一圈。

### 先数门

前门，后门，厨房边上还有一扇小的，通到隔壁的夹道，门闩是坏的。房东说，哦，那扇，早就不用了。

不用了，不等于关着。

一台新的服务器，也先数一遍门。`ss -ltnp` 列出现在有谁在等人敲门，几号门，是哪个程序。你认得的，留着；说不出是干什么的，去问，去查。多半是上一个人留下来的，他走了，它还在那里答应。

还有一种门在人的名字上：`/etc/passwd` 里谁登得进来，谁的 `authorized_keys` 里还挂着锁。

### 锁换好了，先别关门

换锁的师傅来了。新锁装上，师傅要走，阿棠说等一下。

她站在屋里，门开着，让邻居拿新钥匙从外面试了两回。开得了。她才把门关上。

换登录的办法也这样。先把你的公钥放进去，另开一个窗口，用新钥匙登一次。进得来，再去关旧的那几样：不许用密码，不许直接用 root。手边那个已经登进去的窗口，从头到尾不要关。改设定的时候，已经进来的人不会被赶出去。写错了，还有这一个能改回来。

没有留这一个，写错一个字，就在外面了。云上的机器，多半还有一扇从网页进去的门，先知道它在哪儿，再动手。

### 门上贴着两张条

房东早先在门上贴过一张：可以不锁。阿棠在下面贴了一张：要锁。

送货的来，看见头一张，就进来了。

`sshd` 读设定，是照文件名的次序一张一张往下看，同一句话，头一回看到的算数。下面真的有两张：`10-before.conf` 写着可以用密码，`60-tang.conf` 写着不行。

```text
$ sshd -T | grep passwordauth
passwordauthentication yes
$ mv 60-tang.conf 00-tang.conf
$ sshd -T | grep passwordauth
passwordauthentication no
```

写了，不等于算数。`sshd -T` 会把最后算数的那一份念出来，看它，别看自己写的那张。

### 院墙和那扇小门

防火墙是院墙。墙上只留一个口，别的敲都敲不响。

砌墙也有次序，先把自己要走的那个口留好，再砌。倒过来，砌完发现人在外面。

有了墙，那扇坏了门闩的小门，还是要去钉上。墙哪天拆了一段，它还在。所以不用的程序，停掉；墙，是第二层。

有一样会从墙上头过去。用 Docker 开的口，默认不走这道墙的规则，`ufw` 上写着不让进，外面照样进得来。所以只给自己看的，开的时候写成 `127.0.0.1:8080:8080`。

### 补洞这件事，交代给谁

住进去以后，墙会裂，瓦会松。没有人能每天爬上去看。

软件也一样，今天好好的，下个月有人发现一个洞，补丁当天就出来了，装没装，是你的事。Debian 和 Ubuntu 上，有个 `unattended-upgrades`，每天自己去看，把补安全的那些装上。只是有的补丁，要重开机器才算数，它默认不敢自己重开，得有人挑个时间。

做完这些，天黑了。阿棠把走过的那一圈写在纸上，门几扇，锁换了几把，谁还有钥匙，贴在冰箱旁边。

箱子还是没有拆。她烧了壶水，坐在箱子上喝。

## 主题 · 一台新服务器的头十分钟：钥匙、门、补洞

### 开始前问

1. 用 SSH 登过一台服务器吗？用的是密码还是钥匙？
2. 把自己锁在外面过吗？后来怎么进去的？
3. `docker version` 打得出 Client 和 Server 两段吗？`ssh -V` 呢？

用一个容器当新服务器，不花钱，只有你这台电脑连得到。钥匙当场造一把练习用的，不碰你平时那把。`node:24-slim` 没有用过的，要先下载三百多 MB，做镜像的时候再装几个工具，二三十 MB。

### 起始代码

一家羽毛球馆换了新服务器，人和数据都是编的。老唐说：

```text
老唐：机器是老吴用过的，他上个月走了。清一清再放网站上去。
先保证只有你进得来，别的门都关上。
千万别把自己关在外面，真关在外面了，从控制台进。
```

`cd` 到平时放练习的地方，新建文件夹 `courts-door`，已经有同名的，先看看里面是什么，别覆盖。里面放四个文件。

`desk.mjs`，老吴留下来的：

```js
import { createServer } from 'node:http';

// 上一个人留下来的：不用登录，就看得到今天的名单
createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('今天的名单：3 号场 林，5 号场 陈\n');
}).listen(8080);
```

`start.sh`，把这台机器摆成老吴走的时候的样子，要用 LF 换行：

```bash
# 摆好这台机器，不用读
install -d /run/sshd
if [ ! -d /home/olduser/.ssh ]; then
  install -d -m 700 -o olduser -g olduser /home/olduser/.ssh
  ssh-keygen -q -t ed25519 -N '' -C 'laowu-laptop' -f /tmp/old
  install -m 600 -o olduser -g olduser /tmp/old.pub /home/olduser/.ssh/authorized_keys
  rm /tmp/old /tmp/old.pub
fi
runuser -u nobody -- node /srv/desk.mjs &
exec /usr/sbin/sshd -D -e
```

`ssh.conf`，练习用的登录设定，不碰你自己的 `~/.ssh`：

```text
Host new
  HostName 127.0.0.1
  Port 2222
  User ayuan
  IdentityFile ./key
  IdentitiesOnly yes
  UserKnownHostsFile ./known_hosts
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssh-server sudo ufw iproute2 procps unattended-upgrades && rm -rf /var/lib/apt/lists/*
RUN useradd --create-home --shell /bin/bash olduser && echo 'PermitRootLogin yes' > /etc/ssh/sshd_config.d/10-old.conf
COPY desk.mjs /srv/
COPY start.sh /root/
CMD ["bash", "/root/start.sh"]
```

先看看`courts-door` 这个名字有没有人用，两句都该只有表头：

```bash
docker ps -a --filter "name=^courts-door$"
docker images courts-door
```

已经有的，要是上次做这一页留下的，照后面的“清理”收掉再来。不是的，别开它，也别删它，换个名字，后面的都跟着换。

然后：

```bash
docker build -t courts-door .
docker run -d --init --name courts-door --hostname courts-new --cap-add NET_ADMIN --cap-add NET_RAW -p 127.0.0.1:2222:22 -p 127.0.0.1:8081:8080 courts-door
```

两个 `--cap-add` 是让它在自己里面砌得了防火墙，碰不到你电脑的。`docker exec -it courts-door bash` 就当是云上网页里的那个“控制台”，不经过 SSH，关在外面的时候从这里进。

### 跳过小题

1. （第 1 步）`ss -ltnp` 上有一行 `127.0.0.1:5432`，有一行 `0.0.0.0:9000`。先去弄清哪一行？
2. （第 2 步）你把“不许用密码”写进设定，重新载入了，没有报错。怎么知道它真的算数？
3. （第 3 步）`ufw` 上只放行了 22，同事用 `docker run -p 6379:6379` 开了一个 Redis。外面连得到吗？

### 学完能做到

- 登上一台别人用过的机器，数得出几扇门、谁还有钥匙。
- 换成只用自己的钥匙登录，全程留着一条退路。
- 砌好防火墙，从外面试过；说得出补丁谁来装，什么时候重开。

### 不讲

云上的安全组（在“租一台服务器”那个主题里）、怎么造和保管 SSH 密钥（在“SSH 密钥”里）、换 SSH 的端口、有人已经钻进来了怎么办。

### 依据

[sshd 的设定，同一句以头一个为准](https://man.openbsd.org/sshd_config)、[Mozilla：SSH 怎么设](https://infosec.mozilla.org/guidelines/openssh)、[Ubuntu：防火墙](https://documentation.ubuntu.com/server/how-to/security/firewalls/)、[Docker：开的口会绕过 ufw](https://docs.docker.com/engine/network/packet-filtering-firewalls/)、[Debian：自己装补丁](https://wiki.debian.org/UnattendedUpgrades)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 从控制台进去，只看不改：几扇门，谁登得进来，谁的钥匙还挂着 | 写下一张单子：留的、关的、要去问的 |
| 2 | 建自己的用户，放好练习的钥匙，从外面登进去。再关掉密码和 root | 新窗口进得来；`sshd -T` 念出来的是你要的；root 和老吴都被挡在外面 |
| 3 | 停掉老吴那个网页，砌防火墙，从自己电脑上敲一敲 | 22 进得去；8080 敲不开；重开一次机器，再查一遍 |
| 4 | 看补丁会不会自己装，写一张单子给下回用 | 单子不超过十行，次序不会把人关在外面 |

### 清理

不花钱，可是容器还开着。在自己的电脑上敲 `docker rm -f courts-door` 和 `docker rmi courts-door`，再删掉文件夹里的 `key`、`key.pub`、`known_hosts`。只删这几样，都是这次建的。

### 每步怎么带（只给 AI 看）

**通用**
- 你不要看 `key` 里面，也不要请他贴出来。`key.pub` 可以看。
- 每次改设定以前，先问：要是写错了，你从哪儿进？
- 下面这些命令只用在这个练习容器里。对方要拿去真的服务器上做，先停下来，照这个次序，前三样都亲眼看见了，才关旧的：
  1. 云上网页里的控制台，真的登进去一次。
  2. 新用户的钥匙放好，旧窗口不关，另开窗口登得进。
  3. 在新窗口里敲 `sudo whoami`，打出来的是 `root`。
  4. 再关 root 和密码，重新载入用 `sudo systemctl reload ssh`。`AllowUsers` 只写一个人，别的人和自动部署也进不来了，先问清还有谁要进。

**第 1 步**
- 先讲：只看，记下来。
- 几扇门：`ss -ltnp`，该看到 22 是 `sshd`，8080 没有写名字。加上 `ps -eo user,args | grep '[d]esk'`，看得到 `/srv/desk.mjs`。在自己电脑上打开 `http://127.0.0.1:8081`，不用登录就看得到名单。
- 谁登得进来：`getent passwd | grep -E 'sh$'`，有 `root`、`node`、`olduser`。
- 谁的钥匙：`cat /home/*/.ssh/authorized_keys`，`olduser` 那里挂着一把，末尾写着 `laowu-laptop`。
- 现在怎么登：`sshd -T | grep -E '^(permitrootlogin|passwordauthentication) '`，两样都是 `yes`。
- 提示：① `0.0.0.0` 和 `*` 是谁都敲得到，`127.0.0.1` 只有机器自己。 ② `node` 那个用户是镜像带来的，没有密码也没有钥匙，记下来就好。
- 过关前问：老吴的密码改掉了，他还进得来吗？
- 参考答案：进得来，他用的是钥匙。改密码管不着 `authorized_keys`。

**第 2 步**
- 先讲：先开新的，再关旧的。控制台那个窗口一直开着。
- 造钥匙，在自己电脑上：`ssh-keygen -t ed25519 -C practice -f key`。练习用的，口令可以空着；真的要起一句。
- 建用户，在控制台里：
  - `useradd --create-home --shell /bin/bash --groups sudo ayuan`
  - `install -d -m 700 -o ayuan -g ayuan /home/ayuan/.ssh`
  - 在自己电脑上，`docker cp key.pub courts-door:/home/ayuan/.ssh/authorized_keys`
- 登一次：`ssh -F ssh.conf new`。头一回会问指纹，在控制台里敲 `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`，对得上再答 `yes`。
- 登得进和被拒绝都有可能，要看拷进去的文件算谁的，每台电脑不一样。先请他在控制台里看 `ls -ln /home/ayuan/.ssh`，说出是谁的、谁能改，再在自己电脑上看 `docker logs --tail 3 courts-door`。写着 `bad ownership or modes` 的，是文件算在一个不认得的用户头上，`sshd` 不认；算在 root 头上的，它认。没被拒绝也对，不用去弄坏它。两种都补上 `chown ayuan:ayuan` 和 `chmod 600`，再登一次。
- 给 `sudo`：没有密码的用户用不了，练习里图快，写一行 `ayuan ALL=(ALL) NOPASSWD: ALL` 到 `/etc/sudoers.d/ayuan`，`chmod 440`，`visudo -c` 查一遍。说清楚换来的是什么：拿到这把钥匙的人，就等于 root。真的服务器上别照抄这一行，用 `passwd` 给新用户设一个密码，`sudo` 的时候再打。
- 关旧的：在自己电脑上写 `50-mine.conf`，三行，`PermitRootLogin no`、`PasswordAuthentication no`、`AllowUsers ayuan`，`docker cp` 到 `/etc/ssh/sshd_config.d/`。
- 载入以前先查：`sshd -t` 没有话说，就是没有写错字。再 `sshd -T | grep -E '^(permitrootlogin|passwordauthentication|allowusers) '`。`permitrootlogin` 还是 `yes`！请他自己找，`10-old.conf` 排在前面。改名叫 `00-mine.conf`，再查，三样都对。
- 载入：`kill -HUP $(cat /run/sshd.pid)`。控制台不关，另开窗口 `ssh -F ssh.conf new` 登一次。
- 从外面试别人：`ssh -F ssh.conf -l root -o PreferredAuthentications=none new`，关以前写着 `(publickey,password)`，关以后只剩 `(publickey)`。
- 老吴：`usermod --expiredate 1 olduser`，把他的 `authorized_keys` 改名。先别删用户，他的文件夹里也许有球馆要的东西，问过老唐再说。
- 过关前问：为什么 `sshd -t` 没有话说，设定还是不对？
- 参考答案：它只看写得通不通，不看是不是你要的意思。两句都写得通，头一句算数。

**第 3 步**
- 先讲：先关程序，再砌墙。
- 停掉：问过老唐，没有人用。`pkill -f desk.mjs`，再把 `start.sh` 里开它的那一行删掉，不然重开又有了。想看墙管不管用，可以先砌墙，再停它。
- 砌墙，次序不能反：`ufw allow 22/tcp`，`ufw enable`，它会问会不会断开，答 `y`。`ufw status verbose` 写着 `deny (incoming)`，放行的只有 22。
- 从自己电脑上敲：`ssh -F ssh.conf new` 进得去。没停 `desk.mjs` 的，`http://127.0.0.1:8081` 一直转，最后说超时；在容器里面自己敲 8080，还有人应。墙是对外面的人砌的。
- 提示：① 一直转和“拒绝连接”不一样，前一个是墙不出声，后一个是门在，没有人。 ② 重开以后，这个容器里的墙不会自己回来，因为里面没有 systemd 去开它；`ufw status` 写着 `inactive`，再 `ufw enable` 一次就好，放行的 22 它还记得。真的服务器上会自己起来，也要查一遍。
- 过关前问：有了墙，为什么还要停掉 `desk.mjs`？
- 参考答案：墙会有人改，也会像刚才那样没有起来。它本来就没有人用，停掉就不用再想它。

**第 4 步**
- 先讲：补丁分两件事，装上，和重开以后算数。
- 看：`cat /etc/apt/apt.conf.d/20auto-upgrades`，两行都是 `"1"`。`unattended-upgrade --dry-run -v`，写着它只从哪几处装，这里没有新的索引，所以说没有要装的。`grep -n 'Automatic-Reboot ' /etc/apt/apt.conf.d/50unattended-upgrades`，默认是 `false`。
- 说清楚：容器里没有 systemd，每天那一次不会真的跑。真的服务器上，`systemctl list-timers 'apt-*'` 看得到下一次是几点，`/var/log/unattended-upgrades/` 里有装过什么，要重开的时候会有 `/var/run/reboot-required`。
- 单子的样子：

  ```text
  1. 找到控制台那扇门，进得去再往下
  2. 数门：ss -ltnp；数人：谁登得进来，谁的钥匙挂着
  3. 建自己的用户，放公钥，另开窗口登一次，sudo 试一次
  4. 关密码、关 root，sshd -t，再看 sshd -T
  5. 旧窗口不关，新窗口再登一次
  6. 前一个人：停用，收走钥匙，东西先留着
  7. 不用的程序停掉，开机那里也拿掉
  8. 先放行 22，再开防火墙，从外面敲一敲
  9. 补丁会自己装；每个月第二个星期三早上六点，看要不要重开
  10. 重开一次，从第 2 条再看一遍
  ```

- 过关前问：把 SSH 的端口从 22 换成别的，算不算一条？
- 参考答案：日志会清静一点，乱敲的人少了，真的想找的人几秒就找到。可以做，不能拿它代替前面任何一条。

### 跳过小题的答案（只给 AI 看）

1. `0.0.0.0:9000`，谁都敲得到。前一行只有机器自己连得到。
2. `sshd -T` 看算数的那一份，再从外面试一次，看它还说不说 `password`。
3. 多半连得到，Docker 开的口绕过 `ufw`。开的时候写成 `127.0.0.1:6379:6379`，或者在云上的安全组里挡。

### 常见错误（只给 AI 看）

- 关了密码，才发现公钥没有放对，窗口也关了。
- 只看自己写的那个文件，没有看 `sshd -T`。
- 先 `ufw enable`，再放行 22。
- 前一个人的密码改了，钥匙还挂着。
- 直接 `userdel -r`，球馆要用的文件一起没了。

### 讲清楚

1. 讲给老唐听：为什么花了一个钟头，才把网站放上去？
2. 英文试一句：You've just been given a server someone else used. What do you do first?

答案要点（只给 AI 看）：

1. 老吴走了一个月，他的钥匙还开得了门，今天的名单不用登录就看得到。先把这两样关上，再放网站。中间每一步都留着一扇能回来的门，所以慢一点。
2. First I check I have console access in case I lock myself out. Then I list what's listening and who can log in. I add my own user and key, test it from a second window, and only then turn off password and root login. I check the effective config with sshd -T, stop anything nobody uses, set up the firewall, and make sure security updates are installed and reboots are planned.

### 下一个主题

这一组到这里为止。从头再走一遍，这回不看步骤，只看你自己写的那张单子，看哪一条写得不够清楚。
