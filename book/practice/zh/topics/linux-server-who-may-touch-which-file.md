---
name: 谁能碰哪个文件：别再敲 777
line: 门卸了，拿东西是方便。那坛老酒也没了。
need: 会登上一台服务器，用 Docker 开过容器
time: 约 50 分钟
out: 一个谁该进、谁不该进都试过的文件夹，和一张写着为什么的小表
where: courts-files
checked: 2026-12-31
---
## 讲解

太婆家后院有个菜窖，往下走七级。门上挂一张单子，写着里面有几坛。

窖是太婆的，菜是一家人的，隔壁来串门的，站在院子里，进不去。

这三种人，Linux 也只分这三种。

### 坛子上的牌子

```text
$ ls -l
-rw-r----- 1 taipo jia  7 Dec 30 18:31 plum
-rw-r----- 1 taipo jia 10 Dec 30 18:31 radish
-rw------- 1 taipo jia 22 Dec 30 18:31 wine
```

中间两个名字，`taipo` 是主人，`jia` 是一个组，家里人都在里面。前面那串，头一格说这是什么，横线是文件，`d` 是文件夹。后面九格，三个三个看：主人能做什么，组里的人能做什么，别的人能做什么。

`r` 是看，`w` 是改，`x` 是当程序跑。没有的，画一条横线。

梅子和萝卜，太婆能改，家里人能看，外人不行。老酒只有太婆自己碰得到。阿明是家里人，去试了试：

```text
$ cat radish
酸萝卜
$ cat wine
cat: wine: Permission denied
```

有时候写成数字，也是一样的话。看算 4，改算 2，跑算 1，加起来，一种人一个数。`640` 就是梅子那一行，`600` 就是老酒那一行。

### 窖门上的，是另一回事

文件夹也有这九格，意思要换一换。

`r` 是看得见门上那张单子。`x` 是下得去。`w` 是能往里添，也能往外扔。

有一回门上只给家里人留了 `r`。阿明把单子念得清清楚楚，三坛，就是下不去：

```text
$ ls /srv/cellar
plum
radish
wine
$ cat /srv/cellar/radish
cat: /srv/cellar/radish: Permission denied
```

所以打不开一个文件，不要只盯着它自己的牌子。从最外面的门一扇一扇看下来，有一扇没有 `x`，里面写得再宽也没有用。

`w` 就更怪了。阿明打不开那坛老酒，可是窖门让他往外扔东西，他能把整坛搬走：

```text
$ rm -f wine
$ ls
plum  radish
```

没有报错。删不删得掉，看的是装它的那个文件夹，不是它自己。

### 新来的坛子

阿明自己腌了一坛，放进窖里。牌子上写的主人是阿明，组是他自己的那个，不一定是 `jia`。

太婆下去，打不开。

谁放的，就先算谁的，这是规矩。要让一家人放进来的都归 `jia`，得在窖门上多写一格，`ls -l` 里那个 `x` 会变成 `s`。以后不管谁放，组都跟着窖门走。

### 把门卸了

有一年太婆去女儿家住半个月，怕大家拿菜不方便，叫人把门卸了。

方便是真方便。`chmod -R 777` 做的就是这件事：主人、家里人、外人，看、改、跑，全给，从这个文件夹一直给到最里面。网上很多人教这一句，因为它真的管用，管用得很快，你也就不知道刚才到底是哪一格不对。

一格不对，就改那一格。是人不对，换主人用 `chown`；是牌子不对，改字母用 `chmod`；几个人要一起用，给他们建一个组。

太婆回来，门要装回去，还得多想一件事。半个月里谁都下去过。文件里要是写着密码，装好门，密码也得换，因为不知道谁看过。

### 牌子拦不住的那个

root 不看牌子，哪扇门都开得了。

所以用 root 试出来的“打得开”，不算数。要换成真正去开的那个人试。网站也是一个人，它有自己的号，多半不是你，也不是 root。常有这样的事：你用 root 放进去一份文件，看着好好的，网站却说打不开，因为那坛东西成了 root 的。

也因为这样，网站自己不要用 root 去跑。它哪天被人骗了，做得了的坏事，就只有它那个号做得了的那些。

门是舅公来装的，装完在上面多敲了一块牌子：老酒没有了，别找了。

底下有人用粉笔写：是谁。

## 主题 · 谁能碰哪个文件：别再敲 777

### 开始前问

1. 用的是 Mac 还是 Windows？`docker version` 打得出 Client 和 Server 两段吗？
2. 碰到过 `Permission denied` 吗？那次是怎么过去的？
3. 自己的电脑上，你平时用的是 root 吗？

用一个容器当服务器，不花钱，也碰不到自己电脑上的文件。`node:24-slim` 没有用过的，要先下载三百多 MB。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
小庄：昨天我用 root 把网站搬了个位置，网站就说照片存不进去。
敲了 chmod -R 777，好了。

老唐：777 是谁都能改，密码那个文件也在里面。今天收回来，要这样：
- 网站自己，用的号是 courts，能读密码、能存照片，改不了自己的代码
- 前台的人，在 desk 这个组里，能看照片、能加照片，看不到密码
- 别的号，连有哪些照片都不用知道
```

`cd` 到平时放练习的地方，新建 `make-files.mjs`，把下面这段原样存进去：

```js
import { mkdirSync, writeFileSync } from 'node:fs';

const root = 'courts-files';
mkdirSync(root); // 已经有同名的文件夹，就停在这里，不覆盖

writeFileSync(root + '/Dockerfile', `FROM node:24-slim
RUN useradd --system courts && groupadd desk && useradd --create-home --shell /bin/bash --groups desk akai
COPY app.mjs secret.env /srv/courts/
COPY try.sh /root/try.sh
RUN mkdir /srv/courts/photos && echo 三号场 > /srv/courts/photos/court-3.txt && chmod -R 777 /srv/courts
CMD ["sleep", "infinity"]
`);
writeFileSync(root + '/app.mjs', `console.log('羽毛球馆，网上订场');\n`);
writeFileSync(root + '/secret.env', `DB_PASSWORD=made-up-only\n`);

// 一件一件真的去试，不看字母
writeFileSync(root + '/try.sh', `cd /srv/courts
try() {
  if runuser -u "$1" -- bash -c "$3" >/dev/null 2>&1; then echo "能    $1 $2"; else echo "不能  $1 $2"; fi
}
try courts 读密码 'cat secret.env'
try courts 存一张照片 'echo a > photos/try-1.txt'
try courts 改代码 'test -w app.mjs'
try courts 把代码换掉 'touch new.mjs && rm new.mjs'
try akai 看网站存的那张 'cat photos/try-1.txt'
try akai 自己加一张 'echo b > photos/try-2.txt'
try courts 看前台加的那张 'cat photos/try-2.txt'
try akai 读密码 'cat secret.env'
try akai 改代码 'test -w app.mjs'
try nobody 看有哪些照片 'ls photos'
rm -f photos/try-1.txt photos/try-2.txt
`);
console.log('好了：cd ' + root);
```

先看看`courts-files` 这个名字有没有人用，两句都该只有表头：

```bash
docker ps -a --filter "name=^courts-files$"
docker images courts-files
```

已经有的，要是上次做这一页留下的，照后面的“清理”收掉再来。不是的，别开它，也别删它，换个名字，后面的都跟着换。

然后一行一行敲：

```bash
node make-files.mjs
cd courts-files
docker build -t courts-files .
docker run -d --init --name courts-files --hostname courts-1 courts-files
docker exec -it -w /srv/courts courts-files bash
```

最后一句是登上去，这次进去就是 root，因为要改的是别人的权限。敲 `bash /root/try.sh`，它换成不同的人去试十件事，打出能还是不能。

### 跳过小题

1. （第 1 步）`-rw-r--r-- 1 lin shop price.txt`。小周不是 lin，也不在 shop 组里，他能看吗，能改吗？
2. （第 2 步）一个文件写着 `600`，主人是 root。网站用 `web` 这个号跑，读得到吗？你会怎么改？
3. （第 3 步）一个文件你只能看，不能改。可是它所在的文件夹你能写。你删得掉它吗？

### 学完能做到

- 看 `ls -l` 的十格，说得出三种人各能做什么，文件夹的 `x` 是什么意思。
- 用 `chown`、`chmod` 和一个组，只给该给的那几格。
- 换成真正用它的那个人去试，不拿 root 试。

### 不讲

`sudo` 怎么配、ACL、SELinux 和 AppArmor、Windows 的权限。

### 依据

[chmod](https://man7.org/linux/man-pages/man1/chmod.1.html)、[chown](https://man7.org/linux/man-pages/man1/chown.1.html)、[Linux：打开一个文件要过哪几道门](https://man7.org/linux/man-pages/man7/path_resolution.7.html)、[文件夹上的 s 和 t 是什么](https://man7.org/linux/man-pages/man7/inode.7.html)、[runuser](https://man7.org/linux/man-pages/man1/runuser.1.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看 `ls -la`，再跑 `try.sh`。老唐要的三条，拆成十行“能”和“不能”，和现在的对一对 | 说得出现在哪几行不对；说得出最先要收的是哪一个 |
| 2 | 改代码和密码：谁是主人，谁是组，几个数字 | 网站读得到密码、改不了代码；阿凯两样都不行 |
| 3 | 改 `photos`：网站和前台都要能放，放进去的另一边也要能看，别的人连名字都看不见 | `try.sh` 十行全对 |
| 4 | 写一张小表：三样东西，谁的、哪个组、几个数字、为什么。回小庄三句 | 说得出 777 那天为什么“好了”；写了密码要换 |

### 清理

不花钱，可是容器还开着。先 `exit`，在自己的电脑上敲 `docker rm -f courts-files` 和 `docker rmi courts-files`。只删这两个，都是这次建的。

### 每步怎么带（只给 AI 看）

**通用**
- 每改一次，先请他说会变哪几行，再跑 `try.sh`。
- 他要是又想敲 777，请他先说出是哪一格不够。
- 在容器里是 root，每条命令都真的会改。只动 `/srv/courts` 里的，别处不碰，敲 `-R` 之前先敲 `pwd`。

**第 1 步**
- 先讲：先看清现在谁能做什么，再动手。
- 该看到：`try.sh` 十行全是“能”。`ls -la` 一片 `rwxrwxrwx`，主人都是 root。
- 该是“能”的有五行：网站读密码、存照片、看前台加的；阿凯看网站存的、自己加。该是“不能”的五行：网站改代码、换掉代码，阿凯读密码、改代码，`nobody` 看照片。
- 最先收的是 `secret.env`，每多放一分钟，就多一分钟谁都能看。
- 提示：① 十格先切成 1、3、3、3。 ② `id akai` 看他在哪几个组。 ③ `nobody` 是系统里一个什么也不该有的号，用来当“别的人”。
- 过关前问：`777` 里的 `x`，给 `secret.env` 是什么意思？
- 参考答案：可以把它当程序跑，对一个写着密码的文件没有意义。这也说明敲的时候没有想过它是什么。

**第 2 步**
- 先讲：代码给 root，网站只能看。网站哪天被人骗了，也改不了自己。
- 必讲：先 `chown -R root:root /srv/courts`，再 `chmod 755 /srv/courts`，`chmod 644 app.mjs`。密码：`chown root:courts secret.env`，`chmod 640 secret.env`。
- 该看到：`-rw-r--r-- root root app.mjs`，`-rw-r----- root courts secret.env`。`try.sh` 里改代码、换掉代码、阿凯读密码都变成“不能”。照片那几行这时还不对，`photos` 还是 777，下一步改。
- 提示：① 密码为什么不写 `600` 给 root？网站也读不到了。 ② 为什么不让网站当密码的主人？主人能给自己改牌子。 ③ “换掉代码”看的是外面那个文件夹能不能写，不是 `app.mjs` 自己。
- 过关前问：只把 `app.mjs` 改成 `644`，外面的文件夹还留着 `777`，够不够？
- 参考答案：不够。改不了它，可是删得掉它，再放一个同名的进去。

**第 3 步**
- 先讲：两边都要放，也都要看对方的。先想谁当主人，谁当组。
- 必讲：`chown -R courts:desk photos`，`chmod 2770 photos`，`chmod 640 photos/*`。前面那个 2，让里面新放的东西都跟着用 `desk` 这个组，不然阿凯放进去的，组会是他自己的。
- 该看到：`drwxrws--- courts desk photos`，组的 `x` 那格变成了 `s`。`try.sh` 十行和第 1 步写下的一样。
- 提示：① 先试没有 2 的 `770`，看阿凯加的那张，组是谁。 ② 网站放的那张，默认是 `644`，组里的人看得到；阿凯放的，网站不在 `desk` 组里，走的是最后三格。 ③ 别的人看不见，靠的是文件夹最后三格全空，不是靠里面每一张。
- 过关前问：阿凯能删掉网站存的照片吗？要不要紧？
- 参考答案：能，他能写这个文件夹。要不要紧去问老唐。不想让他删，可以给文件夹再加一个 `t`，只有主人删得掉自己的，`/tmp` 就是这样；这时网站是文件夹的主人，仍然都删得掉。
- 换一种：把阿凯的号加进组里，不会在他已经开着的窗口里生效，要重新登一次。

**第 4 步**
- 表的样子：

  | 东西 | 主人和组 | 数字 | 为什么 |
  |---|---|---|---|
  | `app.mjs` 和外面的文件夹 | root:root | 644、755 | 网站只用看，被人骗了也改不了自己 |
  | `secret.env` | root:courts | 640 | 只有网站读得到 |
  | `photos` | courts:desk | 2770 | 两边都要放，别的人不用知道 |

- 给小庄的样子：“搬的时候用的是 root，照片那个文件夹就成了 root 的，网站写不进去。777 是把所有人的所有格都打开了，那一格当然也开了。现在只开了该开的，十件事都换成本人试过。昨天到今天，这台机器上谁都看得到数据库密码，请今天换一个。下次搬用 `cp -a`，主人和牌子会跟着走，搬完再试一遍。”
- 过关前问：今天收回来了，密码还要换吗？
- 参考答案：要。收回来只管以后，管不了昨天有谁看过。

### 跳过小题的答案（只给 AI 看）

1. 能看，不能改。前提是外面的文件夹他都进得去。
2. 读不到。把组换成 `web` 的组，写成 `640`，不要给所有人。
3. 删得掉。删看的是文件夹，除非文件夹有 `t`。

### 常见错误（只给 AI 看）

- 用 root 试了一下打得开，就说好了。
- `chmod -R 644`，把文件夹的 `x` 也去掉了，谁都进不去。
- 看见 `Permission denied` 就改那个文件，没有看它外面的文件夹。
- 为了省事，把网站的号加进管理员的组。
- 忘了 `-R` 会一直走到最里面，在错的文件夹里敲了一次。

### 讲清楚

1. 讲给小庄听：777 那天明明好了，为什么还要改？
2. 英文试一句：A web app says "permission denied" when it writes a file. How do you fix it without using 777?

答案要点（只给 AI 看）：

1. 好了，是因为谁都能进了，网站也就进得去。可是谁都能看到密码，谁都能换掉代码。其实只差一格，照片那个文件夹要归网站。
2. I find out which user the app runs as, then check the owner, group and mode of the file and of every folder above it. I change only what's missing, usually the owner or group of that one folder. Then I test as that user, not as root, because root can open everything.

### 下一个主题

网站用 `courts` 这个号在跑。怎么知道它真的在跑、跑了几份、要停的时候怎么停？下一个主题去看。
