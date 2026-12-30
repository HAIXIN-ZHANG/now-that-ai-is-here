---
name: Nginx 站在应用前面：转发、静态文件和 502
line: 前台老周拨了三楼的号码，响了，没人接。
need: 用 Compose 开过容器，看过状态码
time: 约 45 分钟
out: 一个 Nginx 挡在前面，网页它自己给，别的转给应用
where: docker-signup
checked: 2026-12-31
---
## 讲解

写字楼的一楼坐着老周。找谁都先经过他。

要楼层图的，柜台上有一叠，他抽一张递过去，不用惊动楼上。要订会议室的，他拨三楼。箱子太大，他站起来拦住：“这个进不了电梯。”

楼上的人从来不用下楼。外面的人也只认得一楼这一扇门。

### 柜台上有的，他自己给

Nginx 坐的就是这个位子。浏览器先找到它，由它决定这一趟怎么办。规矩写在一个文件里：

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;

  location /rooms/ {
    proxy_pass http://booking:4000;
  }
}
```

`root` 说的是柜台在哪里。有人要网页、图片、样式，它去那个文件夹里拿，直接给出去，应用根本不知道有人来过。这些叫静态文件。

`location` 说的是哪一类不归柜台。`/rooms/` 开头的，照着 `proxy_pass` 写的地方转上去，`booking` 是三楼那个应用的名字。等三楼回了话，再由它转告外面的人。

这样站在应用前面、替它接客的，叫反向代理。

### 转上去的时候，改没改口

这里有一个很小的坑，小到只有一条斜线。

`proxy_pass http://booking:4000;` 后面什么也没有，来的是 `/rooms/3`，三楼听到的也是 `/rooms/3`。

要是写成 `http://booking:4000/;`，多了一条斜线，它就把 `/rooms/` 这一段换成那条斜线，三楼听到的只剩 `/3`。三楼说没有这个，回一个 404。你在应用里怎么找，都找不出错，因为它确实没有。

### 响了，没人接

三楼的应用换了一间屋子，不听 4000 号了，老周不知道，还是拨那个号。外面的人看到的是：

```text
HTTP/1.1 502 Bad Gateway
```

502 是老周在说话。他说的是：“我在，楼上没给我一个像样的回答。”

所以看到 502，别去翻网页的代码。先看楼上那个还开着没有，再看号码对不对。Nginx 自己的日志里写着它拨了哪里，为什么没通：

```text
connect() failed (111: Connection refused) while connecting to upstream, … upstream: "http://172.20.0.2:4000/rooms/3"
```

upstream 就是楼上。这时候首页照样打得开，那是柜台上的东西，跟三楼没关系。

它还有一个兄弟，504。电话接了，那头说“稍等”，等了一分钟，再没有声音。老周也就不等了，默认是 60 秒。也有时候是一直拨，拨不进去，等满了也算这一种。

### 进不了电梯的箱子

有人传一张 2 MB 的照片，应用里明明写着最多 5 MB，还是失败了，应用的日志里连一个字也没有。

因为箱子在一楼就给拦下了。Nginx 默认只收 1 MB 以内的，超过就回 413，不往上送。写一句 `client_max_body_size 5m;`，才放得过去。两层都有自己的上限，外面那层不能比里面的还小。

认状态码的时候，多问一句“这是谁说的”。413、502、504，常常是门口说的，应用没有开过口。

### 为什么要多这么一个人

一个人跑的小程序，不一定要。Vercel、CloudFront、公司现成的负载均衡，做的都是差不多的事，有了它们，就不用自己再放一个。

自己管服务器的时候，它就有用了：对外只开一扇门，网址只有一个，网页给得快，HTTPS 的证书也放在它这里，后面几个应用都不用各装一份。

改了规矩，先念一遍再贴上去。`nginx -t` 只检查写得通不通，通了，再 `nginx -s reload` 换上。换的时候，正在说话的客人不会被挂掉。

## 主题 · Nginx 站在应用前面：转发、静态文件和 502

### 开始前问

1. 在公司或自己的项目里，见过 502 吗？后来是怎么好的？
2. 现在的项目前面站着什么，Nginx、云上的负载均衡，还是不清楚？
3. 电脑是 Mac 还是 Windows？

### 起始代码

先敲 `docker version`，看到 `Client` 和 `Server` 两段才能用。接着看有没有重名的，前两句都是空的，才往下做；`8480` 有人用的，把下面的 `8480` 换一个：

```bash
docker compose ls -a --filter name=signup-front
docker volume ls --filter name=signup-front
docker ps --filter publish=8480
```

会用到两个镜像，`nginx:alpine` 和 `node:24-slim`，装好一共约 450 MB。不用装任何包。

Docker 这一组的文件都放进 `docker-signup`，每个主题一个小文件夹。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir docker-signup &&
cd docker-signup
```

终端说 `File exists`，是这里已经有一个 `docker-signup`，里面的文件没动。用 `ls docker-signup` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处都换掉。

在里面新建文件夹 `front`，放四个文件。`compose.yaml`：

```yaml
name: signup-front

services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8480:80"
    volumes:
      - ./nginx:/etc/nginx/conf.d:ro
      - ./site:/usr/share/nginx/html:ro
    depends_on: [app]

  app:
    image: node:24-slim
    user: node
    init: true
    command: node /app/server.js
    volumes:
      - ./server.js:/app/server.js:ro
```

只有 `web` 开了口，`app` 在外面是进不去的。

`nginx/default.conf`，还没写转发，是故意的：

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;
}
```

`site/index.html`：

```html
<!doctype html>
<meta charset="utf-8" />
<title>课程报名</title>
<h1>课程报名</h1>
<p id="seats">正在问还剩几个……</p>
<script>
  const say = (text) => { document.querySelector('#seats').textContent = text; };
  fetch('/api/seats')
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((d) => say('英语班还剩 ' + d.left + ' 个'), (why) => say('问不到：' + why));
</script>
```

`server.js`，它就是楼上的应用，来一个请求，就在日志里记一行：

```js not-run
import http from 'node:http';

http.createServer(async (req, res) => {
  const send = (status, data) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data) + '\n');
  };
  console.log(req.method, req.url);
  if (req.url === '/api/seats') return send(200, { left: 3 });
  if (req.url === '/api/photo' && req.method === 'POST') {
    let bytes = 0;
    for await (const chunk of req) bytes += chunk.length;
    return send(201, { bytes });
  }
  send(404, { path: req.url });
}).listen(3000, () => console.log('app is ready'));
```

在 `front` 里运行 `docker compose up -d`，用浏览器打开 `http://127.0.0.1:8480`。

### 跳过小题

1. （第 1 步）浏览器要 `index.html`，应用的日志里会多一行吗？
2. （第 2 步）`location /api/` 里写 `proxy_pass http://app:3000/;`，来的是 `/api/seats`，应用听到的是什么？
3. （第 3 步）传大一点的文件回了 413，应用的日志里什么也没有，是谁说的？
4. （第 4 步）502 和 504 差在哪里？

### 学完能做到

- 让 Nginx 自己给网页，把 `/api/` 转给应用。
- 看着两边的日志，说得出一个错误是门口说的，还是应用说的。
- 改设置之前先检查，再换上去。

### 不讲

HTTPS 证书怎么申请、分给好几个应用、缓存、限制请求次数、WebSocket。

### 依据

[Nginx：proxy_pass 和转发的设置](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)、[Nginx：root 和 client_max_body_size](https://nginx.org/en/docs/http/ngx_http_core_module.html)、[Nginx：新手入门](https://nginx.org/en/docs/beginners_guide.html)、[Docker：nginx 镜像](https://hub.docker.com/_/nginx)、[MDN：502](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/502)、[MDN：504](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/504)、[MDN：413](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/413)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 网页打开了，却写着“问不到：404”。找出这个 404 是谁说的，再加上转发 | 网页写着还剩 3 个；应用的日志里有 `GET /api/seats` |
| 2 | 在 `proxy_pass` 最后加一条斜线，看应用听到了什么，再改回来 | 说得出斜线把哪一段换掉了 |
| 3 | 传一个 2 MB 的文件，被拦住；只给传照片的地址放宽到 5 MB | 2 MB 的回 201，6 MB 的还是 413 |
| 4 | 故意写错端口，看网页和 `/api/` 各怎样；再改回来，把应用关掉，比一比快慢和日志；最后全部收掉 | 说得出 404、413、502、504 各是谁在说话；`docker compose ls -a` 里没有 `signup-front` |

### 每步怎么带（只给 AI 看）

**通用**
- 每次改完 `default.conf`，先 `docker compose exec web nginx -t`，看到 `test is successful`，再 `docker compose exec web nginx -s reload`。写错了，它会说是第几行，旧的规矩还在用，网页不会断。
- 看日志：`docker compose logs web`，`docker compose logs app`。先看应用那边有没有多一行，再决定查谁。
- Windows 上用 PowerShell 的，`curl` 要写成 `curl.exe`。

**第 1 步**
- 先讲：没有写 `location`，什么都当成柜台上的东西找。它去文件夹里找 `api/seats`，没有，就回 404。
- 该加在 `root` 下面：

```nginx
  location /api/ {
    proxy_pass http://app:3000;
  }
```

- 提示：① 应用的日志里除了 `app is ready`，还有别的吗？ ② `web` 的日志里有一句 `No such file or directory`，它找的是哪个文件？ ③ `app` 是 Compose 里起的名字，在容器里不要写 `localhost`。
- 过关前问：把 `site/index.html` 改一个字，要不要 reload？
- 参考答案：不用，它每次都去文件夹里拿。改规矩才要。浏览器自己存了旧的，就刷新一次。

**第 2 步**
- 先讲：改成 `proxy_pass http://app:3000/;`，检查，reload，敲 `curl http://127.0.0.1:8480/api/seats`。
- 该看到：`{"path":"/seats"}`，状态码 404。这个 404 是应用说的，日志里有它听到的地址。
- 必讲：两种写法都有人用。应用里的地址本来就不带 `/api` 的，正好要这条斜线。要紧的是两边对得上。
- 提示：① 第 1 步的 404 和现在的 404，长得一样吗？ ② 哪一个是一段 JSON？ ③ `location` 写的那一段，去哪里了？
- 过关前问：同事只说“接口 404 了”，你先看哪里？
- 参考答案：先看应用的日志有没有收到，收到的地址是什么。没收到，就是门口的事。

**第 3 步**
- 先讲：造一个 2 MB 的空文件，当成照片：

```bash
dd if=/dev/zero of=photo.jpg bs=1024 count=2048
curl -i --data-binary @photo.jpg http://127.0.0.1:8480/api/photo
```

- Windows 上没有 `dd` 的，`fsutil file createnew photo.jpg 2097152`。
- 该看到：413。应用一行也没有。`web` 的日志里写着 `client intended to send too large body`。
- 只给这一个地址放宽，另写一段：

```nginx
  location /api/photo {
    client_max_body_size 5m;
    proxy_pass http://app:3000;
  }
```

- 提示：① 默认是 1 MB。 ② 写在 `server` 里，是每个地址都放宽；写在 `location` 里，只有这一个。 ③ 再造一个 6 MB 的，`count=6144`，应该还是被拦。
- 过关前问：能不能写 `0`，不限了，省事？
- 参考答案：`0` 是不检查。谁都能传一个很大的，占满网络和硬盘。写一个比真的需要大一点的数。应用里自己也要查，因为不经过门口的请求也可能有。

**第 4 步**
- 先讲：把 `proxy_pass` 里的端口都写成 `3001`，检查，reload。`nginx -t` 说没问题，它只看写得通不通，不会真的去拨一次。刷新网页：网页还在，那一行马上变成“问不到：502”。日志里是 `Connection refused`，那台机器在，那个号上没有人。改回来，又好了。
- 再敲 `docker compose stop app`，刷新。这回要等，几秒到一分钟都有。整个容器关了，那个地址也没了，Nginx 拨了又拨。多半最后是 502，日志里写 `Host is unreachable`；等满 60 秒还没结果的，是 504，写 `timed out`。两种都对，请他念日志，不要硬说是哪一种。`docker compose start app`，又好了。
- 必讲：应用开着，也可能 502：刚重启还没准备好，回答到一半自己崩了。504 还有一种更常见，是接通了，可是它算得太久。
- 四个各是谁：第 1 步的 404 是门口，第 2 步的 404 是应用；413、502、504 都是门口说的。
- 收拾：`docker compose down`，`photo.jpg` 自己删。镜像别处可能还要用，不删。
- 提示：① 网页打得开，说明谁是好的？ ② 日志里 `upstream` 后面写着它拨的号。 ③ 应用那边用 `docker compose ps` 看还在不在。
- 过关前问：半夜接到“网站 502”，头三件事看什么？
- 参考答案：应用还在不在跑；应用自己的日志最后几行；门口的日志里拨的是哪个地址、为什么没通。刚才有没有人发过新版，也一起问。

### 跳过小题的答案（只给 AI 看）

1. 不会，Nginx 自己给了。
2. `/seats`，`/api/` 换成了那条斜线。
3. Nginx，它默认只收 1 MB 以内。
4. 502 是没接通，或者回答不像样；504 是等满了时间，还没有结果。

### 常见错误（只给 AI 看）

- 每一行最后的分号漏了，`nginx -t` 会说 `is not terminated by ";"`。
- 在容器里把 `proxy_pass` 写成 `http://localhost:3000`，那是 Nginx 自己。
- 应用没开就先开 Nginx，它找不到 `app` 这个名字，自己也停了，日志里写着 `host not found in upstream`。
- 应用里看到的客人都是同一个地址。转发以后，它见到的是 Nginx。要真的来客地址，得写 `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`，而且外面的人自己也能填这一栏，不能拿它当身份。
- 改了设置，忘了 reload，以为没有用。

### 讲清楚

1. 产品经理问：“502 是不是你们代码写错了？”你怎么说？
2. 英文试一句：What does a reverse proxy do for your app?

答案要点（只给 AI 看）：

1. 不一定。502 是门口那一层说的，它找不到后面的应用，或者拿到的回答不完整。我先看应用是不是还在跑，是不是刚发了新版，再看日志，十分钟内告诉你是哪一种。
2. It sits in front of the app and takes every request first. It serves the static files itself, passes the API calls on, and handles things like HTTPS and upload limits, so the app doesn't have to.

### 下一个主题

先到这里，Docker 这一组都有了。镜像做好以后，谁来替你每次都检查、都发布？去做 CI/CD 的第一个主题“每次推送自动检查”。
