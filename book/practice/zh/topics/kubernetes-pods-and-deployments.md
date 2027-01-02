---
name: Pod 和 Deployment：台上永远要有四个兵
line: 少了一个，班主头也没回，就又推上去一个。
need: 做过“从 Compose 到 Kubernetes”，造得出那个小集群
time: 约 50 分钟
out: 一份自己从空白写起的 Deployment，和一个被请到旁边、还活着的 Pod
where: courts-k8s
checked: 2026-12-31
---
## 讲解

村里请了戏班子。台上有四个兵，不说话，一人一杆旗，跟在将军后面跑圈。

第二场，有一个兵崴了脚，一瘸一拐下去了。锣鼓没有停。班主在幕后头也没回，从长凳上推了一个上去。台下没有人看出来换了人。

### 演员，和班主手里的单子

在 Kubernetes 里，Pod 是台上那个人。里面跑着你的程序，有自己的名字，有自己的地址。他下去了，就是下去了，没有人会把他找回来，换上去的是另一个人，名字不一样。

你当然可以自己拉一个人上台，不经过班主。前几年真有人这样干，拉了自家表弟，站得笔直，旗也举得高。中场他去后面喝口水，回来的路上让人叫去搬箱子，后半场台上就少了一个，谁也不觉得奇怪。没有一张纸上写过，那里应该站着他。

所以平时不直接叫一个 Pod 上台。写一张单子给班主，这张单子叫 Deployment，写着兵，四个，穿什么，站哪儿。单子递上去，人是他去找的：

```text
NAME                     READY   STATUS    RESTARTS   AGE   ROLE
stage-77454f5b75-2xwtr   1/1     Running   0          1s    soldier
stage-77454f5b75-4276g   1/1     Running   0          1s    soldier
stage-77454f5b75-7dmdp   1/1     Running   0          1s    soldier
stage-77454f5b75-dk8mp   1/1     Running   0          1s    soldier
```

名字是 `stage` 加两截怪字。中间那一截四个人一样，是这一版的服装编号，换了服装才会变。最后一截，每个人不同。

### 他只数帽子

班主怎么知道台上有几个兵？他不认脸。他数戴兵帽子的。

那顶帽子叫标签（label），上面写着 `role=soldier`。单子上有两处要写它，一处说给人戴什么帽子，一处说我数的时候数哪一种。两处写得不一样，Kubernetes 当场退回来，不肯收，不然班主推上去一个，数一数还是零，又推一个。

知道他只数帽子，就能做一件事。

有个兵神色不对，你想仔细看看他，又不想让他在台上出丑。把他的帽子换了：

```text
$ kubectl label pod stage-77454f5b75-4276g role=aside --overwrite
$ kubectl get pods -L role
NAME                     READY   STATUS    RESTARTS   AGE   ROLE
stage-77454f5b75-2xwtr   1/1     Running   0          3s    soldier
stage-77454f5b75-4276g   1/1     Running   0          3s    aside
stage-77454f5b75-7dmdp   1/1     Running   0          3s    soldier
stage-77454f5b75-dk8mp   1/1     Running   0          3s    soldier
stage-77454f5b75-vflxz   1/1     Running   0          2s    soldier
```

班主一数，三个，马上推上去一个 `vflxz`。原来那个还在，没有人赶他走，站在旁边，你慢慢问。看完了，要自己请他回家，班主已经不管他了。

### 班主中间还有个人

单子和演员之间，其实还有一个副手，叫 ReplicaSet。真的站在那里数人头的是他。单子归班主，班主只跟副手说话，副手才去长凳上叫人。所以你把副手打发走了，班主会马上再找一个来，台上的人也跟着换一批。

平时用不着理他。换服装那天才看得出来，班主另外找来一个副手，管穿新衣服的，让旧的那个慢慢把人撤下来。这是后面一个主题的事。

### 单子才算数

演到一半，将军说，兵多一点好看，再上两个。有人就跑去跟班主喊了一声，六个！

台上真的有了六个。第二天，班主照旧拿出那张纸，上面写着四。

用命令改，马上见效，只是纸上没有。下一回有人把纸递上去，就又变回四个，喊过的那一声，没有人记得。真的要六个，去改纸。

戏散了，台上空了。旁边还站着一个，帽子不对，没有人叫他走。他问，那我呢？

## 主题 · Pod 和 Deployment：台上永远要有四个兵

### 开始前问

1. 用一句话说说，Pod 和容器有什么不一样？说不上来也没关系。
2. 上一个主题里，删掉一个 Pod 以后，新的那个名字变了没有？
3. 写过 YAML 吗？

全在自己电脑上做，不花钱。集群开着的时候，一共用一个多 GB 内存。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。小庄说：

```text
小庄：上次那份 web.yaml 是抄来的，我看不懂，不敢改。
这回从空白写起，每一行都要说得出是干什么的。

还有一件急的：阿凯说，有一个 Pod 回的话跟别的不一样。
想留着它慢慢查，又不能让客人再碰到它。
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

在 `courts-k8s` 里新建小文件夹 `pods`，已经有的，先看看里面是什么，别覆盖。里面先放两个文件，`cd pods` 进去做。

`app.mjs`：

```js
import { createServer } from 'node:http';
import { hostname } from 'node:os';

// 每次开起来，有三成会把价目表读反，练习用的
const backwards = Math.random() < 0.3;
const price = backwards ? 42 : 24;
console.log(backwards ? '价目表读反了，24 读成 42' : '价目表读好了，24');
createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(hostname() + '，一小时 ' + price + ' 块\n');
}).listen(3000);
process.on('SIGTERM', () => process.exit(0));
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
COPY app.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

做成镜像，送进集群：

```bash
docker build -t courts-odd:1 .
kind load docker-image courts-odd:1 --name courts
```

### 跳过小题

1. （第 1 步）你直接建了一个 Pod，夜里它在的那台机器坏了。早上来，它在哪儿？
2. （第 2 步）一份 Deployment 里，`selector` 写 `app: tea`，`template` 的标签写 `app: tee`。递上去会怎样？
3. （第 3 步）同事昨晚用命令把份数改成 8，文件里写的是 3。你今天改了镜像，`kubectl apply` 文件，会有几份？

### 学完能做到

- 从空白写出一份 Deployment，每一行说得出为什么要。
- 说得出 Pod、ReplicaSet、Deployment 谁管谁。
- 把一个不对劲的 Pod 请到旁边，客人碰不到它，你还进得去看。

### 不讲

一个 Pod 里放两个容器、存东西的 StatefulSet、每台机器一份的 DaemonSet、换版本（后面有一个主题）。

### 依据

[Pod](https://kubernetes.io/docs/concepts/workloads/pods/)、[Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)、[ReplicaSet](https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/)、[标签和 selector](https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/)、[用文件管，还是用命令管](https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写一个光杆的 Pod，放上去，删掉它 | 它没有回来；说得出为什么 |
| 2 | 从空白写 `web.yaml`，一个 Deployment，三份。故意把标签写错一次 | 看过退回来的那句话；三份都是 `Running`；画得出谁管谁 |
| 3 | 用命令改成五份，看一眼差别，再把文件递一次 | 说得出为什么又变回三份 |
| 4 | 找出回话不一样的那个，请到旁边，查出为什么，再送走 | 台上一直有三份；旁边那个还进得去看，查完送走了 |

### 清理

不花钱，集群还占着内存。先回到 `courts-k8s`，把开头认集群的那一段再敲一遍，写着“是同一个”，才 `cd pods` 进去，接着 `kubectl delete -f web.yaml`，`kubectl get pods` 看还有没有请到旁边、忘了送走的。这一组还要接着做的，集群留着；不做了，回到 `courts-k8s`，敲下面这一段，第一段给 Mac 和 Linux，第二段给 PowerShell。每个集群有自己的一张证书，它拿现在这个 `courts` 的，跟 `kubeconfig` 里记的比，一样才删。集群里后来放的别的东西，也会一起没有，先想一想有没有要留的。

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
- 他写 YAML 的时候，你不要整段给。问他下一行想说什么，再告诉他那一行叫什么。
- 不知道一格该写什么，请他敲 `kubectl explain deployment.spec.template`，一层一层看。

**第 1 步**
- 先讲：先看没有班主的时候会怎样。
- 光杆的 `one.yaml` 只要六七行：`apiVersion: v1`、`kind: Pod`、`metadata` 里一个名字、`spec` 里一个容器和镜像。
- `kubectl apply -f one.yaml`，`kubectl get pods`，再 `kubectl delete pod courts-alone`。过一会儿看，没有了，写着 `NotFound`。
- 对照：它自己倒下，是会扶的，那是机器上的那一位在扶。删掉，或者机器没了，就没有人补。
- 过关前问：那什么时候会直接用一个 Pod？
- 参考答案：临时进去看一眼的时候，看完就删。要一直开着的，都交给班主。

**第 2 步**
- 先讲：单子分三块，要几个；数哪一种帽子；人长什么样。
- 请他自己拼，样子在“做完的样子”里，先别给。
- 故意写错：把 `selector` 里的 `courts-odd` 打错一个字母，`kubectl apply`，该看到 `selector does not match template labels`，一个 Pod 也没有建。
- 放好以后画图：`kubectl get deploy,rs,pods -l app=courts-odd`，再 `kubectl get pod 名字 -o jsonpath='{.metadata.ownerReferences[0].kind}'`，写着 `ReplicaSet`。
- 提示：① `spec` 出现两次，外面那个是单子的，里面那个是人的。 ② 名字里中间那截，就是标签上的 `pod-template-hash`。
- 过关前问：把 ReplicaSet 删了会怎样？
- 参考答案：Deployment 马上又找来一个，Pod 也换了一批。请他试。

**第 3 步**
- 先讲：先用嘴改，再用纸改。
- `kubectl scale deploy/courts-odd --replicas=5`，真的五个。再 `kubectl diff -f web.yaml`，看得到 `-  replicas: 5` 和 `+  replicas: 3`。`kubectl apply -f web.yaml`，回到三个。
- 提示：① `diff` 只看不改，每次 `apply` 以前先敲一次。 ② 出事的时候用命令改，没有错，改完记得补进文件。
- 过关前问：想让它自己按人多人少加减，文件里的 `replicas` 还要写吗？
- 参考答案：交给自动加减的，就把这一行拿掉，不然每次 `apply` 都把它拉回来。

**第 4 步**
- 先讲：先找出是哪一个。
- 找：每个 Pod 问一次，`kubectl exec 名字 -- node -e "fetch('http://127.0.0.1:3000').then(r => r.text()).then(console.log)"`。大多说一小时 24 块，不对劲的那个说 42 块。
- 三个都没有毛病的，这个程序每次开起来有三成会犯错。`kubectl rollout restart deploy/courts-odd` 再来一批，多试两回。
- 请到旁边：先请他猜，换了标签以后，一共有几个？再 `kubectl label pod 名字 app=courts-look --overwrite`，该看到四个，三个戴着原来的帽子。
- 客人为什么碰不到它了：接客人的那个 Service，数的也是同一顶帽子，下一个主题会看到。
- 查：`kubectl logs 名字`，写着“价目表读反了”。它还活着，进得去，也看得到当时的样子。
- 送走：`kubectl delete pod 名字`，不会有人补。
- 给小庄的话：“不对劲的那个请到旁边了，新的已经顶上。它开起来的时候把价目表读反，每次有三成。新顶上来的也可能碰上，所以程序要改，不是换一个就好。改好以前，开起来先自己核对一次价钱，不对就别接客人。”
- 过关前问：直接删掉那个，不是更快？
- 参考答案：是更快，客人那边也一样好了。只是日志和当时的样子也跟着没了，下次又来，还是不知道为什么。

### 跳过小题的答案（只给 AI 看）

1. 没有了。没有人记着应该有它。
2. 当场退回来，一个也不会建。
3. 3 份。文件里写几份，就是几份。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`web.yaml`：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-odd
spec:
  replicas: 3
  selector:
    matchLabels:
      app: courts-odd
  template:
    metadata:
      labels:
        app: courts-odd
    spec:
      containers:
        - name: web
          image: courts-odd:1
          ports:
            - containerPort: 3000
```

### 常见错误（只给 AI 看）

- 把 Pod 当成一台小电脑，进去改了文件，换一个就没了。
- 三份都是从同一个镜像来的，以为删掉坏的那个，就修好了。
- 改了 `selector`，Kubernetes 不让改，这一格定了就不能动，要删掉重来。
- 忘了送走请到旁边的那个，一直占着内存。

### 讲清楚

1. 讲给阿凯听：我删了一个，怎么马上又冒出来一个，是没删掉吗？
2. 英文试一句：What's the difference between a Pod and a Deployment?

答案要点（只给 AI 看）：

1. 删掉了，冒出来的是另一个，名字不一样。那张单子上写着要三份，少了就补。真的想少一份，去改单子上的数。
2. A Pod is one running copy of the app, and nobody replaces it if it's deleted or its machine goes away. A Deployment is a description of how many copies I want and what they look like. It uses a ReplicaSet to keep that number, matching Pods by their labels, so if I relabel a bad Pod I can take it aside and a new one replaces it.

### 下一个主题

三份开着，名字和地址一直在换。客人不可能记得住，下一个主题，找一个总机。
