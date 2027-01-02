---
name: 为什么起不来：五家分馆，五种样子
line: 五只风筝，没有一只在天上。毛病没有两只是一样的。
need: 做过这一组前面几个主题，看得懂 kubectl get pods
time: 约 50 分钟
out: 一张自己写的表：看到哪个词，先敲哪一句
where: courts-k8s
checked: 2026-12-31
---
## 讲解

风筝节，学校在河滩上放风筝。五个小孩，五只，都没有上去。

美术老师跑过来，从头一只开始，拆开，重新糊。糊到第二只，天要黑了。

看河滩的老邱说，你先别拆。你站远一点，看它们各是怎么没上去的。

### 先看样子，再动手

一只根本没有来，孩子空着手，说店里没有这一款。一只还放在长椅上，河滩站满了，轮不到他下场。一只糊好了，摆在那里，差一根线，说好要从家里带的，没有带。一只上去了，三秒，栽下来，再上去，又栽。还有一只，明明在天上，飞得好好的，记分的人站错了地方，抬头看的是另一片天。

都叫没上去，该找的人不一样。头一只找店家，第二只找安排场地的，第三只回家拿线。只有第四只，才轮得到拆开看骨架。

在 Kubernetes 里，`kubectl get pods` 那一栏 `STATUS`，说的就是它是怎么没上去的：

- `ImagePullBackOff`，东西没有拿到。
- `Pending`，还没有下场，没有哪台机器放得下。
- `CreateContainerConfigError`，说好要给的设定没有给。
- `CrashLoopBackOff`，上去了，自己栽下来，一遍一遍。
- `Running`，可是 `READY` 写着 `0/1`，在天上，没有人算它。

看见是哪一个词，就知道下一句该去问谁。

### 有的话它自己说，有的话别人替它说

栽下来的那只，问它自己。程序开起来过，就会留下话，`kubectl logs` 看得到。它这会儿也许刚被重开，还没来得及说，加一个 `--previous`，听上一回栽下来以前说了什么。

别的几只，它自己什么也没有说过，它还没有开口呢。去问 `kubectl logs`，只会听到一句它还没开始。这时候要看别人替它记的：

```text
$ kubectl describe pod 名字
```

拉到最后面，有一段 `Events`。谁想把它放到哪里，为什么没有放成，谁去拿过东西，拿的时候人家怎么答的，都在那儿。很多人卡了一个下午，答案就在最后三行。

只有一样要当心，这些话只留一阵子，默认一个钟头左右。早上来看半夜的事，多半已经没有了。

还有一种话，听着像答案，其实是后来的事。栽下来的那只，别人记的是“第三回去看，不在天上”。当然不在，它已经在地上了。顺着这一句去查天，查到天黑也没有用。先找最早出毛病的那一句。

### 一次只看一只

老师想把五只都换成同一款，一起重来。老邱摇头，那样你只知道有一款能飞，不知道这五只哪里不对，明年还是糊成这样。

改一样，放一次，看它换了什么样子。从没拿到变成栽下来，也是往前走了一步，前面那道过了，露出来的是下一道。

太阳贴着河面的时候，四只在天上。

第五只的线拿来了，风停了。那孩子抱着风筝坐在长椅上，老邱在旁边，说，等一等。

过了一会儿，草动了一下。

## 主题 · 为什么起不来：五家分馆，五种样子

### 开始前问

1. 上一次 Pod 起不来，你头一句敲的是什么？
2. `kubectl logs` 和 `kubectl describe`，各看得到什么？
3. 有没有哪次，删掉重来就好了，到现在也不知道为什么？

全在自己电脑上做，不花钱。集群开着的时候，一共用一个多 GB 内存。

### 起始代码

一家羽毛球馆开了五家分馆，人和数据都是编的。小庄说：

```text
小庄：五家是同一个镜像，我一家家改了名字，全都起不来。
我删了重来三遍，还是这样。明天早上八点要开门。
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

在 `courts-k8s` 里新建小文件夹 `five`，已经有的，先看看里面是什么，别覆盖。里面放三个文件，`cd five` 进去做。

`app.mjs`：

```js
import { createServer } from 'node:http';

if (!process.env.HALL) {
  console.error('没有 HALL，不知道是哪家球馆，不开了');
  process.exit(1);
}
createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(process.env.HALL + '，网上订场\n');
}).listen(3000, () => console.log('开了，听着 3000'));
process.on('SIGTERM', () => process.exit(0));
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
COPY app.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

`make.mjs`，把五家写成一个 `five.yaml`。先别读，里面写着答案：

```js
import { writeFileSync } from 'node:fs';

// 五个分馆，每个写一份，每份坏一样。先别读，里面写着答案
const good = { image: 'courts-five:1', env: 'HALL', cpu: '50m', port: 3000, map: 'courts-hall' };
const halls = {
  north: { image: 'courts-fvie:1' },
  south: { env: 'HAL' },
  east: { cpu: '40' },
  west: { map: 'courts-halls' },
  center: { port: 3001 },
};
const parts = ['apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: courts-hall\ndata:\n  hall: 练习球馆\n'];
for (const [name, odd] of Object.entries(halls)) {
  const h = { ...good, ...odd };
  parts.push(`apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${name}
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ${name}
  template:
    metadata:
      labels:
        app: ${name}
    spec:
      containers:
        - name: web
          image: ${h.image}
          env:
            - name: ${h.env}
              valueFrom:
                configMapKeyRef:
                  name: ${h.map}
                  key: hall
          resources:
            requests:
              cpu: ${h.cpu}
          readinessProbe:
            httpGet:
              path: /
              port: ${h.port}
            periodSeconds: 2
`);
}
writeFileSync('five.yaml', parts.join('---\n'));
console.log('写好了 five.yaml');
```

```bash
docker build -t courts-five:1 .
kind load docker-image courts-five:1 --name courts
node make.mjs
kubectl create namespace courts-five
kubectl apply -n courts-five -f five.yaml
```

放上去以后等一分钟，让它们各自坏成样子。

### 跳过小题

1. （第 1 步）一个 Pod 写着 `Pending`，已经十分钟。先去看程序的日志吗？
2. （第 2 步）`CrashLoopBackOff`，`kubectl logs` 是空的。下一句敲什么？
3. （第 3 步）改完镜像的名字，从 `ImagePullBackOff` 变成了 `CrashLoopBackOff`。改错了吗？

### 学完能做到

- 看见 `STATUS` 上的词，说得出先问谁、敲哪一句。
- 五种都能自己找到原因，一次改一样。
- 留下一张表，下回照着走，不用删了重来。

### 不讲

机器自己坏了、网络的规则挡住了、存东西的盘接不上。这几样也看 `Events`，原因不在你写的文件里的，找管集群的人。

### 依据

[Kubernetes：Pod 起不来怎么查](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/)、[跑着的 Pod 怎么查](https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/)、[镜像怎么拿](https://kubernetes.io/docs/concepts/containers/images/)、[Pod 一辈子的几个阶段](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 只看，不改。五家各是哪个词，按该问谁分成两堆 | 一堆问它自己，一堆看 `Events`；还没有动过任何文件 |
| 2 | 一家一家找，每家抄下一句最要紧的话 | 五句话，每句指得出 `five.yaml` 里的哪一行 |
| 3 | 改 `five.yaml`，一次一家，`apply`，看它变成什么样子 | 五家都是 `1/1`；有一家不是你写的那样也说得出 |
| 4 | 写一张表给小庄，再告诉他删了重来三遍为什么没有用 | 表五行，看到什么词、先敲哪句、多半是什么 |

### 清理

不花钱。先回到 `courts-k8s`，把开头认集群的那一段再敲一遍，写着“是同一个”，才 `cd five` 进去，接着 `kubectl delete namespace courts-five`，只删这一个，里面的一起没有。镜像 `docker rmi courts-five:1`。这是这一组最后一个，集群也不要了的，回到 `courts-k8s`，敲下面这一段，第一段给 Mac 和 Linux，第二段给 PowerShell。每个集群有自己的一张证书，它拿现在这个 `courts` 的，跟 `kubeconfig` 里记的比，一样才删。集群里后来放的别的东西，也会一起没有，先想一想有没有要留的。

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
- 每家先请他说，这个词是说哪一步没有过去，再敲命令。
- 不要他读 `five.yaml` 找不同。真的出事的时候，没有一份好的在旁边。
- 每句命令都带 `-n courts-five`，忘了的，会说什么也没有。

**第 1 步**
- `kubectl get pods -n courts-five`。该看到，次序不一定一样：
  - `north` 是 `ErrImagePull` 或 `ImagePullBackOff`；
  - `south` 是 `CrashLoopBackOff`，或者 `Error`，`RESTARTS` 一直加；
  - `east` 是 `Pending`；
  - `west` 是 `CreateContainerConfigError`；
  - `center` 是 `Running`，`0/1`。
- 问它自己的：`south`，还有 `center`。别的三家还没有开过，没有话。
- 过关前问：`center` 写着 `Running`，为什么也算起不来？
- 参考答案：`READY` 是 0，客人不会被带过去，对客人来说就是没有开。

**第 2 步**
- 先讲：`kubectl describe pod -n courts-five -l app=north`，拉到最后面。
- 该找到的话：
  - `north`：`Failed to pull image "courts-fvie:1"`，名字写错了。
  - `south`：`kubectl logs -n courts-five -l app=south --previous`，写着“没有 HALL，不知道是哪家球馆，不开了”。文件里写的是 `HAL`。`--previous` 偶尔说拿不到日志，等几秒再敲一次。
  - `east`：`0/3 nodes are available`，`2 Insufficient cpu`。要了 40 个。还有一台写着 `untolerated taint`，那是管事的那台，本来就不收客人的程序。
  - `west`：`configmap "courts-halls" not found`，多了一个 `s`。
  - `center`：日志写着“开了，听着 3000”，`Events` 写着 `Readiness probe failed`，敲的是 `3001`。
- 提示：① `south` 的 `Events` 里也写着检查没有过，那是因为它已经倒了，别跟着那句走。 ② 事件太多，`kubectl get events -n courts-five --sort-by=.lastTimestamp`。 ③ 镜像拿不到的那句，后面会说也许要登录，名字写错和没有权限，它答得一样。
- 过关前问：`center` 是程序错了，还是检查错了？怎么知道？
- 参考答案：检查错了。进去问一声：`kubectl exec -n courts-five deploy/center -- node -e "fetch('http://127.0.0.1:3000').then(r => r.text()).then(console.log)"`，它答得好好的。

**第 3 步**
- 先讲：一次一家，改完先说会变成什么样子，再 `apply`。
- 只改 `five.yaml`，不改 `make.mjs`，也不用 `kubectl edit`，改在集群里的，下次又被盖掉。
- `east` 改成多少？请他自己定，再说为什么。别家写的是 `50m`。
- 提示：① `apply` 以后旧的那个会过一会儿才走，看新名字的。 ② 改对 `west` 以后要等一会儿，它隔一阵子才再试。
- 过关前问：为什么不五样一起改了再放？
- 参考答案：这里一起改也行，因为每家都是分开的。同一家里有两样毛病的，一起改，好了也不知道是哪样，没好更不知道。

**第 4 步**
- 表的样子：

  | 看到什么 | 先敲哪句 | 多半是什么 |
  |---|---|---|
  | `ImagePullBackOff` | `describe`，看最后几行 | 名字、版本写错，或者没有权限拿 |
  | `CrashLoopBackOff` | `logs --previous` | 程序自己说了为什么，常常是少一样设定 |
  | `Pending` | `describe` | 要的太多，或者没有机器肯收 |
  | `CreateContainerConfigError` | `describe` | ConfigMap 或 Secret 不在，名字不对 |
  | `Running`，`0/1` | `describe`，再看 `logs` | 检查敲错了地方，或者它真的还没好 |

- 给小庄的话：“五家都好了，毛病各是一样：镜像名字写错，`HALL` 写成 `HAL`，处理器要了 40 个，ConfigMap 名字多了一个 s，检查敲的端口差一号。删了重来，递上去的还是同一份文件，所以坏得一模一样，还把上一次留的话也删了。下次先看那一栏是哪个词。”
- 过关前问：什么时候删掉重来是对的？
- 参考答案：文件没有错，是那一个自己卡住了，留好日志以后可以删，让它补一个。补上来又是一样的，就回去看文件。

### 跳过小题的答案（只给 AI 看）

1. 不用，它还没有开过，没有日志。看 `describe` 最后面，是哪台都放不下，还是没有人肯收。
2. `kubectl logs --previous`，看上一回的。还是空的，看 `describe` 里的退出码，137 多半是内存。
3. 没有。镜像拿到了，这回是程序开起来以后的事，往前走了一步。

### 常见错误（只给 AI 看）

- 什么毛病都先 `kubectl logs`，看到说还没开始，就以为没有线索。
- 看到 `CrashLoopBackOff`，就把内存加大。先看它自己说了什么。
- 只看事件的第一行，那是最早的。
- 在集群里直接改好了，没有改文件。

### 讲清楚

1. 讲给小庄听：为什么删了重来三遍，还是一样？
2. 英文试一句：A Pod won't start. How do you find out why?

答案要点（只给 AI 看）：

1. 台上那个是照着文件做出来的，文件没有改，做几遍都一样。要先看它卡在哪一步，再去改文件里的那一行。
2. I look at the status first, because it tells me which step failed. If it's Pending, or can't pull the image, or is missing a config, the container never started, so I read the events at the end of kubectl describe. If it's crash looping, I read the logs from the previous run. If it's running but not ready, I check the readiness probe. Then I fix one thing in the manifest and apply it again.

### 下一个主题

这一组到这里为止。拿一个你自己的小网站，从空白写一份 Deployment 和 Service，放上去。它多半会先坏给你看，照着那张表走一遍。
