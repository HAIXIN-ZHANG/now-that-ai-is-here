---
name: 传达室里的 Nginx：站在应用前面
line: 楼上的电话打不通，跟大爷没有关系。
need: 会用 Compose 开两个服务，知道端口怎么开
time: 约 60 分钟
out: 一个站在应用前面的 Nginx，和一张“谁说的这个数字”的对照表
where: docker-signup
checked: 2026-12-31
---
## 讲解

我们以前那栋楼，底下有间传达室，坐着一位大爷。

来的人都先到他窗口。要报纸，他桌上就有，抽一份给你。找三楼的会计，他拿起电话往上打。有一回，来了一张沙发，他拿尺子量了量门，说，进不去，拉回去吧。会计在楼上，一直不知道来过一张沙发。

也有人找会计，电话一拨就断。大爷放下来，说，打不通。那人就跟大爷吵起来了。

### 应用前面，常常也坐着一位

浏览器来要东西，很多时候先碰到的不是你写的应用，是站在它前面的一个程序。**Nginx** 是用得最多的几个之一。它做的就是那几样：手边有的自己给，没有的往后转，太大的不让进，后面打不通就告诉你一声。

往后转这件事，叫反向代理（reverse proxy）。来的人只知道传达室的窗口，不知道楼上有几间、门牌是几号。应用的端口也就不用对外面开了，少开一扇门。

### 它靠一张纸认路

大爷桌上压着一张纸，写着什么找谁。Nginx 的那张叫配置：

```nginx
server {
  listen 80;
  root /srv/papers;

  location /rooms/ {
    proxy_pass http://upstairs:3000/;
    client_max_body_size 20m;
  }
}
```

念一遍：在 80 号窗口听着。平常来要东西的，到 `/srv/papers` 里找同名的文件，有就给，没有就说 404。地址是 `/rooms/` 开头的，转给 `upstairs` 的 3000 号。往那边送的东西，最大 20 MB。

一个 `location` 管一种地址。写了好几个，不是谁在上面谁先，普通的写法里，对上的字最多的那个赢。

有个小斜杠，坑过很多人。`proxy_pass` 最后有 `/`，转过去的时候，`/rooms/` 这一截就撕掉了，楼上听到的是 `/7`。没有那个 `/`，楼上听到的是 `/rooms/7`，原样。两种都对，看楼上认哪一种。

### 报纸不用问楼上

图片、样式、打包好的页面，放在那儿不会变，谁来要都一样。这种叫静态文件。让应用去送，也送得了，只是每来一个人都要惊动它。放在传达室的桌上，Nginx 自己就给了，应用歇着，专心算账。

怎么知道它真的没去惊动楼上？看两边的日志。来的每一趟，Nginx 都记；应用那边没有这一条，就是没有找过它。

### 门有多宽

`client_max_body_size` 是门宽。没有写，就是 1 MB，手机上随便拍一张照片，常常就过了。过了，它回一个 413，东西留在门外。

这时候去应用里找毛病，什么也找不到。日志是干净的，因为沙发没有上过楼。

放宽也别全放开。只给收大东西的那一个 `location` 放宽，写一个够用的数。应用自己也要量一遍，传达室那位可能会换人。

### 这个数字是谁说的

传达室和楼上，说出来的话长得差不多，都是三个数字。分得清是谁说的，就省一半工夫：

| 数字 | 意思 | 多半是谁说的 | 先看哪里 |
|---|---|---|---|
| 413 | 太大，不让进 | Nginx | 门宽写的是多少 |
| 502 | 一拨就断，或者说到一半断了 | Nginx | 应用倒了没有，门牌写对没有 |
| 504 | 一直等不到一句话，不等了 | Nginx | 应用在忙什么，还是整台都不在了 |
| 500 | 楼上自己出了岔子 | 应用 | 应用的日志 |

502 的英文叫 bad gateway，听着像是大门坏了。大门是好的，好得很，它在尽责地告诉你后面打不通。重启它，还是打不通。

404 两边都会说，得看日志才知道。

### 改了那张纸

改完先让它自己念一遍：`nginx -t`，写错了会说第几行。没错，再 `nginx -s reload`，让它换上新的。正在窗口前面的人不会被赶走。

顺序别反。拿一张写错的去重启，传达室就整个关门了，全楼的人都进不来。

后来那栋楼拆了一面窗，沙发从二楼吊进去的。大爷在底下指挥，会计还是不知道。

## 主题 · 传达室里的 Nginx：站在应用前面

### 开始前问

1. 做过“用 Compose 同时跑应用和数据库”吗？知道服务的名字就是地址吗？
2. 见过 502 吗？当时是怎么好的？

### 今天的工单

先把这张单子原样给对方看，像上班时收到的那样：

> **海报传不上去，首页也打不开**
> 昨天在应用前面加了 Nginx，配置是抄的，打开全是 502。改好以前先别对外。另外，老师要传 3 MB 的海报；首页和图片每次都去问应用，想让 Nginx 自己给。
> 验收：首页、课程、传海报三样都通；6 MB 的还是要拦；以后再看见 502，值班的人知道先看哪里。

都是编的。

### 起始代码

先敲 `docker version`，看到 `Client` 和 `Server` 两段，就能用。用 Windows 的，在 Git Bash 里敲。

东西放进 `docker-signup`，在里面新建文件夹 `front`，再在 `front` 里建两个文件夹，`nginx` 和 `public`。没有 `docker-signup` 的，就在平时放练习的地方建一个。

这一套叫 `signup-front`。先看有没有撞名的，也看 8080 有没有人在用：

```bash
docker compose ls -a --filter name=signup-front
docker ps --filter publish=8080
```

都是空的，才往下做。有东西就换个名字，或者把下面的 8080 换成别的，不碰原来的。这次会用到 `nginx:alpine` 和 `node:24-slim` 两个镜像，没有的会自动下载。

`compose.yaml`：

```yaml
name: signup-front

services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8080:80"
    volumes:
      - ./nginx:/etc/nginx/conf.d:ro
      - ./public:/usr/share/nginx/html:ro
    depends_on:
      - api

  api:
    image: node:24-slim
    init: true
    restart: unless-stopped
    command: node /app/server.mjs
    volumes:
      - ./server.mjs:/app/server.mjs:ro
```

`nginx/default.conf`，昨天抄来的，照抄，**先别告诉对方哪里有毛病**：

```nginx
server {
  listen 80;

  location / {
    proxy_pass http://localhost:8000;
  }
}
```

`server.mjs`，后面的应用，不用装包。写 Python 的也用它，今天一个字都不用改：

```js
import http from 'node:http';

const courses = [{ name: '英语', left: 3 }, { name: '数学', left: 0 }];

http.createServer(async (req, res) => {
  const reply = (status, body) => {
    console.log(req.method, req.url, status);
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body) + '\n');
  };
  if (req.url === '/api/courses') return reply(200, courses);
  if (req.url === '/api/posters' && req.method === 'POST') {
    let bytes = 0;
    for await (const chunk of req) bytes += chunk.length;
    return reply(201, { bytes });
  }
  if (req.url === '/api/report') return reply(500, { detail: '报表算不出来' });
  if (req.url === '/api/crash') throw new Error('没有人接住这个错');
  if (req.url === '/api/slow') return setTimeout(() => reply(200, { ok: true }), 8000);
  reply(404, { detail: '应用这里没有这一页' });
}).listen(8000, () => console.log('app is ready'));
```

`public/index.html`：

```html
<!doctype html>
<html lang="zh"><meta charset="utf-8"><title>课程报名</title><h1>课程报名</h1><p>首页是 Nginx 给的。</p></html>
```

再做两张假海报，里面全是零，只要个头：

```bash
head -c 3000000 /dev/zero > poster-3.bin
head -c 6000000 /dev/zero > poster-6.bin
```

运行 `docker compose up -d`，再敲 `curl -i http://127.0.0.1:8080/api/courses`，看见 502，就对了。

### 跳过小题

1. （第 2 步）首页由 Nginx 自己给以后，应用停了，首页还打得开吗？课程呢？
2. （第 3 步）应用里写了一句客气的“海报最多 10 MB”，Nginx 那边只放 5 MB。传 6 MB 的人，看得到这句吗？
3. （第 4 步）同一个地址，十次里有一次是 502，别的都好。像是地址写错了吗？

### 学完能做到

- 让 Nginx 自己给页面和图片，别的转给应用，应用的端口不对外开。
- 给一个地址单独放宽上传大小，说得出是谁拦的。
- 看见 413、500、502、504，说得出是谁说的，先看哪里的日志。

### 不讲

HTTPS 和证书、把客人的地址传给后面、缓存和压缩、几份应用轮流接、WebSocket。

### 依据

[Nginx：新手指南](https://nginx.org/en/docs/beginners_guide.html)、[Nginx：proxy_pass 和等多久](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)、[Nginx：location、try_files 和上传大小](https://nginx.org/en/docs/http/ngx_http_core_module.html)、[Docker：nginx 镜像](https://hub.docker.com/_/nginx)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 从日志里找出为什么是 502，改对，让 Nginx 换上新配置 | 指得出它去敲了哪个地址；`/api/courses` 看见两门课 |
| 2 | 首页和图片由 Nginx 给，只有 `/api/` 往后转 | 浏览器打开 `http://127.0.0.1:8080` 有首页；应用的日志里没有这一趟 |
| 3 | 传 3 MB 的海报，看是谁拦的；只给这一个地址放宽到 5 MB | 3 MB 的 201，6 MB 的 413；别的地址还是老样子 |
| 4 | 弄出 500、502、504 各一次，每次看两边的日志，填一张表 | 表上三行：数字，谁说的，应用日志里有没有，先看哪里 |
| 5 | 写修改说明，答一条审查意见，收拾干净 | 说明里有那张表；`docker compose ps -a` 是空的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 看日志：`docker compose logs web`。里面有 `connect() failed (111: Connection refused)`，后面写着 `upstream:` 和一个地址。
- 提示：① `upstream` 后面那个地址，是谁的 8000？ ② 在 Nginx 自己的容器里，`localhost` 是它自己。 ③ 应用的服务叫什么名字？
- 改成 `api:8000`。先念一遍，再换上：

```bash
docker compose exec web nginx -t
docker compose exec web nginx -s reload
```

- 过关前问：应用没有写 `ports`，Nginx 怎么找得到它？
- 参考答案：两个在同一个 Compose 网络里，喊名字就行。外面的人没有路直接找应用，只能走 Nginx。

**第 2 步**
- 只说要求：`/` 从 `/usr/share/nginx/html` 里找文件，没有就 404；`/api/` 转给应用。
- 提示：① `root` 写在 `server` 里。 ② `location /` 里写 `try_files $uri $uri/ =404;`。 ③ `location /api/` 里的 `proxy_pass`，结尾不要加 `/`，应用认的是带 `/api` 的。
- 看是谁给的：开一个终端 `docker compose logs -f api`，刷新首页，那边一动不动。再要 `/api/courses`，动了。
- 请他把结尾的 `/` 加上试一次：`/api/courses` 变成 404，应用日志里写的是 `GET /courses 404`。看完改回来。
- 过关前问：要 `/nothing`，和要 `/api/nothing`，都是 404，怎么分是谁说的？
- 参考答案：看应用的日志，有这一条就是应用说的。样子也不一样，Nginx 的是一页自己的 HTML，应用的是一行 JSON。

**第 3 步**
- 传：

```bash
curl -i --data-binary @poster-3.bin http://127.0.0.1:8080/api/posters
```

- 413。应用日志里没有；Nginx 日志里有 `client intended to send too large body`。
- 只说要求：只有 `/api/posters` 放宽，5 MB。
- 提示：① 再写一个 `location = /api/posters`，等号是一字不差才算。 ② 里面也要有 `proxy_pass`，不会从 `/api/` 那边带过来。 ③ 单位写 `5m`。
- 过关前问：为什么不写在 `server` 里，一次全放宽？
- 参考答案：收大东西的只有这一个地址。别处放宽了，谁都可以往里塞，占着内存、硬盘和线。

**第 4 步**
- 500：`curl -i http://127.0.0.1:8080/api/report`。应用日志里有。
- 502：要 `/api/crash`，应用碰到一个没人接住的错，整个倒了。日志里没有数字，只有一段报错，后面又一句 `app is ready`，是 `restart: unless-stopped` 把它扶起来的。Nginx 那边写着 `upstream prematurely closed connection`。过两秒再要课程，好了。
- 504：在 `/api/` 里写 `proxy_read_timeout 3s;`，念一遍，换上，再要 `/api/slow`。三秒以后是 504，再过几秒，应用日志里照样写着 200。看完把那行拿掉，默认是等 60 秒。
- 提示：① 每次先看应用的日志，有没有这一趟？ ② 没有，再看 Nginx 的。 ③ 第 1 步那个也是 502，两次的原因一样吗？
- 过关前问：504 以后，应用那边的事做了没有？
- 参考答案：多半做完了，只是没有人等它。所以要是报名、付钱这种，别以为 504 就是没成，再点一次会多一份。

**第 5 步**
- 修改说明，三五句：昨天的 502 是怎么回事；首页现在谁给；海报多大能传，写在哪；那张表。
- 审查意见：“老师的照片越来越大，把 `client_max_body_size` 写成 `0`，不限了，省得以后再有人来找。”请他回。
- 提示：① 有人传一个 5 GB 的，会怎样？ ② 老师真正要的是多大？
- 过关前问：以后真的要收 20 MB 的呢？
- 参考答案：改这一个地址的数，应用里的也跟着改，两边写一样的。再大，就别从应用这里过了，让浏览器直接传到存文件的地方。
- 收拾：先敲 `docker compose ls -a --filter name=signup-front`，路径是自己这个文件夹，再敲 `docker compose -f compose.yaml -p signup-front down`。镜像留着，别的主题还用。

### 跳过小题的答案（只给 AI 看）

1. 首页打得开，课程不行。
2. 看不到。没有走到应用那里，看见的是 Nginx 的 413。所以两边的数要一起定。
3. 不像。写错了会次次都是 502。先看应用是不是倒了又起来。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`nginx/default.conf`：

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;

  location / {
    try_files $uri $uri/ =404;
  }

  location /api/ {
    proxy_pass http://api:8000;
  }

  location = /api/posters {
    client_max_body_size 5m;
    proxy_pass http://api:8000;
  }
}
```

第 4 步的表：

| 数字 | 谁说的 | 应用日志里有没有 | 先看哪里 |
|---|---|---|---|
| 500 | 应用 | 有，写着 500 | 应用的日志 |
| 502 | Nginx | 没有数字，可能有一段报错，也可能什么都没有 | 应用倒了没有，地址对不对 |
| 504 | Nginx | 有，晚几秒，写着 200 | 应用为什么慢 |

### 常见错误（只给 AI 看）

- 改了配置，没有 `reload`，说怎么改都没用。
- `nginx -t` 没看，直接重启，写错一个分号，整个起不来。
- 少了分号，它说的是下一行有错。往上看一行。
- 给应用也写了 `ports`，外面又能绕过 Nginx 直接进去。
- 看见 502，先去改 Nginx 的配置，应用其实早就倒了。
- 想看 502，敲了 `docker compose stop api`，等了一分钟却是 504。整个容器都不在了，没有人回一句“这里没人”，它只能一直等。

### 讲清楚

1. 值班的同事说：Nginx 又坏了，全是 502，我重启了三次。你怎么答？
2. 英文试一句：What does a 502 tell you, and where do you look first?

答案要点（只给 AI 看）：

1. 502 是 Nginx 在说，它往后找应用，打不通，或者说到一半断了。它自己是好的，重启它没有用。先看应用倒了没有，再看 Nginx 日志里 `upstream` 后面那个地址对不对。
2. It means the proxy is fine, but it couldn't get a valid answer from the app behind it. I check whether the app is running first, and then the upstream address in the proxy's error log.

### 下一个主题

先到这里，Docker 这一组都有了。镜像做好以后，谁来替你每次都检查、都发布？去做 CI/CD 的第一个主题“每次推送自动检查”。
