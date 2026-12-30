---
name: 每晚两点，替你敲一句：第一个 cron
line: 白天试过，好好的。夜里插头不在插座上。
need: 会在终端里跑脚本，装好了 Postgres；会一点 SQL
time: 约 60 分钟
out: 一个没人看着也跑得成的脚本，和一份第二天早上看得懂的日志
where: signup-db
checked: 2026-12-30
---
## 讲解

睡觉前，把米淘好，水加到线上，电饭煲按了预约，早上六点喝粥。

六点十分起来，锅是冷的，米泡得很胖。

插头搁在台面上。昨晚有人要用榨汁机，拔了，用完没有插回去。按预约的时候，屏幕是靠里面那点电亮着的，看着什么都对。

### 夜里的那个，不是你

白天在终端里敲一句，跑得好好的。写进定时的那张表，第二天来看，什么也没有。

在大多数 Mac 和 Linux 上，管定时的那个程序叫 **cron**。它每分钟醒一次，看看表上有没有这一分钟该跑的，有，就替你敲。可是替你敲的时候，它没有你的那个终端：不在你的文件夹里，没有你早上设过的那些变量，连命令去哪儿找，也只认得最基本的两三个地方。

白天能跑，是因为屋子里早就插好了一堆东西，你忘了它们插着。

### 五个格子

表上一行是一件事，前面五个格子说什么时候，后面是要敲的那句：

```text
分  时  日  月  星期
0   6   *   *   *     /Users/me/kitchen/porridge.sh
30  21  *   *   0     /Users/me/kitchen/soak-beans.sh
```

第一行，每天六点整。星号是“每一个”。第二行，每个星期天晚上九点半，星期天是 0。不确定自己写对没有，就念出来：几分，几点，哪天。

有一格最容易漏。想写每天六点，写成了 `* 6 * * *`，那是六点这一个钟头里，每分钟一次，粥要煮六十锅。

### 把它要的都带上

所以脚本里不能靠“本来就有”的东西。开头几行，自己插插头：先走到自己的文件夹，再把要用的变量设好，命令找不到的，把它的地方写上。

写完先别等到夜里。有一句命令，能把屋子清空了再试：

```bash
env -i HOME="$HOME" PATH=/usr/bin:/bin /bin/sh -c 'cd; /Users/me/kitchen/porridge.sh'
```

`env -i` 是什么变量都不带，后面只给它 cron 会给的那一两个。这样跑得成，夜里多半也跑得成。

### 出了事，它说给谁听

你在终端里，报错就在眼前。夜里没有人，它说的话，要是没告诉它写到哪儿，就写进一封信，放进这台电脑里一个几乎没有人打开过的信箱，或者干脆没有了。

所以后面都要接上一句，写进一个文件：`>> porridge.log 2>&1`。两个大于号，是接着写，不盖掉昨天的。`2>&1` 是连报错也写进去。只写前半截的很多，于是日志里干干净净，就是没有粥。

日志里至少要有三样：几点开始的，做了多少，几点做完。做了多少，写个数。“成功”两个字，看不出锅里有没有米。

### 中间断了，要停下来

脚本一行接一行往下跑，默认是上一行坏了，也接着跑下一行，最后一行打印“做完了”。第二天看日志，做完了。

开头写一句 `set -euo pipefail`，哪一行坏了就停在哪一行。数据库那边也有自己的一句，下面会碰到。

### 还有两件事

电脑合着盖子，cron 不会跑，过后也不会补。所以真的要每晚跑的，放在一台不关的机器上。

还有，两点到三点之间，在有夏令时的地方，一年里有一天这个钟头没有，另有一天过两遍。各家处理得不太一样，嫌麻烦的，就挑别的钟头。

后来在台面上贴了张纸条，写着：用完插回去。第二天六点，锅是热的。忘了放米。

## 主题 · 每晚两点，替你敲一句：第一个 cron

### 开始前问

1. 用的是 Mac、Linux，还是 Windows？Windows 上没有 cron，第 1 到第 3 步在 Git Bash 里照做，第 4 步看着讲。
2. 有没有一件事，你每天都要自己敲一遍？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **夜里的统计从来没有跑成过**
> `count.sh` 上星期放进了定时，手动跑每次都好，夜里一次也没有。日志是空的，什么也没说。
> 验收：说得出夜里和白天差在哪；修好以后，哪天没跑成，早上看日志就知道为什么；试完，定时的那张表和原来一样。

数据是编的。

### 起始代码

用的是 SQL 那一组的文件夹 `signup-db`。打开 Postgres，在终端里进到这个文件夹，运行 `source ./pg.sh`，再敲 `psql -Atc 'SELECT current_database()'`，它会说连的是哪个库。看到 `signup`，或者当时自己另起的名字，就通了。是别的名字，先停下来，不能建到别人的库里去。没有这个文件夹，或者连不上的，先去做“装 Postgres，连上去”，再回来。

走 Docker 那条路的，下面的 `psql -f 文件.sql` 都写成 `psql < 文件.sql`。中文都写在 `.sql` 文件里，存成 UTF-8，不在 `psql` 里直接敲。

今天的表放进自己的一格，不和库里别的表混在一起。Postgres 管这一格叫 schema，先建一个：

```bash
psql -c 'CREATE SCHEMA lesson_night'
```

看到 `CREATE SCHEMA` 才往下做。说 `already exists`，记得是自己做这个主题时建的，就接着用；不记得，就停下来换个名字，后面文件里的 `lesson_night` 也跟着换。后面建的、删的，都只在这一格里。做完不想留了，敲 `psql -c 'DROP SCHEMA lesson_night CASCADE'`，这一格里的东西就都没了，别的不动。

在 `signup-db` 里建一个小文件夹 `night`，已经有同名的，就换个名字。`night/seed.sql`：

```sql
CREATE TABLE IF NOT EXISTS lesson_night.signups (id text PRIMARY KEY, student text NOT NULL);
CREATE TABLE IF NOT EXISTS lesson_night.nights (counted_at timestamptz NOT NULL, signups integer NOT NULL);
INSERT INTO lesson_night.signups VALUES ('01', '小林'), ('02', '阿雅'), ('03', '小周') ON CONFLICT DO NOTHING;
```

`night/count.sql`：

```sql
INSERT INTO lesson_night.nights SELECT now(), count(*) FROM lesson_night.signups;
SELECT count(*) AS nights FROM lesson_night.nights;
```

`night/count.sh`，同事写的，照抄，**先别告诉对方哪里有毛病**：

```bash
#!/bin/bash
source pg.sh
psql < night/count.sql >> night/count.log
echo "做完了" >> night/count.log
```

在 `signup-db` 里运行 `psql < night/seed.sql`，再：

```bash
chmod +x night/count.sh
```

```bash
./night/count.sh
```

白天跑得成，`night/count.log` 里有数，有“做完了”。

### 跳过小题

1. （第 1 步）白天敲 `python3`，用的是自己装的新版。夜里跑起来，会是同一个吗？
2. （第 2 步）写成 `2>&1 >> count.log`，次序反了，报错会进日志吗？
3. （第 4 步）`* 2 * * *`，一晚上跑几次？

### 学完能做到

- 不等到夜里，就试得出脚本夜里跑不跑得成。
- 让脚本自己带齐要用的，坏了就停，日志里说得清。
- 往定时的表上加一行，再拿掉，不碰别人的。

### 不讲

跑到一半又来一趟怎么办、漏了几晚怎么补、没跑怎么通知人、launchd 和 systemd、Airflow。

### 依据

[crontab 的写法](https://man7.org/linux/man-pages/man5/crontab.5.html)、[Bash 的手册，找 set 那一段](https://man7.org/linux/man-pages/man1/bash.1.html)、[Postgres：psql 的 ON_ERROR_STOP](https://www.postgresql.org/docs/current/app-psql.html)、[Apple：Mac 上哪些文件夹要先允许](https://support.apple.com/guide/mac-help/mchld5a35146/mac)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `env -i` 清空了跑一次 `count.sh`，读报错 | 看见 `pg.sh: No such file or directory`；说得出夜里站在哪个文件夹 |
| 2 | 修：先走到自己的文件夹，命令找得到，报错也进日志，写上开始和做完的时间 | 清空了也跑得成；日志里有时间、有数 |
| 3 | 故意把表名改坏，跑，看日志；修到“坏了就没有做完两个字” | 改以前，坏了也写“做完了”；改以后停在报错那行，`echo $?` 不是 0 |
| 4 | 看一眼定时的表，加一行，每分钟一次，等两分钟，再拿掉 | 日志多了两段；`crontab -l` 和开始时一模一样 |
| 5 | 写成每晚两点的那一行，写修改说明，答一条审查意见 | 说明里写着在哪台机器上跑、日志在哪、坏了找谁 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 在 `signup-db` 里，把路径换成他自己的。`$PWD` 在外面先算好，所以用双引号：

```bash
env -i HOME="$HOME" PATH=/usr/bin:/bin /bin/sh -c "cd; '$PWD/night/count.sh'"
```

- 会看到找不到 `pg.sh`，接着 `night/count.sql`、`night/count.log` 也都找不到。
- 提示：① 前面那个 `cd`，后面什么也没写，是走到哪儿？ ② 白天为什么找得到？
- 过关前问：在脚本里写死 `/Users/谁/…/pg.sh`，行不行？
- 参考答案：行，换台电脑就不行了。用脚本自己在哪儿来算，搬到哪都对。

**第 2 步**
- 只说要求：第一件事，走到脚本所在的文件夹的上一层；日志连报错一起写；开头结尾写时间。
- 提示：① `cd "$(dirname "$0")/.."`，`$0` 是脚本自己的路径。 ② 后面每一行都写 `>>`，不如一次说好：`exec >> night/count.log 2>&1`，从这行往下说的话都进日志。 ③ `date '+%F %T'`。
- 走 Docker 那条路的，清空以后会说 `docker: command not found`。白天敲 `command -v docker`，把它前面的那个文件夹加进 `PATH`，写在脚本里。
- 过关前问：为什么要让它写做了多少，不是只写做完了？
- 参考答案：0 行也是做完了。看见数字才知道有没有真的做。

**第 3 步**
- 把 `count.sql` 里的 `signups` 改成 `signup`，跑。日志里有 `ERROR`，下面照样是做完了，`echo $?` 是 0。
- 只说要求：坏了就停，不许写做完。
- 提示：① 先加 `set -euo pipefail`，再跑一次，还是写做完了。为什么？ ② `psql` 碰到坏的一句，照样往下跑，最后还说自己没事。要给它 `-v ON_ERROR_STOP=1`。
- 看完把表名改回来，跑一次，好的。
- 过关前问：`echo $?` 是什么？
- 参考答案：上一个命令离开时留下的数，0 是没事，别的是有事。别的程序就靠这个数，知道它成没成。

**第 4 步**
- 先存一份：`crontab -l > night/crontab-before.txt`。说 `no crontab for …` 也行，就是原来是空的。
- 敲 `crontab -e` 去加一行，路径用 `echo "$PWD/night/count.sh"` 打出来的那个，有空格要加引号：`* * * * * '/完整的/路径/night/count.sh'`。没用过 vi 的，先敲 `export EDITOR=nano`。
- 不要敲 `crontab -r`，它把整张表都删掉，不问。也不要 `crontab 文件名`，那是整张换掉。
- 等两分钟，看日志。Mac 上文件夹要是在桌面、文稿或者下载里，cron 可能进不去，说 `Operation not permitted`。最省事的是把 `signup-db` 复制一份放到别的地方试，不要为了练习给 cron 开整个磁盘的权限。
- 拿掉那一行，再 `crontab -l`，和存的那份对一遍。
- 过关前问：拿掉以前，先看看日志最后一段的时间，为什么？
- 参考答案：确认它真的是自己跑的，不是刚才手敲的那次。

**第 5 步**
- 那一行：`0 2 * * *`。今天只写在说明里，不真的留着。
- 修改说明，三五句：夜里和白天差在哪；改了哪四处；日志在哪，长什么样算好；机器关着的那晚不会跑，也不会补。
- 审查意见：“每行后面都加 `|| true`，保证它一定跑到最后，不是更稳吗？”请他回。
- 提示：① 第二行坏了，第三行拿着什么往下算？ ② 早上看日志的人，会看到什么？
- 过关前问：有没有真的可以不管的失败？
- 参考答案：有，比如清理一个本来就不在的临时文件。那就只在那一行写，旁边写上为什么。

### 跳过小题的答案（只给 AI 看）

1. 不一定。它找命令的地方和你不一样，也许是旧的，也许找不到。在脚本里把地方写上。
2. 不会。轮到报错的时候，日志还没有接上，它跟着原来的出口走了。
3. 六十次，两点里的每一分钟都跑。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`night/count.sh`：

```bash
#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
exec >> night/count.log 2>&1
echo "$(date '+%F %T') 开始"
# 走 Docker 的，docker 在哪个文件夹，就写哪个
export PATH="/usr/local/bin:$PATH"
source ./pg.sh
psql -v ON_ERROR_STOP=1 < night/count.sql
echo "$(date '+%F %T') 做完了"
```

Windows 的 `pg.sh` 会停下来问密码，夜里没有人答，所以那边第 4 步只看着讲。真的服务器上，密码由放密钥的地方给，不写在脚本里，也不写在 crontab 里。

### 常见错误（只给 AI 看）

- 在自己的终端里又试了一遍，说，我这里是好的。
- 写成 `2>&1 >> count.log`，次序反了，报错没进去。
- 敲了 `crontab -r`，别的定时也没了。
- 试完忘了拿掉，每分钟一次，跑了一个礼拜。
- 日志一直长，没有人管。真用起来，要定好留几天。

### 讲清楚

1. 同事说：我手动跑明明是好的，是不是 cron 坏了？你怎么答？
2. 英文试一句：Why does a script work in my terminal but fail in cron?

答案要点（只给 AI 看）：

1. cron 没有坏，它跑了，只是它那边没有你终端里的东西：不在同一个文件夹，也没有那些变量。脚本去找 `pg.sh`，没找到。以前报错没有写进日志，所以看着像没跑。现在脚本自己带齐了，坏了也会写原因。
2. Cron runs with almost no environment: a different folder, a short PATH and none of my variables. The script should set what it needs itself, and I can test that with `env -i` before I schedule it.

### 下一个主题

机器停了三天，漏掉的那几晚怎么补：一天一天来。
