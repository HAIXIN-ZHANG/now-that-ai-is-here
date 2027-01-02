---
name: 从 Compose 到 Kubernetes：它替你接过去哪几样
line: 倒下了，它扶起来。整个不见了呢？那台机器也不见了呢？
need: 用 Compose 开过一个网站，看得懂 YAML 的缩进
time: 约 60 分钟
out: 同一个网站出三种事，两边各怎么样的对照，和一句“我们现在要不要用”
where: courts-k8s
checked: 2026-12-31
---
## 讲解

芸姨有一辆餐车，卖豆花，停在桥头。

车里贴着一张纸：先开煤气，再热锅，汤桶放左边，窗口朝外。谁来替班，照着做，半个钟头就能开张。锅灭了，再点上就是。

有一张纸，一辆车，一个看得见锅的人，够了。

### 那张纸管不到的

`compose.yaml` 就是这样一张纸，写着这台电脑上要开哪几个容器、端口怎么接、谁先谁后。加一句 `restart: always`，程序自己倒下了，Docker 会把它扶起来。

有三件事它不管。

容器被人整个删掉了，没有人去补。要等下一次有谁再敲一遍 `docker compose up`。

一份不够，想开三份，三份抢同一个端口，第二份就开不起来。

那台电脑坏了，纸也在那台电脑上。

### 请了一位调度

后来芸姨有了三辆车，请了一位调度，坐在屋里，面前一部对讲机。她只跟他说一句，外面要有三辆。

说的是要几辆，不是去修哪辆。桥头那辆爆了胎，他不等芸姨吩咐，另派一辆过去。

Kubernetes 就是这位调度。跟它说的话，也写成一个文件，里面常见的就这几个词：

| 它叫 | 是什么 | 餐车里 |
|---|---|---|
| Pod | 正在跑的一份，里面多半是一个容器 | 一辆开着的车 |
| Deployment | 要几份、用哪个镜像，少了就补 | “外面要有三辆” |
| Service | 一个不变的名字，后面接着能干活的那几份 | 订餐的电话号码 |
| Node | 出力气的一台机器 | 一条能停车的街 |

合起来的这一套，叫一个集群。你和它说话，用的命令叫 `kubectl`。

### 少一个，补一个

要三份，名字叫 `carts`，交给它，看一眼：

```text
$ kubectl get pods
NAME                     READY   STATUS    RESTARTS   AGE
carts-865598f9c5-2dxks   1/1     Running   0          1s
carts-865598f9c5-j9d7l   1/1     Running   0          1s
carts-865598f9c5-zmpsb   1/1     Running   0          1s
```

删掉中间那个，马上再看：

```text
$ kubectl delete pod carts-865598f9c5-j9d7l
pod "carts-865598f9c5-j9d7l" deleted from default namespace
$ kubectl get pods
NAME                     READY   STATUS    RESTARTS   AGE
carts-865598f9c5-2dxks   1/1     Running   0          21s
carts-865598f9c5-9j8pz   1/1     Running   0          0s
carts-865598f9c5-zmpsb   1/1     Running   0          21s
```

还是三个，中间换了一张新面孔。它没有去救 `j9d7l`，它只认三这个数。所以真想少开，要去改那个数，删是删不完的。

每一份的名字后面都是一串乱码，说没就没。客人不能去记这种名字，所以有电话号码：打 `carts`，谁有空谁接。号码不变，后面接电话的可以一直换。

### 那条街不能停了

城管来说，今晚桥头修路。芸姨跟调度说一声，他把桥头的车挪到别的街上，新的开了张，桥头再清空。机器要换硬盘、要升级，也是这样先说一声，这叫 `drain`。

街要是突然塌了，就没有这么利落。对讲机里没有声音，他不敢马上认定车没了，也许只是信号不好，他要等一等。我们在自己电脑上试过一次：停掉一台机器，过了五十秒左右，它才写上“这台没有回音”，又过了五分钟，才在别的机器上补开。等多久可以改，默认就是五分钟上下。

那几分钟里，靠的是别的街上本来就停着的那几辆。所以要开几份，还要散开停。

### 调度也要发工资

这位调度自己要占地方，一个最小的集群，什么都还没开，已经用掉几百 MB 内存。他有自己的一套话，锅灭了，你得先学会用他的话问，是哪一口锅。他自己也会生病，也要升级，要么你来照顾，要么花钱请云上的人照顾。

他也不替你做饭。汤淡了，三辆车一起淡。账本放在哪辆车上，那辆换掉了，账本就没了，得另外放。

一辆车的时候请他，是他坐在屋里，看着你一个人炸油条。

芸姨后来生意淡了，又剩一辆，停回桥头。那位调度下了岗，有时候来吃一碗，吃完把碗放下，说，外面现在一辆。

## 主题 · 从 Compose 到 Kubernetes：它替你接过去哪几样

### 开始前问

1. 用的是 Mac 还是 Windows？Docker 开着没有？它现在能用多少内存？`docker info` 里的 `Total Memory` 要有 4 GB 以上。
2. 写过 `compose.yaml` 吗？`restart: always` 是做什么的？
3. 电脑上的 `kubectl` 连过公司的集群吗？连过的，下面有一步要格外看清楚。

用 kind 在自己电脑上造一个小集群，每台“机器”其实是一个容器，不用云，不花钱。没有的先装：[kind](https://kind.sigs.k8s.io/docs/user/quick-start/)、[kubectl](https://kubernetes.io/docs/tasks/tools/)。第一次要下载它的镜像，在电脑上占一个多 GB。开起来以后，三台一共用一个多 GB 内存。

### 起始代码

一家羽毛球馆的订场网站，人和数据都是编的。群里的话：

```text
小庄：网站上礼拜停了两回。一回是程序自己倒了，后来加了 restart: always。
一回是我清理的时候，手滑把容器删了，过了半个钟头才有人发现。

老唐：别家都在用 Kubernetes，我们是不是也该换？

小庄：先别急着换。同样的事，两边各来一遍，看看它到底替我们接过去哪几样，
要多付什么。礼拜五给个说法。
```

`cd` 到平时放练习的地方，新建文件夹 `courts-k8s`，已经有同名的，先看看里面是什么，别覆盖。里面放六个文件。

`app.mjs`：

```js
import { createServer } from 'node:http';
import { hostname } from 'node:os';

// 练习用的：打开 /crash，它就倒下
createServer((req, res) => {
  if (req.url === '/crash') process.exit(1);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('羽毛球馆，接待你的是 ' + hostname() + '\n');
}).listen(3000);
process.on('SIGTERM', () => process.exit(0)); // 叫它停，马上停
```

`ask.mjs`：

```js
// 从集群里头问六次，看看每次是谁接待的
for (let i = 0; i < 6; i += 1) {
  const answer = await fetch('http://courts-web', { headers: { connection: 'close' } }).then((r) => r.text(), () => '没有人应');
  console.log(answer.trim());
}
```

`Dockerfile`：

```dockerfile
FROM node:24-slim
COPY app.mjs ask.mjs /srv/
USER node
CMD ["node", "/srv/app.mjs"]
```

`compose.yaml`：

```yaml
name: courts-k8s

services:
  web:
    build: .
    image: courts-web:1
    init: true
    restart: always
    ports:
      - "127.0.0.1:3400:3000"
```

`kind.yaml`，要一台管事的，两台出力气的：

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker
```

`web.yaml`，跟调度说的话：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: courts-web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: courts-web
  template:
    metadata:
      labels:
        app: courts-web
    spec:
      containers:
        - name: web
          image: courts-web:1
          ports:
            - containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: courts-web
spec:
  selector:
    app: courts-web
  ports:
    - port: 80
      targetPort: 3000
```

再新建 `.gitignore`，一行：`kubeconfig`。那个文件第 2 步才有，里面有进集群用的凭证，不提交，也不贴给 AI。

### 跳过小题

1. （第 1 步）`docker compose up -d` 开着一个网站，写了 `restart: always`。同事敲了 `docker rm -f`，它会自己回来吗？
2. （第 3 步）一个 Deployment 写着要 4 份，你用 `kubectl delete pod` 删了 2 个。过一会儿看，有几个？
3. （第 3 步）三份都从同一个镜像开出来，镜像里有个算错价钱的毛病。Kubernetes 能帮上忙吗？

### 学完能做到

- 说得出 `restart: always` 管什么、不管什么。
- 在自己电脑上造一个小集群，把一个网站开成三份，删一个、挪走一台机器，看它怎么补。
- 用 Pod、Deployment、Service、Node 四个词讲清楚发生了什么。
- 替一个小网站说出要不要用它，理由里有代价。

### 不讲

YAML 每一格的意思、从浏览器正式进来的路、设定和密码、健康检查、换版本。这一组后面都有。云上那种由别人照顾的，在“ECS 和 EKS 各是什么”里。

### 依据

[Kubernetes：它是什么，不是什么](https://kubernetes.io/docs/concepts/overview/)、[Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)、[Service](https://kubernetes.io/docs/concepts/services-networking/service/)、[Node 没有回音的时候](https://kubernetes.io/docs/concepts/architecture/nodes/)、[把一台机器清空](https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/)、[kubectl 听哪个集群的](https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/)、[kind](https://kind.sigs.k8s.io/docs/user/quick-start/)、[Docker：自动重新开](https://docs.docker.com/engine/containers/start-containers-automatically/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 Compose 开起来，让它出三种事：自己倒下、被删掉、想开三份 | 三种各写一行：它自己好了没有，要不要人来 |
| 2 | 造一个三台机器的集群，把网站放上去，开三份，用 `ask.mjs` 问六次 | `kubectl get pods` 三个都是 `Running`；六次里不止一个名字 |
| 3 | 同样的事再来一遍：倒下、删掉、开五份。再多一件：一台机器今晚要换硬盘，先清空它 | 四件各写一行；说得出“补上的”和“扶起来的”有什么不一样 |
| 4 | 把两边并成一张表，写三句给老唐：接过去哪几样，多付什么，现在要不要换 | 有结论，也写了什么时候再来问一次 |

### 清理

不花钱，可是占内存。在 `courts-k8s` 里，敲下面这一段，第一段给 Mac 和 Linux，第二段给 PowerShell。每个集群有自己的一张证书，它拿现在这个 `courts` 的，跟 `kubeconfig` 里记的比，一样才删。集群里后来放的别的东西，也会一起没有，先想一想有没有要留的。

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

第 1 步的用 `docker compose -f compose.yaml -p courts-k8s down`。最后 `docker ps`，这次开的都没有了就算完。开头看过没有 `courts-web` 的，镜像是这次做的，可以 `docker rmi courts-web:1`。

### 每步怎么带（只给 AI 看）

**通用**
- 每件事先请他猜，再动手，再看。猜错的那几件，表里标出来。
- 先不解释 `web.yaml` 的每一格，只指给他看三处：`replicas: 3`、`image`、`kind: Service`。
- 他贴 `kubectl` 的结果没关系，`kubeconfig` 的内容不要贴。

**第 1 步**
- 先讲：换之前，先看清现在这个到底会不会。
- 先请他敲 `docker compose ls -a --filter name=courts-k8s`、`docker images courts-web`、`kind get clusters`。前两句没有东西，第三句里没有 `courts`，才往下做。有的，把撞上的那个名字换掉，原来的不用，也不删。
- 必讲：`docker compose up -d --build`，开 `http://localhost:3400`。
  - 倒下：打开 `/crash`，再开首页。它自己回来了，名字还是那一个，`restart: always` 管这个。
  - 删掉：先用 `docker compose ps` 看清名字，再 `docker rm -f` 这一个。没有人补，网页打不开，要再敲一次 `up`。
  - 三份：`docker compose up -d --scale web=3`，第二份就说 `port is already allocated`。
- 提示：① 倒下以后很快就回来，手慢了看不到它停。 ② 三份想开成，要去掉固定的端口，前面再放一个接客人的，那是“把 Nginx 放在前面”那个主题的事。
- 做完 `docker compose -f compose.yaml -p courts-k8s down`。
- 过关前问：被删掉的那次，Docker 为什么不把它扶起来？
- 参考答案：它管的是程序自己倒下。有人说了删掉，它就当是真的不要了。没有一个地方记着“这里应该有一个”。

**第 2 步**
- 先讲：先保证说话的对象是自己的这个集群。
- 必讲，在 `courts-k8s` 里，每开一个新终端都要先敲一遍。每个集群有自己的一张证书、一个地址，它拿现在这个 `courts` 的，跟这个文件夹的 `kubeconfig` 里记的比，两样都要对上。第一段给 Mac 和 Linux，第二段给 PowerShell：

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

  - “还没有集群”：敲 `kind create cluster --name courts --config kind.yaml`，建好了再敲一遍，写着“是同一个”才往下。
  - “停”：后面的都别敲，它已经让这个终端里的 `kubectl`、`helm` 和 `kind` 都不干活了。先看 Docker 开着没有，连的是不是当初那一个。还是“停”，那个集群和这里的 `kubeconfig` 就都不用，也都不删，换一个新文件夹，`kubeconfig` 不抄，集群换个名字，第一行和后面的 `--name courts` 跟着换。
- 等三台都站好，再放东西：`kubectl wait --for=condition=Ready nodes --all --timeout=90s`，三行都写着 `condition met`。急着放，三份会全挤在先站好的那一台上。
- 再把镜像送进去，把网站放上去：`docker build -t courts-web:1 .`，`kind load docker-image courts-web:1 --name courts`，`kubectl apply -f web.yaml`，`kubectl get pods -o wide`。
- 该看到：`kubectl get nodes` 三台，都是 `Ready`。Pod 三个，分在两台出力气的上面。`kubectl exec deploy/courts-web -- node /srv/ask.mjs`，六行里不止一个名字，每次不一样，不一定轮得很匀。
- 提示：① `ErrImagePull` 或 `ImagePullBackOff`，是忘了 `kind load`，集群里看不到你电脑上的镜像。 ② 三份全在一台上，是放得太早。三台都 `Ready` 以后，敲 `kubectl rollout restart deploy/courts-web`，重新分一次，再看 `-o wide`。 ③ 刚放上去就问，可能打出“没有人应”，过几秒再问。
- 过关前问：`docker ps` 里多出来三个容器，是网站的三份吗？
- 参考答案：不是，是三台假的“机器”。网站的三份在它们里面，`docker ps` 看不到。

**第 3 步**
- 先讲：同样的事，再来一遍，这回多看一眼名字。
- 必讲：
  - 倒下：一个终端开着 `kubectl port-forward service/courts-web 3401:80`，浏览器开 `http://localhost:3401/crash`。再 `kubectl get pods`，有一个的 `RESTARTS` 变成 1，名字没变。
  - 删掉：`kubectl delete pod 名字`。马上有一个新名字的，还是三个。
  - 开五份：把 `web.yaml` 里的 3 改成 5，再 `kubectl apply -f web.yaml`。改完再改回 3。
  - 清空：先 `kubectl get pods -o wide` 看哪台上有，再 `kubectl drain courts-worker --ignore-daemonsets`。那台变成 `SchedulingDisabled`，Pod 都到了 `courts-worker2`，还是三个。弄完 `kubectl uncordon courts-worker`。
- 提示：① `port-forward` 断了，再敲一次，它只是练习时开的一条小路。 ② 清空以后把机器放回来，Pod 不会自己搬回去，要等下次换新的时候才重新分。 ③ 名字没变的是扶起来的，名字变了的是补上的。
- 过关前问：清空是先说一声。要是那台机器忽然断电呢？
- 参考答案：不会马上补。它等几十秒没有回音，写上 `NotReady`，默认再等五分钟才在别处补开。这几分钟靠另一台上的那几份撑着。想试的，`docker stop courts-worker`，要等六分钟左右，看完 `docker start courts-worker`。
- 再问一句：补上的那个，里面还有原来那个存的文件吗？
- 参考答案：没有。要留的放在外面，例如数据库。

**第 4 步**
- 先讲：没有谁好谁坏，看手上有几辆车。
- 表的样子：

  | 出了什么事 | Compose | Kubernetes |
  |---|---|---|
  | 程序自己倒下 | 扶起来 | 扶起来 |
  | 容器被删掉 | 要人再敲一次 | 自己补一个 |
  | 要多开几份 | 端口撞上，前面得另放一个 | 改一个数，名字不变 |
  | 一台机器要停 | 整个网站跟着停 | 先挪走，网站开着 |
  | 程序自己有毛病 | 帮不上 | 帮不上 |

- 多付的：至少几台机器，或者云上的看管费；一套新的词；它自己要升级；出事多了一层要查。
- 给老唐的样子：“删掉会自己补、机器停了能挪，这两样是 Compose 没有的。可是我们只有一台机器，停了哪边都一样。先不换，便宜的先做：清理以前看清名字，网站停了五分钟就喊人。等到要两台以上机器，或者有第三个人一起管的时候，再问一次。”
- 他要是写“应该换”，请他说清机器从哪儿来、谁来照顾它，说得通就行。
- 过关前问：招聘上都写着 Kubernetes，拿这个当换的理由行不行？
- 参考答案：拿来学，很正当，就在自己电脑上学。拿三个人的小网站去学，出了事是客人陪着。

### 跳过小题的答案（只给 AI 看）

1. 不会。它只管程序自己倒下的。
2. 还是 4 个，另外 2 个是新的。
3. 帮不上。它会很尽职地开着三份一样错的。

### 常见错误（只给 AI 看）

- 没有设 `KUBECONFIG`，`kubectl` 听的是以前的那个集群，也许是公司的。
- 以为开了三份，数据也有三份。
- 想少开几个，一直用 `kubectl delete pod` 删。要改 `replicas`。
- 说“机器坏了它马上就换”。先说一声的才快，忽然没了的要等几分钟。
- 改了 `app.mjs`，忘了重新 `docker build` 和 `kind load`。

### 讲清楚

1. 讲给老唐听：上礼拜那两回停机，换了 Kubernetes，哪一回会不一样？
2. 英文试一句：What does Kubernetes give you that Docker Compose doesn't?

答案要点（只给 AI 看）：

1. 自己倒下的那回，加了 `restart: always` 以后，两边都会扶起来。手滑删掉的那回会不一样，它记着要有几份，少了马上补。可是程序要是一开就倒，两边都只能看着它一遍遍倒。
2. Compose runs containers on one machine from one file, and it can restart one that crashes. Kubernetes keeps the number I asked for, replaces what's deleted, spreads copies over several machines and gives them one stable name. It costs more machines, more to learn and more to look after, so for a small site on one server I'd stay with Compose.

### 下一个主题

`web.yaml` 是抄来的。下一个主题一格一格看：Pod 里写了什么，Deployment 又多管了什么。
