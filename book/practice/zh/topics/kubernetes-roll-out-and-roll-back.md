---
name: 换一版，退一版：价钱多了一个零，四十六位客人看见了
line: 桥要换板子，过桥的人不能停。
need: 做过“活着，好了，还有上限”，写得出 readinessProbe
time: 约 60 分钟
out: 三次更新的数，和一张“出错了先做什么”的条子
where: courts-k8s
checked: 2026-12-31
---
## 讲解

河上有座木桥，六块板。用了二十年，该换了。

镇上开会，有人说封桥三天。对岸的豆腐店先不答应，三天，豆腐都酸了。

木匠说，不用封。

### 一块一块地换

他先在旁边钉上一块新的，站上去跳两下，稳了，才去撬一块旧的。再钉，再跳，再撬。桥上一直有路，过桥的人低头看一眼，这块颜色怎么浅一点，就过去了。

Kubernetes 换一版，也是这样，叫滚动更新。换到一半的时候去看，两批都在：

```text
RS                  WANT   READY
bridge-557bcb4c45   6      5
bridge-6478db6fcf   0      2
```

上面那行是新的，要六个，站稳了五个。下面是旧的，已经不要了，还有两个没有走完。

换到一半，两种板子同时在用。有人踩到新的，有人踩到旧的，同一个人走两趟，踩到的也不一样。所以新的一版，要跟旧的处得来，数据库里改了什么，旧的那一版也得认得。

### 跳两下，跳出毛病来

有块新板子，钉上去，一跳，吱的一声，裂了。

木匠停了手。旧的一块也没有再撬。桥上多了一块不能踩的，别的都好好的，过桥的人不知道出过事。他坐在河边抽烟，等人送新木头来。

这就是那道“好了没有”的检查在管的事。新的一直不说好，更新就停在半路，旧的照样接客人。它不会自己退回去，只是停着，过一阵子写一句，超过时间了。得有人来看一眼。

没有写检查的，就等于没有跳那两下。裂的也钉上，一路钉过去。

### 不吱声的那一种

最麻烦的板子，跳两下，稳稳的，颜色也好。只是钉反了，钉子尖朝上。

没有哪道检查看得出来。它确实站稳了。要等有人踩上去，叫一声。

程序也有这样的，开得起来，什么都答得上，只是价钱多了一个零。检查全绿，更新一路顺利，几秒就换完了。这种只有客人看得见，所以换完以后，要自己去走一遍，看看真的说了什么。

这时候别先想为什么。把刚才那几块撬掉，原来的钉回去。旧的板子木匠没有扔，码在桥头，拿来就用，所以退回去跟换过来一样快。

退完还有一件，回去把图纸也改回来。图纸上画的还是朝上的钉子，明天徒弟照着图，又钉一遍。

### 撬板子以前，看一眼脚

有个徒弟手快，新的刚钉稳，回手就把旧的撬了。旧的上面正站着卖鱼的，一脚踩空，鱼撒了一河。

桥头指路的人，还没来得及喊别走那块。

换版本的时候，也会丢那么一两个客人。旧的那个一听说该走了，马上就走，带路的还没有收到消息，又领了一位过去。办法很笨，让旧的多站五秒，等带路的都知道了，再走。

桥换好那天，豆腐店的送来一板豆腐。木匠坐在新板子上吃，有人过桥，他就把腿收一收。

## 主题 · 换一版，退一版：价钱多了一个零，四十六位客人看见了

### 开始前问

1. 平时网站怎么换新版？中间会停多久？
2. 换完以后，你看什么，才说“好了”？
3. 上一回退回旧版，花了多久？

全在自己电脑上做，不花钱。集群开着的时候，一共用一个多 GB 内存。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。老唐说：

```text
老唐：今天有三版要换，1.1、1.2、1.3。换的时候阿凯那边不能停。
有一版会出事，也许不止一版。出了事，两分钟内要好。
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

在 `courts-k8s` 里新建小文件夹 `price`，已经有的，先看看里面是什么，别覆盖。里面放四个文件，`cd price` 进去做。

`app.mjs`：

```js
import { createServer } from 'node:http';

// 这一版叫什么、卖多少钱、多要哪一样设定，做镜像的时候就定下来了
const { VERSION, PRICE, NEEDS } = process.env;
let ready = false;
setTimeout(() => {
  ready = !NEEDS || Boolean(process.env[NEEDS]);
  console.log(ready ? VERSION + ' 好了' : VERSION + ' 少了 ' + NEEDS + '，不敢接客人');
}, 3000);
createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.url === '/ready') { res.statusCode = ready ? 200 : 503; return res.end('\n'); }
  setTimeout(() => res.end(VERSION + '，一小时 ' + PRICE + ' 块\n'), 100);
}).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

`visit.mjs`，扮客人：

```js
// 一直有客人来，每 0.1 秒一位，最后数一数
const end = Date.now() + Number(process.argv[2] ?? 40) * 1000;
const seen = new Map();
while (Date.now() < end) {
  const text = await fetch('http://courts-price', { headers: { connection: 'close' }, signal: AbortSignal.timeout(3000) })
    .then(async (r) => (await r.text()).trim(), () => '没有人应');
  seen.set(text, (seen.get(text) ?? 0) + 1);
  await new Promise((r) => setTimeout(r, 100));
}
for (const [text, n] of seen) console.log(String(n).padStart(4), text);
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
ARG VERSION=1.0
ARG PRICE=24
ARG NEEDS=
ENV VERSION=$VERSION PRICE=$PRICE NEEDS=$NEEDS
COPY app.mjs visit.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

`price.yaml`：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-price
spec:
  replicas: 4
  progressDeadlineSeconds: 60
  selector:
    matchLabels:
      app: courts-price
  template:
    metadata:
      labels:
        app: courts-price
    spec:
      containers:
        - name: web
          image: courts-price:1.0
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
            periodSeconds: 1
---
apiVersion: v1
kind: Service
metadata:
  name: courts-price
spec:
  selector:
    app: courts-price
  ports:
    - port: 80
      targetPort: 3000
```

做四个镜像，送进去：

```bash
docker build -t courts-price:1.0 .
docker build --build-arg VERSION=1.1 --build-arg PRICE=26 -t courts-price:1.1 .
docker build --build-arg VERSION=1.2 --build-arg PRICE=26 --build-arg NEEDS=HALL -t courts-price:1.2 .
docker build --build-arg VERSION=1.3 --build-arg PRICE=260 -t courts-price:1.3 .
kind load docker-image courts-price:1.0 courts-price:1.1 courts-price:1.2 courts-price:1.3 --name courts
kubectl apply -f price.yaml
```

### 跳过小题

1. （第 2 步）更新停在半路，新的两个写着 `0/1`，旧的三个 `1/1`。客人现在怎么样？你有多急？
2. （第 3 步）新版把数据库里一栏改了名字。退回旧版，能好吗？
3. （第 3 步）用命令退回去以后，同事改了份数，`kubectl apply` 了同一个文件。会怎样？

### 学完能做到

- 换一版，一边换一边数，说得出丢了几位客人、为什么。
- 分得出“停在半路”和“换过去了，可是错的”，各先做什么。
- 退回旧版以后，把文件也改对，不会明天又来一次。

### 不讲

先给一小部分人用、两套一起摆好再切过去、怎么改数据库的表（在“发版”和“改表”那些主题里）、自动发版的工具。

### 依据

[Deployment：更新和退回](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)、[走以前先等一等](https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/)、[Pod 是怎么走的](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 从 1.0 换到 1.1，一边换一边有客人，数一数 | 说得出两版同时在用了多久；几位没有人应 |
| 2 | 换到 1.2，看它停在哪儿，查出为什么，退回 1.1 | 客人那边全是 1.1；说得出为什么不用慌 |
| 3 | 换到 1.3，自己去看一眼价钱，退回去，再把文件改对 | 退回去用了几秒；`kubectl diff` 看不到差别 |
| 4 | 让旧的多站五秒，再换一次。写一张条子给值班的人 | 没有人应的变成 0；条子五行以内 |

### 清理

不花钱。先回到 `courts-k8s`，把开头认集群的那一段再敲一遍，写着“是同一个”，才 `cd price` 进去，接着 `kubectl delete -f price.yaml`，`kubectl delete pod visitor --ignore-not-found`。镜像 `courts-price` 有四个，都是这次做的，`docker rmi courts-price:1.0 courts-price:1.1 courts-price:1.2 courts-price:1.3`。集群要不要留，照上一个主题说的。

### 每步怎么带（只给 AI 看）

**通用**
- 不要提前告诉他哪一版坏。他会从 `Dockerfile` 那几行看出一点来，没关系，请他先猜。
- 扮客人：`kubectl run visitor --image=courts-price:1.0 --restart=Never --command -- node /srv/visit.mjs 40`，等两三秒再动手换。完了 `kubectl logs visitor`，再 `kubectl delete pod visitor`，下一次才开得起来。
- 换版本：改 `price.yaml` 里的 `image`，`kubectl diff -f price.yaml` 看一眼，再 `kubectl apply -f price.yaml`。

**第 1 步**
- 先讲：四份，默认最多先多开一份，最多少一份。
- `kubectl rollout status deploy/courts-price` 看着它换完。该看到两种价钱都有，前面 1.0 一小时 24 块，后面 1.1 一小时 26 块，中间混着。
- 我们那次，131 位，3 位没有人应。先记着，第 4 步再管。
- 过关前问：有一会儿，两个客人同时来，看到的价钱不一样。要紧吗？
- 参考答案：差两块，几秒钟，这里不要紧。要是新的一版把订场存成另一种样子，旧的读不懂，就要紧了，要分两次换。

**第 2 步**
- 换到 1.2，等十秒，`kubectl get pods`。该看到两个新的 `0/1`，三个旧的 `1/1`，不再动了。扮客人的那边，全是 1.1，一个也没有丢。
- 查：`kubectl logs` 新的那个，写着“1.2 少了 HALL，不敢接客人”。
- 再等：`kubectl rollout status`，一分钟后说 `exceeded its progress deadline`。它只是说一声，不会自己退。
- 退：把文件改回 1.1，`apply`。或者 `kubectl rollout undo deploy/courts-price`，那要记得把文件也改了。
- 提示：① `progressDeadlineSeconds` 默认是十分钟，这里写了六十秒。自动发版的要看这一句，不然以为成功了。 ② 设定补上了，1.2 也能换过去，先不补。
- 过关前问：把 `readinessProbe` 拿掉，1.2 会怎样？
- 参考答案：一路换完，写着成功。四个都是不敢接客人的那种，等于自己把门关了。

**第 3 步**
- 换到 1.3，几秒换完，写着成功，全是 `1/1`。请他说：好了没有？
- 自己看：`kubectl exec deploy/courts-price -- node -e "fetch('http://courts-price').then(r => r.text()).then(console.log)"`，一小时 260 块。
- 退：`kubectl rollout undo deploy/courts-price`，也是几秒。它会警告，说这个本来是用文件管的，文件里没有跟着改。
- 我们那次，从换过去到退完，46 位客人看到 260 块。
- 改文件：`kubectl diff -f price.yaml`，看得到 `+` 那一行还是 1.3。改回 1.1，再 `diff`，什么也不说了。
- 提示：① 有几版可以退，`kubectl rollout history deploy/courts-price`，后面那栏写着 `<none>`，看不出哪个是哪个，所以镜像的名字要写清楚版本。 ② 不要用 `latest`，退回去还是它。
- 过关前问：那 46 位客人怎么办？
- 参考答案：退回去只是不再有新的。已经按 260 块付了的，要找出来，退钱，这要从订单里查，不是 Kubernetes 的事。

**第 4 步**
- 先讲：没有人应的那几位，是撬得太快。
- 在容器那一段加上 `lifecycle` 里的 `preStop`，`sleep`，`seconds: 5`。先 `apply` 一次，等旧的都走完，再 `kubectl rollout restart` 一边数。头一次还是会丢，因为走的那批没有这一句。
- 我们连着两次，四百多位，没有丢。没有丢不等于以后都不会丢，客人多的时候再数。
- 提示：① 写了没有用的，看缩进，`lifecycle` 跟 `image` 对齐。 ② 旧一点的集群不认得 `sleep`，要写成跑一句命令。
- 条子的样子：

  ```text
  1. 停在半路，旧的还在：客人没事。看新的那个的日志，改回旧版号，apply
  2. 换过去了，可是错的：先 kubectl rollout undo，再改文件，diff 到没有差别
  3. 每次换完，自己看一眼真的价钱，不只看写着成功
  4. 改过数据库的那一版，先别退，叫老唐
  5. 做完在群里说：几点换的，几点退的，几位客人碰到了
  ```

- 过关前问：为什么第 4 条要先叫人？
- 参考答案：旧的一版也许读不懂新的表，退回去会坏得更厉害。

### 跳过小题的答案（只给 AI 看）

1. 客人没事，都在旧的那三个上，只是少了一个人手。不用慌，去看新的为什么不好。
2. 多半不能，旧的还在找原来那个名字。
3. 又换回错的那一版，文件里写的还是它。

### 常见错误（只给 AI 看）

- 看到更新停住，就一直重新 `apply`。
- 写着成功就走了，没有看过真的页面。
- 退了，没有改文件，第二天别人一 `apply`，又回来。
- 镜像都叫 `latest`，换没换都分不清。

### 讲清楚

1. 讲给阿凯听：1.2 那次明明坏了，你为什么一个电话也没有接到？
2. 英文试一句：How would you roll back a bad release on Kubernetes?

答案要点（只给 AI 看）：

1. 新的那两个一直没有说自己好了，所以一个客人也没有带过去，旧的也没有再停。1.3 不一样，它说自己好了，只是价钱错了，这种要靠人去看。
2. First I check whether the rollout is stuck or finished. If it's stuck, the old Pods are still serving, so there's time. If it finished and it's wrong, I run kubectl rollout undo, which brings back the previous version in seconds. Then I fix the manifest so the next apply doesn't bring the bad version back. If the release changed the database, I check that the old version can still read it first.

### 下一个主题

一家球馆的文件，已经有五六十行。东边西边各抄一份，过一个月就不一样了。下一个主题，只留一份纸样。
