---
name: 总机和大门：Service 和 Ingress
line: 打电话来的人说“内科”。他不知道今天是谁坐在那儿。
need: 做过“Pod 和 Deployment”
time: 约 60 分钟
out: 一个门口，两个台，坏了的时候说得出断在哪一段
where: courts-k8s
checked: 2026-12-31
---
## 讲解

老医院的总机在楼梯底下，一间没有窗的小屋，阿芬坐在里面，面前一块板，插着线。

电话进来，说，内科。她看一眼板子，内科今天两个人，小顾和老许，谁空着就插给谁。

### 名字不换，人换

打电话的人只要记得“内科”两个字。小顾调走了，来了小吴，号码没有变，他也不会知道。

集群里的 Pod 一直在换，名字换，地址也换。所以前面放一个 Service，名字不动，谁来找，它就分给后面开着的某一个。同一个集群里的程序，写 `http://doctor` 就找得到。

阿芬怎么知道内科今天是谁？她不认脸，看的是胸牌。胸牌上写着内科的，就记到板子上。这块板子也看得见，叫 EndpointSlice：

```text
$ kubectl get endpointslices
NAME           ADDRESSTYPE   PORTS   ENDPOINTS                 AGE
doctor-wrzcr   IPv4          3000    10.244.1.15,10.244.2.20   1s
```

有一天，阿芬那张单子上，内科写错了一个字母。她照着找，一个也没有找到：

```text
NAME           ADDRESSTYPE   PORTS     ENDPOINTS   AGE
doctor-wrzcr   IPv4          <unset>   <unset>     2s
```

两个医生好好地坐在诊室里，等了一上午，说今天怎么没有病人。没有人报错。号码也打得通，只是后面没有人。

还有一回，人找对了，线插到了隔壁那个空插孔。板子上看，内科，两个人，一个不少，电话就是接不起来。所以光看板子上有没有人还不够，还要看插的是几号。

### 门口的人

总机只管院子里头的电话。街上的人走过来，手里没有内线。

大门口挂了一块牌子，拿药往右，别的往里走。牌子就是 Ingress，写着哪个网址，哪条路，带去哪个 Service。

牌子挂上去的头一天，门口乱成一团。牌子写得清清楚楚，可是没有人站在那里。Ingress 只是一张写好的牌子，要有一个看门的，照着它把人带过去。看门的叫 ingress controller，不在 Kubernetes 里面，要自己请一位来。没有请，牌子也挂得上去，谁也不会提醒你。

### 他很客气地带错了路

请来的老秦，照着牌子办事，一个字也不多问。

有一次写牌子的人，把药房的名字写错了，院子里没有这么一处。老秦看了看，没有这个地方，那就算别的，往里走。来拿药的人，一个一个，都被他客客气气地送进了内科。

```text
  clinic.localhost
                    /medicine   pharmacist:80 (<error: services "pharmacist" not found>)
                    /           doctor:80 (10.244.1.15:3000,10.244.2.20:3000)
```

内科说，你好。门开了，有人应，从外面看，什么都是好的。只有拿药的人手里还是那张方子。

换一位看门的，也许就直接说，没有这个地方，请回。同一块牌子，各人念法不同，所以请了哪一位，要看他自己的说明。

### 下班以后

门口的牌子后来重写过，药房两个字描得很粗。

小顾走的时候没有跟总机说，只把胸牌摘下来，放在楼梯底下的小窗台上。阿芬低头看了一眼，把板子上那根线拔了。

下一个电话进来，还是说，内科。

## 主题 · 总机和大门：Service 和 Ingress

### 开始前问

1. 上一个主题里，三份程序的地址，你记得住哪一个？
2. 你平常的网站，从打开网址到程序收到，中间经过几样东西？
3. 看到 404 和 502，你先想到什么？

全在自己电脑上做，不花钱。集群开着的时候，一共用一个多 GB 内存。Ingress 自己不接客人，要另外有一个控制器替它看门。这里用 Traefik，官方镜像 `traefik:v3.8.3`，第 3 步放上去的时候，集群会自己下载它，大约 60 MB。

### 起始代码

一家羽毛球馆的网站，人和数据都是编的。小庄说：

```text
小庄：订场台和小卖部，两个都开着，kubectl get pods 四个全是 Running。
两个我都打不开。再有，老唐要客人只记一个网址，
/shop 到小卖部，别的都到订场台。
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

在 `courts-k8s` 里新建小文件夹 `desk`，已经有的，先看看里面是什么，别覆盖。里面放五个文件，`cd desk` 进去做。

`app.mjs`：

```js
import { createServer } from 'node:http';
import { hostname } from 'node:os';

createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(process.env.DESK + '，接待你的是 ' + hostname() + '，你要的是 ' + req.url + '\n');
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

`desks.yaml`，两个台，各两份，这一份没有错：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: booking
spec:
  replicas: 2
  selector:
    matchLabels:
      app: booking
  template:
    metadata:
      labels:
        app: booking
    spec:
      containers:
        - name: web
          image: courts-desk:1
          env:
            - name: DESK
              value: 订场台
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 2
  selector:
    matchLabels:
      app: shop
  template:
    metadata:
      labels:
        app: shop
    spec:
      containers:
        - name: web
          image: courts-desk:1
          env:
            - name: DESK
              value: 小卖部
```

`services.yaml`，小庄写的：

```yaml
apiVersion: v1
kind: Service
metadata:
  name: booking
spec:
  selector:
    app: bookings
  ports:
    - port: 80
      targetPort: 3001
---
apiVersion: v1
kind: Service
metadata:
  name: shop
spec:
  selector:
    app: shop
  ports:
    - port: 80
      targetPort: 3001
```

`porter.yaml`，看门的。第 3 步才用，不用一行行读懂：

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: porter
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: traefik
  namespace: porter
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: traefik-read-doors
rules:
  - apiGroups: [""]
    resources: [services, nodes, secrets]
    verbs: [get, list, watch]
  - apiGroups: [discovery.k8s.io]
    resources: [endpointslices]
    verbs: [get, list, watch]
  - apiGroups: [networking.k8s.io]
    resources: [ingresses, ingressclasses]
    verbs: [get, list, watch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: traefik-read-doors
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: traefik-read-doors
subjects:
  - kind: ServiceAccount
    name: traefik
    namespace: porter
---
apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: traefik
spec:
  controller: traefik.io/ingress-controller
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: traefik
  namespace: porter
spec:
  replicas: 1
  selector:
    matchLabels:
      app: traefik
  template:
    metadata:
      labels:
        app: traefik
    spec:
      serviceAccountName: traefik
      containers:
        - name: traefik
          image: traefik:v3.8.3
          args:
            - --entrypoints.web.address=:8000
            - --providers.kubernetesingress
            - --global.checknewversion=false
            - --global.sendanonymoususage=false
          ports:
            - containerPort: 8000
          readinessProbe:
            tcpSocket:
              port: 8000
```

```bash
docker build -t courts-desk:1 .
kind load docker-image courts-desk:1 --name courts
kubectl create namespace courts-desks
kubectl apply -n courts-desks -f desks.yaml -f services.yaml
```

### 跳过小题

1. （第 1 步）一个 Service 后面一个地址也没有，Pod 都是 `Running`，`1/1`。先查哪里？
2. （第 2 步）`report` 命名空间里的程序，写 `http://mail` 找不到，邮件那个 Service 在 `tools` 里。怎么写？
3. （第 3 步）`kubectl get ingress` 看得到，名字、网址都对，浏览器打不开。少了什么？

### 学完能做到

- 顺着网址、门口、Service、板子上的地址、Pod，一段一段查。
- 分得出三种断法：没有人、插错孔、带错路。
- 写一份 Ingress，两条路带去两个台。

### 不讲

证书和 https、云上的负载均衡怎么开、Gateway。Ingress 还能用，可是官方说不再加新东西，推荐新的用 Gateway（2026 年 12 月 31 日看到的）。先懂这一块牌子，再看那一块不难。

### 依据

[Kubernetes：Service](https://kubernetes.io/docs/concepts/services-networking/service/)、[Service 不通怎么查](https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/)、[集群里的名字](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/)、[Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/)、[Traefik 怎么念 Ingress](https://doc.traefik.io/traefik/reference/install-configuration/providers/kubernetes/kubernetes-ingress/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 从集群里面敲两个台，看各是怎么不应的，再看板子 | 说得出一个是没有人，一个是插错孔；还没有改文件 |
| 2 | 改 `services.yaml`，两处。再从别的命名空间找一次 | 两个台都应，换着人接待；说得出为什么要写全名 |
| 3 | 先写牌子 `door.yaml`，再请看门的，两条路都走通 | 一个网址，`/shop` 是小卖部，别的是订场台 |
| 4 | 把牌子上小卖部的名字写错，看客人去了哪里。做一张查断处的表给小庄 | 表四行，先看哪里，看到什么，多半是什么 |

### 清理

不花钱。先回到 `courts-k8s`，把开头认集群的那一段再敲一遍，写着“是同一个”，才 `cd desk` 进去，接着敲：

```bash
kubectl delete namespace courts-desks porter
kubectl delete clusterrole,clusterrolebinding traefik-read-doors
kubectl delete ingressclass traefik
docker rmi courts-desk:1
```

开着 `port-forward` 的那个终端，按 Ctrl+C。集群下一个主题还用。

### 每步怎么带（只给 AI 看）

**通用**
- 查的时候从里往外：Pod 好不好，Service 找没找到它，门口带没带对。一次只查一段。
- 每句命令都带 `-n courts-desks`。

**第 1 步**
- 先讲：Service 是名字，EndpointSlice 是它后面现在有谁。
- 从里面敲：

  ```bash
  kubectl exec -n courts-desks deploy/booking -- node -e "fetch('http://booking').then(r => r.text()).then(console.log, e => console.log('没有人应', e.cause.code))"
  ```

  `booking` 很快说 `ECONNREFUSED`。换成 `http://shop`，会等十来秒，说 `UND_ERR_CONNECT_TIMEOUT`，也有的是 `ECONNREFUSED`，两种都算不通，别靠这个字分辨。
- `kubectl get endpointslices -n courts-desks`：`booking` 后面写着 `<unset>`；`shop` 有两个地址，端口是 3001。
- 提示：① 标签写的什么，`kubectl get pods -n courts-desks --show-labels`。 ② 程序听的是几号，看 `app.mjs` 最后。
- 过关前问：四个 Pod 都是 `Running`，为什么两个都打不开？
- 参考答案：Pod 好不好是一段，名字后面接没接上它是另一段。`Running` 只说前面那段。

**第 2 步**
- 两处：`app: bookings` 多了一个 `s`；`targetPort: 3001` 应该是 3000。`port: 80` 是别人打进来的号，不用改。
- `apply` 以后再敲，多敲几次，“接待你的是”后面的名字会换。不一定一人一次轮着来。
- 换地方找：`kubectl run ask --image=courts-desk:1 --restart=Never --rm -i --quiet -- node -e "……"`，它在 `default` 里。写 `http://booking` 是 `ENOTFOUND`，写 `http://booking.courts-desks` 就通。
- 过关前问：为什么不直接写 Pod 的地址？
- 参考答案：换一个就作废了，而且只找得到那一个。

**第 3 步**
- 先讲：先挂牌子，不请人。`kubectl get ingress -n courts-desks` 看得到，`ADDRESS` 是空的，没有人照着做。
- `door.yaml` 只说要求：`ingressClassName: traefik`，网址 `hall.localhost`，`/shop` 到 `shop`，`/` 到 `booking`，都是 80。样子在“做完的样子”里，先别给。
- 请人：`kubectl apply -f porter.yaml`，`kubectl rollout status -n porter deploy/traefik`。再开一个终端，先敲那句 `export KUBECONFIG`，再敲 `kubectl port-forward -n porter deploy/traefik 3380:8000`，让它开着。
- 浏览器打开 `http://hall.localhost:3380/` 和 `http://hall.localhost:3380/shop/tea`。Chrome 和 Firefox 认得 `.localhost` 就是自己；不认得的，用 `curl -H "Host: hall.localhost" http://127.0.0.1:3380/shop`，PowerShell 里写 `curl.exe`。
- 该看到：小卖部说“你要的是 /shop/tea”，整条路原样交过去，`/shop` 没有替你去掉。只写 `127.0.0.1:3380`、不带网址的，是 404，牌子上没有这个门。
- `ADDRESS` 一直是空的，在这里不要紧。
- `porter.yaml` 里有一样要告诉他：看门的看得到所有命名空间的 Secret，因为证书放在那儿。自己电脑上无所谓，真的集群里，谁管这一位，要想清楚。
- 提示：① 打不开，先看 `port-forward` 还开着没有，Traefik 换过一次它就断。 ② 404 是到了门口，没有路。
- 过关前问：打开 `/shopping`，到哪个台？先猜。
- 参考答案：到了小卖部。Kubernetes 写的是 `Prefix` 要一段一段比，`/shopping` 不该算；这一版 Traefik 平常只看开头像不像，要另外加一句 `--providers.kubernetesingress.strictprefixmatching=true` 才照规矩比。同一块牌子，看门的念法不同。

**第 4 步**
- 先讲：断了好查，带错路最难查，因为有人应。
- 把 `door.yaml` 里 `name: shop` 写成 `shops`，`apply`。打开 `/shop`，出来的是订场台，200。
- 哪里看得出：`kubectl describe ingress hall -n courts-desks`，写着 `services "shops" not found`；`kubectl logs -n porter deploy/traefik` 里也有 `service not found`。看完改回来。
- 再各弄坏一次 `services.yaml` 那两处，看门口给的数字：没有人的，是 404；插错孔的，是 502。这是 Traefik 的样子，换一家，没有人的多半是 503。
- 表的样子：

  | 看到什么 | 先看哪里 | 多半是什么 |
  |---|---|---|
  | 板子上没有地址 | `get endpointslices`、`--show-labels` | 标签写得不一样，或者 Pod 还没好 |
  | 有地址，不通，门口 502 | 板子上的端口，程序听的端口 | `targetPort` 写错 |
  | 门口 404 | `get ingress`，网址和路 | 没有这条路，或者后面没有人 |
  | 有人应，应错了 | `describe ingress` | 名字写错，掉到了 `/` |

- 过关前问：怎么早一点知道带错了路？
- 参考答案：上完以后真的去走一遍 `/shop`，看的是里面的字，不是只看 200。

### 跳过小题的答案（只给 AI 看）

1. 先比 Service 的 `selector` 和 Pod 的标签，差一个字母就一个也找不到。
2. `http://mail.tools`。只写名字，找的是自己那个命名空间里的。
3. 多半没有 ingress controller，或者 `ingressClassName` 写的不是它。牌子有了，没有人看门。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`door.yaml`：

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: hall
spec:
  ingressClassName: traefik
  rules:
    - host: hall.localhost
      http:
        paths:
          - path: /shop
            pathType: Prefix
            backend:
              service:
                name: shop
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: booking
                port:
                  number: 80
```

### 常见错误（只给 AI 看）

- 一打不开就去重开 Pod，Pod 从头到尾都是好的。
- 把 `port` 和 `targetPort` 当成一回事。前面是别人打来的号，后面是程序听的号。
- 只看 200，没看里面是哪个台。
- 直接用 `port-forward` 连 Service，以为那就是客人走的路。

### 讲清楚

1. 讲给小庄听：四个 Pod 都开着，为什么一个网址也打不开？
2. 英文试一句：What is the difference between a Service and an Ingress?

答案要点（只给 AI 看）：

1. 开着只是说程序在跑。订场台那个名字后面，照着写错的标签去找，一个人也没有找到；小卖部找到人了，敲的是另一扇门。外面的客人还要有一块牌子和一个看门的，那两样之前都没有。
2. A Service gives a stable name inside the cluster to a changing set of Pods, chosen by labels. An Ingress is a set of rules for HTTP traffic coming from outside: which host and path go to which Service. The rules do nothing until an ingress controller is running to read them. When something doesn't work, I check the Pods, then the Service's endpoints, then the Ingress.

### 下一个主题

两个台共用一个镜像，不同的只是一个 `DESK`。下一个主题，把设定拿到外面放，看看放在哪儿才对。
