---
name: 活着，好了，还有上限：数据库歇一会儿，网站为什么全倒了
line: 绳子动了一下，他还活着。可是活着，不等于能下去干活。
need: 做过“Pod 和 Deployment”，知道内存满了会怎样
time: 约 60 分钟
out: 两道不一样的检查，加一个上限，和三次真的数出来的结果
where: courts-k8s
checked: 2026-12-31
---
## 讲解

海边有个采珠的队，船上的人叫老纪，管绳子。

潜水的人下去，腰上系一根绳。过一会儿，老纪拉一下，底下回拉一下。回了，就是没事。不回，马上往上收。

### 拉一下，和拉两下

新来的问，回拉一下，是不是就可以放篮子下去了？

老纪说，不是。刚下去的人，要先站稳，看清楚哪里有石头。这时候放篮子，砸他头上。他站好了，会拉两下。

两种拉法，回答两件事。

一下，还活着吗？不活着，收上来换一个人。在 Kubernetes 里，这叫 `livenessProbe`，隔一会儿来问一次，几次都没有回，就把这个程序重新开过。

两下，可以派活了吗？还没有，就先不派，人好好地留在底下，等他说好。这叫 `readinessProbe`。没有说好的 Pod，活着，跑着，客人不会被带到它那里：

```text
NAME    READY   STATUS    RESTARTS   AGE
diver   0/1     Running   0          3s
diver   1/1     Running   0          9s
```

同一个，开了六秒才站稳。`STATUS` 一直是 `Running`，变的只有 `READY`。只看 `Running`，会以为它三秒的时候就能接客人了。

没有写第二种的，Kubernetes 当它一开起来就好了。

### 问错了话

有一年，船上换了个热心人来管绳子。他想，光问活没活着不够，多问一样，就问，珠子够不够？

那几天水浑，一颗也没有。底下的人老老实实，都回，不够。

热心人一听，不对，全收上来。换一批下去，再问，还是不够，又收上来。一个下午，绳子没有停过，一个篮子也没有放。水浑，把人换掉，水不会清。

检查活没活着的那一道，最容易写成这样。顺手去问一下数据库在不在，听着很周到。哪天数据库歇一会儿，所有的程序都答不在，全被重开，开好了再问，还是不在，再重开。本来只是订不了，看看场地还行，现在连门都打不开。

所以问活着的时候，只问他自己，别问水。有一样东西不对，把他换掉能好，才放进去。

### 一瓶气

下去的人背一瓶气，老纪看着表。瓶子就那么大，用完就得上来，不管他正摸到哪儿。

内存的上限（`limits`）就是那瓶气。用过了头，当场停掉，写着 `OOMKilled`，退出码 137，然后重新开一个。它没有机会说一声。

还有一个数，写在下水以前。这个人大概要用多少，船上的地方够不够，不够就先别让他上船。这叫 `requests`。调度拿这个数去排，不看你真的用多少。写得太大，船上明明空着，也没有人上得去，一直写着 `Pending`。

两个数都从哪儿来？看他平时用多少，再留一点。不是抄别人的。

### 太阳下山以前

热心人后来不管绳子了，去做饭。他做得好，鱼汤里放姜，谁上来都先给一碗。

老纪收最后一根绳的时候，底下拉了三下。

三下是什么意思，没有人说好过。他愣了一会儿，还是慢慢地往上收。人浮上来，摘了面罩，笑着说，没什么，底下有只海龟，想让你也知道。

## 主题 · 活着，好了，还有上限：数据库歇一会儿，网站为什么全倒了

### 开始前问

1. 网站刚开起来的头几秒，有没有碰到过报错，刷新一下又好了？
2. 写过 `/health` 这样的地址吗？里面查了什么？
3. 见过退出码 137 吗？

全在自己电脑上做，不花钱。集群开着的时候，一共用一个多 GB 内存。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
阿凯：每次你们一更新，就有几个客人说订不了，过一会儿又好了。

小庄：我想加一道检查，顺便查一下数据库，数据库不在就重开，这样最稳。

老唐：先别急着加。更新的时候丢几个客人，数一数。
再试试你那道检查，数据库真的不在的时候，会怎样。
```

这一组共用一个小集群，名字叫 `courts`，和上一个主题的是同一个。叫这个名字的，别的文件夹、别的 Docker 里也可能有，所以动手以前先认一认：每个集群有自己的一张证书、一个地址，拿现在这个 `courts` 的，跟这个文件夹的 `kubeconfig` 里记的比，两样都要对上。在 `courts-k8s` 里敲，每开一个新终端都要先敲一遍，第一段给 Mac 和 Linux，第二段给 PowerShell：

```bash
C=courts
unset -f kubectl helm kind 2>/dev/null
export KUBECONFIG="$PWD/kubeconfig"
WHICH='{.clusters[0].cluster.certificate-authority-data} {.clusters[0].cluster.server}'
NOTHING='^(apiVersion: v1|kind: Config|(clusters|contexts|users): (null|\[\])|current-context: ""|preferences: \{\})?$'
LEFT="$(ls -d kubeconfig >/dev/null 2>&1 && grep -vE "$NOTHING" kubeconfig 2>&1)"
ON="$(kubectl config current-context 2>/dev/null)"
MINE="$(kubectl config view --raw --minify -o jsonpath="$WHICH" 2>/dev/null)"
NOW="$(kind get kubeconfig --name "$C" 2>/dev/null | awk '$1 == "certificate-authority-data:" {ca = $2} $1 == "server:" {at = $2} END {if (ca && at) print ca, at}')"
if [ -n "$NOW" ] && [ "$NOW" = "$MINE" ] && [ "$ON" = "kind-$C" ]; then
  echo "是同一个，接着用"
elif [ -z "$LEFT$NOW" ] && ALL="$(kind get clusters)" && ! echo "$ALL" | grep -qx "$C"; then
  echo "还没有集群，现在建"
else
  export KUBECONFIG=/dev/null
  function kubectl { echo "这个终端停着，先回 courts-k8s 认一遍集群" >&2; return 1; }
  function helm { kubectl; }
  function kind { kubectl; }
  echo "停。没连上，或者说不清是不是这个文件夹建的那一个"
fi
```

```powershell
$C = 'courts'
Remove-Item Function:kubectl, Function:helm, Function:kind -ErrorAction SilentlyContinue
$env:KUBECONFIG = "$PWD\kubeconfig"
$WHICH = '{.clusters[0].cluster.certificate-authority-data} {.clusters[0].cluster.server}'
$NOTHING = '^(apiVersion: v1|kind: Config|(clusters|contexts|users): (null|\[\])|current-context: ""|preferences: \{\})?$'
$LEFT = if (Test-Path kubeconfig) { try { Get-Content kubeconfig -ErrorAction Stop | Where-Object { $_ -notmatch $NOTHING } } catch { 'unreadable' } }
$ON = kubectl config current-context 2>$null
$MINE = kubectl config view --raw --minify -o jsonpath=$WHICH 2>$null
$KIND = kind get kubeconfig --name $C 2>$null | Out-String
$NOW = if ($KIND -match '(?m)^ *certificate-authority-data: (\S+)') { $CA = $Matches[1]; if ($KIND -match '(?m)^ *server: (\S+)') { "$CA $($Matches[1])" } }
$ALL = kind get clusters
$ASKED = $LASTEXITCODE -eq 0
if ($NOW -and $NOW -eq $MINE -and $ON -eq "kind-$C") {
  "是同一个，接着用"
} elseif ($ASKED -and -not $LEFT -and -not $NOW -and $ALL -notcontains $C) {
  "还没有集群，现在建"
} else {
  $env:KUBECONFIG = "$PWD\no-cluster-$([guid]::NewGuid())"
  function kubectl { Write-Warning "这个终端停着，先回 courts-k8s 认一遍集群" }
  function helm { kubectl }
  function kind { kubectl }
  "停。没连上，或者说不清是不是这个文件夹建的那一个"
}
```

看它写的是什么：

- “是同一个”：接着用。
- “还没有集群”：现在建。把下面这几行存成 `kind.yaml`，敲 `kind create cluster --name courts --config kind.yaml`，再敲 `kubectl wait --for=condition=Ready nodes --all --timeout=90s`。第一次要下载一个多 GB 的镜像。建好了，把上面那一段再敲一遍，写着“是同一个”才往下。
- “停”：后面的都别敲。它已经让这个终端里的 `kubectl`、`helm` 和 `kind` 都不干活了，免得顺手改到别的。先看 Docker 开着没有，连的是不是当初那一个，弄好了再敲一遍。还是“停”，就是有一个 `courts`，可是跟这里记的对不上，或者这里记着一个，现在找不到了，再不然，这里的 `kubeconfig` 说不清是哪来的。集群和文件都不用，也都别删。换一个新文件夹，比如 `courts-k8s-2`，自己写的抄过去，`kubeconfig` 不抄；集群也换个名字，比如 `courts2`，上面那一段的第一行、后面用到的 `--name courts` 和收尾时删集群的那一段，都跟着换。

`kubeconfig` 里有进集群用的凭证，不提交，也不贴给 AI。

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker
```

在 `courts-k8s` 里新建小文件夹 `gate`，已经有的，先看看里面是什么，别覆盖。里面放六个文件，`cd gate` 进去做。

`app.mjs`：

```js
import { createServer } from 'node:http';
import { hostname } from 'node:os';

// 开起来以后，要先读十秒的场地表，读完才接得了客人
let ready = false;
setTimeout(() => { ready = true; }, 10_000);
const kept = [];
const database = () => fetch('http://courts-db', { signal: AbortSignal.timeout(800) }).then((r) => r.ok, () => false);
createServer(async (req, res) => {
  const say = (code, text) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(text + '\n'); };
  if (req.url === '/alive') return say(200, '活着');
  if (req.url === '/database') return (await database()) ? say(200, '数据库在') : say(503, '数据库没有应');
  if (req.url === '/ready') return ready ? say(200, '可以接客人') : say(503, '还在读场地表');
  if (req.url === '/fill') { kept.push(Buffer.alloc(40e6, 1)); return say(200, '又占了 40 MB'); }
  if (!ready) return say(500, '订不了，场地表还没读完');
  if (!(await database())) return say(503, '可以看场地，暂时订不了');
  say(200, '订好了，' + hostname());
}).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

`db.mjs`：

```js
import { createServer } from 'node:http';

// 假的数据库，只会说在
createServer((req, res) => res.end('在\n')).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

`visit.mjs`，扮客人：

```js
// 每 0.2 秒来一位客人，一共 SECONDS 秒，最后数一数每种回答几次
const end = Date.now() + Number(process.argv[2] ?? 40) * 1000;
const seen = new Map();
while (Date.now() < end) {
  const text = await fetch('http://courts-gate', { headers: { connection: 'close' }, signal: AbortSignal.timeout(3000) })
    .then(async (r) => r.status + ' ' + (await r.text()).split('，')[0].trim(), () => '没有人应');
  seen.set(text, (seen.get(text) ?? 0) + 1);
  await new Promise((r) => setTimeout(r, 200));
}
for (const [text, n] of seen) console.log(String(n).padStart(4), text);
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
COPY app.mjs db.mjs visit.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

`db.yaml`：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-db
spec:
  replicas: 1
  selector:
    matchLabels:
      app: courts-db
  template:
    metadata:
      labels:
        app: courts-db
    spec:
      containers:
        - name: db
          image: courts-gate:1
          command: ["node", "/srv/db.mjs"]
---
apiVersion: v1
kind: Service
metadata:
  name: courts-db
spec:
  selector:
    app: courts-db
  ports:
    - port: 80
      targetPort: 3000
```

`gate.yaml`，网站，只改这一个：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-gate
spec:
  replicas: 3
  selector:
    matchLabels:
      app: courts-gate
  template:
    metadata:
      labels:
        app: courts-gate
    spec:
      containers:
        - name: web
          image: courts-gate:1
---
apiVersion: v1
kind: Service
metadata:
  name: courts-gate
spec:
  selector:
    app: courts-gate
  ports:
    - port: 80
      targetPort: 3000
```

做成镜像，放上去：

```bash
docker build -t courts-gate:1 .
kind load docker-image courts-gate:1 --name courts
kubectl apply -f db.yaml -f gate.yaml
```

### 跳过小题

1. （第 1 步）`kubectl get pods` 写着 `0/1 Running`。它坏了吗？客人碰得到它吗？
2. （第 2 步）一个发短信的程序，靠一家短信公司。短信公司停了一个小时。要不要让“活着”那道检查失败？
3. （第 3 步）一个 Pod 平时用 90 MB，你把上限写成 100 MB。会碰到什么？

### 学完能做到

- 说得出哪道检查管重开，哪道管接不接客人，各该问什么。
- 用数出来的结果，说明一道检查写错了有多糟。
- 写得出内存的上限和要占的数，认得出 `OOMKilled` 和 `Pending`。

### 不讲

`startupProbe`（开得特别慢的程序才要，知道有就好）、处理器的上限要不要写、按人多人少自动加减。

### 依据

[Kubernetes：三种检查](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/)、[怎么写](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)、[要占的和上限](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 什么检查也没有，一边来客人一边重开，数一数。加上 `/ready`，再数一次 | 两次的数摆在一起，“订不了”从几十次变成零 |
| 2 | 照小庄说的，“活着”去问数据库。把数据库关掉一分半，看 | 看过 `RESTARTS` 一路往上；改成只问自己，再来一次，`RESTARTS` 是 0 |
| 3 | 写内存的上限，占满它。再把要占的写得太大 | 看过 `OOMKilled` 和 `Pending`，说得出是哪一个数惹的 |
| 4 | 回小庄 | 有数；写着他那道检查放在哪儿才对 |

### 清理

不花钱。先回到 `courts-k8s`，把开头认集群的那一段再敲一遍，写着“是同一个”，才 `cd gate` 进去，接着 `kubectl delete -f gate.yaml -f db.yaml`，`kubectl delete pod visitor --ignore-not-found`。这一组还要接着做的，集群留着；不做了，回到 `courts-k8s`，敲下面这一段，第一段给 Mac 和 Linux，第二段给 PowerShell。每个集群有自己的一张证书，它拿现在这个 `courts` 的，跟 `kubeconfig` 里记的比，一样才删。集群里后来放的别的东西，也会一起没有，先想一想有没有要留的。

```bash
export KUBECONFIG="$PWD/kubeconfig"
MINE="$(awk '/certificate-authority-data/ {print $2}' kubeconfig)"
NOW="$(kind get kubeconfig --name courts | awk '/certificate-authority-data/ {print $2}')"
if [ -n "$NOW" ] && [ "$NOW" = "$MINE" ]; then
  kind delete cluster --name courts
else
  echo "停。对不上，或者没连上，别删"
fi
```

```powershell
$env:KUBECONFIG = "$PWD\kubeconfig"
$K = 'certificate-authority-data: (\S+)'
$MINE = Select-String $K kubeconfig | ForEach-Object { $_.Matches[0].Groups[1].Value }
$NOW = kind get kubeconfig --name courts | Select-String $K | ForEach-Object { $_.Matches[0].Groups[1].Value }
if ($NOW -and $NOW -eq $MINE) { kind delete cluster --name courts } else { "停。对不上，或者没连上，别删" }
```

### 每步怎么带（只给 AI 看）

**通用**
- 每次先请他猜数，再跑。你那次的数和下面不一样，很正常，比的是差多少。
- 每改一次 `gate.yaml`，`kubectl apply` 以后，等 `kubectl rollout status deploy/courts-gate` 说好了，再开始数。

**第 1 步**
- 先讲：阿凯说的“几个客人”，先数出来是几个。
- 必讲：开一个终端扮客人，`kubectl exec deploy/courts-db -- node /srv/visit.mjs 40`。过三秒，另一个终端敲 `kubectl rollout restart deploy/courts-gate`。两个终端都要先在 `courts-k8s` 里认过集群。
- 我们那次，来了 106 位，70 位订好了，35 位订不了，1 位没有人应。
- 加上：`readinessProbe`，`httpGet` 写 `path: /ready`、`port: 3000`，`periodSeconds: 2`。再来一次，客人数 60 秒，换得慢了，要等每一个站稳。
- 我们那次，246 位，243 位订好了，3 位没有人应，“订不了”一位也没有。
- 提示：① 加检查的那次 `apply` 本身也会换一批，换完再数。 ② 剩下那几位“没有人应”，是旧的那个走得太快，还有人正往它那里去，换版本的那个主题会管。
- 过关前问：为什么换得慢了，反倒好？
- 参考答案：新的说好了，才停一个旧的，中间一直有人接客人。

**第 2 步**
- 先讲：照小庄说的写，看一次，比争论快。
- 加上 `livenessProbe`，`path: /database`，`initialDelaySeconds: 15`，`periodSeconds: 5`，`failureThreshold: 2`。换好以后，都是 `0` 次重开。
- 关数据库：`kubectl scale deploy/courts-db --replicas=0`。扮客人的也要换个地方站，`kubectl run visitor --image=courts-gate:1 --restart=Never --command -- node /srv/visit.mjs 90`，九十秒后 `kubectl logs visitor`。
- 我们那次，九十秒里三个都重开了 4 次，有一个写着 `CrashLoopBackOff`。227 位客人，40 位没有人应。数据库开回来四十多秒以后，还有一个没有回来，因为它被重开得越来越慢。
- 改成 `path: /alive`，数据库开回来，等都好了，再关一次。我们那次，`RESTARTS` 是 0，165 位都听到“可以看场地，暂时订不了”。
- 提示：① 重开几次以后，每次隔得更久，十秒、二十秒，最长五分钟。 ② `kubectl describe pod` 的最后面写着是哪道检查没有过。
- 过关前问：那 `/ready` 要不要问数据库？
- 参考答案：看没有数据库的时候，它还有没有用。这里还看得到场地，就不问。要是什么也做不了，可以问，只是数据库一歇，所有的都说没好，客人看到的是没有人应，也得想好。

**第 3 步**
- 先讲：先写，再撑破它。
- 加上 `resources`：`requests` 写 `cpu: 100m`、`memory: 64Mi`，`limits` 写 `memory: 160Mi`。
- 撑破：挑一个 Pod，`kubectl exec 名字 -- node -e "fetch('http://127.0.0.1:3000/fill').then(r => r.text()).then(console.log)"`，连着四次。前三次说又占了 40 MB，第四次写着 `exit code 137`。
- 看：`RESTARTS` 变成 1，`kubectl describe pod 名字` 里写着 `OOMKilled`。
- 写得太大：`cpu` 改成 `20`，`apply`，新的那个写着 `Pending`，`describe` 最后一行有 `Insufficient cpu`。旧的三个还在接客人。看完改回来。
- 提示：① 它还没有真的用，就进不来，因为调度只看写着的数。 ② 电脑特别大的，20 也放得下，写 200。
- 过关前问：把上限拿掉，是不是就不会 `OOMKilled`？
- 参考答案：它自己不会先倒，会一直吃，吃到整台机器不够，同一台上别的也跟着倒。

**第 4 步**
- 给小庄的样子：“更新的时候丢客人，是因为新的还没读完场地表就开始接。加了 /ready，订不了的从 35 位变成 0。你说的那道，我试了，数据库歇九十秒，三个网站各重开 4 次，40 位客人连门也打不开，数据库回来了，还有一个半天没回来。所以‘活着’只问它自己。数据库在不在，也要有人看，放到告警里，去叫人，不去重开网站。”
- 过关前问：`/alive` 只说一句“活着”，会不会太少？
- 参考答案：它答得出来，就说明没有卡死，这正是重开能治的那一种。别的毛病，重开治不好。

### 跳过小题的答案（只给 AI 看）

1. 不一定坏了，多半还没有准备好，或者那道检查问错了地方。客人不会被带到它那里。
2. 不要。重开它，短信公司也不会回来。
3. 忙一点就 `OOMKilled`，一遍遍重开。上限要看最忙的时候，再留一点。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`gate.yaml` 里 `image` 下面多出来的：

```yaml
resources:
  requests:
    cpu: 100m
    memory: 64Mi
  limits:
    memory: 160Mi
readinessProbe:
  httpGet:
    path: /ready
    port: 3000
  periodSeconds: 2
livenessProbe:
  httpGet:
    path: /alive
    port: 3000
  initialDelaySeconds: 15
  periodSeconds: 5
  failureThreshold: 2
```

### 常见错误（只给 AI 看）

- 两道检查写同一个地址，里面什么都查。
- 程序要开三十秒，“活着”那道第十秒就开始问，永远开不起来。
- 看到 `Running` 就说好了，没有看 `READY`。
- 上限抄网上的 `512Mi`，没有看过自己平时用多少。

### 讲清楚

1. 讲给小庄听：多查一样，怎么反而更不稳？
2. 英文试一句：What's the difference between a liveness probe and a readiness probe?

答案要点（只给 AI 看）：

1. 那道检查没有过，做的事是重开网站。数据库不在，重开网站，数据库还是不在，只多了一样坏的。检查什么，要看没过以后做什么。
2. Readiness decides whether a Pod gets traffic. If it fails, the Pod keeps running but no requests are sent to it. Liveness decides whether the container is restarted. So liveness should only check things a restart can fix. If it checks the database, a short database outage restarts every copy and makes things worse.

### 下一个主题

它自己会说好了没有。下一个主题就靠这句话，换一版新的，客人不用知道。
